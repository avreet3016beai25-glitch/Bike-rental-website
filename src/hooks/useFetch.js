import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/api';

/**
 * Custom hook wrapping Axios GET requests with loading, error, refetch,
 * and an optional fallback resolver when no local API server is running.
 */
export function useFetch(url, options = {}) {
  const { params, fallback, immediate = true } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(immediate));
  const [error, setError] = useState(null);
  const [source, setSource] = useState('api');

  const paramsKey = JSON.stringify(params || {});

  const execute = useCallback(async () => {
    if (!url) return null;
    setLoading(true);
    setError(null);

    try {
      const parsedParams = JSON.parse(paramsKey);
      const response = await apiClient.get(url, { params: parsedParams });
      setData(response.data);
      setSource('api');
      setLoading(false);
      return response.data;
    } catch (err) {
      if (typeof fallback === 'function') {
        const localData = fallback(JSON.parse(paramsKey));
        setData(localData);
        setSource('local');
        setError(null);
        setLoading(false);
        return localData;
      }
      setError(err?.message || 'Failed to fetch data');
      setLoading(false);
      return null;
    }
  }, [url, paramsKey, fallback]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { data, loading, error, source, refetch: execute };
}

export default useFetch;
