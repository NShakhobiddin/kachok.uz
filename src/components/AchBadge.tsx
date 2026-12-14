// Yutuq nishoni: Flow’dagi medal rasmi bo‘lsa — rasm, bo‘lmasa — rangli disk.
import { artImg } from '../data/artImages';
import type { Achievement } from '../data/motivation';
import { PlateBadge } from './Barbell';

const PLATE_VAR: Record<Achievement['plate'], string> = { red: 'var(--plate-red)', blue: 'var(--plate-blue)', yellow: 'var(--plate-yellow)', green: 'var(--plate-green)', white: 'var(--plate-white)' };

export function AchBadge({ a, size = 44, dim }: { a: Achievement; size?: number; dim?: boolean }) {
  const src = artImg('badge', a.id);
  return src ? (
    <img className={`ach-art ${dim ? 'is-locked' : ''}`} src={src} alt="" width={size} height={size} loading="lazy" decoding="async" />
  ) : (
    <PlateBadge color={PLATE_VAR[a.plate]} size={size} dim={dim} />
  );
}
