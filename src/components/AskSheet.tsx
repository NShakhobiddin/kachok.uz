// «Nima qilib beray?» — odam o'z so'zi bilan yozadi («Yarim soatim bor, zaldaman, katta vazn»), ilova shundan mashg'ulot yoki
// haftalik reja tuzadi (pages/Ask.tsx). Gapni qoidalar tushunadi (engine/wish.ts): internetsiz ham ishlaydi.
import { useEffect, useRef, useState } from 'react';
import { parseWish, understood, type Wish } from '../engine/wish';
import { fx } from '../lib/fx';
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
  const ref = useRef<HTMLTextAreaElement>(null);
  // maydon matnga qarab o'sadi (4 qatorgacha)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [text]);
  const put = (v: string) => {
    setText(v.replace(/\n/g, ' ').slice(0, 300));
    setMiss(false);
  };
  const go = () => {
    if (!text.trim()) return ref.current?.focus();
    const w = parseWish(text);
    if (!understood(w)) {
      fx('warn');
      setMiss(true);
      return ref.current?.focus();
    }
    fx('select');
    onWish(w, text.trim());
  };
  return (
    <div className="stack gap-12">
      <h3 className="title ea-title ea-first">Nima qilib beray?</h3>
      <div className="ea-field ask-field">
        <textarea
          ref={ref}
          rows={2}
          value={text}
          placeholder="Yarim soatim bor, zaldaman, katta vazn"
          aria-label="Nima qilib beray? Oddiy gap bilan yozing"
          aria-describedby="ask-help"
          enterKeyHint="go"
          autoCapitalize="sentences"
          onChange={(e) => put(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              go();
            }
          }}
        />
        <div className="row between gap-8 ask-tools">
          <span id="ask-help" className={`small ${miss ? 'ask-miss' : 'muted'}`} role={miss ? 'alert' : undefined}>
            {miss ? 'Tushunmadim. Vaqt, joy yoki mushakni yozing.' : 'Oddiy gap bilan yozing'}
          </span>
        </div>
      </div>
      <b className="ea-label">Masalan</b>
      <div className="ea-hints" role="group" aria-label="Masalan">
        {EXAMPLES.map((x) => (
          <button
            key={x}
            onClick={() => {
              const cur = text.trim().replace(/[,.]+$/, '');
              if (!cur.toLowerCase().includes(x.toLowerCase())) put(cur ? `${cur}, ${x.charAt(0).toLowerCase()}${x.slice(1)}` : x);
              ref.current?.focus();
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <button className="btn btn-primary btn-block ask-cta" onClick={go}>
        Tuzib ber
      </button>
    </div>
  );
}
