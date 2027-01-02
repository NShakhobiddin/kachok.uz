// «Nima qilib beray?» — odam o'z so'zi bilan yozadi («Yarim soatim bor, zaldaman, katta vazn»), ilova shundan mashg'ulot yoki
// haftalik reja tuzadi (pages/Ask.tsx). Gapni avval qoidalar tushunadi (engine/wish.ts): internetsiz ham ishlaydi. Ular yetmaganda va
// server yoqqan bo'lsa — AI (api/wishAi.ts); mikrofon ham shunda chiqadi (SayField).
import { useEffect, useRef, useState } from 'react';
import { askWish } from '../api/wishAi';
import { parseWish, understood, type Wish } from '../engine/wish';
import { mergeWish, needsAi } from '../engine/wishAi';
import { fx } from '../lib/fx';
import { AiConsent, SayField, useSay } from './SayField';
import { Sheet } from './ui/Sheet';

const EXAMPLES = ['15 daqiqam bor', 'Uydaman, jihoz yo‘q', 'Belim og‘riyapti', 'Haftada 3 kun'];

export function AskSheet({ open, onClose, onWish, first = '' }: { open: boolean; onClose: () => void; onWish: (w: Wish, text: string) => void; first?: string }) {
  return (
    <Sheet open={open} onClose={onClose} label="Nima qilib beray?">
      {open && <AskForm onWish={onWish} first={first} />}
    </Sheet>
  );
}

function AskForm({ onWish, first }: { onWish: (w: Wish, text: string) => void; first: string }) {
  const [text, setText] = useState(first);
  const [miss, setMiss] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const open = useRef(true);
  useEffect(() => {
    open.current = true;
    return () => void (open.current = false);
  }, []);
  const put = (v: string) => {
    setText(v.replace(/\n/g, ' ').slice(0, 300));
    setMiss(false);
  };
  /** yozilganiga qo'shish: chiplar va aytilgan gap */
  const add = (x: string) => {
    const cur = text.trim().replace(/[,.]+$/, '');
    if (!cur.toLowerCase().includes(x.toLowerCase())) put(cur ? `${cur}, ${x.charAt(0).toLowerCase()}${x.slice(1)}` : x);
  };
  const say = useSay(add);
  const done = (w: Wish) => {
    if (!understood(w)) {
      fx('warn');
      setMiss(true);
      return;
    }
    fx('select');
    onWish(w, text.trim());
  };
  const go = () => {
    if (!text.trim()) return ref.current?.focus();
    const w = parseWish(text);
    // qoidalar yetarli tushunsa — darrov; aks holda AI (yoqilgan bo'lsa). Javob kelmasa — qoidalar topgani
    if (!say.left.ai || !needsAi(w, text)) return done(w);
    say.consent(async (yes) => {
      if (!yes) return done(w);
      setBusy(true);
      const got = await askWish(text.trim(), () => open.current);
      if (!open.current) return;
      setBusy(false);
      done(mergeWish(w, got));
    });
  };
  if (say.asking) return <AiConsent say={say} />;
  return (
    <div className="stack gap-12">
      <h3 className="title ea-title ea-first">Nima qilib beray?</h3>
      <SayField
        say={say}
        field={ref}
        text={text}
        onText={put}
        onGo={go}
        busy={busy}
        label="Nima qilib beray? Oddiy gap bilan yozing"
        placeholder="Yarim soatim bor, zaldaman, katta vazn"
        miss={miss ? 'Tushunmadim. Vaqt, joy yoki mushakni yozing.' : ''}
      />
      <b className="ea-label">Masalan</b>
      <div className="ea-hints" role="group" aria-label="Masalan">
        {EXAMPLES.map((x) => (
          <button
            key={x}
            disabled={busy}
            onClick={() => {
              add(x);
              ref.current?.focus();
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <button className="btn btn-primary btn-block ask-cta" onClick={go} disabled={busy || say.phase !== 'idle'} aria-busy={busy}>
        {busy ? 'O‘qiyapman…' : 'Tuzib ber'}
      </button>
    </div>
  );
}
