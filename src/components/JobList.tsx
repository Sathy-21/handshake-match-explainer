import { Bookmark, Search } from 'lucide-react';
import { useState } from 'react';
import type { Job, MatchResult, Verdict } from '../lib/types.js';
import { Logo } from './Logo.js';
import { VerdictIcon } from './VerdictIcon.js';

interface Props {
  jobs: Job[];
  selected: string;
  results: Record<string, MatchResult>;
  applied: string[];
  saved: string[];
  onSelect: (id: string) => void;
  onSave: (id: string) => void;
}

/** Most serious first: the card shows one line, so it shows what matters most. */
const ORDER: Verdict[] = ['miss', 'missing', 'excluded', 'close', 'covered', 'match'];

const LINE: Record<Verdict, string> = {
  miss: 'Doesn’t match a requirement',
  missing: 'Not checked: no graduation date',
  close: 'Just outside a requirement',
  covered: 'The posting includes you',
  excluded: 'The posting may not include you',
  match: 'You match',
};

export function JobList({ jobs, selected, results, applied, saved, onSelect, onSave }: Props) {
  const [query, setQuery] = useState('');
  const shown = jobs.filter((job) =>
    `${job.title} ${job.employer} ${job.location}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="list" aria-label="Search results">
      <div className="search">
        <Search size={16} aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search jobs"
          aria-label="Search jobs"
        />
      </div>
      <p className="list-count" role="status">
        {shown.length === 1 ? '1 job found' : `${shown.length} jobs found`}
      </p>
      {shown.length === 0 && (
        <p className="list-empty">
          No jobs match “{query}”.{' '}
          <button className="link" onClick={() => setQuery('')}>Clear search</button>
        </p>
      )}
      <ul>
        {shown.map((job) => {
          const found = results[job.id]?.explanations.map((e) => e.verdict) ?? [];
          const verdict = ORDER.find((v) => found.includes(v));
          const isSaved = saved.includes(job.id);
          return (
            <li key={job.id} className="card" data-selected={job.id === selected}>
              <Logo logo={job.logo} size={40} />
              <button className="card-main" aria-current={job.id === selected} onClick={() => onSelect(job.id)}>
                <span className="card-employer">{job.employer}</span>
                <span className="card-title">{job.title}</span>
                <span className="card-meta">{job.pay} • Internship • {job.shortDates}</span>
                <span className="card-foot">
                  {job.location} • {applied.includes(job.id) ? 'Applied' : job.posted}
                </span>
                {verdict && (
                  <span className="card-verdict" data-verdict={verdict}>
                    <VerdictIcon verdict={verdict} size={15} />
                    {LINE[verdict]}
                  </span>
                )}
              </button>
              <button
                className="icon-button"
                aria-pressed={isSaved}
                aria-label={`Save ${job.title} at ${job.employer}`}
                onClick={() => onSave(job.id)}
              >
                <Bookmark size={18} strokeWidth={1.6} fill={isSaved ? 'currentColor' : 'none'} aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
