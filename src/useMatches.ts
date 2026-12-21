import { useCallback, useEffect, useState } from 'react';
import { fetchMatches } from './lib/api.js';
import type { MatchResult, Profile } from './lib/types.js';

export type MatchStatus = 'loading' | 'ready' | 'error';

/** Rechecks every job whenever the profile changes, keeping old results on screen meanwhile. */
export function useMatches(profile: Profile) {
  const [status, setStatus] = useState<MatchStatus>('loading');
  const [results, setResults] = useState<Record<string, MatchResult>>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchMatches(profile, controller.signal)
      .then((next) => {
        setResults(next);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [profile, attempt]);

  const retry = useCallback(() => {
    setStatus('loading');
    setAttempt((n) => n + 1);
  }, []);

  return { status, results, retry };
}
