import { MONTHS, ym } from './dates.js';
import type { DescriptionBlock, YearMonth } from './types.js';

/**
 * Reads a posting for sentences that say who can apply.
 *
 * This is deliberately strict. Telling a student "the posting includes you"
 * when it doesn't is worse than saying nothing, so anything ambiguous
 * returns null and the employer's filter stands.
 */

export interface GraduationWindow {
  from: YearMonth | null;
  to: YearMonth | null;
  /** The window in the posting's own terms, e.g. "Spring 2027 to Spring 2028". */
  text: string;
  sentence: string;
}

interface Term {
  start: YearMonth;
  end: YearMonth;
  text: string;
}

const MONTH = MONTHS.join('|');
const TERM = `(?:(?:${MONTH}|Spring|Summer|Fall)(?: of)? 20\\d{2})`;

/** Winter is left out on purpose: it can mean December or January to March. */
const SEASONS: Record<string, [number, number]> = {
  Spring: [1, 6],
  Summer: [5, 8],
  Fall: [8, 12],
};

function parseTerm(raw: string): Term | null {
  const found = raw.match(/^([a-z]+)(?: of)? (20\d{2})$/i);
  if (!found) return null;
  const name = found[1][0].toUpperCase() + found[1].slice(1).toLowerCase();
  const year = Number(found[2]);
  const text = `${name} ${year}`;
  const season = SEASONS[name];
  if (season) return { start: ym(year, season[0]), end: ym(year, season[1]), text };
  const month = (MONTHS as readonly string[]).indexOf(name) + 1;
  return month ? { start: ym(year, month), end: ym(year, month), text } : null;
}

export function sentences(blocks: DescriptionBlock[]): string[] {
  return blocks.flatMap((block) => {
    if (block.type === 'heading') return [];
    if (block.type === 'list') return block.items;
    return block.text.split(/(?<=[.!?])\s+(?=[A-Z])/);
  });
}

const NEGATED = /\b(not|unable|cannot|can't|won't|except|unless)\b/i;

export function findGraduationWindow(blocks: DescriptionBlock[]): GraduationWindow | null {
  const windows = sentences(blocks)
    .filter((s) => /\bgraduat|\bclass of\b/i.test(s) && !NEGATED.test(s))
    .map(readWindow)
    .filter((w): w is GraduationWindow => w !== null);

  // Two sentences that disagree are not evidence of anything.
  const distinct = new Set(windows.map((w) => `${w.from}|${w.to}`));
  return distinct.size === 1 ? windows[0] : null;
}

function readWindow(sentence: string): GraduationWindow | null {
  const range = sentence.match(
    new RegExp(`(${TERM})\\s*(?:and|to|through|until|-|–)\\s*(${TERM})`, 'i'),
  );
  if (range) {
    const from = parseTerm(range[1]);
    const to = parseTerm(range[2]);
    if (!from || !to || from.start > to.end) return null;
    return { from: from.start, to: to.end, text: `${from.text} to ${to.text}`, sentence };
  }

  // More than one date without a range could mean anything.
  if ((sentence.match(new RegExp(TERM, 'gi')) ?? []).length > 1) return null;

  const latest = sentence.match(new RegExp(`(?:\\bby|no later than|\\bthrough)\\s+(${TERM})`, 'i'));
  if (latest) {
    const to = parseTerm(latest[1]);
    return to && { from: null, to: to.end, text: `By ${to.text}`, sentence };
  }

  const earliest = sentence.match(new RegExp(`(${TERM}) or later`, 'i'));
  if (earliest) {
    const from = parseTerm(earliest[1]);
    return from && { from: from.start, to: null, text: `${from.text} or later`, sentence };
  }

  const single = sentence.match(new RegExp(`graduat\\w*(?: date)?(?: in| of)?\\s+(${TERM})`, 'i'));
  if (single) {
    const term = parseTerm(single[1]);
    return term && { from: term.start, to: term.end, text: term.text, sentence };
  }
  return null;
}

export function windowIncludes(window: GraduationWindow, date: YearMonth): boolean {
  return (!window.from || date >= window.from) && (!window.to || date <= window.to);
}

/** A sentence about majors that names this student's major outright. */
export function findMajorSentence(blocks: DescriptionBlock[], major: string): string | null {
  const name = major.replace(/ (BS|BA|BSE)$/i, '');
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return (
    sentences(blocks).find(
      (s) =>
        /\b(major|majoring|degree|studying|pursuing|field)\b/i.test(s) &&
        !NEGATED.test(s) &&
        new RegExp(`\\b${escaped}\\b`, 'i').test(s),
    ) ?? null
  );
}
