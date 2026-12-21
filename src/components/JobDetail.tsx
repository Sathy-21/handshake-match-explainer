import {
  Banknote, Bookmark, BriefcaseBusiness, ChevronDown, ChevronLeft, CircleCheck, FileText, MapPin, UsersRound,
} from 'lucide-react';
import { useEffect, useState, type Ref } from 'react';
import type { DescriptionBlock, Job, MatchResult, Profile, YearMonth } from '../lib/types.js';
import type { MatchStatus } from '../useMatches.js';
import { Logo } from './Logo.js';
import { MatchSection } from './MatchSection.js';
import type { View } from './PrototypeBar.js';
import { TodaySection } from './TodaySection.js';

interface Props {
  ref: Ref<HTMLElement>;
  job: Job;
  profile: Profile;
  view: View;
  status: MatchStatus;
  result: MatchResult | undefined;
  note: string | null;
  applied: boolean;
  saved: boolean;
  onBack: () => void;
  onSave: () => void;
  onOutside: () => void;
  onRetry: () => void;
  onSaveGraduation: (value: YearMonth) => void;
  onNote: (text: string | null) => void;
  onApply: () => void;
  onWithdraw: () => void;
}

export function JobDetail({ ref, job, profile, view, status, result, note, applied, saved, ...on }: Props) {
  const [highlight, setHighlight] = useState<string | null>(null);

  useEffect(() => {
    if (!highlight) return;
    const target = document.getElementById('evidence');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    target?.focus({ preventScroll: true });
  }, [highlight]);

  return (
    <main className="detail" ref={ref}>
      <div className="detail-inner">
        <button className="back link" onClick={on.onBack}>
          <ChevronLeft size={18} aria-hidden /> All jobs
        </button>
        <div className="employer">
          <Logo logo={job.logo} size={56} />
          <div>
            <strong>{job.employer}</strong>
            <span>{job.industry}</span>
          </div>
        </div>
        <h1>{job.title}</h1>
        <p className="posted">Posted {job.posted} • Apply by {job.applyBy}</p>

        {applied && (
          <div className="applied" role="status">
            <CircleCheck size={20} fill="currentColor" stroke="#a5e0a0" aria-hidden />
            <span>
              Applied on December 21, 2026
              {note && view === 'new' && <small>Your note went with it.</small>}
            </span>
            <button className="button" onClick={on.onWithdraw}>Withdraw application</button>
          </div>
        )}

        <div className="job-actions">
          <button className="button" aria-pressed={saved} onClick={on.onSave}>
            <Bookmark size={17} strokeWidth={1.7} fill={saved ? 'currentColor' : 'none'} aria-hidden />
            {saved ? 'Saved' : 'Save'}
          </button>
          <button className="button" onClick={on.onOutside}>
            Share <ChevronDown size={16} aria-hidden />
          </button>
          <button className="button primary" disabled={applied} onClick={on.onApply}>Apply</button>
        </div>

        {view === 'new' && (
          <MatchSection
            status={status}
            result={result}
            profile={profile}
            note={note}
            applied={applied}
            onRetry={on.onRetry}
            onSaveGraduation={on.onSaveGraduation}
            onNote={on.onNote}
            onShowEvidence={(sentence) => {
              // Clear first, so a second click scrolls again.
              setHighlight(null);
              requestAnimationFrame(() => setHighlight(sentence));
            }}
          />
        )}

        <section className="glance">
          <h2>At a glance</h2>
          <ul>
            <li><Banknote size={20} strokeWidth={1.6} aria-hidden /><b>{job.pay}</b></li>
            <li>
              <MapPin size={20} strokeWidth={1.6} aria-hidden />
              <b>{job.workplace === job.location ? job.location : `${job.workplace} • ${job.location}`}</b>
            </li>
            <li>
              <BriefcaseBusiness size={20} strokeWidth={1.6} aria-hidden />
              <span><b>Internship</b>Full-time • {job.dates}</span>
            </li>
            <li><FileText size={20} strokeWidth={1.6} aria-hidden /><b>{job.authorization}</b></li>
          </ul>
        </section>

        <section className="description">
          <h2>Job description</h2>
          {job.description.map((block, i) => <Block key={i} block={block} highlight={view === 'new' ? highlight : null} />)}
        </section>

        {view === 'today' && status === 'ready' && <TodaySection result={result} onOutside={on.onOutside} />}

        <section className="about">
          <h2>About the employer</h2>
          <div className="employer small">
            <Logo logo={job.logo} size={48} />
            <div>
              <strong>{job.employer}</strong>
              <span>{job.industry}</span>
            </div>
          </div>
          <span className="fact-chip"><UsersRound size={16} strokeWidth={1.6} aria-hidden />{job.size}</span>
        </section>
      </div>
    </main>
  );
}

function Block({ block, highlight }: { block: DescriptionBlock; highlight: string | null }) {
  if (block.type === 'heading') return <h3>{block.text}</h3>;
  if (block.type === 'paragraph') return <p>{block.text}</p>;
  return (
    <ul>
      {block.items.map((item) => (
        <li key={item}>
          {item === highlight ? <mark id="evidence" tabIndex={-1}>{item}</mark> : item}
        </li>
      ))}
    </ul>
  );
}
