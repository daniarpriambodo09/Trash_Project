import React, { Suspense } from 'react';
import ClassificationPage from '@/components/ClassificationPage';

export const metadata = {
  title: 'Studio Scanner — EcoScan',
  description:
    'Unggah citra sampah tunggal, batch audit, atau gunakan kamera langsung untuk klasifikasi material berbasis ONNX Runtime.',
};

export default function Classify() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
      <ClassificationPage />
    </Suspense>
  );
}
