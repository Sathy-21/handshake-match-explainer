/** A calendar month as "YYYY-MM", so plain string comparison sorts correctly. */
export type YearMonth = `${number}-${string}`;

export interface Education {
  id: string;
  school: string;
  degree: string | null;
  major: string | null;
  /** Null means the entry reads "Present": no graduation date was ever set. */
  graduates: YearMonth | null;
  gpa: number | null;
  note?: string;
}

export interface Profile {
  name: string;
  /** Matching only reads this entry. */
  primary: Education;
  other: Education[];
}

/**
 * What an employer sets in the job form. `anyOf` lists are alternatives:
 * a student needs one of them, not all of them.
 */
export type Qualification =
  | { id: string; kind: 'degree'; anyOf: string[] }
  | { id: string; kind: 'major'; anyOf: string[] }
  | { id: string; kind: 'graduation'; latest: YearMonth }
  | { id: string; kind: 'gpa'; min: number };

export type DescriptionBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

export interface Job {
  id: string;
  employer: string;
  industry: string;
  size: string;
  logo: { text: string; color: string };
  title: string;
  pay: string;
  dates: string;
  shortDates: string;
  location: string;
  workplace: string;
  authorization: string;
  posted: string;
  applyBy: string;
  description: DescriptionBlock[];
  qualifications: Qualification[];
}

/**
 * Handshake shows two outcomes today: matched or unmatched.
 * These are the situations hiding behind them.
 */
export type Verdict =
  /** The profile meets the employer's filter. */
  | 'match'
  /** The profile has no value to compare, so nothing was really checked. */
  | 'missing'
  /** The filter says no, but the posting's own words include this student. */
  | 'covered'
  /** The reverse: the filter says yes, but the posting's own words don't. */
  | 'excluded'
  /** Outside the filter by a small margin, and the posting doesn't settle it. */
  | 'close'
  /** A real mismatch. */
  | 'miss';

export interface Chip {
  label: string;
  matched: boolean;
}

export interface Fact {
  label: string;
  value: string;
}

export interface Explanation {
  qualificationId: string;
  kind: Qualification['kind'];
  verdict: Verdict;
  /** Short label for the chip in the new design. */
  label: string;
  /** What the current page shows for the same qualification. */
  today: Chip[];
  title: string;
  detail: string;
  facts: Fact[];
  /** The sentence in the posting to read, because the verdict relies on it or couldn't. */
  evidence: string | null;
  /** A value found elsewhere on the profile that would fill the gap. */
  suggestion: { graduates: YearMonth; from: string } | null;
  /** Draft the student can edit and send with the application. */
  draftNote: string | null;
}

export interface MatchResult {
  jobId: string;
  explanations: Explanation[];
  matched: number;
  total: number;
  summary: string;
  todaySummary: string;
}
