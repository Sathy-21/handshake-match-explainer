import type { MatchResponse } from '../server/matchEndpoint.js';
import type { Profile } from './types.js';

export async function fetchMatches(profile: Profile, signal: AbortSignal): Promise<MatchResponse['results']> {
  const response = await fetch('/api/match', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ profile }),
    signal,
  });
  if (!response.ok) throw new Error(`Match request failed with ${response.status}`);
  return ((await response.json()) as MatchResponse).results;
}
