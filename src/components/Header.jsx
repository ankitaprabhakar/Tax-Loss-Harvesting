import React from 'react';
import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.logoWrap}>
        <span className={styles.logoText}>K</span>
      </div>
      <div>
        <h1 className={styles.title}>Tax Loss Harvesting</h1>
        <p className={styles.subtitle}>
          Optimise your crypto taxes by strategically realising losses
        </p>
      </div>
    </header>
  );
}
