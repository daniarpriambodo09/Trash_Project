'use client';

import React, { useState, useRef } from 'react';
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

export default function ClassificationPage() {
  const [previewItems, setPreviewItems] = useState([]); // [{ name, size, url }]
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [singleResult, setSingleResult] = useState(null);
  const [batchResults, setBatchResults] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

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

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    if (files.length > MAX_BATCH_FILES) {
      setError(`Maksimal ${MAX_BATCH_FILES} gambar per permintaan.`);
      return;
    }

    for (const file of files) {
      if (!file.type || !file.type.startsWith('image/')) {
        setError(`Format tidak didukung (${file.name}). Gunakan JPG, PNG, atau JPEG.`);
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(`Ukuran ${file.name} melebihi batas maksimal 4MB.`);
        return;
      }
    }

    setError(null);
    setSingleResult(null);
    setBatchResults(null);

    const previews = files.map((file) => ({
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file),
    }));
    setPreviewItems(previews);

    if (files.length === 1) {
      await runSingleClassification(files[0]);
    } else {
      await runBatchClassification(files);
    }
  };

  const runSingleClassification = async (file) => {
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/classify', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        throw new Error(data.detail || data.message || `HTTP Error ${response.status}`);
      }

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

      setBatchResults(data.results);
    } catch (err) {
      setError(err.message || 'Gagal memproses batch gambar.');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetWorkspace = () => {
    previewItems.forEach((item) => URL.revokeObjectURL(item.url));
    setPreviewItems([]);
    setSingleResult(null);
    setBatchResults(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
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
            <span>Single: /api/classify</span>
            <span>•</span>
            <span>Batch (≤10): /api/classify-batch</span>
          </div>
        </div>

        <div className={styles.splitGrid}>
          {/* LEFT PANEL: Input & Viewfinder */}
          <section className={styles.panel} aria-label="Input dan Viewfinder">
            <div className={styles.panelHeader}>
              <span className={styles.panelTitle}>Input & Viewfinder</span>
              <span className={styles.panelLimit}>
                Maksimal 4MB (JPG, PNG, JPEG)
              </span>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/jpg,image/webp"
              multiple
              onChange={onFileChange}
              hidden
            />

            {previewItems.length === 0 ? (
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
                  Seret gambar ke sini atau pilih berkas
                </h2>
                <p className={styles.dropzoneSubtitle}>
                  Mendukung unggahan 1 gambar untuk analisis penuh atau hingga 10
                  gambar sekaligus untuk pemindaian batch.
                </p>
                <button
                  type="button"
                  className={styles.selectButton}
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerPicker();
                  }}
                >
                  Pilih Gambar
                </button>
              </div>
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
                          <span className={styles.batchThumbName}>{item.name}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {isProcessing && (
                    <div className={styles.processingOverlay}>
                      <Loader2
                        size={28}
                        strokeWidth={1.75}
                        className={styles.spinner}
                      />
                      <span>Menjalankan inferensi ONNX...</span>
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
                        : 'Mode Batch'}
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
              <span className={styles.panelTitle}>Hasil Analisis & Telemetry</span>
              <span className={styles.panelLimit}>
                {singleResult
                  ? 'Single Inference'
                  : batchResults
                    ? `Batch (${batchResults.length} item)`
                    : 'Standby'}
              </span>
            </div>

            {!singleResult && !batchResults && !isProcessing && (
              <div className={styles.standbyState}>
                <div className={styles.infoBlock}>
                  <div className={styles.blockHeader}>
                    <Layers size={16} strokeWidth={1.75} />
                    <h3>6 Kategori yang Didukung</h3>
                  </div>
                  <div className={styles.supportedGrid}>
                    {WASTE_CATEGORIES.map((cat) => (
                      <div key={cat.code} className={styles.supportedItem}>
                        <span className={styles.supportedLabel}>{cat.label}</span>
                        <code className={styles.supportedCode}>{cat.code}</code>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={styles.infoBlock}>
                  <div className={styles.blockHeader}>
                    <Camera size={16} strokeWidth={1.75} />
                    <h3>Panduan Pengambilan Foto</h3>
                  </div>
                  <ul className={styles.captureTips}>
                    <li>Gunakan pencahayaan yang merata agar tekstur material terlihat jelas.</li>
                    <li>Fokuskan kamera pada satu objek dominan di tengah bingkai.</li>
                    <li>Hindari latar belakang yang terlalu ramai atau bayangan keras.</li>
                  </ul>
                </div>
              </div>
            )}

            {isProcessing && (
              <div className={styles.loadingState}>
                <Loader2 size={24} strokeWidth={1.75} className={styles.spinner} />
                <p>Memproses tensor 224×224 RGB dan menghitung probabilitas...</p>
              </div>
            )}

            {singleResult && activeCategory && ActiveIcon && (
              <div className={styles.resultStack}>
                {/* Primary Prediction */}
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

                {/* Probability Distribution */}
                <div className={styles.telemetryBlock}>
                  <h3 className={styles.telemetryTitle}>
                    Distribusi Probabilitas (6 Kelas)
                  </h3>
                  <div className={styles.probList}>
                    {Object.entries(singleResult.probabilities)
                      .sort((a, b) => b[1] - a[1])
                      .map(([cls, prob], index) => {
                        const pct = (prob * 100).toFixed(1);
                        const meta = WASTE_BY_CODE[cls];
                        return (
                          <div key={cls} className={styles.probRow}>
                            <div className={styles.probLabelGroup}>
                              <span className={styles.probName}>
                                {meta?.label || cls}
                              </span>
                              <code className={styles.probCode}>{cls}</code>
                            </div>
                            <div className={styles.probTrack}>
                              <div
                                className={`${styles.probFill} ${
                                  index === 0 ? styles.probFillPrimary : ''
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className={styles.probValue}>{pct}%</span>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Structured Recycling Protocol */}
                <div className={styles.protocolBlock}>
                  <div className={styles.blockHeader}>
                    <CheckCircle2 size={16} strokeWidth={1.75} />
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
              <div className={styles.batchResultsList}>
                {batchResults.map((item, idx) => {
                  const meta = item.class ? WASTE_BY_CODE[item.class] : null;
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
                            <strong>{meta?.label || item.class}</strong>
                            <code className={styles.probCode}>{item.class}</code>
                          </div>
                          {meta && (
                            <p className={styles.batchHandling}>{meta.handling}</p>
                          )}
                        </div>
                      ) : (
                        <p className={styles.errorText}>{item.error}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
