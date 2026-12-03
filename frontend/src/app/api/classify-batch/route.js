import { NextResponse } from 'next/server';
import { classifyImageBuffer } from '@/lib/classifier';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files');

    if (!files || files.length === 0) {
      return NextResponse.json(
        { detail: 'Tidak ada file yang diupload.' },
        { status: 400 }
      );
    }

    if (files.length > 10) {
      return NextResponse.json(
        { detail: 'Maksimal 10 gambar per permintaan.' },
        { status: 400 }
      );
    }

    const requestedModel = formData.get('model');
    const modelId = typeof requestedModel === 'string' ? requestedModel : 'resnet18';

    const results = await Promise.all(
      files.map(async (file) => {
        if (typeof file === 'string') {
          return { filename: 'unknown', error: 'Invalid file', success: false };
        }
        try {
          const buffer = Buffer.from(await file.arrayBuffer());
          const { predictedClass, confidence } =
            await classifyImageBuffer(buffer, modelId);
          return {
            filename: file.name,
            class: predictedClass,
            confidence,
            success: true,
          };
        } catch (err) {
          return {
            filename: file.name,
            error: err.message,
            success: false,
          };
        }
      })
    );

    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json(
      { detail: `Batch classification failed: ${error.message}` },
      { status: 500 }
    );
  }
}
