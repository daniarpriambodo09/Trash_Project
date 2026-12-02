import ClassificationPage from '@/components/ClassificationPage';

export const metadata = {
  title: 'Scanner Klasifikasi — EcoScan',
  description:
    'Unggah citra sampah untuk dianalisis menggunakan model ResNet18 ONNX Runtime.',
};

export default function Classify() {
  return <ClassificationPage />;
}
