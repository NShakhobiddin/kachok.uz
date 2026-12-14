// Mashqlar → Mushaklar: old va orqa tana yonma-yon, har guruh ustida shu guruh mashqlari soni.
// Mushak bosilsa — shu guruh sahifasi (/muscles/:group). Raqamlar faqat ko'rinish uchun (bosilmaydi):
// ekran o'quvchi va klaviatura uchun xuddi shu guruhlar ostidagi tugmalar qatorida ham bor.
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BODY_GROUPS, groupOfMuscle, type BodyGroup, type BodyGroupId, type BodyView } from '../data/bodyGroups';
import { BODYMAP2D, type Body2D } from '../data/bodymap2d';
import { groupExercises } from '../engine/bodyGroups';
import { BodyMap2D, useBody2D } from './BodyMap2D';
import '../styles/body-groups.css';

let counts: Record<BodyGroupId, number> | null = null;
/** har guruhdagi mashqlar soni (bir marta hisoblanadi — ro'yxat o'zgarmaydi) */
export function groupCounts(): Record<BodyGroupId, number> {
  counts ??= Object.fromEntries(BODY_GROUPS.map((g) => [g.id, groupExercises(g).length])) as Record<BodyGroupId, number>;
  return counts;
}

/**
 * Raqam joyi (rasm eni va bo'yiga nisbatan foiz): guruhning birinchi qismi, ko'rsatilgan tomondagi yarmi markazida.
 * Yo'llar faqat mutlaq M/C/Z buyruqlaridan iborat — sonlar juft-juft x, y.
 */
export function groupAnchor(body: Body2D, g: BodyGroup): [number, number] | null {
  const { h, half, paths } = BODYMAP2D[body];
  const v = g.pill.view;
  const d = paths[v][g.parts[0][0]] ?? g.parts.map(([k]) => paths[v][k]).find(Boolean);
  if (!d) return null;
  const [x0, hw] = half[v];
  const n = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  let pts: [number, number][] = [];
  for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
  const mid = x0 + hw / 2;
  if (g.pill.side !== 'c') {
    const side = pts.filter(([x]) => (g.pill.side === 'r' ? x > mid : x < mid));
    if (side.length > pts.length * 0.3) pts = side;
  }
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return [((cx - x0) / hw) * 100, (cy / h) * 100];
}

export function BodyGroupMap() {
  const nav = useNavigate();
  const body = useBody2D();
  const n = groupCounts();
  const pills = useMemo(() => BODY_GROUPS.map((g) => ({ g, at: groupAnchor(body, g) })), [body]);
  const open = (id: BodyGroupId) => nav(`/muscles/${id}`);

  return (
    <div className="bgm">
      <div className="bgm-maps">
        {(['front', 'back'] as BodyView[]).map((v) => (
          <figure key={v} className="bgm-col">
            <div className="bgm-body">
              <BodyMap2D views={[v]} fluid body={body} onSelectMuscle={(m) => groupOfMuscle(m) && open(groupOfMuscle(m)!.id)} />
              {pills
                .filter((p) => p.g.pill.view === v && p.at && n[p.g.id])
                .map(({ g, at }) => (
                  <span key={g.id} className="bgm-pill num" style={{ left: `${at![0]}%`, top: `${at![1]}%` }} aria-hidden="true">
                    {n[g.id]}
                  </span>
                ))}
            </div>
            <figcaption className="eyebrow">{v === 'front' ? 'Old tomon' : 'Orqa tomon'}</figcaption>
          </figure>
        ))}
      </div>
      <div className="hscroll bgm-chips" role="group" aria-label="Mushak guruhlari">
        {BODY_GROUPS.map((g) => (
          <button key={g.id} className="chip" onClick={() => open(g.id)}>
            {g.title} <span className="num faint">{n[g.id]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
