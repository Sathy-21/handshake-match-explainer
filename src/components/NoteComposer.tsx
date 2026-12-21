import { Check } from 'lucide-react';
import { useId, useState } from 'react';

const LIMIT = 300;

interface Props {
  draft: string;
  note: string | null;
  onNote: (text: string | null) => void;
  /** Use a secondary button where something else is the main action. */
  quiet?: boolean;
}

/** Drafts the message for the student. Nothing is sent until they apply. */
export function NoteComposer({ draft, note, onNote, quiet = false }: Props) {
  const [editing, setEditing] = useState(false);
  const [touched, setTouched] = useState(false);
  const [text, setText] = useState(note ?? draft);
  const id = useId();

  function edit(value: string) {
    setText(value);
    setTouched(true);
    setEditing(true);
  }

  if (editing) {
    return (
      <form
        className="note"
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim()) onNote(text.trim());
          setEditing(false);
        }}
      >
        <label htmlFor={id}>Note to the recruiter</label>
        <textarea
          id={id}
          autoFocus
          required
          rows={4}
          maxLength={LIMIT}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <p className="note-hint">
          <span>Goes with your application. Edit it so it sounds like you.</span>
          <span>{text.length}/{LIMIT}</span>
        </p>
        <div className="actions">
          <button className={quiet ? 'button' : 'button primary'}>Add to application</button>
          <button type="button" className="button" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </form>
    );
  }
  // The control that had focus is gone after each step, so hand focus to its replacement.
  if (note) {
    return (
      <div className="note-added" tabIndex={-1} ref={(node) => { if (touched) node?.focus(); }}>
        <p><Check size={16} aria-hidden /> <strong>Note added.</strong> It’ll go with your application.</p>
        <blockquote>{note}</blockquote>
        <div>
          <button className="link" onClick={() => edit(note)}>Edit</button>
          <button className="link" onClick={() => { setTouched(true); onNote(null); }}>Remove</button>
        </div>
      </div>
    );
  }
  return (
    <div className="actions">
      <button className={quiet ? 'button' : 'button primary'} autoFocus={touched} onClick={() => edit(draft)}>
        Add a note for the recruiter
      </button>
    </div>
  );
}
