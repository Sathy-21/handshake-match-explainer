import { describe, expect, it } from 'vitest';
import { findMajorSentence, readGraduation, windowIncludes } from '../src/lib/evidence';
import type { DescriptionBlock } from '../src/lib/types';

const list = (...items: string[]): DescriptionBlock[] => [{ type: 'list', items }];
const read = (...items: string[]) => readGraduation(list(...items));

describe('readGraduation', () => {
  // The shapes come from real internship postings. The wording is mine.
  it.each([
    ['You will graduate between Spring 2027 and Spring 2028.', [['2027-01', '2028-06']]],
    ['Expected graduation date from December 2027 to June 2028', [['2027-12', '2028-06']]],
    ['Graduating with a bachelor’s degree between Fall 2027 and Summer 2028', [['2027-08', '2028-08']]],
    ['Graduating Dec. 2027 – Jun 2028', [['2027-12', '2028-06']]],
    ['Your expected graduation date is in December 2027 or Spring 2028.', [['2027-12', '2027-12'], ['2028-01', '2028-06']]],
    ['You will graduate by December 2027.', [[null, '2027-12']]],
    ['Graduating no later than Summer 2028', [[null, '2028-08']]],
    ['Graduating Spring 2028 or earlier, with strong grades', [[null, '2028-06']]],
    ['Studying math, with a graduation date no earlier than May 2028', [['2028-05', null]]],
    ['Graduation date of May 2028 or later', [['2028-05', null]]],
    ['You are graduating in Fall 2027.', [['2027-08', '2027-12']]],
    ['You will graduate by May 2028 and can start in June 2027.', [[null, '2028-05']]],
  ])('reads "%s"', (sentence, ranges) => {
    const { window } = read(sentence);
    expect(window?.ranges.map((r) => [r.from, r.to])).toEqual(ranges);
  });

  // Each of these has a date in it that isn't this student's deadline.
  it.each([
    'This role is for graduate students who can start by May 2028.',
    'Open to graduate programs through Spring 2028',
    'The internship runs through August 2027.',
  ])('doesn’t mistake this for a graduation date: "%s"', (sentence) => {
    expect(read(sentence)).toEqual({ window: null, unread: null });
  });

  it.each([
    ['another clause owns the date', 'You will graduate soon and can start by May 2028.'],
    ['it’s negative', 'We cannot consider students who graduate by May 2028.'],
    ['the season is ambiguous', 'You will graduate by Winter 2027.'],
    ['there’s a second condition', 'Graduating by May 2027, or May 2028 for five-year programs.'],
    ['the range runs backwards', 'You will graduate between Spring 2028 and Spring 2027.'],
    ['it only gives a year', 'Must be graduating in 2028.'],
  ])('hands the sentence to the student when %s', (_, sentence) => {
    expect(read(sentence)).toEqual({ window: null, unread: sentence });
  });

  it('doesn’t pick a side when two sentences disagree', () => {
    const { window, unread } = read('You will graduate by May 2027.', 'Graduating by May 2028.');
    expect(window).toBeNull();
    expect(unread).toBe('You will graduate by May 2027.');
  });

  it('includes both ends of a range, and nothing between two separate dates', () => {
    const range = read('You will graduate between Spring 2027 and Spring 2028.').window!;
    expect(['2026-12', '2027-01', '2028-06', '2028-07'].map((d) => windowIncludes(range, d as never)))
      .toEqual([false, true, true, false]);
    const either = read('Graduating in December 2027 or June 2028').window!;
    expect(windowIncludes(either, '2028-03')).toBe(false);
  });
});

describe('findMajorSentence', () => {
  it('finds a sentence that names the major', () => {
    const line = 'You’re pursuing a degree in information systems, computer science or design.';
    expect(findMajorSentence(list(line), 'Computer Science')).toBe(line);
  });

  it('ignores the major’s name outside a sentence about degrees', () => {
    expect(findMajorSentence(list('We sponsor computer science clubs.'), 'Computer Science')).toBeNull();
  });
});
