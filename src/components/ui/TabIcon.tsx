// Pastki panel ikonkalari («Qalin va o‘zimizniki»): qalinroq chiziq, Mashqlar — qiya gantel, Ovqat — bug‘i chiqayotgan kosa,
// Natija — ramkadagi o‘sish chizig‘i. Tanlangan bo‘limda ikonka to‘ladi; ichidagi «kesik» chiziqlar lime kapsula rangida (--accent).
export type TabIconName = 'home' | 'dumbbell' | 'food' | 'chart';

const CUT = { stroke: 'var(--accent)' } as const;
const CUT_FILL = { fill: 'var(--accent)' } as const;

function Glyph({ name, on }: { name: TabIconName; on: boolean }) {
  const fill = on ? 'currentColor' : 'none';
  switch (name) {
    case 'home':
      return (
        <>
          <path d="M4 11.2 12 4.3l8 6.9v8.3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z" fill={fill} />
          <path d="M10 21v-4.2a2 2 0 0 1 4 0V21" style={on ? CUT : undefined} strokeWidth={on ? 2 : undefined} />
        </>
      );
    case 'dumbbell':
      return (
        <g transform="rotate(-45 12 12)">
          <rect x="3" y="9.3" width="2.6" height="5.4" rx="1" fill={fill} />
          <rect x="5.6" y="7" width="3.2" height="10" rx="1.2" fill={fill} />
          <path d="M8.8 12h6.4" strokeWidth={on ? 2.8 : undefined} />
          <rect x="15.2" y="7" width="3.2" height="10" rx="1.2" fill={fill} />
          <rect x="18.4" y="9.3" width="2.6" height="5.4" rx="1" fill={fill} />
        </g>
      );
    case 'food':
      return (
        <>
          <path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z" fill={fill} />
          <path d="M9 20.4h6M8.5 3.8c-1 1 .9 1.9 0 3.6M12 3.3c-1 1 .9 1.9 0 3.6M15.5 3.8c-1 1 .9 1.9 0 3.6" />
        </>
      );
    case 'chart':
      return (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill={fill} />
          <path d="m7.5 15.5 3-3.2 2.7 2.2 3.6-4.5" style={on ? CUT : undefined} strokeWidth={on ? 2.2 : undefined} />
          <circle cx="16.8" cy="10" r={on ? 1.3 : 1.2} fill="currentColor" stroke="none" style={on ? CUT_FILL : undefined} />
        </>
      );
  }
}

export function TabIcon({ name, on, size = 22 }: { name: TabIconName; on: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <Glyph name={name} on={on} />
    </svg>
  );
}
