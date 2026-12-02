'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Cpu,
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

const SAMPLE_INSPECTOR_ITEMS = [
  {
    id: 'plastic',
    tabLabel: 'Botol Plastik PET',
    predictedClass: 'plastic',
    labelId: 'Plastik',
    resolution: '1024×1024 → 224×224',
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
    predictedClass: 'cardboard',
    labelId: 'Kardus',
    resolution: '800×600 → 224×224',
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
    predictedClass: 'metal',
    labelId: 'Logam',
    resolution: '1200×900 → 224×224',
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
    predictedClass: 'glass',
    labelId: 'Kaca',
    resolution: '960×1280 → 224×224',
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
  const [activeSampleId, setActiveSampleId] = useState(SAMPLE_INSPECTOR_ITEMS[0].id);

  const activeSample =
    SAMPLE_INSPECTOR_ITEMS.find((item) => item.id === activeSampleId) ||
    SAMPLE_INSPECTOR_ITEMS[0];

  const SampleIcon = CATEGORY_ICONS[activeSample.predictedClass] || Recycle;

  return (
    <div className={styles.pageShell}>
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className={styles.heroSection} id="home">
          <div className={styles.container}>
            <div className={styles.heroGrid}>
              <div className={styles.heroContent}>
                <div className={styles.techTag}>
                  Computer Vision • ResNet18 ONNX
                </div>
                <h1 className={styles.heroTitle}>
                  Klasifikasi Material Sampah Otomatis Berbasis Citra
                </h1>
                <p className={styles.heroDescription}>
                  Identifikasi 6 kategori material sampah secara presisi
                  menggunakan model visi komputer yang berjalan langsung pada
                  Next.js API Routes untuk mendukung efisiensi pemilahan dan
                  daur ulang.
                </p>

                <div className={styles.heroActions}>
                  <Link href="/classify" className={styles.primaryButton}>
                    <span>Buka Scanner</span>
                    <ArrowRight size={16} strokeWidth={1.75} />
                  </Link>
                  <a href="#arsitektur" className={styles.secondaryButton}>
                    Pelajari Arsitektur
                  </a>
                </div>

                <div className={styles.heroMeta}>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Arsitektur</span>
                    <span className={styles.metaValue}>ResNet18 (ONNX)</span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Input Tensor</span>
                    <span className={styles.metaValue}>1 × 3 × 224 × 224</span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Kelas Target</span>
                    <span className={styles.metaValue}>6 Kategori</span>
                  </div>
                </div>
              </div>

              {/* Interactive Sample Inspector */}
              <div className={styles.inspectorCard}>
                <div className={styles.inspectorHeader}>
                  <span className={styles.inspectorTitle}>
                    Interactive Sample Inspector
                  </span>
                  <span className={styles.inspectorBadge}>Simulasi Telemetry</span>
                </div>

                <div className={styles.sampleTabs} role="tablist" aria-label="Pilih sampel material">
                  {SAMPLE_INSPECTOR_ITEMS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      role="tab"
                      aria-selected={sample.id === activeSampleId}
                      className={`${styles.sampleTab} ${
                        sample.id === activeSampleId ? styles.sampleTabActive : ''
                      }`}
                      onClick={() => setActiveSampleId(sample.id)}
                    >
                      {sample.tabLabel}
                    </button>
                  ))}
                </div>

                <div className={styles.viewfinderBox}>
                  <span className={`${styles.corner} ${styles.cornerTL}`} />
                  <span className={`${styles.corner} ${styles.cornerTR}`} />
                  <span className={`${styles.corner} ${styles.cornerBL}`} />
                  <span className={`${styles.corner} ${styles.cornerBR}`} />

                  <div className={styles.viewfinderInner}>
                    <div className={styles.viewfinderIconWrap}>
                      <SampleIcon size={36} strokeWidth={1.75} />
                    </div>
                    <div className={styles.viewfinderMeta}>
                      <span className={styles.viewfinderClass}>
                        {activeSample.labelId}{' '}
                        <span className={styles.codeInline}>
                          ({activeSample.predictedClass})
                        </span>
                      </span>
                      <span className={styles.viewfinderSpecs}>
                        {activeSample.resolution} • NCHW Float32 •{' '}
                        {activeSample.latency}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.softmaxPanel}>
                  <div className={styles.softmaxHeader}>
                    <span>Distribusi Probabilitas Softmax</span>
                    <span className={styles.softmaxTopScore}>
                      Top-1: {(activeSample.probabilities[0].value * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className={styles.softmaxList}>
                    {activeSample.probabilities.map((prob, index) => (
                      <div key={prob.code} className={styles.softmaxRow}>
                        <span className={styles.softmaxCode}>{prob.code}</span>
                        <div className={styles.softmaxTrack}>
                          <div
                            className={`${styles.softmaxFill} ${
                              index === 0 ? styles.softmaxFillTop : ''
                            }`}
                            style={{ width: `${(prob.value * 100).toFixed(1)}%` }}
                          />
                        </div>
                        <span className={styles.softmaxPercent}>
                          {(prob.value * 100).toFixed(1)}%
                        </span>
                      </div>
                    ))}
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
              <span className={styles.sectionKicker}>Arsitektur & Alur Inferensi</span>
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
                      <span className={styles.fieldLabel}>Instruksi Penanganan</span>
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
