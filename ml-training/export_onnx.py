# export_onnx.py — Ekspor model PyTorch terbaik ke satu file ONNX yang tervalidasi
import argparse
import os
import onnx
import onnxruntime as ort
import numpy as np
import torch
from model import WasteClassifier


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--checkpoint", type=str, default="checkpoints/final_v4/best_model.pth")
    parser.add_argument("--output", type=str, default="waste_classifier.onnx")
    args = parser.parse_args()

    ckpt = torch.load(args.checkpoint, map_location="cpu", weights_only=True)
    model = WasteClassifier(num_classes=6)
    model.load_state_dict(ckpt["model_state_dict"])
    model.eval()

    dummy_input = torch.randn(1, 3, 224, 224, dtype=torch.float32)

    tmp_path = args.output + ".tmp"
    torch.onnx.export(
        model,
        dummy_input,
        tmp_path,
        input_names=["input"],
        output_names=["output"],
        opset_version=17,
        export_params=True,
        do_constant_folding=True,
        dynamic_axes={"input": {0: "batch_size"}, "output": {0: "batch_size"}},
        dynamo=False,
    )

    # Ensure single self-contained ONNX file without external .data file
    onnx_model = onnx.load(tmp_path, load_external_data=True)
    onnx.save_model(onnx_model, args.output, save_as_external_data=False)
    for leftover in [tmp_path, tmp_path + ".data", args.output + ".data"]:
        if os.path.exists(leftover):
            os.remove(leftover)

    # Verify parity between PyTorch and ONNX Runtime
    with torch.no_grad():
        pt_out = model(dummy_input).numpy()

    sess = ort.InferenceSession(args.output, providers=["CPUExecutionProvider"])
    ort_out = sess.run(None, {"input": dummy_input.numpy()})[0]
    max_diff = float(np.max(np.abs(pt_out - ort_out)))

    size_mb = os.path.getsize(args.output) / (1024 * 1024)
    print(f"Exported {args.output} ({size_mb:.2f} MB), max PyTorch vs ONNX diff: {max_diff:.6f}")
    assert max_diff < 1e-4, f"Parity check failed: diff={max_diff}"


if __name__ == "__main__":
    main()
