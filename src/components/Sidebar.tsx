import {
  Building2, CalendarDays, Compass, GraduationCap, Handshake, Inbox, Newspaper, Sparkles, SquareUserRound, UsersRound,
} from 'lucide-react';

const groups = [
  [
    { label: 'Home', Icon: Compass },
    { label: 'Jobs', Icon: Building2 },
    { label: 'Career center', Icon: GraduationCap },
    { label: 'Jobs toolkit', Icon: Sparkles },
  ],
  [
    { label: 'Inbox', Icon: Inbox, count: 4 },
    { label: 'Events', Icon: CalendarDays },
    { label: 'People', Icon: UsersRound },
    { label: 'Employers', Icon: SquareUserRound },
    { label: 'Feed', Icon: Newspaper },
  ],
];

export function Sidebar({ onOutside }: { onOutside: () => void }) {
  return (
    <nav className="sidebar" aria-label="Main">
      <span className="mark" aria-hidden>
        <Handshake size={18} strokeWidth={2.2} />
      </span>
      {groups.map((items) => (
        <ul key={items[0].label}>
          {items.map(({ label, Icon, count }: { label: string; Icon: typeof Compass; count?: number }) => (
            <li key={label}>
              <button
                aria-current={label === 'Jobs' ? 'page' : undefined}
                onClick={label === 'Jobs' ? undefined : onOutside}
              >
                <Icon size={18} strokeWidth={1.6} aria-hidden />
                {label}
                {count && <span className="count">{count}</span>}
              </button>
            </li>
          ))}
        </ul>
      ))}
    </nav>
  );
}
