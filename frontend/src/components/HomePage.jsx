'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Cpu,
  Maximize2,
  Tags,
  ScanLine,
  Layers,
  CheckCircle2,
  Package,
  FileText,
  Recycle,
  Wine,
  Wrench,
  Trash2,
  ChevronRight,
  FileSpreadsheet,
  Leaf,
  ServerOff,
  Sliders,
  AlertTriangle,
  Camera,
  Tag,
  GraduationCap,
} from 'lucide-react';
import Navbar from './Navbar';
import HeroVisionFrame from './HeroVisionFrame';
import PrintableBinLabelModal from './PrintableBinLabelModal';
import SortingDrill from './SortingDrill';
import {
  WASTE_PROTOCOLS,
  WASTE_PROTOCOLS_BY_CODE,
  MODEL_PROFILES,
} from '../lib/wasteProtocols';
import styles from '../styles/HomePage.module.css';

const SAMPLE_PROBABILITIES = {
  plastic: [
    { code: 'plastic', value: 0.942 },
    { code: 'glass', value: 0.031 },
    { code: 'metal', value: 0.014 },
    { code: 'paper', value: 0.007 },
    { code: 'cardboard', value: 0.004 },
    { code: 'trash', value: 0.002 },
  ],
  paper: [
    { code: 'paper', value: 0.926 },
    { code: 'cardboard', value: 0.048 },
    { code: 'trash', value: 0.013 },
    { code: 'plastic', value: 0.006 },
    { code: 'metal', value: 0.004 },
    { code: 'glass', value: 0.003 },
  ],
  cardboard: [
    { code: 'cardboard', value: 0.918 },
    { code: 'paper', value: 0.059 },
    { code: 'trash', value: 0.011 },
    { code: 'plastic', value: 0.006 },
    { code: 'metal', value: 0.004 },
    { code: 'glass', value: 0.002 },
  ],
  glass: [
    { code: 'glass', value: 0.931 },
    { code: 'plastic', value: 0.044 },
    { code: 'metal', value: 0.012 },
    { code: 'trash', value: 0.007 },
    { code: 'paper', value: 0.004 },
    { code: 'cardboard', value: 0.002 },
  ],
  metal: [
    { code: 'metal', value: 0.964 },
    { code: 'plastic', value: 0.018 },
    { code: 'glass', value: 0.009 },
    { code: 'trash', value: 0.005 },
    { code: 'cardboard', value: 0.003 },
    { code: 'paper', value: 0.001 },
  ],
  trash: [
    { code: 'trash', value: 0.894 },
    { code: 'plastic', value: 0.052 },
    { code: 'paper', value: 0.028 },
    { code: 'cardboard', value: 0.014 },
    { code: 'metal', value: 0.008 },
    { code: 'glass', value: 0.004 },
  ],
};

const SOLUTION_STEPS = [
  {
    step: '01',
    title: 'Tangkap Citra Objek',
    tag: 'SINGLE / BATCH ≤10 / KAMERA',
    desc: 'Foto diambil langsung dari kamera perangkat atau unggahan berkas, mendukung pemindaian satuan maupun audit massal hingga 10 gambar.',
    icon: Camera,
  },
  {
    step: '02',
    title: 'Ekstraksi Fitur Visual (ResNet18)',
    tag: '224×224 RGB • ONNX RUNTIME',
    desc: 'Sistem mengubah foto menjadi tensor 224×224 RGB dan mengevaluasi tekstur permukaan, pantulan cahaya (logam/kaca), serta bentuk lipatan (kardus/kertas).',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Keputusan & Dampak Terukur',
    tag: 'SOFTMAX • KG CO2E & PROTOKOL',
    desc: 'Output probabilitas softmax diterjemahkan menjadi instruksi pemilahan wadah serta kalkulasi estimasi penghematan karbon (kg CO2e).',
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
  const [selectedCode, setSelectedCode] = useState('plastic');
  const [explorerTab, setExplorerTab] = useState('explorer'); // 'explorer' | 'drill'
  const [labelModalOpen, setLabelModalOpen] = useState(false);
  const [demoThreshold, setDemoThreshold] = useState(65);
  const [calcCode, setCalcCode] = useState('metal');
  const [calcWeightKg, setCalcWeightKg] = useState(2.5);

  const selectedProto =
    WASTE_PROTOCOLS_BY_CODE[selectedCode] || WASTE_PROTOCOLS[0];
  const selectedProbs =
    SAMPLE_PROBABILITIES[selectedCode] || SAMPLE_PROBABILITIES.plastic;
  const topScorePct = (selectedProbs[0].value * 100).toFixed(1);

  const demoScore = 72;
  const demoPasses = demoScore >= demoThreshold;

  const calcProto = WASTE_PROTOCOLS_BY_CODE[calcCode] || WASTE_PROTOCOLS[0];
  const totalCo2 = (calcProto.co2SavedPerKg * calcWeightKg).toFixed(2);
  const totalIdr = Math.round(calcProto.valuePerKgIdr * calcWeightKg);

  return (
    <div className={styles.pageShell}>
      <Navbar />

      <main>
        {/* BABAK 1: DARK-OBSIDIAN HERO STAGE */}
        <section className={styles.heroSection} id="home">
          <div className={styles.heroGlowLeft} aria-hidden="true" />
          <div className={styles.heroGlowRight} aria-hidden="true" />

          <div className={styles.container}>
            <div className={styles.heroGrid}>
              <div className={styles.heroContent}>
                <div className={styles.heroTag}>
                  COMPUTER VISION • RESNET18 ONNX • NEXT.JS SERVERLESS
                </div>
                <h1 className={styles.heroTitle}>
                  Ubah Citra Sampah Menjadi{' '}
                  <span className={styles.heroTitleEmerald}>
                    Data Pemilahan Presisi
                  </span>
                </h1>
                <p className={styles.heroDescription}>
                  Platform audit material daur ulang berbasis visi komputer yang
                  menjalankan inferensi ONNX Runtime langsung di Next.js API
                  Routes tanpa server backend eksternal.
                </p>

                <div className={styles.heroActions}>
                  <Link href="/classify" className={styles.heroPrimaryBtn}>
                    <ScanLine size={17} strokeWidth={1.75} />
                    <span>Mulai Klasifikasi Sekarang</span>
                    <ArrowRight size={16} strokeWidth={1.75} />
                  </Link>
                  <Link
                    href="/classify?mode=batch"
                    className={styles.heroSecondaryBtn}
                  >
                    <Layers size={16} strokeWidth={1.75} />
                    <span>Coba Batch Audit</span>
                  </Link>
                </div>

                <div className={styles.heroMeta}>
                  <div className={styles.metaItem}>
                    <span className={styles.metaIcon}>
                      <Cpu size={15} strokeWidth={1.75} />
                    </span>
                    <span className={styles.metaValue}>ResNet18</span>
                    <span className={styles.metaLabel}>Arsitektur ONNX</span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaIcon}>
                      <Maximize2 size={15} strokeWidth={1.75} />
                    </span>
                    <span className={styles.metaValue}>224×224 RGB</span>
                    <span className={styles.metaLabel}>NCHW Float32</span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaIcon}>
                      <Tags size={15} strokeWidth={1.75} />
                    </span>
                    <span className={styles.metaValue}>6 Kategori</span>
                    <span className={styles.metaLabel}>Material Target</span>
                  </div>
                </div>
              </div>

              <HeroVisionFrame />
            </div>
          </div>
        </section>

        {/* BABAK 2: NARASI MASALAH — EDITORIAL SPLIT STORYTELLING */}
        <section className={styles.lightSection} id="latar-belakang">
          <div className={styles.container}>
            <div className={styles.storySplitGrid}>
              {/* Left (45%): Editorial Problem Narrative */}
              <div className={styles.storyNarrative}>
                <span className={styles.sectionKicker}>
                  01 • KONTEKS &amp; MASALAH
                </span>
                <h2 className={styles.storyHeadline}>
                  Material Bernilai Tinggi Kehilangan Nilai Saat Tercampur di
                  Sumber
                </h2>
                <p className={styles.storyParagraph}>
                  Di lapangan, botol plastik PET, kardus kemasan kering, dan
                  kaleng logam sering kali dibuang ke wadah yang sama dengan
                  sisa makanan atau residu basah. Begitu serat kardus menyerap
                  minyak atau plastik tercampur kontaminan organik, nilai daur
                  ulangnya turun drastis dan berakhir di TPA.
                </p>
                <p className={styles.storyParagraph}>
                  Padahal, setiap kategori material memiliki jalur pemulihan
                  yang spesifik—mulai dari pencacahan polimer, pembuatan bubur
                  kertas, hingga peleburan aluminium. Pemilahan cepat di titik
                  awal menjadi kunci agar material tetap bersih dan bernilai.
                </p>
              </div>

              {/* Right (55%): Before / After Material Contrast */}
              <div className={styles.contrastGrid}>
                <figure className={styles.contrastCard}>
                  <div className={styles.contrastImgWrap}>
                    <img
                      src="/images/story-mixed.jpg"
                      alt="Wadah sampah campuran dengan kontaminasi sisa makanan dan kemasan basah"
                      className={styles.contrastImg}
                    />
                    <span className={styles.contrastBadgeWarn}>
                      <AlertTriangle size={12} strokeWidth={1.75} />
                      <span>Tercampur / Kontaminasi</span>
                    </span>
                  </div>
                  <figcaption className={styles.contrastCaption}>
                    <strong>Status: Tercampur</strong> — Residu basah merusak
                    serat kertas &amp; plastik sehingga gagal didaur ulang.
                  </figcaption>
                </figure>

                <figure className={styles.contrastCard}>
                  <div className={styles.contrastImgWrap}>
                    <img
                      src="/images/story-sorted.jpg"
                      alt="Material daur ulang terpilah bersih: botol plastik PET, kardus lipat, dan kaleng aluminium"
                      className={styles.contrastImg}
                    />
                    <span className={styles.contrastBadgeOk}>
                      <CheckCircle2 size={12} strokeWidth={1.75} />
                      <span>Terpilah Presisi</span>
                    </span>
                  </div>
                  <figcaption className={styles.contrastCaption}>
                    <strong>Status: Siap Daur Ulang</strong> — Material bersih
                    terpisah sesuai kategori dan siap masuk rantai pemulihan.
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        {/* BABAK 3: NARASI SOLUSI — VISUAL PIPELINE STORYTELLING */}
        <section className={styles.lightSectionAlt} id="cara-kerja">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionKicker}>
                02 • PENDEKATAN COMPUTER VISION
              </span>
              <h2 className={styles.sectionTitle}>
                Dari Citra Kamera Biasa Menjadi Protokol Pemilahan Terukur
              </h2>
              <p className={styles.sectionSubtitle}>
                Bagaimana model ResNet18 ONNX memetakan foto objek sampah
                menjadi keputusan pemilahan beserta estimasi dampaknya dalam
                tiga tahap terhubung.
              </p>
            </div>

            <div className={styles.journeyGrid}>
              {SOLUTION_STEPS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className={styles.journeyCard}>
                    <div className={styles.journeyTop}>
                      <span className={styles.journeyStep}>
                        Langkah {item.step}
                      </span>
                      <span className={styles.journeyIcon}>
                        <Icon size={18} strokeWidth={1.75} />
                      </span>
                    </div>
                    <h3 className={styles.journeyTitle}>{item.title}</h3>
                    <div className={styles.journeyTag}>{item.tag}</div>
                    <p className={styles.journeyDesc}>{item.desc}</p>
                    {idx < SOLUTION_STEPS.length - 1 && (
                      <span
                        className={styles.journeyConnector}
                        aria-hidden="true"
                      >
                        <ChevronRight size={16} strokeWidth={1.75} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* BABAK 4A: INTERACTIVE 6-CLASS MODEL EXPLORER & SORTING DRILL */}
        <section className={styles.lightSection} id="eksplorasi">
          <div className={styles.container}>
            <div className={styles.explorerSectionHead}>
              <div className={styles.sectionHeader} style={{ marginBottom: 0 }}>
                <span className={styles.sectionKicker}>
                  03 • EKSPLORASI MODEL &amp; EDUKASI PEMILAHAN
                </span>
                <h2 className={styles.sectionTitle}>
                  Uji Karakteristik Material &amp; Ketepatan Pemilahan
                </h2>
                <p className={styles.sectionSubtitle}>
                  Inspeksi output softmax dari 6 sampel material nyata, cetak
                  label tempat sampah, atau uji ketepatan pemilahan melalui 5
                  studi kasus cepat.
                </p>
              </div>

              <div className={styles.explorerToolbar}>
                <div className={styles.explorerTabGroup} role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={explorerTab === 'explorer'}
                    className={`${styles.explorerTabBtn} ${
                      explorerTab === 'explorer'
                        ? styles.explorerTabActive
                        : ''
                    }`}
                    onClick={() => setExplorerTab('explorer')}
                  >
                    <Layers size={14} strokeWidth={1.75} />
                    <span>Inspeksi 6 Kelas</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={explorerTab === 'drill'}
                    className={`${styles.explorerTabBtn} ${
                      explorerTab === 'drill' ? styles.explorerTabActive : ''
                    }`}
                    onClick={() => setExplorerTab('drill')}
                  >
                    <GraduationCap size={14} strokeWidth={1.75} />
                    <span>Uji Pilah Cepat (5 Soal)</span>
                  </button>
                </div>

                <button
                  type="button"
                  className={styles.labelModalTriggerBtn}
                  onClick={() => setLabelModalOpen(true)}
                >
                  <Tag size={14} strokeWidth={1.75} />
                  <span>Cetak Label Pemilahan</span>
                </button>
              </div>
            </div>

            {explorerTab === 'drill' ? (
              <SortingDrill />
            ) : (
              <div className={styles.explorerGrid}>
              <div className={styles.sampleCardsGrid}>
                {WASTE_PROTOCOLS.map((item) => {
                  const Icon = CATEGORY_ICONS[item.code] || Recycle;
                  const isActive = item.code === selectedCode;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      className={`${styles.explorerCard} ${isActive ? styles.explorerCardActive : ''
                        }`}
                      onClick={() => setSelectedCode(item.code)}
                    >
                      <div className={styles.explorerThumbWrap}>
                        <img
                          src={item.image}
                          alt={`Sampel ${item.label}`}
                          className={styles.explorerThumb}
                        />
                        <span className={styles.explorerCodePill}>
                          {item.code}
                        </span>
                      </div>
                      <div className={styles.explorerCardBody}>
                        <div className={styles.explorerCardTitleRow}>
                          <span className={styles.explorerIcon}>
                            <Icon size={15} strokeWidth={1.75} />
                          </span>
                          <span className={styles.explorerLabel}>
                            {item.label}
                          </span>
                        </div>
                        <span className={styles.explorerValue}>
                          {item.valuePerKgIdr > 0
                            ? `Rp ${item.valuePerKgIdr.toLocaleString('id-ID')}/kg`
                            : 'Residu'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className={styles.explorerInspector}>
                <div className={styles.inspectorTop}>
                  <div className={styles.inspectorIdentity}>
                    <img
                      src={selectedProto.image}
                      alt={selectedProto.label}
                      className={styles.inspectorTensorImg}
                    />
                    <div>
                      <span className={styles.inspectorTensorBadge}>
                        TENSOR 224×224 RGB
                      </span>
                      <h3 className={styles.inspectorClassTitle}>
                        {selectedProto.label}{' '}
                        <code>{selectedProto.code}</code>
                      </h3>
                      <p className={styles.inspectorMetrics}>
                        {selectedProto.co2SavedPerKg.toFixed(1)} kg CO2e/kg •{' '}
                        {selectedProto.valuePerKgIdr > 0
                          ? `Rp ${selectedProto.valuePerKgIdr.toLocaleString('id-ID')}/kg`
                          : 'Non-Daur Ulang'}
                      </p>
                    </div>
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
                    {selectedProbs.map((prob, index) => {
                      const pct = (prob.value * 100).toFixed(1);
                      const RowIcon = CATEGORY_ICONS[prob.code] || Recycle;
                      const isTop = index === 0;
                      return (
                        <div key={prob.code} className={styles.softmaxRow}>
                          <div className={styles.softmaxLabelGroup}>
                            <span
                              className={`${styles.softmaxRowIcon} ${isTop ? styles.softmaxRowIconTop : ''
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
                              className={`${styles.softmaxFill} ${isTop ? styles.softmaxFillTop : ''
                                }`}
                              style={{ width: `${pct}%` }}
                            >
                              {isTop && (
                                <span className={styles.softmaxMarker} />
                              )}
                            </div>
                          </div>
                          <span
                            className={`${styles.softmaxPercent} ${isTop ? styles.softmaxPercentTop : ''
                              }`}
                          >
                            {pct}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className={styles.inspectorProtocol}>
                  <div className={styles.inspectorProtocolTitle}>
                    Protokol Penanganan ({selectedProto.binStandard})
                  </div>
                  <ul className={styles.inspectorProtocolList}>
                    {selectedProto.protocol.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            )}
          </div>
        </section>

        {/* BABAK 4B: RICH BENTO GRID KAPABILITAS */}
        <section className={styles.lightSectionAlt} id="kapabilitas">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionKicker}>
                04 • KAPABILITAS PLATFORM
              </span>
              <h2 className={styles.sectionTitle}>
                Infrastruktur Audit Visual End-to-End
              </h2>
              <p className={styles.sectionSubtitle}>
                Inferensi ONNX serverless, kontrol ambang batas keyakinan,
                audit batch, serta kalkulasi dampak karbon dan nilai ekonomi.
              </p>
            </div>

            <div className={styles.richBentoGrid}>
              <div className={`${styles.bentoBox} ${styles.bentoDark}`}>
                <div className={styles.bentoBoxTop}>
                  <span className={styles.bentoDarkIcon}>
                    <ServerOff size={16} strokeWidth={1.75} />
                  </span>
                  <span className={styles.bentoDarkPill}>ZERO BACKEND</span>
                </div>
                <h3 className={styles.bentoDarkTitle}>
                  Zero-Backend ONNX Runtime
                </h3>
                <p className={styles.bentoDarkDesc}>
                  Eksekusi model langsung di Next.js API Routes menggunakan{' '}
                  <code>onnxruntime-node</code> dan <code>sharp</code> tanpa
                  server Python terpisah.
                </p>
                <div className={styles.codePipeline}>
                  <div className={styles.codeStep}>
                    <span>01</span>
                    <code>Input Image (Buffer)</code>
                  </div>
                  <div className={styles.codeStep}>
                    <span>02</span>
                    <code>Sharp 224×224 RGB</code>
                  </div>
                  <div className={styles.codeStep}>
                    <span>03</span>
                    <code>ResNet18 ONNX</code>
                  </div>
                  <div className={styles.codeStepActive}>
                    <span>04</span>
                    <code>Softmax [1×6]</code>
                  </div>
                </div>
              </div>

              <div className={styles.bentoBox}>
                <div className={styles.bentoBoxTop}>
                  <span className={styles.bentoLightIcon}>
                    <FileSpreadsheet size={16} strokeWidth={1.75} />
                  </span>
                  <span className={styles.bentoLightPill}>MAX 10 CITRA</span>
                </div>
                <h3 className={styles.bentoLightTitle}>
                  Batch Audit &amp; Komposisi Limbah
                </h3>
                <p className={styles.bentoLightDesc}>
                  Unggah hingga 10 gambar sekaligus, pantau distribusi material,
                  dan unduh laporan audit dalam format CSV atau JSON.
                </p>
                <div className={styles.miniChartBox}>
                  {[
                    { name: 'plastic', pct: 40 },
                    { name: 'cardboard', pct: 30 },
                    { name: 'metal', pct: 20 },
                    { name: 'glass', pct: 10 },
                  ].map((bar) => (
                    <div key={bar.name} className={styles.miniChartRow}>
                      <span>{bar.name}</span>
                      <div className={styles.miniChartTrack}>
                        <div
                          className={styles.miniChartFill}
                          style={{ width: `${bar.pct * 2}%` }}
                        />
                      </div>
                      <code>{bar.pct}%</code>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.bentoBox}>
                <div className={styles.bentoBoxTop}>
                  <span className={styles.bentoLightIcon}>
                    <Sliders size={16} strokeWidth={1.75} />
                  </span>
                  <span className={styles.bentoLightPill}>
                    THRESHOLD: {demoThreshold}%
                  </span>
                </div>
                <h3 className={styles.bentoLightTitle}>
                  Dynamic Confidence Threshold
                </h3>
                <p className={styles.bentoLightDesc}>
                  Simulasikan batas toleransi keyakinan minimum (
                  <code>50% – 95%</code>) untuk menyaring objek yang ambigu.
                </p>
                <div className={styles.sliderDemoBox}>
                  <input
                    type="range"
                    min={50}
                    max={95}
                    value={demoThreshold}
                    onChange={(e) => setDemoThreshold(Number(e.target.value))}
                    className={styles.demoRange}
                    aria-label="Simulasi Confidence Threshold"
                  />
                  <div
                    className={`${styles.demoStatusBox} ${demoPasses ? styles.demoPass : styles.demoWarn
                      }`}
                  >
                    {demoPasses ? (
                      <CheckCircle2 size={15} strokeWidth={1.75} />
                    ) : (
                      <AlertTriangle size={15} strokeWidth={1.75} />
                    )}
                    <span>
                      Sampel Skor {demoScore}% →{' '}
                      {demoPasses
                        ? 'Valid (Terklasifikasi)'
                        : 'Ambigu / Perlu Cek Manual'}
                    </span>
                  </div>
                </div>
              </div>

              <div className={`${styles.bentoBox} ${styles.bentoEmerald}`}>
                <div className={styles.bentoBoxTop}>
                  <span className={styles.bentoEmeraldIcon}>
                    <Leaf size={16} strokeWidth={1.75} />
                  </span>
                  <span className={styles.bentoEmeraldPill}>
                    KALKULATOR DAMPAK
                  </span>
                </div>
                <h3 className={styles.bentoLightTitle}>
                  Dampak Karbon &amp; Nilai Ekonomi
                </h3>
                <div className={styles.calcControls}>
                  <select
                    value={calcCode}
                    onChange={(e) => setCalcCode(e.target.value)}
                    className={styles.calcSelect}
                    aria-label="Pilih material kalkulator"
                  >
                    {WASTE_PROTOCOLS.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.label} ({p.code})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0.5}
                    max={100}
                    step={0.5}
                    value={calcWeightKg}
                    onChange={(e) =>
                      setCalcWeightKg(Math.max(0.1, Number(e.target.value) || 0))
                    }
                    className={styles.calcInput}
                    aria-label="Berat material dalam kilogram"
                  />
                  <span className={styles.calcUnit}>kg</span>
                </div>
                <div className={styles.calcResults}>
                  <div className={styles.calcMetric}>
                    <span>Penghematan Emisi</span>
                    <strong>{totalCo2} kg CO2e</strong>
                  </div>
                  <div className={styles.calcMetric}>
                    <span>Estimasi Bank Sampah</span>
                    <strong>Rp {totalIdr.toLocaleString('id-ID')}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Arsitektur Model Aktif & Roadmap Ekspansi */}
            <div className={styles.modelRoadmapPanel}>
              <div className={styles.modelRoadmapHeader}>
                <div>
                  <span className={styles.sectionKicker}>
                    Arsitektur Model Aktif &amp; Roadmap Ekspansi
                  </span>
                  <h3 className={styles.modelRoadmapTitle}>
                    Siap Menerima Model ONNX Baru di <code>frontend/models/</code>
                  </h3>
                  <p className={styles.modelRoadmapDesc}>
                    Developer dapat menambahkan file <code>.onnx</code> baru ke{' '}
                    <code>frontend/models/</code> untuk memperluas deteksi ke
                    sub-jenis plastik (PET, HDPE, PP), sampah organik, dan
                    limbah elektronik (B3/E-Waste).
                  </p>
                </div>
                <Link href="/classify" className={styles.bentoActionPill}>
                  <span>Pilih Model di Studio</span>
                  <ArrowRight size={14} strokeWidth={1.75} />
                </Link>
              </div>

              <div className={styles.modelRoadmapGrid}>
                {MODEL_PROFILES.map((m) => (
                  <div key={m.id} className={styles.modelRoadmapCard}>
                    <div className={styles.modelRoadmapTop}>
                      <strong>{m.shortName}</strong>
                      <span
                        className={
                          m.status === 'active'
                            ? styles.modelStatusActive
                            : styles.modelStatusReady
                        }
                      >
                        {m.status === 'active' ? 'AKTIF' : 'READY SLOT'}
                      </span>
                    </div>
                    <code className={styles.modelFileTag}>{m.onnxFile}</code>
                    <p className={styles.modelRoadmapCardDesc}>{m.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BABAK 4C: CLOSING ACTION BANNER (DARK OBSIDIAN) */}
        <section className={styles.closingSection}>
          <div className={styles.closingGlow} aria-hidden="true" />
          <div className={styles.container}>
            <div className={styles.closingBox}>
              <div className={styles.closingTextGroup}>
                <span className={styles.heroTag}>
                  SIAP DIUJI LANGSUNG DI BROWSER
                </span>
                <h2 className={styles.closingTitle}>
                  Mulai Pindai &amp; Audit Material Sampah Anda Sekarang
                </h2>
                <p className={styles.closingDesc}>
                  Uji model ResNet18 ONNX dengan foto dari perangkat Anda,
                  tempel langsung dari clipboard (Ctrl+V), atau jalankan audit
                  batch hingga 10 gambar sekaligus.
                </p>
              </div>
              <div className={styles.closingActions}>
                <Link href="/classify" className={styles.heroPrimaryBtn}>
                  <ScanLine size={17} strokeWidth={1.75} />
                  <span>Buka Studio Scanner</span>
                  <ArrowRight size={16} strokeWidth={1.75} />
                </Link>
                <Link
                  href="/classify?mode=batch"
                  className={styles.heroSecondaryBtn}
                >
                  <Layers size={16} strokeWidth={1.75} />
                  <span>Mulai Batch Audit</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* DARK MODERN FOOTER */}
      <footer className={styles.footerDark}>
        <div className={styles.container}>
          <div className={styles.footerRowTop}>
            <div className={styles.footerBrand}>
              <span className={styles.footerWordmark}>EcoScan</span>
              <p className={styles.footerDesc}>
                Sistem klasifikasi material sampah berbasis visi komputer dan
                ONNX Runtime untuk efisiensi pemilahan daur ulang.
              </p>
            </div>

            <nav className={styles.footerNav} aria-label="Navigasi footer">
              <a href="#home" className={styles.footerLink}>
                Beranda
              </a>
              <a href="#latar-belakang" className={styles.footerLink}>
                Latar Belakang
              </a>
              <a href="#cara-kerja" className={styles.footerLink}>
                Cara Kerja
              </a>
              <a href="#eksplorasi" className={styles.footerLink}>
                Eksplorasi Model
              </a>
              <Link href="/classify" className={styles.footerLink}>
                Studio Scanner
              </Link>
            </nav>
          </div>

          <div className={styles.footerRowBottom}>
            <span className={styles.footerStack}>
              Next.js App Router • ONNX Runtime Serverless
            </span>
            <span className={styles.footerMeta}>
              ResNet18 • 6 Material Classes
            </span>
          </div>
        </div>
      </footer>
      <PrintableBinLabelModal
        isOpen={labelModalOpen}
        onClose={() => setLabelModalOpen(false)}
        initialCode={selectedCode}
      />
    </div>
  );
}
