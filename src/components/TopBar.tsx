import { Bell } from 'lucide-react';

export function TopBar({ name, onOutside }: { name: string; onOutside: () => void }) {
  const initials = name.split(' ').map((part) => part[0]).join('');
  return (
    <nav className="topbar" aria-label="Jobs">
      <div className="tabs">
        <button className="tab-title" onClick={onOutside}>Jobs</button>
        <button aria-current="page">Search</button>
        <button onClick={onOutside}>Saved</button>
      </div>
      <button className="icon-button" aria-label="Notifications" onClick={onOutside}>
        <Bell size={20} strokeWidth={1.7} aria-hidden />
      </button>
      <span className="avatar" title={name}>{initials}</span>
    </nav>
  );
}
