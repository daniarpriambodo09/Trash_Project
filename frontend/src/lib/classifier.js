import path from 'path';
import * as ort from 'onnxruntime-node';
import sharp from 'sharp';

export const LABEL_MAP = [
  'glass',
  'paper',
  'cardboard',
  'plastic',
  'metal',
  'trash',
];

const IMAGE_SIZE = 224;
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];

let sessionPromise = null;

/**
 * Load and cache the ONNX Runtime inference session.
 */
export async function getSession() {
  if (!sessionPromise) {
    const modelPath = path.join(process.cwd(), 'models', 'waste_classifier.onnx');
    sessionPromise = ort.InferenceSession.create(modelPath, {
      executionProviders: ['cpu'],
    }).catch((err) => {
      sessionPromise = null;
      throw err;
    });
  }
  return sessionPromise;
}

/**
 * Convert an image buffer into a normalized NCHW Float32Array tensor [1, 3, 224, 224].
 */
async function preprocessImage(imageBuffer) {
  const { data } = await sharp(imageBuffer)
    .rotate()
    .resize(IMAGE_SIZE, IMAGE_SIZE, { fit: 'fill' })
    .removeAlpha()
    .toColorspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixelCount = IMAGE_SIZE * IMAGE_SIZE;
  const floatData = new Float32Array(3 * pixelCount);

  for (let i = 0; i < pixelCount; i++) {
    const r = data[i * 3] / 255.0;
    const g = data[i * 3 + 1] / 255.0;
    const b = data[i * 3 + 2] / 255.0;

    floatData[i] = (r - MEAN[0]) / STD[0];
    floatData[pixelCount + i] = (g - MEAN[1]) / STD[1];
    floatData[2 * pixelCount + i] = (b - MEAN[2]) / STD[2];
  }

  return new ort.Tensor('float32', floatData, [1, 3, IMAGE_SIZE, IMAGE_SIZE]);
}

function softmax(logits) {
  let maxVal = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    if (logits[i] > maxVal) maxVal = logits[i];
  }

  const exps = new Array(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) {
    const e = Math.exp(logits[i] - maxVal);
    exps[i] = e;
    sum += e;
  }

  return exps.map((e) => e / sum);
}

/**
 * Run waste classification on a raw image Buffer.
 */
export async function classifyImageBuffer(imageBuffer) {
  const session = await getSession();
  const inputTensor = await preprocessImage(imageBuffer);

  const inputName = session.inputNames[0] || 'input';
  const outputName = session.outputNames[0] || 'output';

  const results = await session.run({ [inputName]: inputTensor });
  const logits = Array.from(results[outputName].data);
  const probs = softmax(logits);

  let predictedIdx = 0;
  for (let i = 1; i < probs.length; i++) {
    if (probs[i] > probs[predictedIdx]) {
      predictedIdx = i;
    }
  }

  const probabilities = {};
  for (let i = 0; i < LABEL_MAP.length; i++) {
    probabilities[LABEL_MAP[i]] = probs[i];
  }

  const predictedClass = LABEL_MAP[predictedIdx];
  const confidence = probs[predictedIdx];

  return {
    predictedClass,
    confidence,
    probabilities,
  };
}
