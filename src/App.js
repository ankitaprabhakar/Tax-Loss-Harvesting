import React, { useMemo } from 'react';
import { HarvestingProvider, useHarvesting } from './context/HarvestingContext';
import { usePortfolioData } from './hooks/usePortfolioData';
import Header from './components/Header';
import InfoBanner from './components/InfoBanner';
import GainCard from './components/GainCard';
import HoldingsTable from './components/HoldingsTable';
import styles from './App.module.css';

/**
 * Inner component — has access to HarvestingContext.
 * Handles all the after-harvesting computation.
 */
function TaxHarvestingTool({ holdings, capitalGains, loading, error }) {
  const { selectedKeys, getKey } = useHarvesting();

  /** Compute after-harvesting gains from base + selected holdings */
  const afterGains = useMemo(() => {
    if (!capitalGains) {
      return { stcg: { profits: 0, losses: 0 }, ltcg: { profits: 0, losses: 0 } };
    }

    let stcgProfits = capitalGains.stcg.profits;
    let stcgLosses = capitalGains.stcg.losses;
    let ltcgProfits = capitalGains.ltcg.profits;
    let ltcgLosses = capitalGains.ltcg.losses;

    holdings.forEach((h) => {
      if (!selectedKeys.has(getKey(h))) return;

      const sg = h.stcg.gain;
      const lg = h.ltcg.gain;

      if (sg > 0) stcgProfits += sg;
      else if (sg < 0) stcgLosses += Math.abs(sg);

      if (lg > 0) ltcgProfits += lg;
      else if (lg < 0) ltcgLosses += Math.abs(lg);
    });

    return {
      stcg: { profits: stcgProfits, losses: stcgLosses },
      ltcg: { profits: ltcgProfits, losses: ltcgLosses },
    };
  }, [selectedKeys, holdings, capitalGains, getKey]);

  const preRealised = capitalGains
    ? capitalGains.stcg.profits - capitalGains.stcg.losses +
      capitalGains.ltcg.profits - capitalGains.ltcg.losses
    : 0;

  const afterRealised =
    afterGains.stcg.profits - afterGains.stcg.losses +
    afterGains.ltcg.profits - afterGains.ltcg.losses;

  const savings = preRealised > afterRealised ? preRealised - afterRealised : null;

  const preGains = capitalGains || {
    stcg: { profits: 0, losses: 0 },
    ltcg: { profits: 0, losses: 0 },
  };

  return (
    <main className={styles.main}>
      <Header />
      <InfoBanner />

      <div className={styles.cardsRow}>
        <GainCard
          variant="pre"
          title="Pre Harvesting"
          gains={preGains}
          savings={null}
        />
        <GainCard
          variant="after"
          title="After Harvesting"
          gains={afterGains}
          savings={savings}
        />
      </div>

      <HoldingsTable holdings={holdings} loading={loading} error={error} />
    </main>
  );
}

/** Root App — fetches data, provides context */
export default function App() {
  const { holdings, capitalGains, loading, error } = usePortfolioData();

  return (
    <HarvestingProvider capitalGains={capitalGains}>
      <TaxHarvestingTool
        holdings={holdings}
        capitalGains={capitalGains}
        loading={loading}
        error={error}
      />
    </HarvestingProvider>
  );
}
