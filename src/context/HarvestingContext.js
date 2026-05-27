import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
} from "react";

const HarvestingContext = createContext(null);

/**
 * Provides global state for the tax loss harvesting tool.
 * Tracks which holdings are selected and computes after-harvesting gains.
 */
export function HarvestingProvider({ children, capitalGains }) {
  const [selectedKeys, setSelectedKeys] = useState(new Set());

  /** Unique key per holding to handle same coin symbols (e.g. two USDCs) */
  const getKey = useCallback(
    (holding) => `${holding.coin}__${holding.coinName}`,
    [],
  );

  const toggleHolding = useCallback(
    (holding) => {
      const k = getKey(holding);
      setSelectedKeys((prev) => {
        const next = new Set(prev);
        next.has(k) ? next.delete(k) : next.add(k);
        return next;
      });
    },
    [getKey],
  );

  const selectAll = useCallback(
    (holdings) => {
      setSelectedKeys(new Set(holdings.map(getKey)));
    },
    [getKey],
  );

  const deselectAll = useCallback(() => {
    setSelectedKeys(new Set());
  }, []);

  const isSelected = useCallback(
    (holding) => selectedKeys.has(getKey(holding)),
    [selectedKeys, getKey],
  );
  // We use a ref-based map to avoid closure stale values in the memo below
  const selectedGainsMap = React.useRef({});

  /**
   * Computes after-harvesting capital gains.
   * For each selected holding:
   *   - positive gain → added to profits
   *   *   - negative gain → added to losses (absolute value)
   */
  const afterGains = useMemo(() => {
    if (!capitalGains) return null;

    let stcgProfits = capitalGains.stcg.profits;
    let stcgLosses = capitalGains.stcg.losses;
    let ltcgProfits = capitalGains.ltcg.profits;
    let ltcgLosses = capitalGains.ltcg.losses;

    // We need access to selected holdings' gain values here.
    // selectedHoldingsData is injected via updateSelectedGains().
    // (See note below — we store gain data alongside keys.)
    selectedKeys.forEach((key) => {
      const gains = selectedGainsMap.current[key];
      if (!gains) return;

      const { stcgGain, ltcgGain } = gains;

      if (stcgGain > 0) stcgProfits += stcgGain;
      else if (stcgGain < 0) stcgLosses += Math.abs(stcgGain);

      if (ltcgGain > 0) ltcgProfits += ltcgGain;
      else if (ltcgGain < 0) ltcgLosses += Math.abs(ltcgGain);
    });

    return {
      stcg: { profits: stcgProfits, losses: stcgLosses },
      ltcg: { profits: ltcgProfits, losses: ltcgLosses },
    };
  }, [selectedKeys, capitalGains]); // eslint-disable-line

  const registerHolding = useCallback((holding) => {
    const k = `${holding.coin}__${holding.coinName}`;
    selectedGainsMap.current[k] = {
      stcgGain: holding.stcg.gain,
      ltcgGain: holding.ltcg.gain,
    };
  }, []);

  return (
    <HarvestingContext.Provider
      value={{
        selectedKeys,
        toggleHolding,
        selectAll,
        deselectAll,
        isSelected,
        getKey,
        afterGains,
        registerHolding,
      }}
    >
      {children}
    </HarvestingContext.Provider>
  );
}

export function useHarvesting() {
  const ctx = useContext(HarvestingContext);
  if (!ctx)
    throw new Error("useHarvesting must be used within HarvestingProvider");
  return ctx;
}
