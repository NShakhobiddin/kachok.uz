// Ovqat → Bozorlik: kunlik me'yor 3 kun yoki haftaga va kishilar soniga ko'paytirilgan ro'yxat. Menyu emas — nima va qancha olish kerakligi.
// «Tanlash» — yemaydiganini olib tashlash (miqdor qolganlariga bo'linadi), «+» — o'ziniki, pastda — uydagilarga yuborish.
import { useEffect, useMemo, useRef, useState } from 'react';
import { HAND_FOODS, HAND_FOODS_VEG } from '../components/EatSheet';
import { FoodImg } from '../components/FoodImg';
import { BackButton } from '../components/ui/BackButton';
import { Segmented } from '../components/ui/controls';
import { FoodIcon } from '../components/ui/FoodIcon';
import { HandIcon } from '../components/ui/HandIcon';
import { Icon } from '../components/ui/Icon';
import { Sheet } from '../components/ui/Sheet';
import { foodImg } from '../data/foodImages';
import { goodsOf } from '../data/goods';
import { handNorm } from '../engine/hands';
import { fmtKcal } from '../engine/plate';
import { goodOn, ownNames, shoppingList, shoppingText } from '../engine/shopping';
import { fx } from '../lib/fx';
import { shareText } from '../lib/share';
import { useBack } from '../lib/useBack';
import { useNutrition } from '../lib/useNutrition';
import { MAX_OWN, MAX_PEOPLE, NO_SHOPPING } from '../store/sanitize';
import { useStore } from '../store/useStore';
import '../styles/food-pages.css';

const uid = () => 'x' + Math.random().toString(36).slice(2, 10);

export default function Market() {
  const back = useBack('/nutrition?tab=foods');
  const { np } = useNutrition();
  const prefs = useStore((s) => s.profile!.dietPrefs);
  const shop = useStore((s) => s.shopping) ?? NO_SHOPPING;
  const setShop = useStore((s) => s.setShopping);
  const norm = handNorm(np);
  const groups = useMemo(() => shoppingList(norm, shop, prefs), [norm, shop, prefs]);
  const labels = prefs.vegetarian ? HAND_FOODS_VEG : HAND_FOODS;
  /** qaysi guruh tanlanmoqda; yopilayotganda ham mazmuni turib tursin */
  const [choosing, setChoosing] = useState<number | null>(null);
  const lastG = useRef(0);
  if (choosing !== null) lastG.current = choosing;
  const g = lastG.current;
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const own = Object.entries(shop.own);
  const ids = [...groups.flatMap((x) => x.items.map((i) => i.good.id)), ...own.map(([id]) => id)];
  const got = new Set(shop.got);
  const done = ids.length > 0 && ids.every((id) => got.has(id));
  const toggle = (id: string) => {
    fx(got.has(id) ? 'remove' : 'tap');
    setShop({ got: got.has(id) ? shop.got.filter((x) => x !== id) : [...shop.got, id] });
  };
  const clear = () => {
    const before = shop.got;
    fx('tap');
    setShop({ got: [] });
    setToast({ text: 'Belgilar olib tashlandi', undo: () => setShop({ got: before }) });
  };
  const people = (n: number) => {
    fx('tap');
    setShop({ people: n });
  };
  const send = async () => {
    const r = await shareText(shoppingText(groups, labels, shop));
    if (r === 'copied') setToast({ text: 'Ro‘yxat nusxalandi, chatga qo‘ying' });
  };

  const check = (id: string, name: string, amount?: string) => (
    <button className="bz-item" role="checkbox" aria-checked={got.has(id)} aria-label={amount ? `${name}, ${amount}` : name} onClick={() => toggle(id)}>
      <i aria-hidden="true">{got.has(id) && <Icon name="check" size={16} />}</i>
      <span>{name}</span>
      {amount && <em className="num">{amount}</em>}
    </button>
  );

  return (
    <div className="page no-tab fp">
      <header className="fp-head">
        <BackButton onClick={back} />
        <h1>Bozorlik</h1>
        <button className="nav-btn" onClick={() => setAdding(true)} aria-label="O‘zim qo‘shaman">
          <Icon name="plus" size={22} />
        </button>
      </header>

      <div className="bz-top">
        <Segmented
          label="Necha kunga"
          options={[
            { value: 3, label: '3 kun' },
            { value: 7, label: 'Hafta' },
          ]}
          value={shop.days}
          onChange={(v) => setShop({ days: v as 3 | 7 })}
        />
        <div className="bz-people" role="group" aria-label="Necha kishiga">
          <button onClick={() => people(shop.people - 1)} disabled={shop.people <= 1} aria-label="Kamroq">
            <Icon name="minus" size={18} />
          </button>
          <span className="num" aria-live="polite">
            {shop.people} kishi
          </span>
          <button onClick={() => people(shop.people + 1)} disabled={shop.people >= MAX_PEOPLE} aria-label="Ko‘proq">
            <Icon name="plus" size={18} />
          </button>
        </div>
      </div>

      {groups.map((x) => (
        <section key={x.g} aria-label={labels[x.g]}>
          <div className="bz-head">
            <HandIcon i={x.g} size={22} />
            <h2>{labels[x.g]}</h2>
            <button onClick={() => setChoosing(x.g)} aria-label={`${labels[x.g]}: tanlash`}>
              Tanlash
            </button>
          </div>
          {x.items.length > 0 && (
            <div className="fp-rows">
              {x.items.map((i) => (
                <div key={i.good.id}>{check(i.good.id, i.good.name, i.text)}</div>
              ))}
            </div>
          )}
        </section>
      ))}
      {own.length > 0 && (
        <section aria-label="O‘zingiz qo‘shganlar">
          <div className="bz-head">
            <Icon name="list" size={22} />
            <h2>O‘zingiz qo‘shganlar</h2>
          </div>
          <div className="fp-rows">
            {own.map(([id, name]) => (
              <div key={id} className="bz-own">
                {check(id, name)}
                <button
                  className="icon-btn"
                  aria-label={`${name}: olib tashlash`}
                  onClick={() => {
                    const before = { own: shop.own, got: shop.got };
                    fx('remove');
                    setShop({ own: Object.fromEntries(own.filter(([x]) => x !== id)), got: shop.got.filter((x) => x !== id) });
                    setToast({ text: `«${name}» olib tashlandi`, undo: () => setShop(before) });
                  }}
                >
                  <Icon name="x" size={18} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
      {got.size > 0 && !done && (
        <button className="bz-clear" onClick={clear}>
          Belgilarni olib tashlash
        </button>
      )}
      <p className="bz-note num">
        Sizning me’yoringizdan: kuniga ≈ {fmtKcal(np.kcal)} kkal{shop.people > 1 ? ', har kishiga shuncha' : ''}. Go‘sht va don xom holida, taxminan.
      </p>

      <div className="fp-dock">
        {toast && (
          <div className="undo-bar" role="status">
            <span className="grow small strong ellipsis">{toast.text}</span>
            {toast.undo && (
              <button
                className="small strong accent-text"
                onClick={() => {
                  toast.undo?.();
                  setToast(null);
                }}
              >
                Qaytarish
              </button>
            )}
          </div>
        )}
        {done ? (
          <button className="btn btn-primary" onClick={clear}>
            <Icon name="refresh" size={22} /> Hammasi olindi, yangi ro‘yxat
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => void send()} disabled={!ids.length}>
            <Icon name="send" size={22} /> Ro‘yxatni yuborish
          </button>
        )}
      </div>

      <Sheet open={choosing !== null} onClose={() => setChoosing(null)} label="Qaysilarini yeysiz?">
        <div className="stack gap-4">
          <h3 className="title ea-title ea-first">Qaysilarini yeysiz?</h3>
          <p className="muted">Miqdori o‘zi taqsimlanadi.</p>
        </div>
        <div className="bz-pick">
          {goodsOf(g, prefs).map((x) => {
            const on = goodOn(x, shop.pick);
            return (
              <button
                key={x.id}
                aria-pressed={on}
                onClick={() => {
                  fx('tap');
                  setShop({ pick: { ...shop.pick, [x.id]: !on } });
                }}
              >
                <FoodImg
                  src={foodImg(x.id, 'card')}
                  fallback={
                    <span className="nx-ph">
                      <FoodIcon name={x.icon ?? 'pot'} size={32} />
                    </span>
                  }
                />
                <b>{x.name}</b>
                <small className="num">{groups.find((y) => y.g === g)?.items.find((i) => i.good.id === x.id)?.text ?? ' '}</small>
              </button>
            );
          })}
        </div>
        <button className="btn btn-primary btn-block ea-cta" onClick={() => setChoosing(null)}>
          Tayyor
        </button>
      </Sheet>
      <Sheet open={adding} onClose={() => setAdding(false)} label="Yana nima olasiz?">
        {adding && (
          <AddOwn
            left={MAX_OWN - own.length}
            onAdd={(names) => {
              fx('add');
              setShop({ own: { ...shop.own, ...Object.fromEntries(names.map((name) => [uid(), name])) } });
              setAdding(false);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}

function AddOwn({ left, onAdd }: { left: number; onAdd: (names: string[]) => void }) {
  const [text, setText] = useState('');
  const names = ownNames(text).slice(0, left);
  return (
    <form
      className="stack gap-12"
      onSubmit={(e) => {
        e.preventDefault();
        if (names.length) onAdd(names);
      }}
    >
      <h3 className="title ea-title ea-first">Yana nima olasiz?</h3>
      <input className="input" autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Choy, tuz, sovun" aria-label="Ro‘yxatga qo‘shiladigan narsalar, vergul bilan" enterKeyHint="done" maxLength={600} />
      {left <= 0 && <p className="muted">Ro‘yxat to‘lgan. Avval keraksizini olib tashlang.</p>}
      <button className="btn btn-primary btn-block ea-cta" disabled={!names.length}>
        {names.length > 1 ? `Qo‘shish · ${names.length} ta` : 'Qo‘shish'}
      </button>
    </form>
  );
}
