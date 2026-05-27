import React, { useState, useEffect } from 'react';
import { useHarvesting } from '../context/HarvestingContext';
import { formatINR, formatTokenAmount, formatPrice, isNegligible } from '../utils/format';
import styles from './HoldingsTable.module.css';

const INITIAL_VISIBLE = 5;

/** Coin logo with graceful fallback to initials */
function CoinLogo({ logo, coin }) {
  const [errored, setErrored] = useState(false);
  const initials = coin.replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase();

  if (errored) {
    return (
      <div className={styles.logoFallback} aria-hidden="true">
        {initials}
      </div>
    );
  }
  return (
    <img
      className={styles.logo}
      src={logo}
      alt={coin}
      onError={() => setErrored(true)}
    />
  );
}

/** Short-term or long-term gain cell */
function GainCell({ gain, balance, coin }) {
  if (isNegligible(gain) && balance === 0) {
    return <span className={styles.neutral}>—</span>;
  }
  if (isNegligible(gain)) {
    return <span className={styles.neutral}>~₹0.00</span>;
  }
  const cls = gain >= 0 ? styles.gainPos : styles.gainNeg;
  const prefix = gain >= 0 ? '+' : '-';
  return (
    <div>
      <div className={cls}>
        {prefix}
        {formatINR(Math.abs(gain))}
      </div>
      {balance > 0 && (
        <div className={styles.balanceNote}>
          {formatTokenAmount(balance)} {coin}
        </div>
      )}
    </div>
  );
}

/** A single holdings row */
function HoldingRow({ holding }) {
  const { isSelected, toggleHolding, registerHolding } = useHarvesting();
  const selected = isSelected(holding);

  // Register gain data into context map on mount
  useEffect(() => {
    registerHolding(holding);
  }, [holding, registerHolding]);

  return (
    <tr
      className={`${styles.row} ${selected ? styles.rowSelected : ''}`}
      onClick={() => toggleHolding(holding)}
    >
      <td className={styles.checkCell} onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={selected}
          onChange={() => toggleHolding(holding)}
          aria-label={`Select ${holding.coin}`}
        />
      </td>

      <td>
        <div className={styles.assetCell}>
          <CoinLogo logo={holding.logo} coin={holding.coin} />
          <div>
            <div className={styles.coinSymbol}>{holding.coin}</div>
            <div className={styles.coinName} title={holding.coinName}>
              {holding.coinName}
            </div>
          </div>
        </div>
      </td>

      <td>
        <div className={styles.monoVal}>
          {formatTokenAmount(holding.totalHolding)} {holding.coin}
        </div>
        <div className={styles.subVal}>
          Avg:{' '}
          {holding.averageBuyPrice === 0
            ? '₹0.00'
            : formatPrice(holding.averageBuyPrice)}
        </div>
      </td>

      <td>
        <div className={styles.monoVal}>{formatPrice(holding.currentPrice)}</div>
      </td>

      <td>
        <GainCell
          gain={holding.stcg.gain}
          balance={holding.stcg.balance}
          coin={holding.coin}
        />
      </td>

      <td>
        <GainCell
          gain={holding.ltcg.gain}
          balance={holding.ltcg.balance}
          coin={holding.coin}
        />
      </td>

      <td className={styles.sellCell}>
        {selected ? (
          <span className={styles.sellTag}>
            {formatTokenAmount(holding.totalHolding)} {holding.coin}
          </span>
        ) : (
          <span className={styles.neutral}>—</span>
        )}
      </td>
    </tr>
  );
}

/** Loading skeleton rows */
function SkeletonRows({ count = 5 }) {
  return Array.from({ length: count }).map((_, i) => (
    <tr key={i} className={styles.skeletonRow}>
      {Array.from({ length: 7 }).map((__, j) => (
        <td key={j}>
          <div className={styles.skeletonCell} />
        </td>
      ))}
    </tr>
  ));
}

/**
 * Main holdings table with select-all, view-all toggle, loading, and error states.
 */
export default function HoldingsTable({ holdings, loading, error }) {
  const { selectedKeys, selectAll, deselectAll, getKey } = useHarvesting();
  const [showAll, setShowAll] = useState(false);

  const visibleHoldings = showAll ? holdings : holdings.slice(0, INITIAL_VISIBLE);

  const allKeys = holdings.map(getKey);
  const allSelected =
    allKeys.length > 0 && allKeys.every((k) => selectedKeys.has(k));
  const someSelected = allKeys.some((k) => selectedKeys.has(k));

  const handleSelectAll = () => {
    allSelected ? deselectAll() : selectAll(holdings);
  };

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          Holdings
          {!loading && holdings.length > 0 && (
            <span className={styles.countBadge}>{holdings.length}</span>
          )}
        </h2>
        {!loading && holdings.length > INITIAL_VISIBLE && (
          <button
            className={styles.viewAllBtn}
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll
              ? 'Show less ↑'
              : `View all ${holdings.length} assets →`}
          </button>
        )}
      </div>

      {error && (
        <div className={styles.errorState} role="alert">
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <div className={styles.tableWrap}>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.checkCell}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someSelected && !allSelected;
                    }}
                    onChange={handleSelectAll}
                    aria-label="Select all holdings"
                    disabled={loading || holdings.length === 0}
                  />
                </th>
                <th>Asset</th>
                <th>Holdings / Avg Buy</th>
                <th>Current Price</th>
                <th>Short-Term Gain</th>
                <th>Long-Term Gain</th>
                <th className={styles.sellHeader}>Amount to Sell</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonRows />
              ) : holdings.length === 0 && !error ? (
                <tr>
                  <td colSpan={7} className={styles.emptyState}>
                    No holdings found.
                  </td>
                </tr>
              ) : (
                visibleHoldings.map((h) => (
                  <HoldingRow key={getKey(h)} holding={h} />
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && !showAll && holdings.length > INITIAL_VISIBLE && (
          <div className={styles.tableFooter}>
            <button
              className={styles.footerBtn}
              onClick={() => setShowAll(true)}
            >
              Show {holdings.length - INITIAL_VISIBLE} more assets ↓
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
