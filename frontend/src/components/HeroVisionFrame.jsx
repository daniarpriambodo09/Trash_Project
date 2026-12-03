'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Crosshair } from 'lucide-react';
import { WASTE_PROTOCOLS_BY_CODE } from '../lib/wasteProtocols';
import styles from '../styles/HomePage.module.css';

const HERO_DETECTIONS = [
  {
    id: 'plastic',
    code: 'plastic',
    confidence: 94.2,
    tag: 'plastic • 94.2%',
    style: { left: '11%', top: '37%', width: '34%', height: '49%' },
  },
  {
    id: 'cardboard',
    code: 'cardboard',
    confidence: 91.8,
    tag: 'cardboard • 91.8%',
    style: { left: '46%', top: '34%', width: '38%', height: '47%' },
  },
  {
    id: 'metal',
    code: 'metal',
    confidence: 88.5,
    tag: 'metal • 88.5%',
    style: { left: '71%', top: '9%', width: '17%', height: '35%' },
  },
];

export default function HeroVisionFrame() {
  const [hudEnabled, setHudEnabled] = useState(true);
  const [selectedId, setSelectedId] = useState('plastic');

  const activeDet =
    HERO_DETECTIONS.find((d) => d.id === selectedId) || HERO_DETECTIONS[0];
  const activeProto = WASTE_PROTOCOLS_BY_CODE[activeDet.code];

  return (
    <div className={styles.sortingFrameWrapper}>
      <div className={styles.heroFrameGlow} aria-hidden="true" />
      <div className={styles.sortingFrame}>
        <div className={styles.sortingViewport}>
          <img
            src="/images/hero-sorting.jpg"
            alt="Pemilahan material daur ulang: botol plastik PET, kotak kardus, dan kaleng logam aluminium"
            className={styles.sortingPhoto}
          />

          {hudEnabled && (
            <div className={styles.hudOverlay}>
              {HERO_DETECTIONS.map((det) => {
                const isSelected = det.id === selectedId;
                return (
                  <button
                    key={det.id}
                    type="button"
                    className={`${styles.hudBox} ${
                      isSelected ? styles.hudBoxActive : ''
                    }`}
                    style={det.style}
                    onMouseEnter={() => setSelectedId(det.id)}
                    onClick={() => setSelectedId(det.id)}
                    aria-label={`Inspeksi deteksi ${det.tag}`}
                  >
                    <span className={`${styles.hudCorner} ${styles.hudCornerTL}`} />
                    <span className={`${styles.hudCorner} ${styles.hudCornerTR}`} />
                    <span className={`${styles.hudCorner} ${styles.hudCornerBL}`} />
                    <span className={`${styles.hudCorner} ${styles.hudCornerBR}`} />
                    <span
                      className={`${styles.hudTag} ${
                        isSelected ? styles.hudTagActive : ''
                      }`}
                    >
                      {det.tag}
                    </span>
                  </button>
                );
              })}

              {/* Floating Telemetry Panel for hovered/clicked object */}
              {activeProto && (
                <div className={styles.floatingTelemetry}>
                  <div className={styles.floatingTelemetryTop}>
                    <span className={styles.floatingTitle}>
                      <Crosshair size={12} strokeWidth={1.75} />
                      {activeProto.label} ({activeDet.code})
                    </span>
                    <span className={styles.floatingConf}>
                      {activeDet.confidence.toFixed(1)}%
                    </span>
                  </div>
                  <div className={styles.floatingMetrics}>
                    <span>{activeProto.co2SavedPerKg.toFixed(1)} kg CO2e/kg</span>
                    <span>•</span>
                    <span>
                      Rp {activeProto.valuePerKgIdr.toLocaleString('id-ID')}/kg
                    </span>
                  </div>
                  <p className={styles.floatingHandling}>
                    {activeProto.handling}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className={styles.sortingStatusBar}>
          <span className={styles.sortingCamMeta}>
            CAM-01 • KLIK / HOVER KOTAK DETEKSI • 224×224 TENSOR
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
            <span>{hudEnabled ? 'HUD On' : 'HUD Off'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
