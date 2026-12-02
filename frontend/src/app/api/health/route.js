import { NextResponse } from 'next/server';
import { getSession, LABEL_MAP } from '@/lib/classifier';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await getSession();
    return NextResponse.json({
      status: 'healthy',
      model_loaded: true,
      runtime: 'onnxruntime-node',
      classes: LABEL_MAP,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        model_loaded: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}
