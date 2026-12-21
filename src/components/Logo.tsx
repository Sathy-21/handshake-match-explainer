import type { Job } from '../lib/types.js';

export function Logo({ logo, size }: { logo: Job['logo']; size: number }) {
  return (
    <span
      className="logo"
      style={{ background: logo.color, width: size, height: size, fontSize: size * 0.48 }}
      aria-hidden
    >
      {logo.text}
    </span>
  );
}
