// Oddiy gap uchun maydon: yoziladi yoki (server yoqqan bo'lsa) aytiladi. «Nima qilib beray?» va «Nima bo'ldi?» oynalari uchun umumiy.
// Aytilgani maydonga matn bo'lib tushadi: odam ko'radi, tuzatadi va o'zi yuboradi. Ovoz xizmati o'chiq bo'lsa — mikrofon tugmasi yo'q.
// Birinchi marta matn yoki ovoz tashqi xizmatga ketishidan oldin rozilik so'raladi (AiConsent); rad etilsa — hammasi qoidalar bilan ishlaydi.
import { useEffect, useRef, useState, type RefObject } from 'react';
import { askVoice, useWishAi } from '../api/wishAi';
import { fx } from '../lib/fx';
import { canRecord, MAX_SEC, record, type RecordError, type Recording } from '../lib/recorder';
import { Icon } from './ui/Icon';

const CONSENT = 'kachok-ai-ok';
const consented = (): boolean | null => {
  try {
    const v = localStorage.getItem(CONSENT);
    return v === '1' ? true : v === '0' ? false : null;
  } catch {
    return null;
  }
};
const NOTE: Record<RecordError | 'limit' | 'empty' | 'send', string> = {
  denied: 'Mikrofonga ruxsat berilmadi. Yozib bering.',
  nomic: 'Mikrofon topilmadi. Yozib bering.',
  fail: 'Mikrofon ishlamadi. Yozib bering.',
  limit: 'Bugungi ovoz tugadi. Yozib bering.',
  empty: 'Eshitilmadi. Yana bir marta ayting.',
  send: 'Ovoz yetib bormadi. Yana ayting yoki yozing.',
};

/** text ga qo'shiladigan aytilgan gap onText bilan keladi */
export function useSay(onText: (said: string) => void) {
  const left = useWishAi();
  const [phase, setPhase] = useState<'idle' | 'start' | 'rec' | 'wait'>('idle');
  const [sec, setSec] = useState(0);
  const [note, setNote] = useState('');
  const [asking, setAsking] = useState<{ run: (yes: boolean) => void } | null>(null);
  const rec = useRef<Recording | null>(null);
  const alive = useRef(true);
  const said = useRef(onText);
  said.current = onText;
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      rec.current?.cancel();
      rec.current = null;
    };
  }, []);

  const finish = async () => {
    const r = rec.current;
    rec.current = null;
    if (!r) return;
    setPhase('wait');
    const audio = await r.stop().catch(() => null);
    const got = audio && alive.current ? await askVoice(audio, () => alive.current) : 'fail';
    if (!alive.current) return;
    setPhase('idle');
    if (typeof got === 'object') return said.current(got.text);
    fx('warn');
    setNote(NOTE[got === 'fail' ? 'send' : got]);
  };
  const stop = useRef(finish);
  stop.current = finish;
  useEffect(() => {
    if (phase !== 'rec') return;
    const t0 = Date.now();
    setSec(0);
    const t = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      setSec(s);
      if (s >= MAX_SEC) void stop.current();
    }, 250);
    return () => clearInterval(t);
  }, [phase]);

  const start = async () => {
    if (left.voice === 0) return setNote(NOTE.limit);
    setNote('');
    setPhase('start');
    const r = await record();
    if (typeof r === 'string') {
      setPhase('idle');
      return setNote(NOTE[r]);
    }
    if (!alive.current) return r.cancel();
    rec.current = r;
    setPhase('rec');
  };
  /** tashqi xizmatga yuborishdan oldin: rozi bo'lsa — true, avval rad etgan bo'lsa — false, so'ralmagan bo'lsa — so'raladi */
  const consent = (run: (yes: boolean) => void, again = false) => {
    const v = consented();
    if (v === true || (v === false && !again)) return run(v);
    setAsking({ run });
  };
  return {
    left,
    phase,
    sec,
    note,
    voice: left.voice !== null && canRecord(),
    clear: () => setNote(''),
    mic: () => {
      if (phase === 'rec') return void finish();
      if (phase === 'idle') consent((yes) => void (yes && start()), true);
    },
    consent,
    asking: asking && {
      reply: (yes: boolean) => {
        try {
          localStorage.setItem(CONSENT, yes ? '1' : '0');
        } catch {
          /* xotira yopiq — keyingi safar yana so'raladi */
        }
        setAsking(null);
        asking.run(yes);
      },
    },
  };
}
export type Say = ReturnType<typeof useSay>;

interface FieldProps {
  say: Say;
  text: string;
  onText: (v: string) => void;
  onGo: () => void;
  label: string;
  placeholder: string;
  /** tushunilmaganda — maydon ostidagi yozuv */
  miss?: string;
  busy?: boolean;
  field: RefObject<HTMLTextAreaElement | null>;
}

export function SayField({ say, text, onText, onGo, label, placeholder, miss, busy, field }: FieldProps) {
  // maydon matnga qarab o'sadi (4 qatorgacha)
  useEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [text, field]);
  const { phase } = say;
  const warn = phase === 'idle' && !busy ? miss || say.note : '';
  return (
    <div className="ea-field ask-field">
      <textarea
        ref={field}
        rows={2}
        value={text}
        placeholder={placeholder}
        aria-label={label}
        aria-describedby="say-help"
        enterKeyHint="go"
        autoCapitalize="sentences"
        readOnly={busy || phase === 'wait'}
        onChange={(e) => (say.clear(), onText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (phase === 'idle') onGo();
          }
        }}
      />
      <div className="row between gap-8 ask-tools">
        <span id="say-help" className={`small ${warn ? 'ask-miss' : 'muted'}`} role={warn ? 'alert' : 'status'}>
          {warn || (phase === 'start' ? 'Mikrofon yoqilyapti…' : phase === 'rec' ? 'Gapiring, eshityapman' : phase === 'wait' ? 'Matnga aylantiryapman…' : say.voice ? 'Yozing yoki ayting' : 'Oddiy gap bilan yozing')}
        </span>
        {say.voice && (
          <span className="row gap-8">
            {phase === 'rec' && (
              <b className="num small" aria-hidden="true">
                0:{String(say.sec).padStart(2, '0')}
              </b>
            )}
            <button className={`ask-mic ${phase}`} onClick={say.mic} disabled={busy || phase === 'start' || phase === 'wait'} aria-label={phase === 'rec' ? 'Bo‘ldi, matnga aylantirish' : 'Ovoz bilan aytish'}>
              {phase === 'rec' ? <Icon name="check" size={24} /> : phase === 'idle' ? <Icon name="mic" size={24} /> : <i className="ask-wait" />}
            </button>
          </span>
        )}
      </div>
    </div>
  );
}

/** Birinchi marta: nima, qayerga yuborilishi. Rad etilsa ham oyna ishlayveradi — faqat qoidalar bilan */
export function AiConsent({ say }: { say: Say }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  if (!say.asking) return null;
  return (
    <div className="stack gap-12 ask-agree" ref={box} tabIndex={-1} role="group" aria-label="AI yordamchi">
      <h3 className="title ea-title ea-first">AI yordamchi</h3>
      <p>Gapingizni tushunish uchun u tashqi AI xizmatlariga yuboriladi: ovoz ElevenLabs’ga, matn Anthropic’ga.</p>
      <p className="muted">Ismingiz, raqamingiz va profilingiz yuborilmaydi. Ilova ovozni saqlamaydi. Mashqlarni ilovaning o‘z qoidalari tanlaydi.</p>
      <button className="btn btn-primary btn-block ask-cta" onClick={() => (fx('select'), say.asking?.reply(true))}>
        Roziman
      </button>
      <button className="btn btn-block ask-no" onClick={() => say.asking?.reply(false)}>
        AI’siz davom etaman
      </button>
    </div>
  );
}
