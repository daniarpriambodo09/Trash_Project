'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Upload,
  RefreshCw,
  Trash2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  XCircle,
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
  Sparkles,
  ScanLine,
  Radio,
  Leaf,
  History,
  Clock,
  ClipboardPaste,
  Sliders,
  BarChart3,
  Scale,
  MapPin,
  Tag,
  Copy,
  Check,
  Plus,
  Cpu,
  MessageSquare,
  StopCircle,
  Play,
  Info,
} from 'lucide-react';
import Navbar from './Navbar';
import PrintableBinLabelModal from './PrintableBinLabelModal';
import {
  WASTE_PROTOCOLS,
  WASTE_PROTOCOLS_BY_CODE,
  MODEL_PROFILES,
} from '../lib/wasteProtocols';
import styles from '../styles/ClassificationPage.module.css';

const MAX_FILE_SIZE = 4 * 1024 * 1024;
const MAX_BATCH_FILES = 10;
const HISTORY_STORAGE_KEY = 'ecoscan_scan_history';
const MAX_HISTORY_ITEMS = 8;

const CATEGORY_ICONS = {
  plastic: Recycle,
  paper: FileText,
  cardboard: Package,
  glass: Wine,
  metal: Wrench,
  trash: Trash2,
};

const WEIGHT_PRESETS = [
  { label: '250g', value: 250, unit: 'g' },
  { label: '500g', value: 500, unit: 'g' },
  { label: '1kg', value: 1, unit: 'kg' },
  { label: '5kg', value: 5, unit: 'kg' },
];

export default function ClassificationPage() {
  const searchParams = useSearchParams();

  const [activeMode, setActiveMode] = useState('single'); // 'single' | 'batch' | 'camera'
  const [previewItems, setPreviewItems] = useState([]);
  const [originalDims, setOriginalDims] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [singleResult, setSingleResult] = useState(null);
  const [batchResults, setBatchResults] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [error, setError] = useState(null);

  const [confidenceThreshold, setConfidenceThreshold] = useState(65);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraFallbackMode, setCameraFallbackMode] = useState(false);
  const [autoScan, setAutoScan] = useState(false);

  const [scanHistory, setScanHistory] = useState([]);

  // Deposit Calculator & Session Deposit List
  const [weightInput, setWeightInput] = useState(1);
  const [weightUnit, setWeightUnit] = useState('kg'); // 'g' | 'kg'
  const [batchCalcCode, setBatchCalcCode] = useState('plastic');
  const [depositList, setDepositList] = useState([]); // [{ id, code, label, weightKg, valueIdr, co2 }]
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Printable Bin Label Modal & Model Architecture Selector
  const [labelModalOpen, setLabelModalOpen] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState('resnet18');
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [activeQaIndex, setActiveQaIndex] = useState(null);

  const fileInputRef = useRef(null);
  const nativeCameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const previewUrlsRef = useRef([]);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setScanHistory(parsed.slice(0, MAX_HISTORY_ITEMS));
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  const appendHistoryEntries = useCallback((entries) => {
    setScanHistory((prev) => {
      const next = [...entries, ...prev].slice(0, MAX_HISTORY_ITEMS);
      try {
        window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const clearHistory = () => {
    setScanHistory([]);
    setDepositList([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const formatTimeLabel = () =>
    new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

  const revokePreviews = useCallback(() => {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = [];
  }, []);

  const stopCameraStream = useCallback(() => {
    setAutoScan(false);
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

  const startCamera = useCallback(async () => {
    setError(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraFallbackMode(true);
      setCameraActive(false);
      return;
    }
    setCameraFallbackMode(false);
    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch {
      setCameraFallbackMode(true);
      setCameraActive(false);
    } finally {
      setCameraLoading(false);
    }
  }, []);

  useEffect(() => {
    const modeParam = searchParams.get('mode');
    const sourceParam = searchParams.get('source');
    if (modeParam === 'batch') {
      setActiveMode('batch');
    } else if (sourceParam === 'camera' || modeParam === 'camera') {
      setActiveMode('camera');
      startCamera();
    }
  }, [searchParams, startCamera]);

  useEffect(() => {
    return () => {
      stopCameraStream();
      revokePreviews();
    };
  }, [stopCameraStream, revokePreviews]);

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

  const resetWorkspace = useCallback(() => {
    revokePreviews();
    setPreviewItems([]);
    setOriginalDims(null);
    setSingleResult(null);
    setBatchResults(null);
    setLatencyMs(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (nativeCameraInputRef.current) nativeCameraInputRef.current.value = '';
  }, [revokePreviews]);

  const handleModeSwitch = (nextMode) => {
    if (nextMode === activeMode) return;
    if (activeMode === 'camera') {
      stopCameraStream();
    }
    resetWorkspace();
    setCameraFallbackMode(false);
    setActiveMode(nextMode);
    if (nextMode === 'camera') {
      startCamera();
    }
  };

  const runSingleClassification = useCallback(
    async (file, sourceLabel = null) => {
      isProcessingRef.current = true;
      setIsProcessing(true);
      const t0 = performance.now();
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('model', selectedModelId);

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

        const elapsed = Math.round(performance.now() - t0);
        const confidencePct = data.confidence * 100;

        setLatencyMs(elapsed);
        setBatchResults(null);
        setActiveQaIndex(null);
        setSingleResult({
          code: data.class,
          confidencePct,
          probabilities: data.probabilities,
          modelActive: data.model_active || 'resnet18',
          fallbackUsed: Boolean(data.fallback_used),
        });

        appendHistoryEntries([
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            source: sourceLabel || file.name,
            predictedClass: data.class,
            confidencePct: Number(confidencePct.toFixed(1)),
            probabilities: data.probabilities,
            time: formatTimeLabel(),
          },
        ]);
      } catch (err) {
        setError(err.message || 'Gagal mengklasifikasi gambar.');
      } finally {
        isProcessingRef.current = false;
        setIsProcessing(false);
      }
    },
    [appendHistoryEntries, selectedModelId]
  );

  const runBatchClassification = useCallback(
    async (files) => {
      isProcessingRef.current = true;
      setIsProcessing(true);
      const t0 = performance.now();
      try {
        const formData = new FormData();
        formData.append('model', selectedModelId);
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
        setSingleResult(null);
        setBatchResults(data.results);

        const firstValid = data.results.find((r) => r.success && r.class);
        if (firstValid) {
          setBatchCalcCode(firstValid.class);
        }

        const timeLabel = formatTimeLabel();
        const historyEntries = data.results
          .filter((r) => r.success && r.class)
          .slice(0, MAX_HISTORY_ITEMS)
          .map((r, idx) => ({
            id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            source: r.filename,
            predictedClass: r.class,
            confidencePct: Number((r.confidence * 100).toFixed(1)),
            time: timeLabel,
          }));
        if (historyEntries.length > 0) {
          appendHistoryEntries(historyEntries);
        }
      } catch (err) {
        setError(err.message || 'Gagal memproses batch gambar.');
      } finally {
        isProcessingRef.current = false;
        setIsProcessing(false);
      }
    },
    [appendHistoryEntries, selectedModelId]
  );

  const handleFiles = useCallback(
    async (fileList, forcedMode = null, customLabel = null) => {
      const files = Array.from(fileList || []);
      if (files.length === 0) return;

      const effectiveMode = forcedMode || activeMode;

      if (effectiveMode === 'single' && files.length > 1) {
        setError(
          'Mode Single Scan hanya menerima 1 gambar. Pindah ke Batch Audit (≤10) untuk banyak gambar.'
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
      setOriginalDims(null);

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

      if (effectiveMode === 'batch') {
        await runBatchClassification(files);
      } else {
        await runSingleClassification(files[0], customLabel);
      }
    },
    [activeMode, revokePreviews, runBatchClassification, runSingleClassification]
  );

  // Global Clipboard Paste Listener (Ctrl+V)
  useEffect(() => {
    const onPaste = (e) => {
      if (isProcessingRef.current) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            if (activeMode === 'camera') {
              stopCameraStream();
            }
            setActiveMode('single');
            const pastedFile = new File(
              [blob],
              `clipboard-${Date.now()}.png`,
              { type: blob.type || 'image/png' }
            );
            handleFiles([pastedFile], 'single', 'Clipboard (Ctrl+V)');
          }
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [activeMode, stopCameraStream, handleFiles]);

  const captureAndClassify = useCallback(() => {
    if (!videoRef.current || !cameraActive || isProcessingRef.current) return;
    const video = videoRef.current;
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    if (width === 0 || height === 0) return;

    setOriginalDims({ width, height });

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        const file = new File([blob], `camera-frame-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        setError(null);
        await runSingleClassification(file, 'Live Camera');
      },
      'image/jpeg',
      0.9
    );
  }, [cameraActive, runSingleClassification]);

  useEffect(() => {
    if (activeMode !== 'camera' || !cameraActive || !autoScan) return;
    const intervalId = setInterval(() => {
      captureAndClassify();
    }, 2500);
    return () => clearInterval(intervalId);
  }, [activeMode, cameraActive, autoScan, captureAndClassify]);

  const handleQuickSample = async (sample) => {
    if (isProcessing) return;
    setError(null);
    try {
      const res = await fetch(sample.image);
      if (!res.ok) throw new Error('Gagal memuat sampel gambar.');
      const blob = await res.blob();
      const file = new File([blob], `sample-${sample.code}.jpg`, {
        type: blob.type || 'image/jpeg',
      });
      await handleFiles([file], 'single');
    } catch (err) {
      setError(err.message || 'Gagal menjalankan sampel uji cepat.');
    }
  };

  const handleHistoryClick = (entry) => {
    if (!entry.probabilities) return;
    setBatchResults(null);
    setSingleResult({
      code: entry.predictedClass,
      confidencePct: entry.confidencePct,
      probabilities: entry.probabilities,
    });
  };

  const batchComposition = useMemo(() => {
    if (!batchResults) return [];
    const successful = batchResults.filter((r) => r.success && r.class);
    const totalSuccess = successful.length;
    if (totalSuccess === 0) return [];

    const counts = {};
    for (const item of successful) {
      counts[item.class] = (counts[item.class] || 0) + 1;
    }

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([code, count]) => ({
        code,
        count,
        pct: ((count / totalSuccess) * 100).toFixed(1),
        meta: WASTE_PROTOCOLS_BY_CODE[code],
      }));
  }, [batchResults]);

  // Deposit Calculator target code (single result or selected batch material)
  const calcTargetCode = singleResult
    ? singleResult.code
    : batchResults
      ? batchCalcCode
      : null;
  const calcProto = calcTargetCode
    ? WASTE_PROTOCOLS_BY_CODE[calcTargetCode]
    : null;
  const weightInKg =
    weightUnit === 'g'
      ? Math.max(0, Number(weightInput) || 0) / 1000
      : Math.max(0, Number(weightInput) || 0);
  const calcValueIdr = calcProto
    ? Math.round(calcProto.valuePerKgIdr * weightInKg)
    : 0;
  const calcCo2Saved = calcProto
    ? calcProto.co2SavedPerKg * weightInKg
    : 0;

  const handleAddDeposit = () => {
    if (!calcProto || weightInKg <= 0) return;
    setDepositList((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        code: calcProto.code,
        label: calcProto.label,
        weightKg: Number(weightInKg.toFixed(3)),
        valueIdr: calcValueIdr,
        co2: Number(calcCo2Saved.toFixed(3)),
      },
      ...prev,
    ]);
  };

  // Cumulative Session Accumulation (Scan History + Deposit List)
  const sessionStats = useMemo(() => {
    const total = scanHistory.length;
    const freq = {};
    let historyCo2Sum = 0;
    for (const item of scanHistory) {
      freq[item.predictedClass] = (freq[item.predictedClass] || 0) + 1;
      const proto = WASTE_PROTOCOLS_BY_CODE[item.predictedClass];
      if (proto) historyCo2Sum += proto.co2SavedPerKg;
    }
    const topCode = Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0];
    const depositIdrSum = depositList.reduce((acc, d) => acc + d.valueIdr, 0);
    const depositCo2Sum = depositList.reduce((acc, d) => acc + d.co2, 0);

    return {
      total,
      topLabel: WASTE_PROTOCOLS_BY_CODE[topCode]?.label || topCode || '—',
      totalIdr: depositIdrSum,
      totalCo2: (depositList.length > 0 ? depositCo2Sum : historyCo2Sum).toFixed(
        2
      ),
      depositCount: depositList.length,
    };
  }, [scanHistory, depositList]);

  const handleCopySummary = async () => {
    const lines = [
      '=== LAPORAN AUDIT SESI ECOSCAN ===',
      `Waktu: ${new Date().toLocaleString('id-ID')}`,
      `Total Item Dipindai: ${sessionStats.total}`,
      `Material Dominan: ${sessionStats.topLabel}`,
      `Daftar Setoran Tercatat: ${sessionStats.depositCount} entri`,
      `Estimasi Nilai Setoran: Rp ${sessionStats.totalIdr.toLocaleString('id-ID')}`,
      `Estimasi Penghematan CO2e: ${sessionStats.totalCo2} kg CO2e`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setError('Gagal menyalin ringkasan ke clipboard.');
    }
  };

  const handleDownloadAuditCardPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 520;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dark-obsidian card background
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(39, 39, 42, 0.5)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Outer border
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

    // Header
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 16px Consolas, monospace';
    ctx.fillText('ECOSCAN • LAPORAN AUDIT MATERIAL SESI', 52, 74);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Inter, Segoe UI, sans-serif';
    ctx.fillText('Ringkasan Akumulasi Pemilahan', 52, 122);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '16px Consolas, monospace';
    ctx.fillText(
      `Generated: ${new Date().toLocaleString('id-ID')}`,
      52,
      154
    );

    // 4 Metric Boxes (2x2)
    const metrics = [
      { label: 'TOTAL ITEM DIPINDAI', val: `${sessionStats.total} Item` },
      { label: 'MATERIAL DOMINAN', val: sessionStats.topLabel },
      {
        label: 'ESTIMASI SETORAN BANK SAMPAH',
        val: `Rp ${sessionStats.totalIdr.toLocaleString('id-ID')}`,
      },
      {
        label: 'ESTIMASI PENGHEMATAN CO2e',
        val: `${sessionStats.totalCo2} kg CO2e`,
      },
    ];

    metrics.forEach((m, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 52 + col * 436;
      const by = 192 + row * 124;
      const bw = 420;
      const bh = 104;

      ctx.fillStyle = '#18181b';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = i >= 2 ? '#16a34a' : '#27272a';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);

      ctx.fillStyle = '#a1a1aa';
      ctx.font = '600 14px Consolas, monospace';
      ctx.fillText(m.label, bx + 20, by + 34);

      ctx.fillStyle = i >= 2 ? '#4ade80' : '#ffffff';
      ctx.font = 'bold 28px Inter, Segoe UI, sans-serif';
      ctx.fillText(m.val, bx + 20, by + 76);
    });

    // Footer
    ctx.fillStyle = '#71717a';
    ctx.font = '14px Consolas, monospace';
    ctx.fillText(
      'ResNet18 ONNX Runtime • Next.js Serverless Waste Audit',
      52,
      canvas.height - 36
    );

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ecoscan-audit-card-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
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
    const header =
      'filename,class,label,confidence_pct,co2_saved_per_kg,value_idr_per_kg,status,error';
    const rows = batchResults.map((item) => {
      const meta = item.class ? WASTE_PROTOCOLS_BY_CODE[item.class] : null;
      const conf = item.success ? (item.confidence * 100).toFixed(2) : '';
      const co2 = meta ? meta.co2SavedPerKg : '';
      const idr = meta ? meta.valuePerKgIdr : '';
      const safeName = `"${String(item.filename || '').replace(/"/g, '""')}"`;
      const safeErr = `"${String(item.error || '').replace(/"/g, '""')}"`;
      return `${safeName},${item.class || ''},${meta?.label || ''},${conf},${co2},${idr},${
        item.success ? 'success' : 'failed'
      },${safeErr}`;
    });
    triggerDownload(
      [header, ...rows].join('\n'),
      `ecoscan-laporan-audit-${Date.now()}.csv`,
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
          composition: batchComposition.map(({ code, count, pct }) => ({
            class: code,
            count,
            percentage: Number(pct),
          })),
          results: batchResults,
        },
        null,
        2
      ),
      `ecoscan-laporan-audit-${Date.now()}.json`,
      'application/json'
    );
  };

  const triggerPicker = () => fileInputRef.current?.click();

  const onFileChange = (e) => {
    if (e.target.files?.length) {
      handleFiles(e.target.files);
    }
  };

  const onNativeCameraChange = (e) => {
    if (e.target.files?.length) {
      handleFiles(e.target.files, 'single', 'Kamera Perangkat');
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const activeCategory = singleResult
    ? WASTE_PROTOCOLS_BY_CODE[singleResult.code]
    : null;
  const ActiveIcon = singleResult
    ? CATEGORY_ICONS[singleResult.code] || Recycle
    : null;
  const isBelowThreshold =
    singleResult && singleResult.confidencePct < confidenceThreshold;

  return (
    <div className={styles.pageShell}>
      <Navbar />

      <main className={styles.workspaceContainer}>
        {/* Studio Header & Mode Switcher */}
        <div className={styles.studioBar}>
          <div>
            <span className={styles.workspaceKicker}>
              Computer Vision Studio • Waste Audit Workspace
            </span>
            <h1 className={styles.workspaceTitle}>
              Studio Klasifikasi &amp; Audit Material
            </h1>
          </div>

          <div className={styles.studioRightActions}>
            <div className={styles.modelSelectorWrap}>
              <Cpu size={14} strokeWidth={1.75} />
              <select
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
                className={styles.modelSelector}
                aria-label="Pilih arsitektur model ONNX"
              >
                {MODEL_PROFILES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className={styles.labelToolBtn}
              onClick={() => setRoadmapOpen((prev) => !prev)}
            >
              <Info size={14} strokeWidth={1.75} />
              <span>Roadmap Model</span>
            </button>

            <button
              type="button"
              className={styles.labelToolBtn}
              onClick={() => setLabelModalOpen(true)}
            >
              <Tag size={14} strokeWidth={1.75} />
              <span>Cetak Label Pemilahan</span>
            </button>

            <div
              className={styles.modeSwitcher}
              role="tablist"
              aria-label="Pilih mode input studio"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'single'}
                className={`${styles.modeTab} ${
                  activeMode === 'single' ? styles.modeTabActive : ''
                }`}
                onClick={() => handleModeSwitch('single')}
              >
                <ScanLine size={15} strokeWidth={1.75} />
                <span>Single Scan</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'batch'}
                className={`${styles.modeTab} ${
                  activeMode === 'batch' ? styles.modeTabActive : ''
                }`}
                onClick={() => handleModeSwitch('batch')}
              >
                <Layers size={15} strokeWidth={1.75} />
                <span>Batch Audit (≤10)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeMode === 'camera'}
                className={`${styles.modeTab} ${
                  activeMode === 'camera' ? styles.modeTabActive : ''
                }`}
                onClick={() => handleModeSwitch('camera')}
              >
                <Camera size={15} strokeWidth={1.75} />
                <span>Kamera Perangkat</span>
              </button>
            </div>
          </div>
        </div>

        {/* Model Architecture & Expansion Roadmap Drawer */}
        {roadmapOpen && (
          <div className={styles.roadmapDrawer}>
            <div className={styles.roadmapDrawerHead}>
              <div>
                <span className={styles.workspaceKicker}>
                  Arsitektur Model Aktif &amp; Roadmap Ekspansi
                </span>
                <p className={styles.roadmapDrawerSub}>
                  Tambahkan file <code>.onnx</code> baru ke folder{' '}
                  <code>frontend/models/</code> untuk mengaktifkan arsitektur
                  tambahan atau klasifikasi sub-jenis plastik (PET, HDPE, PP),
                  sampah organik, dan limbah B3/E-Waste.
                </p>
              </div>
              <button
                type="button"
                className={styles.secondaryActionBtn}
                onClick={() => setRoadmapOpen(false)}
              >
                Tutup
              </button>
            </div>
            <div className={styles.roadmapCardsGrid}>
              {MODEL_PROFILES.map((m) => (
                <div
                  key={m.id}
                  className={`${styles.roadmapCard} ${
                    selectedModelId === m.id ? styles.roadmapCardActive : ''
                  }`}
                >
                  <div className={styles.roadmapCardTop}>
                    <strong>{m.shortName}</strong>
                    <code>{m.onnxFile}</code>
                  </div>
                  <div className={styles.roadmapSpec}>{m.spec}</div>
                  <p className={styles.roadmapDesc}>{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={styles.splitGrid}>
          {/* LEFT PANEL: Input, Quick Samples & Preprocessing Controls */}
          <section className={styles.panel} aria-label="Input dan Viewfinder">
            <div className={styles.panelHeader}>
              <div className={styles.panelTitleGroup}>
                <span className={styles.panelDot} />
                <span className={styles.panelTitle}>
                  {activeMode === 'single'
                    ? 'Single Scan & Clipboard (Ctrl+V)'
                    : activeMode === 'batch'
                      ? 'Batch Audit (Maks. 10 Gambar)'
                      : 'Kamera Perangkat'}
                </span>
              </div>
              <span className={styles.panelLimit}>
                {activeMode === 'camera'
                  ? '/api/classify'
                  : 'Maks. 4MB (JPG/PNG)'}
              </span>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/jpg,image/webp"
              multiple={activeMode === 'batch'}
              onChange={onFileChange}
              hidden
            />

            <input
              type="file"
              ref={nativeCameraInputRef}
              accept="image/*"
              capture="environment"
              onChange={onNativeCameraChange}
              hidden
            />

            {activeMode === 'camera' ? (
              <div className={styles.previewWrapper}>
                {cameraFallbackMode && previewItems.length === 0 ? (
                  <div className={styles.cameraFallbackCard}>
                    <div className={styles.dropzoneIcon}>
                      <Camera size={24} strokeWidth={1.75} />
                    </div>
                    <h2 className={styles.dropzoneTitle}>
                      Gunakan Kamera Bawaan Perangkat
                    </h2>
                    <p className={styles.dropzoneSubtitle}>
                      Live stream kamera membutuhkan koneksi aman HTTPS atau
                      localhost. Anda tetap dapat memindai langsung dengan
                      tombol di bawah ini.
                    </p>
                    <button
                      type="button"
                      className={styles.selectButton}
                      onClick={() => nativeCameraInputRef.current?.click()}
                    >
                      <Camera size={15} strokeWidth={1.75} />
                      <span>Ambil Foto via Kamera Bawaan</span>
                    </button>
                  </div>
                ) : cameraFallbackMode && previewItems.length > 0 ? (
                  <>
                    <div className={styles.viewfinderFrame}>
                      <span className={`${styles.corner} ${styles.cornerTL}`} />
                      <span className={`${styles.corner} ${styles.cornerTR}`} />
                      <span className={`${styles.corner} ${styles.cornerBL}`} />
                      <span className={`${styles.corner} ${styles.cornerBR}`} />
                      <img
                        src={previewItems[0].url}
                        alt={previewItems[0].name}
                        className={styles.previewImage}
                        onLoad={(e) =>
                          setOriginalDims({
                            width: e.currentTarget.naturalWidth,
                            height: e.currentTarget.naturalHeight,
                          })
                        }
                      />
                      {isProcessing && (
                        <div className={styles.processingOverlay}>
                          <div className={styles.scanSweepLine} />
                          <Loader2
                            size={26}
                            strokeWidth={1.75}
                            className={styles.spinner}
                          />
                          <span>Menjalankan inferensi ONNX...</span>
                        </div>
                      )}
                    </div>
                    <div className={styles.fileActions}>
                      <button
                        type="button"
                        className={styles.selectButton}
                        onClick={() => nativeCameraInputRef.current?.click()}
                      >
                        <Camera size={14} strokeWidth={1.75} />
                        <span>Ambil Foto Ulang</span>
                      </button>
                      <button
                        type="button"
                        className={styles.dangerActionBtn}
                        onClick={resetWorkspace}
                      >
                        <Trash2 size={14} strokeWidth={1.75} />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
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
                          <span>Kamera sedang dijeda.</span>
                          <button
                            type="button"
                            className={styles.selectButton}
                            onClick={startCamera}
                          >
                            <Play size={14} strokeWidth={1.75} />
                            <span>Mulai Kamera</span>
                          </button>
                        </div>
                      )}

                      {isProcessing && (
                        <div className={styles.processingBadge}>
                          <Loader2
                            size={14}
                            strokeWidth={1.75}
                            className={styles.spinner}
                          />
                          <span>Memindai frame...</span>
                        </div>
                      )}

                      {cameraActive && (
                        <div className={styles.telemetryStrip}>
                          <span>
                            {originalDims
                              ? `${originalDims.width}×${originalDims.height} → 224×224`
                              : '224×224 RGB'}
                          </span>
                          <span className={styles.telemetrySep}>|</span>
                          <span>NCHW Float32</span>
                          <span className={styles.telemetrySep}>|</span>
                          <span className={styles.telemetryLatency}>
                            {latencyMs !== null ? `${latencyMs} ms` : 'Standby'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className={styles.cameraControlBar}>
                      {cameraActive ? (
                        <>
                          <button
                            type="button"
                            className={styles.captureButton}
                            onClick={captureAndClassify}
                            disabled={isProcessing}
                          >
                            <Aperture size={16} strokeWidth={1.75} />
                            <span>Jepret &amp; Klasifikasi</span>
                          </button>

                          <button
                            type="button"
                            className={`${styles.autoScanToggle} ${
                              autoScan ? styles.autoScanActive : ''
                            }`}
                            onClick={() => setAutoScan((prev) => !prev)}
                            aria-pressed={autoScan}
                          >
                            <Radio size={14} strokeWidth={1.75} />
                            <span>Auto-Scan (Interval 2.5 detik)</span>
                          </button>

                          <button
                            type="button"
                            className={styles.dangerActionBtn}
                            onClick={stopCameraStream}
                          >
                            <StopCircle size={14} strokeWidth={1.75} />
                            <span>Hentikan Kamera</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className={styles.captureButton}
                          onClick={startCamera}
                          disabled={cameraLoading}
                        >
                          <Play size={15} strokeWidth={1.75} />
                          <span>Mulai Kamera</span>
                        </button>
                      )}
                    </div>
                  </>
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
                    {activeMode === 'single'
                      ? 'Seret 1 gambar ke sini, pilih file, atau tekan Ctrl+V'
                      : 'Seret hingga 10 gambar ke sini untuk Batch Audit'}
                  </h2>
                  <p className={styles.dropzoneSubtitle}>
                    {activeMode === 'single'
                      ? 'Mendukung tempel langsung dari clipboard (Ctrl+V) dan format JPG/PNG maks. 4MB.'
                      : 'Pilih hingga 10 gambar sekaligus untuk ringkasan komposisi dan ekspor laporan CSV/JSON.'}
                  </p>
                  <div className={styles.dropzoneBtnRow}>
                    <button
                      type="button"
                      className={styles.selectButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerPicker();
                      }}
                    >
                      {activeMode === 'single'
                        ? 'Pilih 1 Gambar'
                        : 'Pilih Hingga 10 Gambar'}
                    </button>
                    {activeMode === 'single' && (
                      <span className={styles.pasteHintBadge}>
                        <ClipboardPaste size={13} strokeWidth={1.75} />
                        <span>Ctrl+V Ready</span>
                      </span>
                    )}
                  </div>
                </div>

                {activeMode === 'single' && (
                  <div className={styles.quickSamplesBox}>
                    <div className={styles.quickSamplesHeader}>
                      <Sparkles size={14} strokeWidth={1.75} />
                      <span>
                        6 Sampel Uji Cepat (Klik untuk langsung pindai)
                      </span>
                    </div>
                    <div className={styles.quickSamplesGrid}>
                      {WASTE_PROTOCOLS.map((sample) => {
                        const SIcon = CATEGORY_ICONS[sample.code] || Recycle;
                        return (
                          <button
                            key={sample.code}
                            type="button"
                            className={styles.quickSampleBtn}
                            onClick={() => handleQuickSample(sample)}
                            disabled={isProcessing}
                          >
                            <img
                              src={sample.image}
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
                )}
              </>
            ) : (
              <div className={styles.previewWrapper}>
                <div className={styles.viewfinderFrame}>
                  <span className={`${styles.corner} ${styles.cornerTL}`} />
                  <span className={`${styles.corner} ${styles.cornerTR}`} />
                  <span className={`${styles.corner} ${styles.cornerBL}`} />
                  <span className={`${styles.corner} ${styles.cornerBR}`} />

                  {previewItems.length === 1 && activeMode === 'single' ? (
                    <img
                      src={previewItems[0].url}
                      alt={previewItems[0].name}
                      className={styles.previewImage}
                      onLoad={(e) =>
                        setOriginalDims({
                          width: e.currentTarget.naturalWidth,
                          height: e.currentTarget.naturalHeight,
                        })
                      }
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
                      <span>
                        {originalDims
                          ? `${originalDims.width}×${originalDims.height} → 224×224`
                          : '224×224 RGB'}
                      </span>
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
                        : 'Batch Audit'}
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

            <div className={styles.thresholdControlCard}>
              <div className={styles.thresholdTopRow}>
                <div className={styles.thresholdLabelGroup}>
                  <Sliders size={14} strokeWidth={1.75} />
                  <span>Confidence Threshold Guard</span>
                </div>
                <code className={styles.thresholdValuePill}>
                  Min: {confidenceThreshold}%
                </code>
              </div>
              <input
                type="range"
                min={50}
                max={95}
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                className={styles.thresholdSlider}
                aria-label="Atur batas minimum confidence"
              />
              <div className={styles.thresholdScale}>
                <span>50% (Toleran)</span>
                <span>65% (Standar)</span>
                <span>95% (Ketat)</span>
              </div>
            </div>

            {error && (
              <div className={styles.errorBox} role="alert">
                <AlertCircle size={18} strokeWidth={1.75} />
                <div>
                  <div className={styles.errorTitle}>Terjadi Kendala</div>
                  <p className={styles.errorText}>{error}</p>
                </div>
              </div>
            )}
          </section>

          {/* RIGHT PANEL: Analysis, Deposit Calculator, Contamination Guide & Audit */}
          <section
            className={styles.panel}
            aria-label="Hasil Analisis dan Telemetry"
          >
            <div className={styles.panelHeader}>
              <div className={styles.panelTitleGroup}>
                <span className={styles.panelDot} />
                <span className={styles.panelTitle}>
                  Hasil Analisis, Setoran &amp; Audit Sesi
                </span>
              </div>
              <span className={styles.panelLimit}>
                {singleResult
                  ? latencyMs !== null
                    ? `${latencyMs} ms`
                    : 'Single Inference'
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
                    {WASTE_PROTOCOLS.map((cat) => {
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
                      Tekan <code>Ctrl+V</code> kapan saja untuk langsung
                      memindai gambar dari clipboard.
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {isProcessing && !singleResult && !batchResults && (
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
                {isBelowThreshold && (
                  <div className={styles.amberGuardBanner} role="status">
                    <AlertTriangle size={17} strokeWidth={1.75} />
                    <div>
                      <strong>
                        Ambigu / Perlu Cek Manual (Skor &lt;{' '}
                        {confidenceThreshold}%)
                      </strong>
                      <p>
                        Objek tampak ambigu atau tercampur. Pertimbangkan untuk
                        memotret ulang lebih dekat dengan pencahayaan lebih baik
                        atau klasifikasikan sebagai residu.
                      </p>
                    </div>
                  </div>
                )}

                <div className={styles.predictionHeader}>
                  <div className={styles.predictionIdentity}>
                    <span
                      className={styles.predictionIconWrap}
                      style={{
                        color: activeCategory.accent.text,
                        backgroundColor: activeCategory.accent.bg,
                        borderColor: activeCategory.accent.border,
                      }}
                    >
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

                  <div className={styles.badgeTelemetryGroup}>
                    <div
                      className={`${styles.confidenceBadge} ${
                        isBelowThreshold
                          ? styles.confidence_low
                          : styles.confidence_high
                      }`}
                    >
                      <span className={styles.confidenceValue}>
                        {singleResult.confidencePct.toFixed(1)}%
                      </span>
                      <span className={styles.confidenceText}>
                        {isBelowThreshold ? 'AMBIGU' : 'VALID'}
                      </span>
                    </div>
                    {latencyMs !== null && (
                      <span className={styles.latencyPill}>{latencyMs} ms</span>
                    )}
                  </div>
                </div>

                <p className={styles.predictionDesc}>
                  {activeCategory.description}
                </p>

                {/* Softmax Bars */}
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
                        const meta = WASTE_PROTOCOLS_BY_CODE[cls];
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

                {/* Protokol Pengelolaan Sampah */}
                <div className={styles.protocolBlock}>
                  <div className={styles.blockHeader}>
                    <span className={styles.blockIconWrap}>
                      <CheckCircle2 size={15} strokeWidth={1.75} />
                    </span>
                    <h3>Protokol Pengelolaan Sampah</h3>
                  </div>
                  <div className={styles.protocolMetaRow}>
                    <span>{activeCategory.binStandard}</span>
                  </div>
                  <ul className={styles.protocolList}>
                    {activeCategory.protocol.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>

                {/* Panduan Kontaminasi ("Boleh vs. Hindari") & Maps */}
                <div className={styles.contaminationBlock}>
                  <div className={styles.contaminationGrid}>
                    <div className={styles.contaminationColOk}>
                      <div className={styles.contaminationHeadOk}>
                        <CheckCircle2 size={14} strokeWidth={1.75} />
                        <span>Diterima Daur Ulang</span>
                      </div>
                      <ul className={styles.contaminationList}>
                        {activeCategory.acceptedItems.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className={styles.contaminationColNo}>
                      <div className={styles.contaminationHeadNo}>
                        <XCircle size={14} strokeWidth={1.75} />
                        <span>Hindari / Kontaminan</span>
                      </div>
                      <ul className={styles.contaminationList}>
                        {activeCategory.rejectedContaminants.map(
                          (item, idx) => (
                            <li key={idx}>{item}</li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className={styles.actionLinksRow}>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        activeCategory.mapsQuery
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.mapsActionBtn}
                    >
                      <MapPin size={14} strokeWidth={1.75} />
                      <span>Cari Bank Sampah / Drop-off Terdekat</span>
                    </a>
                    <button
                      type="button"
                      className={styles.inlineLabelBtn}
                      onClick={() => setLabelModalOpen(true)}
                    >
                      <Tag size={14} strokeWidth={1.75} />
                      <span>Cetak Label {activeCategory.label}</span>
                    </button>
                  </div>
                </div>

                {/* Smart Sorting Q&A Chips */}
                {activeCategory.quickQa && (
                  <div className={styles.qaBlock}>
                    <div className={styles.qaHeader}>
                      <MessageSquare size={14} strokeWidth={1.75} />
                      <span>Smart Sorting Q&amp;A ({activeCategory.label})</span>
                    </div>
                    <div className={styles.qaChipsRow}>
                      {activeCategory.quickQa.map((qa, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className={`${styles.qaChipBtn} ${
                            activeQaIndex === idx ? styles.qaChipActive : ''
                          }`}
                          onClick={() =>
                            setActiveQaIndex(activeQaIndex === idx ? null : idx)
                          }
                        >
                          {qa.question}
                        </button>
                      ))}
                    </div>
                    {activeQaIndex !== null &&
                      activeCategory.quickQa[activeQaIndex] && (
                        <div className={styles.qaAnswerCard}>
                          <p>{activeCategory.quickQa[activeQaIndex].answer}</p>
                        </div>
                      )}
                  </div>
                )}

                {singleResult.fallbackUsed && (
                  <div className={styles.fallbackNotice}>
                    <Info size={13} strokeWidth={1.75} />
                    <span>
                      Slot model <code>{selectedModelId}</code> belum memiliki
                      file <code>.onnx</code> di <code>frontend/models/</code> —
                      inferensi dijalankan otomatis via{' '}
                      <code>ResNet18 (waste_classifier.onnx)</code>.
                    </span>
                  </div>
                )}
              </div>
            )}

            {batchResults && (
              <div className={styles.batchPanel}>
                {batchComposition.length > 0 && (
                  <div className={styles.compositionCard}>
                    <div className={styles.compositionHeader}>
                      <span className={styles.compositionTitle}>
                        Ringkasan Komposisi Sampah
                      </span>
                      <span className={styles.compositionCount}>
                        {batchResults.filter((r) => r.success).length}/
                        {batchResults.length} valid
                      </span>
                    </div>
                    <div className={styles.compositionGrid}>
                      {batchComposition.map((entry) => (
                        <div key={entry.code} className={styles.compositionItem}>
                          <div className={styles.compositionLabelRow}>
                            <span>{entry.meta?.label || entry.code}</span>
                            <code>
                              {entry.count} ({entry.pct}%)
                            </code>
                          </div>
                          <div className={styles.compositionBarTrack}>
                            <div
                              className={styles.compositionBarFill}
                              style={{ width: `${entry.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className={styles.batchExportBar}>
                  <span className={styles.batchSummaryText}>
                    Laporan Audit Batch
                  </span>
                  <div className={styles.exportActions}>
                    <button
                      type="button"
                      className={styles.exportBtn}
                      onClick={downloadBatchCSV}
                    >
                      <Download size={13} strokeWidth={1.75} />
                      <span>Unduh Laporan CSV</span>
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
                    const meta = item.class
                      ? WASTE_PROTOCOLS_BY_CODE[item.class]
                      : null;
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

            {/* Estimasi Setoran Bank Sampah (Single & Batch) */}
            {(singleResult || batchResults) && calcProto && (
              <div className={styles.depositCalcCard}>
                <div className={styles.depositHeader}>
                  <div className={styles.blockHeader} style={{ marginBottom: 0 }}>
                    <span className={styles.blockIconWrap}>
                      <Scale size={15} strokeWidth={1.75} />
                    </span>
                    <h3>Estimasi Setoran Bank Sampah</h3>
                  </div>
                  {batchResults && batchComposition.length > 0 && (
                    <select
                      value={batchCalcCode}
                      onChange={(e) => setBatchCalcCode(e.target.value)}
                      className={styles.depositSelect}
                      aria-label="Pilih material batch untuk dihitung"
                    >
                      {batchComposition.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.meta?.label || c.code}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className={styles.presetRow}>
                  {WEIGHT_PRESETS.map((preset) => {
                    const isSelected =
                      Number(weightInput) === preset.value &&
                      weightUnit === preset.unit;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        className={`${styles.presetBtn} ${
                          isSelected ? styles.presetBtnActive : ''
                        }`}
                        onClick={() => {
                          setWeightInput(preset.value);
                          setWeightUnit(preset.unit);
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  })}

                  <div className={styles.customWeightWrap}>
                    <input
                      type="number"
                      min={0}
                      step={weightUnit === 'g' ? 50 : 0.25}
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      className={styles.weightInput}
                      aria-label="Berat material"
                    />
                    <select
                      value={weightUnit}
                      onChange={(e) => setWeightUnit(e.target.value)}
                      className={styles.unitSelect}
                      aria-label="Satuan berat"
                    >
                      <option value="g">g</option>
                      <option value="kg">kg</option>
                    </select>
                  </div>
                </div>

                <div className={styles.impactGrid}>
                  <div className={styles.impactMetric}>
                    <span className={styles.impactLabel}>
                      Estimasi Nilai Jual ({calcProto.label})
                    </span>
                    <span className={styles.impactValue}>
                      Rp {calcValueIdr.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className={styles.impactMetric}>
                    <span className={styles.impactLabel}>
                      Penghematan Emisi Karbon
                    </span>
                    <span className={styles.impactValue}>
                      {calcCo2Saved.toFixed(2)} kg CO2e
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className={styles.addDepositBtn}
                  onClick={handleAddDeposit}
                  disabled={weightInKg <= 0}
                >
                  <Plus size={15} strokeWidth={1.75} />
                  <span>
                    Tambahkan ke Daftar Setoran ({weightInKg.toFixed(2)} kg{' '}
                    {calcProto.label})
                  </span>
                </button>
              </div>
            )}

            {/* Akumulasi Audit Sesi, Ekspor PNG/Copy & Riwayat */}
            <div className={styles.historyBlock}>
              <div className={styles.sessionSummaryCard}>
                <div className={styles.sessionTopBar}>
                  <div className={styles.sessionSummaryHeader}>
                    <BarChart3 size={14} strokeWidth={1.75} />
                    <span>Akumulasi Audit Sesi</span>
                  </div>
                  <div className={styles.sessionExportBtns}>
                    <button
                      type="button"
                      className={styles.sessionActionBtn}
                      onClick={handleCopySummary}
                    >
                      {copiedSummary ? (
                        <Check size={12} strokeWidth={1.75} />
                      ) : (
                        <Copy size={12} strokeWidth={1.75} />
                      )}
                      <span>
                        {copiedSummary ? 'Tersalin' : 'Salin Ringkasan'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className={styles.sessionActionBtnPrimary}
                      onClick={handleDownloadAuditCardPng}
                    >
                      <Download size={12} strokeWidth={1.75} />
                      <span>Unduh Kartu Audit (PNG)</span>
                    </button>
                  </div>
                </div>

                <div className={styles.sessionStatsGrid}>
                  <div className={styles.sessionStatItem}>
                    <span>Total Item</span>
                    <strong>{sessionStats.total}</strong>
                  </div>
                  <div className={styles.sessionStatItem}>
                    <span>Dominan</span>
                    <strong>{sessionStats.topLabel}</strong>
                  </div>
                  <div className={styles.sessionStatItem}>
                    <span>Total Setoran</span>
                    <strong>
                      Rp {sessionStats.totalIdr.toLocaleString('id-ID')}
                    </strong>
                  </div>
                  <div className={styles.sessionStatItem}>
                    <span>Total CO2e</span>
                    <strong>{sessionStats.totalCo2} kg</strong>
                  </div>
                </div>
              </div>

              <div className={styles.historyHeader}>
                <div className={styles.historyTitleGroup}>
                  <History size={15} strokeWidth={1.75} />
                  <h3>Riwayat Pemindaian Terakhir</h3>
                </div>
                {scanHistory.length > 0 && (
                  <button
                    type="button"
                    className={styles.clearHistoryBtn}
                    onClick={clearHistory}
                  >
                    Bersihkan Riwayat
                  </button>
                )}
              </div>

              {scanHistory.length === 0 ? (
                <p className={styles.historyEmpty}>
                  Belum ada riwayat pemindaian pada sesi ini.
                </p>
              ) : (
                <ul className={styles.historyList}>
                  {scanHistory.map((item) => {
                    const meta = WASTE_PROTOCOLS_BY_CODE[item.predictedClass];
                    const clickable = Boolean(item.probabilities);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`${styles.historyItem} ${
                            clickable ? styles.historyItemClickable : ''
                          }`}
                          onClick={() => handleHistoryClick(item)}
                          disabled={!clickable}
                        >
                          <div className={styles.historyLeft}>
                            <span className={styles.historySource}>
                              {item.source}
                            </span>
                            <span className={styles.historyClass}>
                              {meta?.label || item.predictedClass}{' '}
                              <code>{item.predictedClass}</code>
                            </span>
                          </div>
                          <div className={styles.historyRight}>
                            <span className={styles.historyConf}>
                              {Number(item.confidencePct).toFixed(1)}%
                            </span>
                            <span className={styles.historyTime}>
                              <Clock size={11} strokeWidth={1.75} />
                              {item.time}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>
      </main>

      <PrintableBinLabelModal
        isOpen={labelModalOpen}
        onClose={() => setLabelModalOpen(false)}
        initialCode={singleResult?.code || 'plastic'}
      />
    </div>
  );
}
