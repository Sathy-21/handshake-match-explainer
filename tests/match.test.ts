import { describe, expect, it } from 'vitest';
import { jobs } from '../src/data/jobs';
import { maya } from '../src/data/profile';
import { explainMatch } from '../src/lib/match';
import type { Profile, Verdict, YearMonth } from '../src/lib/types';

const withDate = (graduates: YearMonth): Profile => ({
  ...maya,
  primary: { ...maya.primary, graduates },
});
const job = (id: string) => jobs.find((j) => j.id === id)!;
const verdicts = (profile: Profile, id: string): Verdict[] =>
  explainMatch(profile, job(id)).explanations.map((e) => e.verdict);

describe('when the primary education has no graduation date', () => {
  it('says the date is missing instead of calling it a mismatch', () => {
    const [, graduation] = explainMatch(maya, job('lumenfold-swe')).explanations;
    expect(graduation.verdict).toBe('missing');
    expect(graduation.suggestion).toEqual({ graduates: '2028-05', from: 'Lakeside State University' });
  });

  it('reproduces today’s page, which shows even June 2029 as unmatched', () => {
    const result = explainMatch(maya, job('tidewick-data'));
    expect(result.explanations[1].today).toEqual([{ label: 'Graduates by June 2029', matched: false }]);
    expect(result.todaySummary).toBe('You match some qualifications.');
  });

  it('has no suggestion when no other entry has a date', () => {
    const [, graduation] = explainMatch({ ...maya, other: [] }, job('lumenfold-swe')).explanations;
    expect(graduation).toMatchObject({ verdict: 'missing', suggestion: null });
  });
});

describe('once the graduation date is known', () => {
  const profile = withDate('2028-05');

  it.each<[string, Verdict[]]>([
    ['lumenfold-swe', ['match', 'covered']],
    ['marrowstone-frontend', ['match', 'match', 'match']],
    ['tidewick-data', ['match', 'match']],
    ['halden-platform', ['match', 'close']],
    ['quillbrook-product', ['match', 'covered']],
    ['oddwater-embedded', ['match', 'miss']],
    ['pellworth-web', []],
  ])('explains %s', (id, expected) => {
    expect(verdicts(profile, id)).toEqual(expected);
  });

  it('only says "covered" when it can quote the posting', () => {
    for (const { id } of jobs) {
      for (const e of explainMatch(profile, job(id)).explanations) {
        if (e.verdict === 'covered') expect(e.evidence).toBeTruthy();
      }
    }
  });

  it('doesn’t talk a student into a posting that rules them out', () => {
    expect(verdicts(withDate('2028-07'), 'lumenfold-swe')).toEqual(['match', 'miss']);
  });

  it('warns when the filter accepts a date the posting rules out', () => {
    const [, graduation] = explainMatch(withDate('2026-12'), job('lumenfold-swe')).explanations;
    expect(graduation.verdict).toBe('excluded');
    expect(graduation.today[0].matched).toBe(true);
    expect(graduation.draftNote).toBeNull();
  });

  it('points to a line it couldn’t read instead of guessing', () => {
    const vague = {
      ...job('halden-platform'),
      description: [{ type: 'paragraph' as const, text: 'You must be graduating in 2028.' }],
    };
    const [, graduation] = explainMatch(profile, vague).explanations;
    expect(graduation).toMatchObject({ verdict: 'close', evidence: 'You must be graduating in 2028.' });
    expect(graduation.detail).toMatch(/Read that line/);
  });

  it('counts the cutoff month itself as a match', () => {
    expect(verdicts(withDate('2028-04'), 'lumenfold-swe')).toEqual(['match', 'match']);
  });
});

describe('lists of alternatives', () => {
  it('needs only one of them, and today’s page shows only that one', () => {
    const [degree] = explainMatch(withDate('2028-05'), job('halden-platform')).explanations;
    expect(degree.verdict).toBe('match');
    expect(degree.today).toEqual([{ label: 'Bachelors', matched: true }]);
  });

  it('shows every alternative as unmatched when none fits', () => {
    const history = { ...maya, primary: { ...maya.primary, major: 'History' } };
    const major = explainMatch(history, job('marrowstone-frontend')).explanations[1];
    expect(major.verdict).toBe('miss');
    expect(major.today.map((c) => c.matched)).toEqual([false, false]);
  });
});

describe('GPA', () => {
  const withGpa = (gpa: number | null): Profile => ({ ...maya, primary: { ...maya.primary, gpa } });
  it.each<[number | null, Verdict]>([
    [3.0, 'match'],
    [2.9, 'close'],
    [2.89, 'miss'],
    [null, 'missing'],
  ])('treats %s against 3.0 as %s', (gpa, expected) => {
    expect(verdicts(withGpa(gpa), 'tidewick-data')[0]).toBe(expected);
  });
});

it('keeps every draft note within the 300 characters the form allows', () => {
  for (const { id } of jobs) {
    for (const e of explainMatch(withDate('2028-05'), job(id)).explanations) {
      expect(e.draftNote?.length ?? 0).toBeLessThanOrEqual(300);
    }
  }
});
