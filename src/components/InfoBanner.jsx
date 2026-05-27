import React from 'react';
import styles from './InfoBanner.module.css';

export default function InfoBanner() {
  return (
    <div className={styles.banner} role="note">
      <span className={styles.icon} aria-hidden="true">ℹ️</span>
      <p className={styles.text}>
        <strong>How it works:</strong> Tax Loss Harvesting reduces your taxable capital gains by
        selling assets currently at a loss. Select holdings below to see your tax liability update
        in real-time. Assets with unrealised losses will offset your gains — potentially saving you
        a significant amount in taxes.
      </p>
    </div>
  );
}
