import { ArrowDown } from 'lucide-react';
import type { Explanation, YearMonth } from '../lib/types.js';
import { GraduationForm } from './GraduationForm.js';
import { NoteComposer } from './NoteComposer.js';
import { VerdictIcon } from './VerdictIcon.js';

interface Props {
  explanation: Explanation;
  note: string | null;
  applied: boolean;
  onSaveGraduation: (value: YearMonth) => void;
  onNote: (text: string | null) => void;
  onShowEvidence: (sentence: string) => void;
}

/** One reason, the facts behind it, and one thing to do next. */
export function ExplanationCard({ explanation: e, note, applied, onSaveGraduation, onNote, onShowEvidence }: Props) {
  return (
    <article className="why" data-verdict={e.verdict}>
      <h3>
        <VerdictIcon verdict={e.verdict} size={20} />
        {e.title}
      </h3>
      <p>{e.detail}</p>
      {e.facts.length > 0 && (
        <dl className="facts">
          {e.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {e.evidence && (
        <button className="link evidence-link" onClick={() => onShowEvidence(e.evidence!)}>
          See it in the posting <ArrowDown size={14} aria-hidden />
        </button>
      )}
      {e.verdict === 'missing' && e.kind === 'graduation' && (
        <GraduationForm suggestion={e.suggestion} onSave={onSaveGraduation} />
      )}
      {e.draftNote && !applied && <NoteComposer draft={e.draftNote} note={note} onNote={onNote} />}
    </article>
  );
}
