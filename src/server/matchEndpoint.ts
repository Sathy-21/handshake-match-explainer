import { jobs } from '../data/jobs.js';
import { isYearMonth } from '../lib/dates.js';
import { explainMatch } from '../lib/match.js';
import type { Education, MatchResult, Profile } from '../lib/types.js';

export interface MatchResponse {
  results: Record<string, MatchResult>;
}

/**
 * Takes a profile and explains it against every job.
 * Kept separate from the HTTP layer so Vercel, the dev server and the tests
 * all run the same code.
 */
export function matchEndpoint(body: unknown): { status: number; body: MatchResponse | { error: string } } {
  const profile = readProfile(body);
  if (!profile) return { status: 400, body: { error: 'Send a valid profile.' } };
  return {
    status: 200,
    body: { results: Object.fromEntries(jobs.map((job) => [job.id, explainMatch(profile, job)])) },
  };
}

function readProfile(body: unknown): Profile | null {
  if (!isRecord(body) || !isRecord(body.profile)) return null;
  const { name, primary, other } = body.profile;
  const entry = readEducation(primary);
  if (typeof name !== 'string' || !entry || !Array.isArray(other) || other.length > 10) return null;
  const rest = other.map(readEducation);
  if (rest.some((e) => e === null)) return null;
  return { name: name.slice(0, 100), primary: entry, other: rest as Education[] };
}

function readEducation(value: unknown): Education | null {
  if (!isRecord(value)) return null;
  const { id, school, degree, major, graduates, gpa } = value;
  if (typeof id !== 'string' || typeof school !== 'string') return null;
  if (!isShortText(degree) || !isShortText(major)) return null;
  if (graduates !== null && !isYearMonth(graduates)) return null;
  if (gpa !== null && !(typeof gpa === 'number' && gpa >= 0 && gpa <= 5)) return null;
  return { id, school: school.slice(0, 100), degree, major, graduates, gpa };
}

function isShortText(value: unknown): value is string | null {
  return value === null || (typeof value === 'string' && value.length <= 100);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
