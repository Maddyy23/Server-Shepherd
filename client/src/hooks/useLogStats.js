import { useState, useCallback } from 'react';

export function useLogStats() {
  const [stats, setStats] = useState({
    healthy: 0,
    errors: 0,
    errorRate: 0,
  });

  const updateStats = useCallback((isError) => {
    setStats((prev) => {
      const newStats = {
        healthy: isError ? prev.healthy : prev.healthy + 1,
        errors: isError ? prev.errors + 1 : prev.errors,
        errorRate: 0,
      };
      const total = newStats.healthy + newStats.errors;
      newStats.errorRate = total > 0
        ? ((newStats.errors / total) * 100).toFixed(1)
        : 0;
      return newStats;
    });
  }, []);

  return { stats, updateStats };
}