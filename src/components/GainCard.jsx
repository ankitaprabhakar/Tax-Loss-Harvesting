import React from 'react';
import { formatINR } from '../utils/format';
import styles from './GainCard.module.css';

function GainRow({ label, value, type }) {
  const cls =
    type === 'profit'
      ? styles.valGain
      : type === 'loss'
      ? styles.valLoss
      : value >= 0
      ? styles.valGain
      : styles.valLoss;

  const display =
    type === 'loss' ? `-${formatINR(Math.abs(value))}` : formatINR(value);

  return (
    <div className={styles.gainRow}>
      <span className={styles.gainKey}>{label}</span>
      <span className={cls}>{display}</span>
    </div>
  );
}

function GainSection({ title, data }) {
  const net = data.profits - data.losses;
  return (
    <div className={styles.section}>
      <div className={styles.sectionTitle}>{title}</div>
      <GainRow label="Profits" value={data.profits} type="profit" />
      <GainRow label="Losses" value={data.losses} type="loss" />
      <div className={styles.sectionDivider} />
      <GainRow label="Net" value={net} />
    </div>
  );
}

/**
 * @param {Object} props
 * @param {'pre'|'after'} props.variant
 * @param {string} props.title
 * @param {{ stcg, ltcg }} props.gains
 * @param {number|null} props.savings — amount saved, null if no savings
 */
export default function GainCard({ variant, title, gains, savings }) {
  const isAfter = variant === 'after';
  const stcgNet = gains.stcg.profits - gains.stcg.losses;
  const ltcgNet = gains.ltcg.profits - gains.ltcg.losses;
  const realised = stcgNet + ltcgNet;

  return (
    <div className={`${styles.card} ${isAfter ? styles.cardBlue : ''}`}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>{title}</h2>
        <span className={styles.cardBadge}>
          {isAfter ? 'After Harvesting' : 'Pre Harvesting'}
        </span>
      </div>

      <div className={styles.sectionsRow}>
        <GainSection title="Short-Term Gains" data={gains.stcg} />
        <div className={styles.sectionSep} />
        <GainSection title="Long-Term Gains" data={gains.ltcg} />
      </div>

      <div className={styles.divider} />

      <div className={styles.realisedRow}>
        <span className={styles.realisedLabel}>Realised Capital Gains</span>
        <span
          className={`${styles.realisedVal} ${
            realised >= 0 ? styles.valGain : styles.valLoss
          }`}
        >
          {formatINR(realised)}
        </span>
      </div>

      {isAfter && savings !== null && savings > 0 && (
        <div className={styles.savingsBadge} role="status">
          <span aria-hidden="true">🎉</span>
          <span>
            You&apos;re going to save{' '}
            <strong>{formatINR(savings)}</strong> in taxes!
          </span>
        </div>
      )}
    </div>
  );
}
