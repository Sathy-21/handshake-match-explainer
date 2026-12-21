import { formatMonth, formatSpan, monthsBetween } from './dates.js';
import { findMajorSentence, readGraduation, windowIncludes } from './evidence.js';
import type { Chip, Explanation, Job, MatchResult, Profile, Qualification, Verdict } from './types.js';

/** How far outside a filter still counts as "just outside". */
const CLOSE_MONTHS = 2;
const CLOSE_GPA = 0.1;

type Of<K extends Qualification['kind']> = Extract<Qualification, { kind: K }>;

export function explainMatch(profile: Profile, job: Job): MatchResult {
  const explanations = job.qualifications.map((q) => explain(profile, job, q));
  const matched = explanations.filter((e) => e.verdict === 'match').length;
  return {
    jobId: job.id,
    explanations,
    matched,
    total: explanations.length,
    summary: summarize(explanations),
    todaySummary: summarizeToday(explanations.flatMap((e) => e.today)),
  };
}

function explain(profile: Profile, job: Job, q: Qualification): Explanation {
  switch (q.kind) {
    case 'graduation':
      return explainGraduation(profile, job, q);
    case 'major':
      return explainMajor(profile, job, q);
    case 'degree':
      return explainDegree(profile, q);
    case 'gpa':
      return explainGpa(profile, q);
  }
}

function base(q: Qualification, label: string, today: Chip[]): Explanation {
  return {
    qualificationId: q.id,
    kind: q.kind,
    verdict: 'match',
    label,
    today,
    title: '',
    detail: '',
    facts: [],
    evidence: null,
    suggestion: null,
    draftNote: null,
  };
}

function explainGraduation(profile: Profile, job: Job, q: Of<'graduation'>): Explanation {
  const { graduates } = profile.primary;
  const label = `Graduates by ${formatMonth(q.latest)}`;
  const matched = graduates !== null && graduates <= q.latest;
  const result = base(q, label, [{ label, matched }]);

  if (graduates === null) {
    const elsewhere = profile.other.find((e) => e.graduates !== null);
    return {
      ...result,
      verdict: 'missing',
      title: 'Your graduation date is missing, so this wasn’t checked',
      detail: elsewhere
        ? `Matching reads your primary education, which has no graduation date. ${formatMonth(elsewhere.graduates!)} is on another entry.`
        : 'Matching reads your primary education, which has no graduation date.',
      suggestion: elsewhere
        ? { graduates: elsewhere.graduates!, from: elsewhere.school }
        : null,
    };
  }

  const yours = formatMonth(graduates);
  const { window, unread } = readGraduation(job.description);
  const included = window !== null && windowIncludes(window, graduates);
  const facts = [
    { label: 'You graduate', value: yours },
    { label: 'Employer’s filter', value: `By ${formatMonth(q.latest)}` },
    ...(window ? [{ label: 'The posting says', value: window.text }] : []),
  ];

  if (matched) {
    if (!window || included) return result;
    return {
      ...result,
      verdict: 'excluded',
      title: 'The filter includes you, but the posting doesn’t',
      detail: 'You show as a match, but the description asks for a different date. Read it before you apply.',
      facts,
      evidence: window.sentence,
    };
  }

  const gap = monthsBetween(q.latest, graduates);
  if (window && included) {
    return {
      ...result,
      verdict: 'covered',
      title: 'The posting includes you, but the filter doesn’t',
      detail: `You’re ${formatSpan(gap)} past the filter, but the description covers your date. Let the recruiter know.`,
      facts,
      evidence: window.sentence,
      draftNote: `Hi! I graduate in ${yours}. Your posting says ${window.text.replace(/^By/, 'by')}, so I think I fit. The filter is set to ${formatMonth(q.latest)}, so I may show up as not matching.`,
    };
  }

  const close = !window && gap <= CLOSE_MONTHS;
  return {
    ...result,
    verdict: close ? 'close' : 'miss',
    title: close ? `You’re ${formatSpan(gap)} past the cutoff` : `You graduate ${formatSpan(gap)} after the cutoff`,
    detail: describeGap(close, window !== null, unread !== null),
    facts,
    evidence: window?.sentence ?? unread,
    draftNote: close
      ? `Hi! I graduate in ${yours}, ${formatSpan(gap)} after your ${formatMonth(q.latest)} cutoff. Is there any flexibility on the date?`
      : null,
  };
}

function describeGap(close: boolean, readable: boolean, unread: boolean): string {
  if (readable) return 'The description rules out your date too, so this one looks firm. You can still apply.';
  if (unread) return 'The description also mentions graduation dates. Read that line before you decide.';
  return close
    ? 'The description doesn’t mention a graduation date. You can still apply and ask.'
    : 'You can still apply, but this is a real gap.';
}

function explainMajor(profile: Profile, job: Job, q: Of<'major'>): Explanation {
  const { major } = profile.primary;
  const matched = major !== null && q.anyOf.includes(major);
  const label = `${listOr(q.anyOf)} major`;
  const result = base(
    q,
    label,
    chipsToday(q.anyOf.map((m) => ({ label: `${m} major`, matched: m === major }))),
  );
  if (matched) return result;
  if (major === null) {
    return {
      ...result,
      verdict: 'missing',
      title: 'Your major is missing, so this wasn’t checked',
      detail: 'Matching reads your primary education, which has no major.',
    };
  }

  const facts = [
    { label: 'Your major', value: major },
    { label: 'Employer’s filter', value: listOr(q.anyOf) },
  ];
  const sentence = findMajorSentence(job.description, major);
  if (sentence) {
    return {
      ...result,
      verdict: 'covered',
      title: 'The posting names your major, but the filter doesn’t',
      detail: 'You fit the description. Let the recruiter know, since the filter won’t show it.',
      facts: [...facts, { label: 'The posting says', value: `Includes ${major}` }],
      evidence: sentence,
      draftNote: `Hi! I’m a ${major} major, which your posting lists. The filter doesn’t include it, so I may show up as not matching.`,
    };
  }
  return {
    ...result,
    verdict: 'miss',
    title: `They’re looking for ${listOr(q.anyOf)}`,
    detail: 'The description doesn’t mention your major. You can still apply.',
    facts,
  };
}

function explainDegree(profile: Profile, q: Of<'degree'>): Explanation {
  const { degree } = profile.primary;
  const matched = degree !== null && q.anyOf.includes(degree);
  const result = base(
    q,
    listOr(q.anyOf),
    chipsToday(q.anyOf.map((d) => ({ label: d, matched: d === degree }))),
  );
  if (matched) return result;
  return {
    ...result,
    verdict: degree === null ? 'missing' : 'miss',
    title:
      degree === null
        ? 'Your degree is missing, so this wasn’t checked'
        : `They’re looking for ${listOr(q.anyOf)}`,
    detail:
      degree === null
        ? 'Matching reads your primary education, which has no degree.'
        : 'You can still apply, but this is a real gap.',
    facts: degree
      ? [
          { label: 'Your degree', value: degree },
          { label: 'Employer’s filter', value: listOr(q.anyOf) },
        ]
      : [],
  };
}

function explainGpa(profile: Profile, q: Of<'gpa'>): Explanation {
  const { gpa } = profile.primary;
  const label = `${q.min.toFixed(1)}+ GPA`;
  const matched = gpa !== null && gpa >= q.min;
  const result = base(q, label, [{ label, matched }]);
  if (matched) return result;
  if (gpa === null) {
    return {
      ...result,
      verdict: 'missing',
      title: 'Your GPA is missing, so this wasn’t checked',
      detail: 'Matching reads your primary education, which has no GPA.',
    };
  }
  // Compare in hundredths: 3.0 - 2.9 is 0.10000000000000009 in floating point.
  const gap = Math.round((q.min - gpa) * 100);
  const close = gap <= CLOSE_GPA * 100;
  return {
    ...result,
    verdict: close ? 'close' : 'miss',
    title: `Your GPA is ${(gap / 100).toFixed(2)} below the filter`,
    detail: close
      ? 'You can still apply and point to other work.'
      : 'You can still apply, but this is a real gap.',
    facts: [
      { label: 'Your GPA', value: gpa.toFixed(2) },
      { label: 'Employer’s filter', value: label },
    ],
  };
}

/** Today's page shows the alternative you meet, or every one of them if you meet none. */
function chipsToday(chips: Chip[]): Chip[] {
  const matched = chips.filter((c) => c.matched);
  return matched.length ? matched : chips;
}

export function listOr(items: string[]): string {
  if (items.length < 2) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;
}

const OTHER: Record<Exclude<Verdict, 'match'>, string> = {
  missing: 'wasn’t checked',
  covered: 'looks fine once you read the posting',
  excluded: 'needs a closer look',
  close: 'is just outside',
  miss: 'doesn’t match',
};

function summarize(all: Explanation[]): string {
  if (all.length === 0) return 'This employer didn’t set any qualifications.';
  const others = all.map((e) => e.verdict).filter((v) => v !== 'match');
  if (others.length === 0) return 'You match all qualifications. Nice!';
  const lead = `You match ${all.length - others.length} of ${all.length}.`;
  if (others.length === 1) return `${lead} The other one ${OTHER[others[0]]}.`;
  return `${lead} Here’s what’s going on with the rest.`;
}

function summarizeToday(chips: Chip[]): string {
  if (chips.length === 0) return '';
  if (chips.every((c) => c.matched)) return 'You match all qualifications. Nice!';
  if (chips.some((c) => c.matched)) return 'You match some qualifications.';
  return 'You don’t match the qualifications.';
}
