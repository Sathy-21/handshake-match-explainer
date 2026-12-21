import { FileText, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { Job } from '../lib/types.js';
import { NoteComposer } from './NoteComposer.js';

interface Props {
  job: Job;
  /** Set when there's something about the match worth telling the recruiter. */
  draft: string | null;
  note: string | null;
  onNote: (text: string | null) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export function ApplyDialog({ job, draft, note, onNote, onClose, onSubmit }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="apply-heading">
      <form method="dialog" className="dialog-close">
        <button className="icon-button" aria-label="Close"><X size={20} aria-hidden /></button>
      </form>
      <h2 id="apply-heading">Apply to {job.employer}</h2>
      <p>{job.title}</p>
      <h3>Resume</h3>
      <div className="file"><FileText size={20} strokeWidth={1.6} aria-hidden /> Maya_Okafor_Resume.pdf</div>
      {draft && (
        <>
          <h3>Optional note</h3>
          {!note && <p className="dialog-hint">You may show up as not matching. A short note can explain why.</p>}
          <NoteComposer draft={draft} note={note} onNote={onNote} quiet />
        </>
      )}
      <div className="dialog-actions">
        <button className="button" onClick={() => dialog.current?.close()}>Cancel</button>
        <button className="button primary" onClick={onSubmit}>Submit application</button>
      </div>
    </dialog>
  );
}
