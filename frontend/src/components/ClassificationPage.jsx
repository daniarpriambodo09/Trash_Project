'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  RefreshCw,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Camera,
  Loader2,
  Recycle,
  FileText,
  Package,
  Wine,
  Wrench,
  Layers,
  Download,
  Aperture,
  FolderOpen,
  Sparkles,
} from 'lucide-react';
import Navbar from './Navbar';
import { WASTE_CATEGORIES, WASTE_BY_CODE } from '../lib/wasteData';
import styles from '../styles/ClassificationPage.module.css';

const MAX_FILE_SIZE = 4 * 1024 * 1024;
const MAX_BATCH_FILES = 10;

const CATEGORY_ICONS = {
  plastic: Recycle,
  paper: FileText,
  cardboard: Package,
  glass: Wine,
  metal: Wrench,
  trash: Trash2,
};

const QUICK_SAMPLES = [
  {
    id: 'plastic',
    label: 'Botol Plastik',
    code: 'plastic',
    src: '/samples/sample-plastic.jpg',
    filename: 'sample-plastic.jpg',
  },
  {
    id: 'cardboard',
    label: 'Kardus',
    code: 'cardboard',
    src: '/samples/sample-cardboard.jpg',
    filename: 'sample-cardboard.jpg',
  },
  {
    id: 'metal',
    label: 'Kaleng Logam',
    code: 'metal',
    src: '/samples/sample-metal.jpg',
    filename: 'sample-metal.jpg',
  },
  {
    id: 'glass',
    label: 'Botol Kaca',
    code: 'glass',
    src: '/samples/sample-glass.jpg',
    filename: 'sample-glass.jpg',
  },
];

export default function ClassificationPage() {
  const [scanMode, setScanMode] = useState('single'); // 'single' | 'batch'
  const [inputSource, setInputSource] = useState('upload'); // 'upload' | 'camera'
  const [previewItems, setPreviewItems] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [singleResult, setSingleResult] = useState(null);
  const [batchResults, setBatchResults] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [error, setError] = useState(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const previewUrlsRef = useRef([]);

  const revokePreviews = useCallback(() => {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = [];
  }, []);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraLoading(false);
  }, []);

  // Cleanup on unmount: stop camera stream & revoke object URLs
  useEffect(() => {
    return () => {
      stopCameraStream();
      revokePreviews();
    };
  }, [stopCameraStream, revokePreviews]);

  // Attach stream to video element when camera becomes active
  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraActive]);

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getConfidenceTone = (pct) => {
    if (pct >= 80) return { label: 'TINGGI', tone: 'high' };
    if (pct >= 60) return { label: 'SEDANG', tone: 'medium' };
    return { label: 'RENDAH', tone: 'low' };
  };

  const resetWorkspace = useCallback(() => {
    revokePreviews();
    setPreviewItems([]);
    setSingleResult(null);
    setBatchResults(null);
    setLatencyMs(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [revokePreviews]);

  const handleModeChange = (nextMode) => {
    if (nextMode === scanMode) return;
    stopCameraStream();
    if (nextMode === 'batch') {
      setInputSource('upload');
    }
    setScanMode(nextMode);
    resetWorkspace();
  };

  const startCamera = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Browser atau perangkat tidak mendukung akses kamera.');
      return;
    }
    setError(null);
    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      setError(
        'Izin kamera ditolak atau perangkat kamera tidak ditemukan.'
      );
      setCameraActive(false);
    } finally {
      setCameraLoading(false);
    }
  };

  const handleSourceChange = (nextSource) => {
    if (nextSource === inputSource) return;
    setError(null);
    if (nextSource === 'camera') {
      setScanMode('single');
      resetWorkspace();
      setInputSource('camera');
      startCamera();
    } else {
      stopCameraStream();
      setInputSource('upload');
    }
  };

  const handleFiles = async (fileList, forcedMode = null) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const effectiveMode = forcedMode || scanMode;

    if (effectiveMode === 'single' && files.length > 1) {
      setError(
        'Mode Single Scan hanya menerima 1 gambar. Gunakan mode Batch Scan untuk beberapa gambar.'
      );
      return;
    }

    if (files.length > MAX_BATCH_FILES) {
      setError(`Maksimal ${MAX_BATCH_FILES} gambar per permintaan batch.`);
      return;
    }

    for (const file of files) {
      if (!file.type || !file.type.startsWith('image/')) {
        setError(
          `Format tidak didukung (${file.name}). Gunakan JPG, PNG, atau JPEG.`
        );
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(`Ukuran ${file.name} melebihi batas maksimal 4MB.`);
        return;
      }
    }

    revokePreviews();
    setError(null);
    setSingleResult(null);
    setBatchResults(null);
    setLatencyMs(null);

    const previews = files.map((file) => {
      const url = URL.createObjectURL(file);
      previewUrlsRef.current.push(url);
      return {
        name: file.name,
        size: file.size,
        url,
      };
    });
    setPreviewItems(previews);

    if (effectiveMode === 'single') {
      await runSingleClassification(files[0]);
    } else {
      await runBatchClassification(files);
    }
  };

  const runSingleClassification = async (file) => {
    setIsProcessing(true);
    const t0 = performance.now();
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/classify', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(
          data.detail || data.message || `HTTP Error ${response.status}`
        );
      }

      setLatencyMs(Math.round(performance.now() - t0));
      setSingleResult({
        code: data.class,
        confidencePct: data.confidence * 100,
        probabilities: data.probabilities,
      });
    } catch (err) {
      setError(err.message || 'Gagal mengklasifikasi gambar.');
    } finally {
      setIsProcessing(false);
    }
  };

  const runBatchClassification = async (files) => {
    setIsProcessing(true);
    const t0 = performance.now();
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append('files', file));

      const response = await fetch('/api/classify-batch', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !Array.isArray(data.results)) {
        throw new Error(data.detail || `HTTP Error ${response.status}`);
      }

      setLatencyMs(Math.round(performance.now() - t0));
      setBatchResults(data.results);
    } catch (err) {
      setError(err.message || 'Gagal memproses batch gambar.');
    } finally {
      setIsProcessing(false);
    }
  };

  const captureFromCamera = () => {
    if (!videoRef.current || !cameraActive) return;
    const video = videoRef.current;
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          setError('Gagal mengambil gambar dari kamera.');
          return;
        }
        const file = new File([blob], `camera-capture-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        stopCameraStream();
        setInputSource('upload');
        await handleFiles([file], 'single');
      },
      'image/jpeg',
      0.92
    );
  };

  const handleQuickSample = async (sample) => {
    if (isProcessing) return;
    stopCameraStream();
    setInputSource('upload');
    setScanMode('single');
    setError(null);
    try {
      const res = await fetch(sample.src);
      if (!res.ok) throw new Error('Gagal memuat sampel gambar.');
      const blob = await res.blob();
      const file = new File([blob], sample.filename, {
        type: blob.type || 'image/jpeg',
      });
      await handleFiles([file], 'single');
    } catch (err) {
      setError(err.message || 'Gagal menjalankan sampel uji cepat.');
    }
  };

  const triggerDownload = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadBatchCSV = () => {
    if (!batchResults) return;
    const header = 'filename,class,label,confidence_pct,status,error';
    const rows = batchResults.map((item) => {
      const meta = item.class ? WASTE_BY_CODE[item.class] : null;
      const conf = item.success ? (item.confidence * 100).toFixed(2) : '';
      const safeName = `"${String(item.filename || '').replace(/"/g, '""')}"`;
      const safeErr = `"${String(item.error || '').replace(/"/g, '""')}"`;
      return `${safeName},${item.class || ''},${meta?.label || ''},${conf},${
        item.success ? 'success' : 'failed'
      },${safeErr}`;
    });
    triggerDownload(
      [header, ...rows].join('\n'),
      `ecoscan-batch-${Date.now()}.csv`,
      'text/csv;charset=utf-8;'
    );
  };

  const downloadBatchJSON = () => {
    if (!batchResults) return;
    triggerDownload(
      JSON.stringify(
        {
          exported_at: new Date().toISOString(),
          total: batchResults.length,
          results: batchResults,
        },
        null,
        2
      ),
      `ecoscan-batch-${Date.now()}.json`,
      'application/json'
    );
  };

  const triggerPicker = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e) => {
    if (e.target.files?.length) {
      handleFiles(e.target.files);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const activeCategory = singleResult ? WASTE_BY_CODE[singleResult.code] : null;
  const ActiveIcon = singleResult
    ? CATEGORY_ICONS[singleResult.code] || Recycle
    : null;

  return (
    <div className={styles.pageShell}>
      <div className={styles.ambientGlowLeft} aria-hidden="true" />
      <div className={styles.ambientGlowRight} aria-hidden="true" />

      <Navbar />

      <main className={styles.workspaceContainer}>
        <div className={styles.workspaceHeader}>
          <div>
            <span className={styles.workspaceKicker}>
              Scanner Material • ONNX Runtime
            </span>
            <h1 className={styles.workspaceTitle}>Klasifikasi Sampah</h1>
          </div>
          <div className={styles.workspaceMeta}>
            <span>
              Endpoint:{' '}
              {scanMode === 'single' ? '/api/classify' : '/api/classify-batch'}
            </span>
          </div>
        </div>

        <div className={styles.splitGrid}>
          {/* LEFT PANEL: Live Viewport & Input */}
          <section className={styles.panel} aria-label="Input dan Viewfinder">
            <div className={styles.panelHeader}>
              <div className={styles.panelTitleGroup}>
                <span className={styles.panelDot} />
                <span className={styles.panelTitle}>Input & Viewfinder</span>
              </div>
              <span className={styles.panelLimit}>
                Maksimal 4MB (JPG, PNG, JPEG)
              </span>
            </div>

            {/* Mode Switcher: Single Scan vs Batch Scan */}
            <div className={styles.toolbarRow}>
              <div
                className={styles.segmentedControl}
                role="tablist"
                aria-label="Mode pemindaian"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={scanMode === 'single'}
                  className={`${styles.segmentBtn} ${
                    scanMode === 'single' ? styles.segmentBtnActive : ''
                  }`}
                  onClick={() => handleModeChange('single')}
                >
                  Single Scan
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={scanMode === 'batch'}
                  className={`${styles.segmentBtn} ${
                    scanMode === 'batch' ? styles.segmentBtnActive : ''
                  }`}
                  onClick={() => handleModeChange('batch')}
                >
                  Batch Scan (≤10)
                </button>
              </div>

              <div
                className={styles.segmentedControl}
                role="tablist"
                aria-label="Sumber gambar"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputSource === 'upload'}
                  className={`${styles.segmentBtn} ${
                    inputSource === 'upload' ? styles.segmentBtnActive : ''
                  }`}
                  onClick={() => handleSourceChange('upload')}
                >
                  <FolderOpen size={13} strokeWidth={1.75} />
                  <span>Upload Berkas</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputSource === 'camera'}
                  className={`${styles.segmentBtn} ${
                    inputSource === 'camera' ? styles.segmentBtnActive : ''
                  }`}
                  onClick={() => handleSourceChange('camera')}
                >
                  <Camera size={13} strokeWidth={1.75} />
                  <span>Kamera</span>
                </button>
              </div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/jpg,image/webp"
              multiple={scanMode === 'batch'}
              onChange={onFileChange}
              hidden
            />

            {/* CAMERA LIVE VIEWPORT */}
            {inputSource === 'camera' ? (
              <div className={styles.previewWrapper}>
                <div className={styles.viewfinderFrame}>
                  <span className={`${styles.corner} ${styles.cornerTL}`} />
                  <span className={`${styles.corner} ${styles.cornerTR}`} />
                  <span className={`${styles.corner} ${styles.cornerBL}`} />
                  <span className={`${styles.corner} ${styles.cornerBR}`} />

                  {cameraLoading ? (
                    <div className={styles.cameraPlaceholder}>
                      <Loader2
                        size={26}
                        strokeWidth={1.75}
                        className={styles.spinner}
                      />
                      <span>Mengakses kamera perangkat...</span>
                    </div>
                  ) : cameraActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className={styles.cameraVideo}
                    />
                  ) : (
                    <div className={styles.cameraPlaceholder}>
                      <Camera size={26} strokeWidth={1.75} />
                      <span>Kamera belum aktif.</span>
                      <button
                        type="button"
                        className={styles.selectButton}
                        onClick={startCamera}
                      >
                        Aktifkan Kamera
                      </button>
                    </div>
                  )}
                </div>

                {cameraActive && (
                  <div className={styles.cameraActions}>
                    <button
                      type="button"
                      className={styles.captureButton}
                      onClick={captureFromCamera}
                      disabled={isProcessing}
                    >
                      <Aperture size={16} strokeWidth={1.75} />
                      <span>Ambil Foto & Pindai</span>
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryActionBtn}
                      onClick={() => handleSourceChange('upload')}
                    >
                      Batal
                    </button>
                  </div>
                )}
              </div>
            ) : previewItems.length === 0 ? (
              <>
                <div
                  className={`${styles.dropzone} ${
                    isDragging ? styles.dropzoneActive : ''
                  }`}
                  onClick={triggerPicker}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={onDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerPicker();
                    }
                  }}
                >
                  <span className={`${styles.corner} ${styles.cornerTL}`} />
                  <span className={`${styles.corner} ${styles.cornerTR}`} />
                  <span className={`${styles.corner} ${styles.cornerBL}`} />
                  <span className={`${styles.corner} ${styles.cornerBR}`} />

                  <div className={styles.dropzoneIcon}>
                    <Upload size={24} strokeWidth={1.75} />
                  </div>
                  <h2 className={styles.dropzoneTitle}>
                    {scanMode === 'single'
                      ? 'Seret 1 gambar ke sini atau pilih berkas'
                      : 'Seret hingga 10 gambar ke sini untuk Batch Scan'}
                  </h2>
                  <p className={styles.dropzoneSubtitle}>
                    {scanMode === 'single'
                      ? 'Menampilkan distribusi probabilitas 6 kelas beserta protokol daur ulang.'
                      : 'Memproses banyak gambar sekaligus melalui /api/classify-batch.'}
                  </p>
                  <button
                    type="button"
                    className={styles.selectButton}
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerPicker();
                    }}
                  >
                    {scanMode === 'single'
                      ? 'Pilih 1 Gambar'
                      : 'Pilih Beberapa Gambar'}
                  </button>
                </div>

                {/* One-Click Test Samples */}
                <div className={styles.quickSamplesBox}>
                  <div className={styles.quickSamplesHeader}>
                    <Sparkles size={14} strokeWidth={1.75} />
                    <span>Sampel Uji Cepat (Klik untuk langsung pindai)</span>
                  </div>
                  <div className={styles.quickSamplesGrid}>
                    {QUICK_SAMPLES.map((sample) => {
                      const SIcon = CATEGORY_ICONS[sample.code] || Recycle;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          className={styles.quickSampleBtn}
                          onClick={() => handleQuickSample(sample)}
                          disabled={isProcessing}
                        >
                          <img
                            src={sample.src}
                            alt={sample.label}
                            className={styles.quickSampleThumb}
                          />
                          <div className={styles.quickSampleMeta}>
                            <span className={styles.quickSampleLabel}>
                              {sample.label}
                            </span>
                            <span className={styles.quickSampleCode}>
                              <SIcon size={11} strokeWidth={1.75} />
                              {sample.code}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className={styles.previewWrapper}>
                <div className={styles.viewfinderFrame}>
                  <span className={`${styles.corner} ${styles.cornerTL}`} />
                  <span className={`${styles.corner} ${styles.cornerTR}`} />
                  <span className={`${styles.corner} ${styles.cornerBL}`} />
                  <span className={`${styles.corner} ${styles.cornerBR}`} />

                  {previewItems.length === 1 ? (
                    <img
                      src={previewItems[0].url}
                      alt={previewItems[0].name}
                      className={styles.previewImage}
                    />
                  ) : (
                    <div className={styles.batchPreviewGrid}>
                      {previewItems.map((item, idx) => (
                        <div key={idx} className={styles.batchThumb}>
                          <img src={item.url} alt={item.name} />
                          <span className={styles.batchThumbName}>
                            {item.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {isProcessing && (
                    <div className={styles.processingOverlay}>
                      <div className={styles.scanSweepLine} aria-hidden="true" />
                      <Loader2
                        size={28}
                        strokeWidth={1.75}
                        className={styles.spinner}
                      />
                      <span>Menjalankan inferensi ONNX...</span>
                    </div>
                  )}

                  {!isProcessing && (singleResult || batchResults) && (
                    <div className={styles.telemetryStrip}>
                      <span>224×224 RGB</span>
                      <span className={styles.telemetrySep}>|</span>
                      <span>NCHW Float32</span>
                      <span className={styles.telemetrySep}>|</span>
                      <span className={styles.telemetryLatency}>
                        {latencyMs !== null ? `${latencyMs} ms` : 'Done'}
                      </span>
                    </div>
                  )}
                </div>

                <div className={styles.fileBar}>
                  <div className={styles.fileInfo}>
                    <span className={styles.fileName}>
                      {previewItems.length === 1
                        ? previewItems[0].name
                        : `${previewItems.length} berkas dipilih`}
                    </span>
                    <span className={styles.fileSize}>
                      {previewItems.length === 1
                        ? formatBytes(previewItems[0].size)
                        : 'Batch Scan'}
                    </span>
                  </div>

                  <div className={styles.fileActions}>
                    <button
                      type="button"
                      className={styles.secondaryActionBtn}
                      onClick={triggerPicker}
                      disabled={isProcessing}
                    >
                      <RefreshCw size={14} strokeWidth={1.75} />
                      <span>Ganti Gambar</span>
                    </button>
                    <button
                      type="button"
                      className={styles.dangerActionBtn}
                      onClick={resetWorkspace}
                      disabled={isProcessing}
                    >
                      <Trash2 size={14} strokeWidth={1.75} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className={styles.errorBox} role="alert">
                <AlertCircle size={18} strokeWidth={1.75} />
                <div>
                  <div className={styles.errorTitle}>Gagal Memproses</div>
                  <p className={styles.errorText}>{error}</p>
                </div>
              </div>
            )}
          </section>

          {/* RIGHT PANEL: Analysis & Telemetry */}
          <section
            className={styles.panel}
            aria-label="Hasil Analisis dan Telemetry"
          >
            <div className={styles.panelHeader}>
              <div className={styles.panelTitleGroup}>
                <span className={styles.panelDot} />
                <span className={styles.panelTitle}>
                  Hasil Analisis & Telemetry
                </span>
              </div>
              <span className={styles.panelLimit}>
                {singleResult
                  ? 'Single Inference'
                  : batchResults
                    ? `Batch (${batchResults.length} item)`
                    : 'Standby'}
              </span>
            </div>

            {!singleResult && !batchResults && !isProcessing && (
              <div className={styles.bentoStack}>
                <div className={styles.bentoCard}>
                  <div className={styles.blockHeader}>
                    <span className={styles.blockIconWrap}>
                      <Layers size={15} strokeWidth={1.75} />
                    </span>
                    <h3>6 Kategori yang Didukung</h3>
                  </div>
                  <div className={styles.supportedGrid}>
                    {WASTE_CATEGORIES.map((cat) => {
                      const CatIcon = CATEGORY_ICONS[cat.code] || Recycle;
                      return (
                        <div key={cat.code} className={styles.supportedItem}>
                          <div className={styles.supportedLeft}>
                            <span className={styles.supportedIcon}>
                              <CatIcon size={14} strokeWidth={1.75} />
                            </span>
                            <span className={styles.supportedLabel}>
                              {cat.label}
                            </span>
                          </div>
                          <code className={styles.supportedCode}>{cat.code}</code>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className={styles.bentoCard}>
                  <div className={styles.blockHeader}>
                    <span className={styles.blockIconWrap}>
                      <Camera size={15} strokeWidth={1.75} />
                    </span>
                    <h3>Panduan Pengambilan Foto</h3>
                  </div>
                  <ul className={styles.captureTips}>
                    <li>
                      Gunakan pencahayaan yang merata agar tekstur material
                      terlihat jelas.
                    </li>
                    <li>
                      Fokuskan kamera pada satu objek dominan di tengah bingkai.
                    </li>
                    <li>
                      Hindari latar belakang yang terlalu ramai atau bayangan
                      keras.
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {isProcessing && (
              <div className={styles.loadingState}>
                <Loader2
                  size={24}
                  strokeWidth={1.75}
                  className={styles.spinner}
                />
                <p>Memproses tensor 224×224 RGB dan menghitung probabilitas...</p>
              </div>
            )}

            {singleResult && activeCategory && ActiveIcon && (
              <div className={styles.resultStack}>
                <div className={styles.predictionHeader}>
                  <div className={styles.predictionIdentity}>
                    <span className={styles.predictionIconWrap}>
                      <ActiveIcon size={24} strokeWidth={1.75} />
                    </span>
                    <div>
                      <span className={styles.predictionLabel}>
                        Prediksi Material Utama
                      </span>
                      <div className={styles.predictionTitleRow}>
                        <h2 className={styles.predictionTitle}>
                          {activeCategory.label}
                        </h2>
                        <code className={styles.predictionCode}>
                          {singleResult.code}
                        </code>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`${styles.confidenceBadge} ${
                      styles[
                        `confidence_${
                          getConfidenceTone(singleResult.confidencePct).tone
                        }`
                      ]
                    }`}
                  >
                    <span className={styles.confidenceValue}>
                      {singleResult.confidencePct.toFixed(1)}%
                    </span>
                    <span className={styles.confidenceText}>
                      {getConfidenceTone(singleResult.confidencePct).label}
                    </span>
                  </div>
                </div>

                <p className={styles.predictionDesc}>
                  {activeCategory.description}
                </p>

                <div className={styles.telemetryBlock}>
                  <div className={styles.telemetryHeaderRow}>
                    <h3 className={styles.telemetryTitle}>
                      Distribusi Probabilitas Softmax
                    </h3>
                    <span className={styles.telemetryTopBadge}>
                      Top-1: {singleResult.confidencePct.toFixed(1)}%
                    </span>
                  </div>
                  <div className={styles.probList}>
                    {Object.entries(singleResult.probabilities)
                      .sort((a, b) => b[1] - a[1])
                      .map(([cls, prob], index) => {
                        const pct = (prob * 100).toFixed(1);
                        const meta = WASTE_BY_CODE[cls];
                        const RowIcon = CATEGORY_ICONS[cls] || Recycle;
                        const isTop = index === 0;
                        return (
                          <div key={cls} className={styles.probRow}>
                            <div className={styles.probLabelGroup}>
                              <span
                                className={`${styles.probRowIcon} ${
                                  isTop ? styles.probRowIconTop : ''
                                }`}
                              >
                                <RowIcon size={13} strokeWidth={1.75} />
                              </span>
                              <span className={styles.probName}>
                                {meta?.label || cls}
                              </span>
                              <code className={styles.probCode}>{cls}</code>
                            </div>
                            <div className={styles.probTrack}>
                              <div
                                className={`${styles.probFill} ${
                                  isTop ? styles.probFillPrimary : ''
                                }`}
                                style={{ width: `${pct}%` }}
                              >
                                {isTop && <span className={styles.probMarker} />}
                              </div>
                            </div>
                            <span
                              className={`${styles.probValue} ${
                                isTop ? styles.probValueTop : ''
                              }`}
                            >
                              {pct}%
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>

                <div className={styles.protocolBlock}>
                  <div className={styles.blockHeader}>
                    <span className={styles.blockIconWrap}>
                      <CheckCircle2 size={15} strokeWidth={1.75} />
                    </span>
                    <h3>Panduan Pengelolaan & Daur Ulang</h3>
                  </div>
                  <ul className={styles.protocolList}>
                    {activeCategory.protocol.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {batchResults && (
              <div className={styles.batchPanel}>
                <div className={styles.batchExportBar}>
                  <span className={styles.batchSummaryText}>
                    {batchResults.filter((r) => r.success).length}/
                    {batchResults.length} citra berhasil dipindai
                  </span>
                  <div className={styles.exportActions}>
                    <button
                      type="button"
                      className={styles.exportBtn}
                      onClick={downloadBatchCSV}
                    >
                      <Download size={13} strokeWidth={1.75} />
                      <span>Unduh CSV</span>
                    </button>
                    <button
                      type="button"
                      className={styles.exportBtn}
                      onClick={downloadBatchJSON}
                    >
                      <Download size={13} strokeWidth={1.75} />
                      <span>Unduh JSON</span>
                    </button>
                  </div>
                </div>

                <div className={styles.batchResultsList}>
                  {batchResults.map((item, idx) => {
                    const meta = item.class ? WASTE_BY_CODE[item.class] : null;
                    const BatchIcon = item.class
                      ? CATEGORY_ICONS[item.class] || Recycle
                      : AlertCircle;
                    return (
                      <div key={idx} className={styles.batchResultCard}>
                        <div className={styles.batchResultTop}>
                          <span className={styles.batchFileName}>
                            {item.filename}
                          </span>
                          {item.success ? (
                            <span className={styles.batchConfidence}>
                              {(item.confidence * 100).toFixed(1)}%
                            </span>
                          ) : (
                            <span className={styles.batchError}>Error</span>
                          )}
                        </div>
                        {item.success ? (
                          <div className={styles.batchResultBody}>
                            <div className={styles.batchClassRow}>
                              <span className={styles.batchIcon}>
                                <BatchIcon size={14} strokeWidth={1.75} />
                              </span>
                              <strong>{meta?.label || item.class}</strong>
                              <code className={styles.probCode}>
                                {item.class}
                              </code>
                            </div>
                            {meta && (
                              <p className={styles.batchHandling}>
                                {meta.handling}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className={styles.errorText}>{item.error}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
