import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { formatMonth } from '../lib/dates.js';
import type { MatchResult, Profile, Verdict, YearMonth } from '../lib/types.js';
import type { MatchStatus } from '../useMatches.js';
import { ExplanationCard } from './ExplanationCard.js';
import { GraduationForm } from './GraduationForm.js';
import { VerdictIcon } from './VerdictIcon.js';

interface Props {
  status: MatchStatus;
  result: MatchResult | undefined;
  profile: Profile;
  note: string | null;
  applied: boolean;
  onRetry: () => void;
  onSaveGraduation: (value: YearMonth) => void;
  onNote: (text: string | null) => void;
  onShowEvidence: (sentence: string) => void;
}

const SPOKEN: Record<Verdict, string> = {
  match: 'Matched',
  missing: 'Not checked',
  covered: 'Included in the posting',
  excluded: 'Ruled out in the posting',
  close: 'Just outside',
  miss: 'Not matched',
};

export function MatchSection({ status, result, onRetry, ...rest }: Props) {
  return (
    <section className="match" aria-labelledby="match-heading" aria-busy={status === 'loading'}>
      <h2 id="match-heading">What they’re looking for</h2>
      {status === 'loading' && <Skeleton />}
      {status === 'error' && (
        <div className="match-error" role="alert">
          <p>We couldn’t check your match. You can still apply.</p>
          <button className="button small" onClick={onRetry}>
            <RefreshCw size={15} aria-hidden /> Try again
          </button>
        </div>
      )}
      {status === 'ready' && result && <Results result={result} {...rest} />}
    </section>
  );
}

function Results({ result, profile, ...rest }: { result: MatchResult } & Omit<Props, 'status' | 'result' | 'onRetry'>) {
  if (result.total === 0) {
    return (
      <p className="match-summary">
        {result.summary} The description says who they’re hoping to find.
      </p>
    );
  }
  return (
    <>
      <p className="match-summary" id="match-summary" tabIndex={-1}>{result.summary}</p>
      <ul className="chips">
        {result.explanations.map((e) => (
          <li key={e.qualificationId} className="chip" data-verdict={e.verdict}>
            <VerdictIcon verdict={e.verdict} />
            <span className="sr-only">{SPOKEN[e.verdict]}: </span>
            {e.label}
          </li>
        ))}
      </ul>
      {result.explanations
        .filter((e) => e.verdict !== 'match')
        .map((e) => (
          <ExplanationCard key={`${e.qualificationId}-${e.verdict}`} explanation={e} {...rest} />
        ))}
      <Basis profile={profile} onSaveGraduation={rest.onSaveGraduation} />
    </>
  );
}

/** Shows exactly what was compared, so a wrong or missing detail is easy to spot. */
function Basis({ profile, onSaveGraduation }: Pick<Props, 'profile' | 'onSaveGraduation'>) {
  const [editing, setEditing] = useState(false);
  const { major, gpa, graduates } = profile.primary;
  return (
    <div className="basis">
      <p>
        Checked against your primary education: {major}, {gpa} GPA,{' '}
        {graduates ? `graduating ${formatMonth(graduates)}` : 'no graduation date'}.{' '}
        {graduates && !editing && (
          <button className="link" onClick={() => setEditing(true)}>Change date</button>
        )}
      </p>
      {editing && (
        <GraduationForm
          current={graduates}
          suggestion={null}
          onCancel={() => setEditing(false)}
          onSave={(value) => {
            setEditing(false);
            onSaveGraduation(value);
          }}
        />
      )}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="skeleton">
      <span className="sr-only">Checking your match</span>
      <i style={{ width: 230 }} />
      <div><i className="tall" style={{ width: 104 }} /><i className="tall" style={{ width: 186 }} /></div>
      <i className="block" />
    </div>
  );
}
