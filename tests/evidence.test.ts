import { describe, expect, it } from 'vitest';
import { findGraduationWindow, findMajorSentence, windowIncludes } from '../src/lib/evidence';
import type { DescriptionBlock } from '../src/lib/types';

const list = (...items: string[]): DescriptionBlock[] => [{ type: 'list', items }];
const read = (...items: string[]) => findGraduationWindow(list(...items));

describe('findGraduationWindow', () => {
  it.each([
    ['You will graduate between Spring 2027 and Spring 2028.', '2027-01', '2028-06'],
    ['Expected graduation date from December 2027 to June 2028', '2027-12', '2028-06'],
    ['You will graduate by December 2027.', null, '2027-12'],
    ['Graduating no later than Summer 2028', null, '2028-08'],
    ['Graduation date of May 2028 or later', '2028-05', null],
    ['You are graduating in Fall 2027.', '2027-08', '2027-12'],
  ])('reads "%s"', (sentence, from, to) => {
    expect(read(sentence)).toMatchObject({ from, to, sentence });
  });

  it.each([
    ['no graduation sentence', ['The internship runs through August 2027.']],
    ['a negated sentence', ['We cannot consider students who graduate by May 2028.']],
    ['an ambiguous season', ['You will graduate by Winter 2027.']],
    ['two dates that aren’t a range', ['Graduating by May 2027, or May 2028 for five-year programs.']],
    ['a range that runs backwards', ['You will graduate between Spring 2028 and Spring 2027.']],
    ['sentences that disagree', ['You will graduate by May 2027.', 'Graduating by May 2028.']],
  ])('returns null for %s', (_, items) => {
    expect(read(...items)).toBeNull();
  });

  it('includes both ends of the range', () => {
    const window = read('You will graduate between Spring 2027 and Spring 2028.')!;
    expect(windowIncludes(window, '2027-01')).toBe(true);
    expect(windowIncludes(window, '2028-06')).toBe(true);
    expect(windowIncludes(window, '2028-07')).toBe(false);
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
