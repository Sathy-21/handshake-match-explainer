import { FileText, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { Job } from '../lib/types.js';

interface Props {
  job: Job;
  note: string | null;
  onClose: () => void;
  onSubmit: () => void;
}

export function ApplyDialog({ job, note, onClose, onSubmit }: Props) {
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
      {note && (
        <>
          <h3>Your note</h3>
          <blockquote>{note}</blockquote>
        </>
      )}
      <div className="dialog-actions">
        <button className="button" onClick={() => dialog.current?.close()}>Cancel</button>
        <button className="button primary" onClick={onSubmit}>Submit application</button>
      </div>
    </dialog>
  );
}
