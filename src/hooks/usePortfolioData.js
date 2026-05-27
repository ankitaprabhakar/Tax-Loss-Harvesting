import { useState, useEffect } from 'react';
import { fetchHoldings, fetchCapitalGains } from '../api/mockApi';

/**
 * Fetches holdings and capital gains in parallel.
 * Returns { holdings, capitalGains, loading, error }
 */
export function usePortfolioData() {
  const [holdings, setHoldings] = useState([]);
  const [capitalGains, setCapitalGains] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [h, cg] = await Promise.all([
          fetchHoldings(),
          fetchCapitalGains(),
        ]);
        if (!cancelled) {
          setHoldings(h);
          setCapitalGains(cg.capitalGains);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load portfolio data.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { holdings, capitalGains, loading, error };
}
