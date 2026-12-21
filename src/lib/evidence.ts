import { MONTHS, ym } from './dates.js';
import type { DescriptionBlock, YearMonth } from './types.js';

/**
 * Reads a posting for sentences that say who can apply.
 *
 * This is deliberately strict. Telling a student "the posting includes you"
 * when it doesn't is worse than saying nothing. A date only counts when it
 * directly follows a word about graduating, and anything else is reported as
 * unread, so the page can say "go read this" instead of guessing.
 */

interface Range {
  from: YearMonth | null;
  to: YearMonth | null;
}

export interface GraduationWindow {
  /** Usually one range. "December 2027 or Spring 2028" gives two. */
  ranges: Range[];
  /** The dates in the posting's own terms, e.g. "Spring 2027 to Spring 2028". */
  text: string;
  sentence: string;
}

export interface GraduationReading {
  window: GraduationWindow | null;
  /** A sentence about graduation dates that couldn't be read with confidence. */
  unread: string | null;
}

interface Term {
  start: YearMonth;
  end: YearMonth;
  text: string;
}

const TERM = `(?:(?:${MONTHS.join('|')}|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec|Spring|Summer|Fall)\\.?(?: of)? 20\\d{2})`;

/** Matches "graduating" or "graduation date", but not "graduate students". */
const SUBJECT =
  /\b(?:graduating|graduation|class of|graduates?(?![- ](?:students?|degrees?|programs?|schools?|level|studies|courses?|coursework|research|assistants?|roles?)\b))/i;

/** The only words allowed between the subject and its date. */
const FILLER =
  /^(?:[\s:,(]*\b(?:date|dates|with an?|your|the|bachelor[’']s|master[’']s|degree|expected|anticipated|is|are|be|must|should|falls|of|in|from|between)\b)*[\s:,(]*/i;

const NEGATED = /\b(not|unable|cannot|can[’']t|won[’']t|except|unless)\b/i;

const UNFINISHED = new RegExp(`^,?\\s*(?:(?:or|but|to|through)\\b|and ${TERM})`, 'i');

/** Winter is left out on purpose: it can mean December or January to March. */
const SEASONS: Record<string, [number, number]> = {
  Spring: [1, 6],
  Summer: [5, 8],
  Fall: [8, 12],
};

function parseTerm(raw: string): Term {
  const [, word, digits] = raw.match(/^([a-z]+)\.?(?: of)? (20\d{2})$/i)!;
  const year = Number(digits);
  const name = word[0].toUpperCase() + word.slice(1).toLowerCase();
  const season = SEASONS[name];
  if (season) return { start: ym(year, season[0]), end: ym(year, season[1]), text: `${name} ${year}` };
  const month = MONTHS.findIndex((m) => m.startsWith(name.slice(0, 3)));
  const date = ym(year, month + 1);
  return { start: date, end: date, text: `${MONTHS[month]} ${year}` };
}

export function sentences(blocks: DescriptionBlock[]): string[] {
  return blocks.flatMap((block) => {
    if (block.type === 'heading') return [];
    if (block.type === 'list') return block.items;
    return block.text.split(/(?<=[.!?])\s+(?=[A-Z])/);
  });
}

export function readGraduation(blocks: DescriptionBlock[]): GraduationReading {
  const relevant = sentences(blocks).filter((s) => SUBJECT.test(s) && /\b20\d{2}\b/.test(s));
  const windows = relevant.map((s) => (NEGATED.test(s) ? null : readSentence(s)));
  const unread = relevant.find((_, i) => windows[i] === null);
  if (unread) return { window: null, unread };

  // Two sentences that disagree are not evidence of anything.
  const distinct = new Set(windows.map((w) => JSON.stringify(w!.ranges)));
  if (distinct.size > 1) return { window: null, unread: relevant[0] };
  return { window: windows[0] ?? null, unread: null };
}

function readSentence(sentence: string): GraduationWindow | null {
  const subject = sentence.match(SUBJECT)!;
  const after = sentence.slice(subject.index! + subject[0].length);
  const tail = after.slice(after.match(FILLER)![0].length);

  for (const { pattern, build } of SHAPES) {
    const found = tail.match(pattern);
    if (!found) continue;
    // "by May 2027, or May 2028 for five-year programs" isn't finished yet.
    if (UNFINISHED.test(tail.slice(found[0].length))) return null;
    const result = build(found.slice(1).filter(Boolean).map(parseTerm));
    return result && { ...result, sentence };
  }
  return null;
}

type Built = Pick<GraduationWindow, 'ranges' | 'text'> | null;

/** Checked in order, so longer shapes come before the shorter ones inside them. */
const SHAPES: { pattern: RegExp; build: (terms: Term[]) => Built }[] = [
  {
    pattern: new RegExp(`^(${TERM})\\s*(?:and|to|through|until|-|–|—)\\s*(${TERM})`, 'i'),
    build: ([a, b]) =>
      a.start <= b.end ? { ranges: [{ from: a.start, to: b.end }], text: `${a.text} to ${b.text}` } : null,
  },
  {
    pattern: new RegExp(`^(${TERM})(?:,\\s*(${TERM}))?,?\\s*(?:or|/)\\s*(${TERM})`, 'i'),
    build: (terms) => ({
      ranges: terms.map((t) => ({ from: t.start, to: t.end })),
      text: terms.map((t) => t.text).join(' or '),
    }),
  },
  {
    pattern: new RegExp(`^(${TERM}) or (?:earlier|sooner|before)`, 'i'),
    build: ([t]) => ({ ranges: [{ from: null, to: t.end }], text: `By ${t.text}` }),
  },
  {
    pattern: new RegExp(`^(${TERM}) or (?:later|after|beyond)`, 'i'),
    build: ([t]) => ({ ranges: [{ from: t.start, to: null }], text: `${t.text} or later` }),
  },
  {
    pattern: new RegExp(`^(?:by|no later than|on or before|through)\\s+(${TERM})`, 'i'),
    build: ([t]) => ({ ranges: [{ from: null, to: t.end }], text: `By ${t.text}` }),
  },
  {
    pattern: new RegExp(`^(?:no earlier than|on or after)\\s+(${TERM})`, 'i'),
    build: ([t]) => ({ ranges: [{ from: t.start, to: null }], text: `${t.text} or later` }),
  },
  {
    pattern: new RegExp(`^(${TERM})`, 'i'),
    build: ([t]) => ({ ranges: [{ from: t.start, to: t.end }], text: t.text }),
  },
];

export function windowIncludes(window: GraduationWindow, date: YearMonth): boolean {
  return window.ranges.some((r) => (!r.from || date >= r.from) && (!r.to || date <= r.to));
}

/** A sentence about majors that names this student's major outright. */
export function findMajorSentence(blocks: DescriptionBlock[], major: string): string | null {
  const escaped = major.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return (
    sentences(blocks).find(
      (s) =>
        /\b(majors?|majoring|degrees?|studying|pursuing)\b/i.test(s) &&
        !NEGATED.test(s) &&
        new RegExp(`\\b${escaped}\\b`, 'i').test(s),
    ) ?? null
  );
}
