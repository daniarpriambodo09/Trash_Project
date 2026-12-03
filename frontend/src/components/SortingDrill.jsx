'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { WASTE_PROTOCOLS, WASTE_PROTOCOLS_BY_CODE } from '../lib/wasteProtocols';
import styles from '../styles/UtilityWidgets.module.css';

const DRILL_QUESTIONS = [
  {
    id: 1,
    image: '/images/sample-plastic.jpg',
    scenario: 'Botol minuman PET bening yang sudah dibilas dan dikosongkan.',
    answer: 'plastic',
    explanation:
      'Botol PET bersih tanpa sisa cairan masuk kategori Plastik (plastic) dan bernilai daur ulang tinggi.',
  },
  {
    id: 2,
    image: '/images/story-mixed.jpg',
    scenario:
      'Kemasan kertas/plastik makanan yang sudah basah terkena minyak dan saus.',
    answer: 'trash',
    explanation:
      'Material yang terkontaminasi minyak atau residu basah tidak dapat didaur ulang dan harus masuk wadah Residu (trash) agar tidak mencemari material bersih.',
  },
  {
    id: 3,
    image: '/images/sample-cardboard.jpg',
    scenario: 'Boks kardus paket e-commerce kering dengan selotip sudah dilepas.',
    answer: 'cardboard',
    explanation:
      'Karton bergelombang kering yang bebas selotip dan minyak masuk ke kategori Kardus (cardboard).',
  },
  {
    id: 4,
    image: '/images/sample-metal.jpg',
    scenario: 'Kaleng minuman aluminium yang telah dibilas bersih.',
    answer: 'metal',
    explanation:
      'Kaleng aluminium bersih masuk kategori Logam (metal) dengan penghematan energi daur ulang tertinggi.',
  },
  {
    id: 5,
    image: '/images/sample-glass.jpg',
    scenario: 'Botol kaca bening bekas minuman yang sudah kosong dan dibilas.',
    answer: 'glass',
    explanation:
      'Botol kaca murni masuk ke kategori Kaca (glass) dan dapat dilebur ulang berkali-kali.',
  },
];

export default function SortingDrill() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQ = DRILL_QUESTIONS[currentIdx];

  const handleSelect = (code) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(code);
    if (code === currentQ.answer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < DRILL_QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedAnswer(null);
    } else {
      setFinished(true);
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className={styles.drillCard}>
        <div className={styles.drillSummary}>
          <span className={styles.drillProgress}>SIMULASI SELESAI</span>
          <div className={styles.drillFinalScore}>
            {score} / {DRILL_QUESTIONS.length}
          </div>
          <p className={styles.drillPrompt}>
            {score === DRILL_QUESTIONS.length
              ? 'Pemahaman pemilahan material dan kontaminasi sangat akurat.'
              : score >= 3
                ? 'Cukup baik. Perhatikan kembali pembedaan material bersih dan residu terkontaminasi.'
                : 'Pelajari kembali panduan Boleh vs Hindari untuk mencegah kontaminasi daur ulang.'}
          </p>
          <button
            type="button"
            className={styles.modalPrimaryBtn}
            onClick={handleReset}
          >
            <RotateCcw size={15} strokeWidth={1.75} />
            <span>Ulangi Latihan</span>
          </button>
        </div>
      </div>
    );
  }

  const isCorrect = selectedAnswer === currentQ.answer;
  const correctMeta = WASTE_PROTOCOLS_BY_CODE[currentQ.answer];

  return (
    <div className={styles.drillCard}>
      <div className={styles.drillTopBar}>
        <span className={styles.drillProgress}>
          SOAL {currentIdx + 1} / {DRILL_QUESTIONS.length}
        </span>
        <span className={styles.drillScorePill}>Skor: {score}</span>
      </div>

      <div className={styles.drillBody}>
        <div className={styles.drillImgFrame}>
          <img src={currentQ.image} alt={currentQ.scenario} />
        </div>

        <div className={styles.drillQuestionArea}>
          <span className={styles.drillScenarioTag}>Studi Kasus Pemilahan</span>
          <h3 className={styles.drillPrompt}>{currentQ.scenario}</h3>

          <div className={styles.drillOptionsGrid}>
            {WASTE_PROTOCOLS.map((opt) => {
              let stateClass = '';
              if (selectedAnswer !== null) {
                if (opt.code === currentQ.answer) {
                  stateClass = styles.drillOptionCorrect;
                } else if (opt.code === selectedAnswer) {
                  stateClass = styles.drillOptionWrong;
                }
              }
              return (
                <button
                  key={opt.code}
                  type="button"
                  className={`${styles.drillOptionBtn} ${stateClass}`}
                  onClick={() => handleSelect(opt.code)}
                  disabled={selectedAnswer !== null}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {selectedAnswer !== null && (
            <div
              className={`${styles.drillFeedback} ${
                isCorrect ? styles.drillFeedbackOk : styles.drillFeedbackNo
              }`}
            >
              <div className={styles.drillFeedbackHead}>
                {isCorrect ? (
                  <>
                    <CheckCircle2 size={16} strokeWidth={1.75} />
                    <span>Tepat — {correctMeta?.label}</span>
                  </>
                ) : (
                  <>
                    <XCircle size={16} strokeWidth={1.75} />
                    <span>Kurang Tepat — Seharusnya {correctMeta?.label}</span>
                  </>
                )}
              </div>
              <p>{currentQ.explanation}</p>
              <button
                type="button"
                className={styles.drillNextBtn}
                onClick={handleNext}
              >
                <span>
                  {currentIdx + 1 < DRILL_QUESTIONS.length
                    ? 'Soal Berikutnya'
                    : 'Lihat Skor Akhir'}
                </span>
                <ArrowRight size={14} strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
