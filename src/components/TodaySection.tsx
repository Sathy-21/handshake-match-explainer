import { Ban, CircleCheck } from 'lucide-react';
import type { MatchResult } from '../lib/types.js';

/** The section as it works on Handshake now, for comparison. */
export function TodaySection({ result, onOutside }: { result: MatchResult | undefined; onOutside: () => void }) {
  if (!result || result.total === 0) return null;
  return (
    <section className="match-today" id="today-match">
      <h2>What they’re looking for</h2>
      <p className="match-summary">{result.todaySummary}</p>
      <ul className="chips">
        {result.explanations.flatMap((e) => e.today).map((chip) => (
          <li key={chip.label} className="chip" data-verdict={chip.matched ? 'match' : 'miss'}>
            {chip.matched
              ? <CircleCheck className="verdict-icon" data-verdict="match" size={18} aria-label="Matched" />
              : <Ban className="verdict-icon" data-verdict="miss" size={18} aria-label="Unmatched" />}
            {chip.label}
          </li>
        ))}
      </ul>
      <p className="match-basis">
        Matching is based on your profile.
        <button className="link" onClick={onOutside}>Update profile.</button>
      </p>
    </section>
  );
}
