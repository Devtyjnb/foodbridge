import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client.js';

export function useList(loader) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(
    () => loader().then(setItems).catch((e) => setError(getErrorMessage(e))),
    [loader]
  );

  useEffect(() => {
    load();
  }, [load]);

  async function run(action) {
    setError('');
    try {
      await action();
    } catch (e) {
      setError(getErrorMessage(e));
    }
    await load();
  }
  return { items, error, run };
}