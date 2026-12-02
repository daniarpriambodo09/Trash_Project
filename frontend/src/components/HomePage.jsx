'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Cpu,
  Maximize2,
  Tags,
  ScanLine,
  Eye,
  EyeOff,
  Image as ImageIcon,
  SlidersHorizontal,
  CheckCircle2,
  Package,
  FileText,
  Recycle,
  Wine,
  Wrench,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import Navbar from './Navbar';
import { WASTE_CATEGORIES } from '../lib/wasteData';
import styles from '../styles/HomePage.module.css';

const HERO_DETECTIONS = [
  {
    id: 'plastic',
    label: 'plastic • 94.2%',
    style: { left: '11%', top: '37%', width: '34%', height: '49%' },
  },
  {
    id: 'cardboard',
    label: 'cardboard • 91.8%',
    style: { left: '46%', top: '34%', width: '38%', height: '47%' },
  },
  {
    id: 'metal',
    label: 'metal • 88.5%',
    style: { left: '71%', top: '9%', width: '17%', height: '35%' },
  },
];

const SAMPLE_INSPECTOR_ITEMS = [
  {
    id: 'plastic',
    tabLabel: 'Botol Plastik PET',
    image: '/samples/sample-plastic.jpg',
    predictedClass: 'plastic',
    labelId: 'Plastik',
    resolution: '1024×1024 → 224×224',
    tensorSpec: 'NCHW Float32',
    latency: '142 ms',
    probabilities: [
      { code: 'plastic', value: 0.942 },
      { code: 'glass', value: 0.031 },
      { code: 'metal', value: 0.014 },
      { code: 'paper', value: 0.007 },
      { code: 'cardboard', value: 0.004 },
      { code: 'trash', value: 0.002 },
    ],
  },
  {
    id: 'cardboard',
    tabLabel: 'Kardus Kemasan',
    image: '/samples/sample-cardboard.jpg',
    predictedClass: 'cardboard',
    labelId: 'Kardus',
    resolution: '800×600 → 224×224',
    tensorSpec: 'NCHW Float32',
    latency: '128 ms',
    probabilities: [
      { code: 'cardboard', value: 0.918 },
      { code: 'paper', value: 0.059 },
      { code: 'trash', value: 0.011 },
      { code: 'plastic', value: 0.006 },
      { code: 'metal', value: 0.004 },
      { code: 'glass', value: 0.002 },
    ],
  },
  {
    id: 'metal',
    tabLabel: 'Kaleng Aluminium',
    image: '/samples/sample-metal.jpg',
    predictedClass: 'metal',
    labelId: 'Logam',
    resolution: '1200×900 → 224×224',
    tensorSpec: 'NCHW Float32',
    latency: '136 ms',
    probabilities: [
      { code: 'metal', value: 0.964 },
      { code: 'plastic', value: 0.018 },
      { code: 'glass', value: 0.009 },
      { code: 'trash', value: 0.005 },
      { code: 'cardboard', value: 0.003 },
      { code: 'paper', value: 0.001 },
    ],
  },
  {
    id: 'glass',
    tabLabel: 'Botol Kaca',
    image: '/samples/sample-glass.jpg',
    predictedClass: 'glass',
    labelId: 'Kaca',
    resolution: '960×1280 → 224×224',
    tensorSpec: 'NCHW Float32',
    latency: '149 ms',
    probabilities: [
      { code: 'glass', value: 0.931 },
      { code: 'plastic', value: 0.044 },
      { code: 'metal', value: 0.012 },
      { code: 'trash', value: 0.007 },
      { code: 'paper', value: 0.004 },
      { code: 'cardboard', value: 0.002 },
    ],
  },
];

const PIPELINE_STAGES = [
  {
    step: '01',
    title: 'Akuisisi Citra',
    spec: 'JPG / PNG ≤ 4MB',
    desc: 'Unggah tunggal atau batch hingga 10 citra melalui FormData multipart.',
    icon: ImageIcon,
  },
  {
    step: '02',
    title: 'Preprocessing Sharp',
    spec: '224×224 RGB Tensor',
    desc: 'Resize bilinear, konversi sRGB, serta normalisasi kanal standar ImageNet.',
    icon: SlidersHorizontal,
  },
  {
    step: '03',
    title: 'Inferensi Serverless',
    spec: 'ResNet18 ONNX',
    desc: 'Eksekusi graf model ONNX langsung di Next.js API Route tanpa server eksternal.',
    icon: Cpu,
  },
  {
    step: '04',
    title: 'Output Softmax',
    spec: 'Protokol Daur Ulang',
    desc: 'Distribusi probabilitas 6 kelas beserta panduan penanganan material.',
    icon: CheckCircle2,
  },
];

const CATEGORY_ICONS = {
  plastic: Recycle,
  paper: FileText,
  cardboard: Package,
  glass: Wine,
  metal: Wrench,
  trash: Trash2,
};

export default function HomePage() {
  const [hudEnabled, setHudEnabled] = useState(true);
  const [activeSampleId, setActiveSampleId] = useState(
    SAMPLE_INSPECTOR_ITEMS[0].id
  );

  const activeSample =
    SAMPLE_INSPECTOR_ITEMS.find((item) => item.id === activeSampleId) ||
    SAMPLE_INSPECTOR_ITEMS[0];

  const topScorePct = (activeSample.probabilities[0].value * 100).toFixed(1);

  return (
    <div className={styles.pageShell}>
      <div className={styles.ambientGlowTopLeft} aria-hidden="true" />
      <div className={styles.ambientGlowHeroRight} aria-hidden="true" />

      <Navbar />

      <main>
        {/* Asymmetric 55/45 Hero Section */}
        <section className={styles.heroSection} id="home">
          <div className={styles.container}>
            <div className={styles.heroGrid}>
              {/* Left Column (55%): Editorial Copy & Specs */}
              <div className={styles.heroContent}>
                <div className={styles.techTag}>
                  ResNet18 ONNX • Next.js Serverless
                </div>
                <h1 className={styles.heroTitle}>
                  Klasifikasi Material Sampah Otomatis Berbasis Citra
                </h1>
                <p className={styles.heroDescription}>
                  Identifikasi 6 kategori material sampah secara presisi
                  menggunakan inferensi ONNX Runtime langsung di Next.js API
                  Routes untuk efisiensi pemilahan dan daur ulang.
                </p>

                <div className={styles.heroActions}>
                  <Link href="/classify" className={styles.primaryButton}>
                    <ScanLine size={16} strokeWidth={1.75} />
                    <span>Mulai Pindai</span>
                    <ArrowRight size={15} strokeWidth={1.75} />
                  </Link>
                  <a href="#arsitektur" className={styles.secondaryButton}>
                    <BookOpen size={16} strokeWidth={1.75} />
                    <span>Arsitektur Sistem</span>
                  </a>
                </div>

                <div className={styles.heroMeta}>
                  <div className={styles.metaItem}>
                    <span className={styles.metaIcon}>
                      <Cpu size={15} strokeWidth={1.75} />
                    </span>
                    <span className={styles.metaValue}>ResNet18 ONNX</span>
                    <span className={styles.metaLabel}>Arsitektur Model</span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaIcon}>
                      <Maximize2 size={15} strokeWidth={1.75} />
                    </span>
                    <span className={styles.metaValue}>224×224 RGB Tensor</span>
                    <span className={styles.metaLabel}>Dimensi Input</span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaIcon}>
                      <Tags size={15} strokeWidth={1.75} />
                    </span>
                    <span className={styles.metaValue}>6 Kelas Material</span>
                    <span className={styles.metaLabel}>Target Klasifikasi</span>
                  </div>
                </div>
              </div>

              {/* Right Column (45%): Computer Vision Sorting Frame */}
              <div className={styles.sortingFrameWrapper}>
                <div className={styles.inspectorGlow} aria-hidden="true" />
                <div className={styles.sortingFrame}>
                  <div className={styles.sortingViewport}>
                    <img
                      src="/images/hero-sorting.jpg"
                      alt="Pemilahan material daur ulang: botol plastik PET, kotak kardus, dan kaleng logam aluminium"
                      className={styles.sortingPhoto}
                    />

                    {hudEnabled && (
                      <div className={styles.hudOverlay} aria-hidden="true">
                        {HERO_DETECTIONS.map((det) => (
                          <div
                            key={det.id}
                            className={styles.hudBox}
                            style={det.style}
                          >
                            <span
                              className={`${styles.hudCorner} ${styles.hudCornerTL}`}
                            />
                            <span
                              className={`${styles.hudCorner} ${styles.hudCornerTR}`}
                            />
                            <span
                              className={`${styles.hudCorner} ${styles.hudCornerBL}`}
                            />
                            <span
                              className={`${styles.hudCorner} ${styles.hudCornerBR}`}
                            />
                            <span className={styles.hudTag}>{det.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className={styles.sortingStatusBar}>
                    <span className={styles.sortingCamMeta}>
                      CAM-01 • MULTI-MATERIAL STREAM • 224×224 TENSOR
                    </span>
                    <button
                      type="button"
                      className={`${styles.hudToggleBtn} ${
                        hudEnabled ? styles.hudToggleActive : ''
                      }`}
                      onClick={() => setHudEnabled((prev) => !prev)}
                      aria-pressed={hudEnabled}
                    >
                      {hudEnabled ? (
                        <Eye size={13} strokeWidth={1.75} />
                      ) : (
                        <EyeOff size={13} strokeWidth={1.75} />
                      )}
                      <span>Toggle HUD</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Sample Inspector Section */}
        <section className={styles.section} id="simulasi">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionKicker}>
                Interactive Sample Inspector
              </span>
              <h2 className={styles.sectionTitle}>
                Uji Simulasi Klasifikasi Per Material
              </h2>
              <p className={styles.sectionSubtitle}>
                Pilih sampel material di bawah ini untuk melihat pratinjau
                viewfinder serta distribusi probabilitas softmax yang dihasilkan
                oleh model.
              </p>
            </div>

            <div className={styles.stageCard}>
              <div className={styles.stageHeader}>
                <div className={styles.inspectorTitleGroup}>
                  <span className={styles.inspectorDot} />
                  <span className={styles.inspectorTitle}>
                    Interactive Sample Inspector
                  </span>
                </div>
                <span className={styles.inspectorBadge}>
                  LIVE CONTROL PANEL
                </span>
              </div>

              <div className={styles.stageGrid}>
                {/* Stage Left: Viewfinder + Bounding Box */}
                <div className={styles.viewfinderBox}>
                  <span className={`${styles.corner} ${styles.cornerTL}`} />
                  <span className={`${styles.corner} ${styles.cornerTR}`} />
                  <span className={`${styles.corner} ${styles.cornerBL}`} />
                  <span className={`${styles.corner} ${styles.cornerBR}`} />

                  <div className={styles.scanStatusPill}>
                    <span className={styles.scanStatusDot} />
                    <span>SCANNING PREVIEW</span>
                  </div>

                  <div className={styles.detectionViewport}>
                    <div className={styles.boundingBox}>
                      <div className={styles.boundingLabel}>
                        <span>{activeSample.predictedClass}</span>
                        <span>•</span>
                        <span>{topScorePct}%</span>
                      </div>
                      <img
                        src={activeSample.image}
                        alt={activeSample.tabLabel}
                        className={styles.samplePhoto}
                      />
                      <div className={styles.scanOverlay} aria-hidden="true" />
                      <div className={styles.scanLine} aria-hidden="true" />
                    </div>
                  </div>

                  <div className={styles.telemetryStrip}>
                    <span>{activeSample.resolution}</span>
                    <span className={styles.telemetrySep}>|</span>
                    <span>{activeSample.tensorSpec}</span>
                    <span className={styles.telemetrySep}>|</span>
                    <span className={styles.telemetryLatency}>
                      {activeSample.latency}
                    </span>
                  </div>
                </div>

                {/* Stage Right: Tabs + Softmax Telemetry */}
                <div className={styles.stageControls}>
                  <div>
                    <div className={styles.controlsLabel}>
                      Pilih Sampel Material
                    </div>
                    <div
                      className={styles.sampleTabs}
                      role="tablist"
                      aria-label="Pilih sampel material"
                    >
                      {SAMPLE_INSPECTOR_ITEMS.map((sample) => {
                        const TabIcon =
                          CATEGORY_ICONS[sample.predictedClass] || Recycle;
                        const isActive = sample.id === activeSampleId;
                        return (
                          <button
                            key={sample.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            className={`${styles.sampleTab} ${
                              isActive ? styles.sampleTabActive : ''
                            }`}
                            onClick={() => setActiveSampleId(sample.id)}
                          >
                            <span
                              className={`${styles.sampleTabIcon} ${
                                isActive ? styles.sampleTabIconActive : ''
                              }`}
                            >
                              <TabIcon size={14} strokeWidth={1.75} />
                            </span>
                            <span>{sample.tabLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={styles.softmaxPanel}>
                    <div className={styles.softmaxHeader}>
                      <span>Distribusi Probabilitas Softmax</span>
                      <span className={styles.softmaxTopScore}>
                        Top-1: {topScorePct}%
                      </span>
                    </div>

                    <div className={styles.softmaxList}>
                      {activeSample.probabilities.map((prob, index) => {
                        const pct = (prob.value * 100).toFixed(1);
                        const RowIcon = CATEGORY_ICONS[prob.code] || Recycle;
                        const isTop = index === 0;
                        return (
                          <div key={prob.code} className={styles.softmaxRow}>
                            <div className={styles.softmaxLabelGroup}>
                              <span
                                className={`${styles.softmaxRowIcon} ${
                                  isTop ? styles.softmaxRowIconTop : ''
                                }`}
                              >
                                <RowIcon size={13} strokeWidth={1.75} />
                              </span>
                              <span className={styles.softmaxCode}>
                                {prob.code}
                              </span>
                            </div>
                            <div className={styles.softmaxTrack}>
                              <div
                                className={`${styles.softmaxFill} ${
                                  isTop ? styles.softmaxFillTop : ''
                                }`}
                                style={{ width: `${pct}%` }}
                              >
                                {isTop && (
                                  <span className={styles.softmaxMarker} />
                                )}
                              </div>
                            </div>
                            <span
                              className={`${styles.softmaxPercent} ${
                                isTop ? styles.softmaxPercentTop : ''
                              }`}
                            >
                              {pct}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture & Inference Flow */}
        <section className={styles.section} id="arsitektur">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionKicker}>
                Arsitektur & Alur Inferensi
              </span>
              <h2 className={styles.sectionTitle}>
                Pipeline Pemrosesan Citra Serverless
              </h2>
              <p className={styles.sectionSubtitle}>
                Seluruh tahap mulai dari validasi berkas hingga klasifikasi
                dieksekusi secara terpadu di dalam Next.js API Route.
              </p>
            </div>

            <div className={styles.pipelineGrid}>
              {PIPELINE_STAGES.map((stage, idx) => {
                const Icon = stage.icon;
                return (
                  <div key={stage.step} className={styles.pipelineCard}>
                    <div className={styles.pipelineTop}>
                      <span className={styles.pipelineStep}>{stage.step}</span>
                      <span className={styles.pipelineIcon}>
                        <Icon size={18} strokeWidth={1.75} />
                      </span>
                    </div>
                    <h3 className={styles.pipelineTitle}>{stage.title}</h3>
                    <div className={styles.pipelineSpec}>{stage.spec}</div>
                    <p className={styles.pipelineDesc}>{stage.desc}</p>
                    {idx < PIPELINE_STAGES.length - 1 && (
                      <span className={styles.pipelineArrow} aria-hidden="true">
                        <ChevronRight size={16} strokeWidth={1.75} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6 Waste Categories Specification */}
        <section className={styles.section} id="kategori">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionKicker}>Spesifikasi Kelas</span>
              <h2 className={styles.sectionTitle}>
                6 Kategori Material yang Didukung
              </h2>
              <p className={styles.sectionSubtitle}>
                Setiap hasil prediksi dipetakan ke protokol penanganan material
                untuk mengurangi kontaminasi pada alur daur ulang.
              </p>
            </div>

            <div className={styles.categoryGrid}>
              {WASTE_CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.code] || Recycle;
                return (
                  <article key={cat.code} className={styles.categoryCard}>
                    <div className={styles.categoryTop}>
                      <div className={styles.categoryTitleGroup}>
                        <span className={styles.categoryIcon}>
                          <Icon size={18} strokeWidth={1.75} />
                        </span>
                        <h3 className={styles.categoryName}>{cat.label}</h3>
                      </div>
                      <code className={styles.categoryCode}>{cat.code}</code>
                    </div>

                    <div className={styles.categoryField}>
                      <span className={styles.fieldLabel}>Contoh Objek</span>
                      <p className={styles.fieldText}>{cat.examples}</p>
                    </div>

                    <div className={styles.categoryField}>
                      <span className={styles.fieldLabel}>
                        Instruksi Penanganan
                      </span>
                      <p className={styles.fieldText}>{cat.handling}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Minimalist Footer */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerRowTop}>
            <div className={styles.footerBrand}>
              <span className={styles.footerWordmark}>EcoScan</span>
              <p className={styles.footerDesc}>
                Sistem klasifikasi material sampah berbasis citra untuk pemilahan
                daur ulang.
              </p>
            </div>

            <nav className={styles.footerNav} aria-label="Navigasi footer">
              <a href="#home" className={styles.footerLink}>
                Beranda
              </a>
              <a href="#simulasi" className={styles.footerLink}>
                Simulasi
              </a>
              <a href="#arsitektur" className={styles.footerLink}>
                Arsitektur
              </a>
              <a href="#kategori" className={styles.footerLink}>
                Kategori
              </a>
              <Link href="/classify" className={styles.footerLink}>
                Scanner
              </Link>
            </nav>
          </div>

          <div className={styles.footerRowBottom}>
            <span className={styles.footerStack}>
              Next.js App Router • ONNX Runtime
            </span>
            <span className={styles.footerMeta}>
              ResNet18 • 6 Material Classes
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
