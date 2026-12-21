import { useState } from 'react';
import { MONTHS, formatMonth, parts, ym } from '../lib/dates.js';
import type { Explanation, YearMonth } from '../lib/types.js';

interface Props {
  current?: YearMonth | null;
  suggestion: Explanation['suggestion'];
  onSave: (value: YearMonth) => void;
  onCancel?: () => void;
}

const YEARS = [2026, 2027, 2028, 2029, 2030, 2031];

export function GraduationForm({ current = null, suggestion, onSave, onCancel }: Props) {
  const start = current && parts(current);
  const [picking, setPicking] = useState(suggestion === null);
  const [month, setMonth] = useState(start ? String(start.month) : '');
  const [year, setYear] = useState(start ? String(start.year) : '');

  if (!picking && suggestion) {
    return (
      <div className="actions">
        <button className="button primary" onClick={() => onSave(suggestion.graduates)}>
          Use {formatMonth(suggestion.graduates)}
        </button>
        <button className="button" onClick={() => setPicking(true)}>
          Pick another date
        </button>
      </div>
    );
  }
  return (
    <form
      className="date-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(ym(Number(year), Number(month)));
      }}
    >
      <label>
        Month
        <select
          required
          autoFocus={suggestion !== null || current !== null}
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        >
          <option value="" disabled>Month</option>
          {MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
        </select>
      </label>
      <label>
        Year
        <select required value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="" disabled>Year</option>
          {YEARS.map((y) => <option key={y}>{y}</option>)}
        </select>
      </label>
      <button className="button primary">Save date</button>
      {onCancel && <button type="button" className="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
