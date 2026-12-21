import { RotateCcw } from 'lucide-react';

export type View = 'today' | 'new';
export type Preview = 'live' | 'loading' | 'error';

interface Props {
  view: View;
  onView: (view: View) => void;
  preview: Preview;
  onPreview: (preview: Preview) => void;
  onReset: () => void;
}

/** Controls for whoever is reviewing. Not part of the proposed design. */
export function PrototypeBar({ view, onView, preview, onPreview, onReset }: Props) {
  return (
    <header className="proto">
      <p>
        <strong>Student prototype</strong>
        <span className="proto-more"> Made-up data. Not an official Handshake page.</span>
      </p>
      <div className="proto-controls">
        <div className="segmented" role="group" aria-label="Compare versions">
          <button aria-pressed={view === 'today'} onClick={() => onView('today')}>
            Today
          </button>
          <button aria-pressed={view === 'new'} onClick={() => onView('new')}>
            With my change
          </button>
        </div>
        <label className="proto-state">
          <span>State</span>
          <select value={preview} onChange={(e) => onPreview(e.target.value as Preview)}>
            <option value="live">Live</option>
            <option value="loading">Loading</option>
            <option value="error">Error</option>
          </select>
        </label>
        <a href="https://github.com/Sathy-21/handshake-match-explainer">Code</a>
        <button className="proto-reset" onClick={onReset}>
          <RotateCcw size={14} aria-hidden /> <span>Reset</span>
        </button>
      </div>
    </header>
  );
}
