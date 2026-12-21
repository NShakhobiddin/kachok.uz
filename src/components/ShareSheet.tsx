// Ulashish oynasi (izoh 12, «C»): yutuq kartochkalari (yangi rekord, jami kg, ketma-ket haftalar) — eng yaxshisi birinchi,
// surib boshqasi tanlanadi; oxirida to'liq mashg'ulot (hafta) kartochkasi. «Ulashish» (rasm bilan) yoki Telegram'da matn,
// yonida rasmni saqlash. Kirgan foydalanuvchida «Do‘stlar lentasiga ham joylash» belgisi — ulashganda lentaga ham yuboriladi.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiEnabled } from '../api/client';
import { postCard, serverless } from '../api/social';
import { useStore } from '../store/useStore';
import { appUrl, canShareFiles, saveImage, shareImage, telegramShare } from '../lib/share';
import { renderCard, type CardData, type FeedCard, type HeroCard } from '../lib/shareCard';
import { HERO_NAME } from '../lib/shareHeroes';
import { Icon } from './ui/Icon';
import { Sheet } from './ui/Sheet';

type Img = { blob: Blob; url: string } | null;
const slideName = (c: CardData) => (c.kind === 'hero' ? HERO_NAME[c.tag] : c.kind === 'week' ? 'haftalik hisobot' : 'to‘liq mashg‘ulot');

/** card — lentaga joylanadigan va oxirgi slayd; heroes — yutuqlar (birinchisi oynada birinchi ko'rinadi) */
export function ShareSheet({
  open,
  onClose,
  card,
  heroes = [],
  text,
  filename,
  feedId,
}: {
  open: boolean;
  onClose: () => void;
  card: FeedCard;
  heroes?: HeroCard[];
  text: string;
  filename: string;
  feedId?: string;
}) {
  const account = useStore((s) => s.account);
  const [feed, setFeed] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [toFeed, setToFeed] = useState(true);
  const [imgs, setImgs] = useState<Img[]>([]);
  const [failed, setFailed] = useState(false);
  const [idx, setIdx] = useState(0);
  const car = useRef<HTMLDivElement>(null);
  const [slides, setSlides] = useState<CardData[]>([]);
  const files = canShareFiles();
  const fullText = `${text}\n${appUrl()}`;
  const feedOk = !!feedId && (serverless() || (apiEnabled && !!account));
  // boshqa hafta/mashg'ulot ulashilsa — «Lentaga joylandi» holati oldingisidan qolib ketmasin
  useEffect(() => setFeed('idle'), [feedId]);
  useEffect(() => {
    if (!open) return;
    // kartochkalar mazmuni ochilgan paytdagisi
    const list: CardData[] = [...heroes, card];
    setSlides(list);
    setIdx(0);
    setFailed(false);
    setImgs(list.map(() => null));
    car.current?.scrollTo({ left: 0 });
    const urls: string[] = [];
    let alive = true;
    (async () => {
      for (let i = 0; i < list.length && alive; i++) {
        try {
          const blob = await renderCard(list[i], appUrl());
          if (!alive) return;
          const url = URL.createObjectURL(blob);
          urls.push(url);
          setImgs((a) => a.map((x, j) => (j === i ? { blob, url } : x)));
        } catch {
          if (alive && i === 0) setFailed(true);
        }
      }
    })();
    return () => {
      alive = false;
      urls.forEach((u) => URL.revokeObjectURL(u));
      setImgs([]);
    };
  }, [open]);

  const img = imgs[idx] ?? null;
  const n = slides.length;
  const cur = slides[idx];
  const fname = cur?.kind === 'hero' ? filename.replace(/\.png$/, `-${cur.tag}.png`) : filename;
  const post = () => {
    if (!feedOk || !toFeed || feed === 'busy' || feed === 'done' || !feedId) return;
    setFeed('busy');
    postCard(feedId, card).then(
      () => setFeed('done'),
      () => setFeed('error'),
    );
  };
  const go = (i: number) => {
    const el = car.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <Sheet open={open} onClose={onClose} label="Ulashish">
      <div className="stack gap-12">
        <h3 className="title">Ulashish</h3>
        <div
          ref={car}
          className="shr-car"
          tabIndex={n > 1 ? 0 : -1}
          role="group"
          aria-roledescription="karusel"
          aria-label="Ulashiladigan rasmlar"
          onKeyDown={(e) => {
            const to = e.key === 'ArrowRight' ? idx + 1 : e.key === 'ArrowLeft' ? idx - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
            if (to === null) return;
            e.preventDefault();
            go(Math.max(0, Math.min(n - 1, to)));
          }}
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
            if (i !== idx) setIdx(Math.max(0, Math.min(n - 1, i)));
          }}
        >
          {slides.map((s, i) => (
            <div key={i} className="shr-sl" role="group" aria-roledescription="slayd" aria-label={`${i + 1} / ${n}: ${slideName(s)}`}>
              <div className="share-preview">
                {imgs[i] ? <img src={imgs[i]!.url} alt={`Ulashiladigan rasm: ${slideName(s)}`} /> : <span className="small muted">{failed && i === 0 ? 'Rasm yaratilmadi — matn bilan ulashing' : 'Rasm tayyorlanmoqda…'}</span>}
              </div>
            </div>
          ))}
        </div>
        {n > 1 && (
          <>
            <div className="shr-dots" aria-hidden="true">
              {slides.map((_, i) => (
                <i key={i} className={i === idx ? 'on' : undefined} onClick={() => go(i)} />
              ))}
            </div>
            <p className="small muted shr-hint">Surib boshqasini tanlang: {slides.slice(1).map(slideName).join(', ')}</p>
          </>
        )}
        {feedOk &&
          (feed === 'done' ? (
            <div className="shr-feed">
              <Icon name="check" size={20} style={{ color: 'var(--accent)' }} />
              <span className="grow">Lentaga joylandi</span>
              <Link to="/friends" className="btn btn-ghost btn-sm">
                Lenta
              </Link>
            </div>
          ) : (
            <label className="shr-feed">
              <input type="checkbox" checked={toFeed} disabled={feed === 'busy'} onChange={(e) => setToFeed(e.target.checked)} />
              <span className="grow">{feed === 'error' ? 'Lentaga joylanmadi — yana urinib ko‘ring' : feed === 'busy' ? 'Lentaga joylanmoqda…' : 'Do‘stlar lentasiga ham joylash'}</span>
            </label>
          ))}
        <div className="row gap-8">
          {files && img ? (
            <button
              className="btn btn-primary grow"
              onClick={() => {
                post();
                void shareImage(img.blob, fullText, fname);
              }}
            >
              <Icon name="share" size={18} /> Ulashish
            </button>
          ) : (
            <button
              className="btn btn-primary grow"
              onClick={() => {
                post();
                telegramShare(text);
              }}
            >
              <Icon name="share" size={18} /> Telegram’da yuborish
            </button>
          )}
          <button
            className="btn btn-secondary shr-dl"
            aria-label="Rasmni saqlash"
            disabled={!img}
            onClick={() => {
              if (!img) return;
              post();
              saveImage(img.blob, fname);
            }}
          >
            <Icon name="download" size={20} />
          </button>
        </div>
        {files && img && (
          <button
            className="btn btn-ghost btn-block"
            onClick={() => {
              post();
              telegramShare(text);
            }}
          >
            Telegram’da matn bilan yuborish
          </button>
        )}
      </div>
    </Sheet>
  );
}
