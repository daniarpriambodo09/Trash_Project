'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Printer,
  Recycle,
  FileText,
  Package,
  Wine,
  Wrench,
  Trash2,
  Tag,
} from 'lucide-react';
import {
  WASTE_PROTOCOLS,
  WASTE_PROTOCOLS_BY_CODE,
} from '../lib/wasteProtocols';
import styles from '../styles/UtilityWidgets.module.css';

const CATEGORY_ICONS = {
  plastic: Recycle,
  paper: FileText,
  cardboard: Package,
  glass: Wine,
  metal: Wrench,
  trash: Trash2,
};

export default function PrintableBinLabelModal({
  isOpen,
  onClose,
  initialCode = 'plastic',
}) {
  const [selectedCode, setSelectedCode] = useState(initialCode);

  useEffect(() => {
    if (initialCode) setSelectedCode(initialCode);
  }, [initialCode]);

  if (!isOpen) return null;

  const proto =
    WASTE_PROTOCOLS_BY_CODE[selectedCode] || WASTE_PROTOCOLS[0];
  const Icon = CATEGORY_ICONS[proto.code] || Recycle;

  const downloadLabelPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // White background & crisp border
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

    // Header band in category color
    ctx.fillStyle = proto.binColorHex;
    ctx.fillRect(15, 15, canvas.width - 30, 128);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px Inter, Segoe UI, sans-serif';
    ctx.fillText(proto.label.toUpperCase(), 44, 82);

    ctx.font = '600 18px Consolas, monospace';
    ctx.fillText(proto.binColorLabel, 44, 118);

    ctx.textAlign = 'right';
    ctx.font = 'bold 22px Consolas, monospace';
    ctx.fillText(`CODE: ${proto.code.toUpperCase()}`, canvas.width - 44, 92);
    ctx.textAlign = 'left';

    // Bin Standard
    ctx.fillStyle = '#52525b';
    ctx.font = '600 18px Consolas, monospace';
    ctx.fillText(proto.binStandard, 44, 186);

    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(44, 208);
    ctx.lineTo(canvas.width - 44, 208);
    ctx.stroke();

    // Accepted column
    ctx.fillStyle = '#14532d';
    ctx.font = 'bold 18px Inter, Segoe UI, sans-serif';
    ctx.fillText('BOLEH MASUK (DITERIMA):', 44, 250);

    ctx.fillStyle = '#09090b';
    ctx.font = '17px Inter, Segoe UI, sans-serif';
    proto.acceptedItems.forEach((item, idx) => {
      ctx.fillText(`• ${item}`, 44, 288 + idx * 38, 390);
    });

    // Rejected column
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 18px Inter, Segoe UI, sans-serif';
    ctx.fillText('HINDARI (KONTAMINAN):', 468, 250);

    ctx.fillStyle = '#09090b';
    ctx.font = '17px Inter, Segoe UI, sans-serif';
    proto.rejectedContaminants.forEach((item, idx) => {
      ctx.fillText(`× ${item}`, 468, 288 + idx * 38, 390);
    });

    // Footer
    ctx.fillStyle = '#71717a';
    ctx.font = '15px Consolas, monospace';
    ctx.fillText(
      'EcoScan • Standar Pemilahan Material Daur Ulang',
      44,
      canvas.height - 38
    );

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ecoscan-label-${proto.code}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label="Cetak Label Tempat Sampah"
      onClick={onClose}
    >
      <div
        className={styles.modalDialog}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <div className={styles.modalTitleGroup}>
            <span className={styles.modalTitleIcon}>
              <Tag size={16} strokeWidth={1.75} />
            </span>
            <h2 className={styles.modalTitle}>
              Cetak Label Tempat Sampah (Printable Bin Labels)
            </h2>
          </div>
          <button
            type="button"
            className={styles.modalCloseBtn}
            onClick={onClose}
            aria-label="Tutup modal"
          >
            <X size={17} strokeWidth={1.75} />
          </button>
        </div>

        <div className={styles.catSelectorRow}>
          {WASTE_PROTOCOLS.map((cat) => (
            <button
              key={cat.code}
              type="button"
              className={`${styles.catPillBtn} ${
                cat.code === proto.code ? styles.catPillActive : ''
              }`}
              onClick={() => setSelectedCode(cat.code)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className={styles.labelPreviewCard}>
          <div
            className={styles.labelColorBanner}
            style={{ backgroundColor: proto.binColorHex }}
          >
            <div className={styles.labelBannerLeft}>
              <span className={styles.labelBannerIcon}>
                <Icon size={24} strokeWidth={1.75} />
              </span>
              <div>
                <div className={styles.labelBannerTitle}>
                  {proto.label.toUpperCase()}
                </div>
                <div className={styles.labelBannerSub}>
                  {proto.binColorLabel}
                </div>
              </div>
            </div>
            <span className={styles.labelCodeBadge}>
              {proto.code.toUpperCase()}
            </span>
          </div>

          <div className={styles.labelBody}>
            <div className={styles.labelStandardRow}>{proto.binStandard}</div>
            <div className={styles.labelCols}>
              <div>
                <div className={styles.labelColTitleOk}>
                  Diterima Daur Ulang
                </div>
                <ul className={styles.labelList}>
                  {proto.acceptedItems.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className={styles.labelColTitleNo}>
                  Hindari / Kontaminan
                </div>
                <ul className={styles.labelList}>
                  {proto.rejectedContaminants.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button
            type="button"
            className={styles.modalSecondaryBtn}
            onClick={() => window.print()}
          >
            <Printer size={15} strokeWidth={1.75} />
            <span>Cetak Langsung</span>
          </button>
          <button
            type="button"
            className={styles.modalPrimaryBtn}
            onClick={downloadLabelPng}
          >
            <Download size={15} strokeWidth={1.75} />
            <span>Unduh PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
