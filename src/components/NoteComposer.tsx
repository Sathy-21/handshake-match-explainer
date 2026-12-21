import { Check } from 'lucide-react';
import { useState } from 'react';

const LIMIT = 300;

interface Props {
  draft: string;
  note: string | null;
  onNote: (text: string | null) => void;
}

/** Drafts the message for the student. Nothing is sent until they apply. */
export function NoteComposer({ draft, note, onNote }: Props) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(note ?? draft);

  if (editing) {
    return (
      <form
        className="note"
        onSubmit={(event) => {
          event.preventDefault();
          onNote(text.trim());
          setEditing(false);
        }}
      >
        <label htmlFor="note-text">Note to the recruiter</label>
        <textarea
          id="note-text"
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
          <button className="button primary">Add to application</button>
          <button type="button" className="button" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </form>
    );
  }
  if (note) {
    return (
      <div className="note-added">
        <p><Check size={16} aria-hidden /> <strong>Note added.</strong> It’ll go with your application.</p>
        <blockquote>{note}</blockquote>
        <div>
          <button className="link" onClick={() => { setText(note); setEditing(true); }}>Edit</button>
          <button className="link" onClick={() => { setText(draft); onNote(null); }}>Remove</button>
        </div>
      </div>
    );
  }
  return (
    <div className="actions">
      <button className="button primary" onClick={() => setEditing(true)}>Add a note for the recruiter</button>
    </div>
  );
}
