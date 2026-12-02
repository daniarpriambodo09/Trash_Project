import { NextResponse } from 'next/server';
import { classifyImageBuffer } from '@/lib/classifier';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { success: false, detail: 'File gambar tidak ditemukan.' },
        { status: 400 }
      );
    }

    if (!file.type || !file.type.startsWith('image/')) {
      return NextResponse.json(
        {
          success: false,
          detail: `Tipe file tidak valid: ${file.type || 'unknown'}. Mohon upload file gambar.`,
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { predictedClass, confidence, probabilities } =
      await classifyImageBuffer(buffer);

    return NextResponse.json({
      success: true,
      class: predictedClass,
      confidence,
      probabilities,
      message: `Image classified as ${predictedClass}`,
    });
  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json(
      {
        success: false,
        detail: `Classification failed: ${error.message}`,
      },
      { status: 500 }
    );
  }
}
