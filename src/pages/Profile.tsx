import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { EquipmentPicker } from '../components/EquipmentGrid';
import { Logo } from '../components/Logo';
import { Icon, type IconName } from '../components/ui/Icon';
import { Sheet } from '../components/ui/Sheet';
import { Choice, Stepper, Toggle } from '../components/ui/controls';
import { GROUPS, GROUP_ORDER, INJURIES } from '../data/catalog';
import { METHOD_INFO, resolveMethod } from '../engine/methods';
import { ACTIVITY } from '../engine/nutrition';
import { DEFAULT_DAYS } from '../engine/program';
import { fmtKg } from '../engine/progression';
import { customSplitOf, resizeSplit } from '../engine/split';
import { DAYS_SHORT, fmtDate } from '../lib/date';
import { apiEnabled } from '../api/client';
import { deleteCloud } from '../api/cloud';
import { TGCLOUD } from '../api/serverless';
import { saveFile } from '../lib/download';
import { BILLING } from '../lib/features';
import { APP_VERSION, forceUpdate } from '../lib/pwa';
import { sanitizeData } from '../store/sanitize';
import { exportData, useStore } from '../store/useStore';
import type { ActivityLevel, Profile as P } from '../types';
import { GOALS, HEALTH, LEVELS } from './Onboarding';
import { BackButton } from '../components/ui/BackButton';

type Panel = 'body' | 'goal' | 'schedule' | 'equipment' | 'limits' | 'health' | 'activity' | null;

export default function Profile() {
  const nav = useNavigate();
  const loc = useLocation();
  const profile = useStore((s) => s.profile)!;
  const program = useStore((s) => s.program);
  const setProfile = useStore((s) => s.setProfile);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const importData = useStore((s) => s.importData);
  const reset = useStore((s) => s.reset);
  const account = useStore((s) => s.account);
  const cloud = useStore((s) => s.cloud);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetErr, setResetErr] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [draft, setDraft] = useState<P>(profile);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [updBusy, setUpdBusy] = useState(false);
  const [updMsg, setUpdMsg] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  /** tanlangan zaxira fayli: tiklashdan oldin nima almashishini ko'rsatib so'raymiz */
  const [pending, setPending] = useState<{ text: string; logs: number; last: string | null } | null>(null);
  const myLogs = useStore((s) => s.logs.filter((l) => l.finishedAt).length);
  const hasActive = useStore((s) => !!s.active);
  const fileRef = useRef<HTMLInputElement>(null);
  const open = (p: Panel) => {
    setDraft(profile);
    setPanel(p);
  };
  const save = (regen: boolean) => {
    setProfile({ ...draft, name: draft.name.trim() || profile.name || 'Sportchi' }, regen);
    setPanel(null);
  };
  const regenPanels: Panel[] = ['goal', 'schedule', 'equipment', 'limits', 'health'];
  const healthCount = HEALTH.filter((h) => h.ids.some((i) => profile.healthFlags.includes(i))).length;
  /** yangi cheklov yoki kasallik: eski dasturda mos kelmaydigan mashqlar qolishi mumkin */
  const stricter =
    (panel === 'limits' && draft.injuries.some((i) => !profile.injuries.includes(i))) || (panel === 'health' && draft.healthFlags.some((i) => !profile.healthFlags.includes(i)));

  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    saveFile(`gymbos-zaxira-${new Date().toISOString().slice(0, 10)}.json`, blob).catch(() => setImportMsg('Fayl saqlanmadi. Qaytadan urinib ko‘ring.'));
  };

  return (
    <div className="page">
      <div className="back-bar">
        {/* to'g'ridan-to'g'ri havola bilan ochilganda orqaga — ilovadan chiqib ketmasin */}
        <BackButton onClick={() => (loc.key === 'default' ? nav('/') : nav(-1))} />
      </div>
      <div className="row gap-16">
        <span
          style={{
            width: 64,
            height: 64,
            borderRadius: 'var(--r-lg)',
            background: 'var(--accent)',
            display: 'grid',
            placeItems: 'center',
            fontSize: 'var(--fs-2xl)',
            fontWeight: 800,
            fontFamily: 'var(--font-display)',
            color: 'var(--accent-ink)',
          }}
        >
          {(profile.name || 'K')[0].toUpperCase()}
        </span>
        <div style={{ minWidth: 0 }}>
          <h1 className="display" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {profile.name || 'Sportchi'}
          </h1>
          <p className="small muted">
            {profile.age} yosh · {profile.heightCm} sm · {fmtKg(profile.weightKg)} kg
          </p>
        </div>
      </div>

      {TGCLOUD && !apiEnabled && (
        <section className="section">
          <div className="card flush">
            <Item icon="user" label={cloud ? 'Akkaunt va sinxronlash' : 'Ro‘yxatdan o‘tish'} value={cloud ? (cloud.phone ? `+${cloud.phone.slice(0, 3)} ${cloud.phone.slice(3, 5)} ···` : 'Telegram') : 'Bulutda saqlash'} onClick={() => nav('/account')} last />
          </div>
        </section>
      )}
      {apiEnabled && (
        <section className="section">
          <div className="card flush">
            <Item
              icon="user"
              label={account ? 'Akkaunt va sinxronlash' : 'Akkauntga kirish'}
              value={account ? (account.user.phone ? `+${account.user.phone.slice(0, 3)} ${account.user.phone.slice(3, 5)} ···` : 'Telegram') : 'Bulutda saqlash'}
              onClick={() => nav('/account')}
              last={!(account?.user.role === 'coach') && !BILLING}
            />
            {account?.user.role === 'coach' && <Item icon="list" label="Mijozlarim" onClick={() => nav('/coach')} last={!BILLING} />}
            {BILLING && <Item icon="spark" label="GYMbos Pro" value={account?.entitlements?.pro.active ? 'Faol' : undefined} onClick={() => nav('/premium')} last />}
          </div>
        </section>
      )}

      <section className="section">
        <div className="eyebrow" style={{ marginBottom: 8 }}>
          Profil
        </div>
        <div className="card flush">
          <Item icon="scale" label="Tana ko‘rsatkichlari" value={`${fmtKg(profile.weightKg)} kg`} onClick={() => open('body')} />
          <Item icon="target" label="Maqsad va daraja" value={GOALS.find((g) => g.id === profile.goal)?.title.split(' (')[0] ?? ''} onClick={() => open('goal')} />
          <Item icon="calendar" label="Jadval" value={`${profile.daysPerWeek} kun · ${profile.sessionMin} daq`} onClick={() => open('schedule')} />
          <Item icon="sliders" label="Reja sozlamalari" value={program?.split ?? ''} onClick={() => nav('/program')} />
          <Item icon="dumbbell" label="Jihozlar" value={profile.equipment.length ? `${profile.equipment.length} ta` : 'Jihozsiz'} onClick={() => open('equipment')} />
          <Item icon="bandage" label="Cheklovlar va ustuvorlik" value={profile.injuries.length ? `${profile.injuries.length} ta` : 'Yo‘q'} onClick={() => open('limits')} />
          <Item icon="heart" label="Sog‘lig‘im" value={healthCount ? `${healthCount} ta` : 'Muammo yo‘q'} onClick={() => open('health')} />
          <Item icon="walk" label="Kundalik faollik" value={ACTIVITY[profile.activity].name} onClick={() => open('activity')} />
          <Item icon="shield" label="Xavfsizlik markazi" onClick={() => nav('/safety')} last />
        </div>
      </section>

      <section className="section">
        <div className="eyebrow" style={{ marginBottom: 8 }}>
          Mashg‘ulot sozlamalari
        </div>
        <div className="card stack gap-16">
          <label className="row between">
            <span>Taymer ovozi</span>
            <Toggle on={settings.sound} onChange={(v) => setSettings({ sound: v })} label="Taymer ovozi" />
          </label>
          <label className="row between">
            <span>Tebranish (vibratsiya)</span>
            <Toggle on={settings.vibrate} onChange={(v) => setSettings({ vibrate: v })} label="Tebranish" />
          </label>
          {/* grif vazni — faqat shtanga bo'lsa (disklar hisobi uchun) */}
          {profile.equipment.includes('barbell') && (
            <div className="row between">
              <span>Shtanga grifi</span>
              <div className="row gap-6">
                {[20, 15, 10].map((k) => (
                  <button key={k} className={`chip sm ${settings.barKg === k ? 'on' : ''}`} onClick={() => setSettings({ barKg: k })}>
                    {k} kg
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="eyebrow" style={{ marginBottom: 8 }}>
          Ma’lumotlar
        </div>
        <div className="card flush">
          <Item icon="download" label="Zaxira nusxa olish (.json)" onClick={download} />
          <Item icon="refresh" label="Zaxiradan tiklash" onClick={() => fileRef.current?.click()} />
          <Item icon="book" label="Ilmiy manbalar" onClick={() => nav('/sources')} last />
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={async (e) => {
            const input = e.target;
            const f = input.files?.[0];
            if (!f) return;
            const text = await f.text();
            input.value = ''; // shu faylni yana tanlash mumkin bo'lsin
            // tiklash telefondagi (va bulutdagi) hamma narsani almashtiradi — avval faylni tekshirib, tasdiq so'raymiz
            let res: ReturnType<typeof sanitizeData> = null;
            try {
              res = sanitizeData(JSON.parse(text), true);
            } catch {
              res = null;
            }
            if (!res) return setImportMsg('Fayl o‘qilmadi yoki buzilgan — ma’lumotlaringiz o‘zgarmadi. GYMbos’dan olingan .json zaxira faylini tanlang.');
            const done = res.data.logs.filter((l) => l.finishedAt);
            setImportMsg(null);
            setPending({ text, logs: done.length, last: done.reduce<string | null>((m, l) => (!m || l.finishedAt! > m ? l.finishedAt! : m), null) });
          }}
        />
        {importMsg && (
          <p className="small mt-8" role="status" style={{ color: importMsg.startsWith('Fayl') ? 'var(--danger)' : 'var(--accent)' }}>
            {importMsg}
          </p>
        )}
        <p className="tiny faint mt-8">
          {account || cloud ? 'Ma’lumotlar telefonda va bulutda saqlanadi.' : 'Barcha ma’lumotlar faqat shu qurilmada saqlanadi. Telefonni almashtirishdan oldin zaxira nusxa oling'}
          {!account && apiEnabled ? ' yoki akkauntga kiring.' : !account ? '.' : ''}
        </p>
        <button className="btn btn-ghost btn-block mt-16" style={{ color: 'var(--danger)' }} onClick={() => setResetOpen(true)}>
          Hammasini o‘chirish
        </button>
      </section>

      <div className="row center gap-8 mt-24 tiny faint" style={{ flexWrap: 'wrap' }}>
        <span className="num">Versiya: {APP_VERSION}</span>
        <button
          className="tiny strong"
          style={{ color: 'var(--accent)', minHeight: 44, padding: '0 8px' }}
          disabled={updBusy}
          onClick={() => {
            setUpdBusy(true);
            setUpdMsg(null);
            void forceUpdate().then((r) => {
              if (r !== 'offline') return;
              setUpdBusy(false);
              setUpdMsg('Internet kerak. Ulanib, qayta urinib ko‘ring.');
            });
          }}
        >
          {updBusy ? 'Tekshirilmoqda…' : 'Yangilanishni tekshirish'}
        </button>
      </div>
      {updMsg && (
        <p className="tiny mt-4" role="status" style={{ textAlign: 'center', color: 'var(--danger)' }}>
          {updMsg}
        </p>
      )}
      <div className="stack gap-8 mt-12" style={{ alignItems: 'center' }}>
        <Logo size={16} flat />
        <p className="tiny faint" style={{ textAlign: 'center' }}>
          GYMbos · Tavsiyalar ma’lumot uchun, tibbiy maslahat o‘rnini bosmaydi.
          <br />
          <Link to="/sources">ACSM · ISSN · WHO · EFSA manbalari</Link>
        </p>
      </div>

      <Sheet open={!!pending} onClose={() => setPending(null)} label="Zaxiradan tiklash">
        <h3 className="title">Zaxiradan tiklaysizmi?</h3>
        {pending && (
          <p className="muted mt-8">
            Zaxirada: <b className="num">{pending.logs}</b> ta mashg‘ulot{pending.last ? `, oxirgisi ${fmtDate(pending.last, true)}` : ''}. Hozir telefonda: <b className="num">{myLogs}</b> ta.{' '}
            Telefondagi hozirgi ma’lumotlar zaxiradagi bilan almashtiriladi{account || cloud ? ', bulutdagi nusxa ham yangilanadi' : ''}.
            {hasActive ? ' Boshlangan mashg‘ulot yopiladi.' : ''}
          </p>
        )}
        <div className="row gap-8 mt-16">
          <button className="btn btn-secondary grow" onClick={() => setPending(null)}>
            Bekor qilish
          </button>
          <button
            className="btn btn-primary grow"
            onClick={() => {
              const ok = !!pending && importData(pending.text);
              setPending(null);
              setImportMsg(ok ? 'Ma’lumotlar tiklandi.' : 'Fayl o‘qilmadi yoki buzilgan — ma’lumotlaringiz o‘zgarmadi. GYMbos’dan olingan .json zaxira faylini tanlang.');
            }}
          >
            Tiklash
          </button>
        </div>
      </Sheet>

      <Sheet open={resetOpen} onClose={() => setResetOpen(false)} label="Hammasini o‘chirish">
        <h3 className="title">Hammasini o‘chirasizmi?</h3>
        <p className="muted mt-8">
          Profil, dastur va butun mashg‘ulotlar tarixi shu qurilmadan o‘chiriladi.{' '}
          {cloud
            ? 'Telegram akkauntingiz bulutidagi nusxa, do‘stlar va lenta ham o‘chadi. Buni qaytarib bo‘lmaydi — avval zaxira nusxa oling.'
            : account
              ? 'Akkauntdan ham chiqasiz — bulutdagi nusxa saqlanib qoladi, qayta kirsangiz tiklanadi.'
              : 'Buni qaytarib bo‘lmaydi — avval zaxira nusxa oling.'}
        </p>
        {resetErr && (
          <p className="small mt-12" role="alert" style={{ color: 'var(--red)' }}>
            Bulutdagi nusxani o‘chirib bo‘lmadi — internetni tekshirib, qayta urinib ko‘ring. Hech narsa o‘chirilmadi.
          </p>
        )}
        <div className="row gap-8 mt-16">
          <button className="btn btn-secondary grow" onClick={() => setResetOpen(false)}>
            Bekor qilish
          </button>
          <button
            className="btn btn-danger grow"
            disabled={resetBusy}
            onClick={async () => {
              // Telegram ichida: bulutdagi nusxa ham o'chiriladi — aks holda keyingi ochilishda hammasi qaytib kelardi
              if (cloud) {
                setResetBusy(true);
                setResetErr(false);
                try {
                  await deleteCloud();
                } catch {
                  // jim qolmasin: hech narsa o'chmadi — foydalanuvchi bilsin va qayta urinsin
                  setResetBusy(false);
                  setResetErr(true);
                  return;
                }
              }
              reset();
              nav('/onboarding');
            }}
          >
            {resetBusy ? 'O‘chirilmoqda…' : 'O‘chirish'}
          </button>
        </div>
      </Sheet>

      <Sheet open={panel !== null} onClose={() => setPanel(null)} label="Tahrirlash">
        <div className="stack gap-12">
          {panel === 'body' && (
            <>
              <h3 className="title">Tana ko‘rsatkichlari</h3>
              <input className="input" placeholder="Ism" aria-label="Ism" autoComplete="given-name" maxLength={40} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              <div className="grid-2">
                <Choice on={draft.sex === 'male'} onClick={() => setDraft({ ...draft, sex: 'male' })} title="Erkak" />
                <Choice on={draft.sex === 'female'} onClick={() => setDraft({ ...draft, sex: 'female' })} title="Ayol" />
              </div>
              <Stepper value={draft.age} onChange={(v) => setDraft({ ...draft, age: v })} min={14} max={90} unit="yosh" label="Yosh" />
              <Stepper value={draft.heightCm} onChange={(v) => setDraft({ ...draft, heightCm: v })} min={130} max={225} unit="sm" label="Bo‘y" />
              <Stepper value={draft.weightKg} onChange={(v) => setDraft({ ...draft, weightKg: v })} step={0.5} min={35} max={250} unit="kg" label="Vazn" />
              <Stepper value={draft.bodyFat ?? 0} onChange={(v) => setDraft({ ...draft, bodyFat: v || undefined })} min={0} max={60} unit="% yog‘" label="Tana yog‘i foizi (ixtiyoriy)" />
            </>
          )}
          {panel === 'goal' && (
            <>
              <h3 className="title">Maqsad</h3>
              {GOALS.map((g) => (
                <Choice key={g.id} on={draft.goal === g.id} onClick={() => setDraft({ ...draft, goal: g.id })} title={g.title} desc={g.desc} />
              ))}
              <h3 className="title mt-8">Daraja</h3>
              {LEVELS.map((l) => (
                <Choice key={l.id} on={draft.level === l.id} onClick={() => setDraft({ ...draft, level: l.id })} title={l.title} desc={l.desc} />
              ))}
              <h3 className="title mt-8">Dastur uslubi</h3>
              <Choice
                on={(draft.method ?? 'auto') === 'auto'}
                onClick={() => setDraft({ ...draft, method: 'auto' })}
                title="Avtomatik"
                desc={`Maqsad, daraja va jihozga qarab — hozir: ${METHOD_INFO[resolveMethod({ ...draft, method: 'auto' })].name}`}
              />
              {(['hypertrophy', 'strength', 'linear', 'powerbuilding'] as const).map((m) => (
                <Choice
                  key={m}
                  on={draft.method === m}
                  onClick={() => setDraft({ ...draft, method: m })}
                  title={METHOD_INFO[m].name}
                  desc={m === 'powerbuilding' && draft.daysPerWeek < 4 ? `${METHOD_INFO[m].short} · haftasiga 4+ kun kerak` : METHOD_INFO[m].short}
                />
              ))}
            </>
          )}
          {panel === 'schedule' && (
            <>
              <h3 className="title">Jadval</h3>
              <div className="row gap-8">
                {[2, 3, 4, 5, 6].map((n) => (
                  <button
                    key={n}
                    className={`chip ${draft.daysPerWeek === n ? 'on' : ''}`}
                    style={{ flex: 1, justifyContent: 'center', height: 44 }}
                    onClick={() => setDraft({ ...draft, daysPerWeek: n, trainingDays: DEFAULT_DAYS[n], split: draft.split ? resizeSplit(draft.split, n) : undefined })}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="row gap-6">
                {DAYS_SHORT.map((d, i) => {
                  const on = draft.trainingDays.includes(i);
                  return (
                    <button
                      key={d}
                      className={`chip ${on ? 'on' : ''}`}
                      style={{ flex: 1, justifyContent: 'center', padding: 0, height: 42 }}
                      aria-pressed={on}
                      onClick={() => {
                        // onboardingdagidek: belgilangan kunlar sonni o'zi belgilaydi (to'lganda bosish jim e'tiborsiz qolmasin)
                        const next = on ? draft.trainingDays.filter((x) => x !== i) : [...draft.trainingDays, i].sort((a, b) => a - b);
                        const n = next.length;
                        if (n >= 2 && n <= 6 && n !== draft.daysPerWeek) setDraft({ ...draft, trainingDays: next, daysPerWeek: n, split: draft.split ? resizeSplit(draft.split, n) : undefined });
                        else setDraft({ ...draft, trainingDays: next });
                      }}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              {draft.trainingDays.length !== draft.daysPerWeek && (
                <p className="small muted" role="status">
                  {draft.trainingDays.length < 2 ? 'Kamida 2 kun tanlang' : 'Bir kun dam oling — ko‘pi bilan 6 kun'}
                </p>
              )}
              <div className="row wrap gap-6">
                {[30, 45, 60, 75, 90].map((m) => (
                  <button key={m} className={`chip ${draft.sessionMin === m ? 'on' : ''}`} onClick={() => setDraft({ ...draft, sessionMin: m })}>
                    {m} daq
                  </button>
                ))}
              </div>
            </>
          )}
          {panel === 'equipment' && (
            <>
              <h3 className="title">Jihozlar</h3>
              <EquipmentPicker value={draft.equipment} onChange={(eq) => setDraft({ ...draft, equipment: eq })} />
            </>
          )}
          {panel === 'limits' && (
            <>
              <h3 className="title">Og‘riq yoki jarohat</h3>
              <p className="small muted">Belgilangan bo‘g‘im uchun xavfli mashqlar dasturdan chiqariladi, qolganlarida esa mashq sahifasi va mashg‘ulot paytida moslashtirish ko‘rsatiladi.</p>
              <div className="row wrap gap-8">
                {INJURIES.map((inj) => {
                  const on = draft.injuries.includes(inj.id);
                  return (
                    <button
                      key={inj.id}
                      className={`chip ${on ? 'on' : ''}`}
                      onClick={() => setDraft({ ...draft, injuries: on ? draft.injuries.filter((x) => x !== inj.id) : [...draft.injuries, inj.id] })}
                    >
                      {inj.name}
                    </button>
                  );
                })}
              </div>
              <h3 className="title mt-8">Ustuvor mushaklar</h3>
              <div className="row wrap gap-8">
                {GROUP_ORDER.map((g) => {
                  const on = draft.focus.includes(g);
                  return (
                    <button
                      key={g}
                      className={`chip ${on ? 'on' : ''}`}
                      onClick={() => setDraft({ ...draft, focus: on ? draft.focus.filter((x) => x !== g) : draft.focus.length < 3 ? [...draft.focus, g] : draft.focus })}
                    >
                      {GROUPS[g].name}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {panel === 'health' && (
            <>
              <h3 className="title">Sog‘lig‘im</h3>
              <p className="small muted">Sizda bo‘lsa belgilang. Dastur, tez mashg‘ulot va tavsiyalar shunga qarab yengilroq tuziladi.</p>
              {HEALTH.map((h) => {
                const on = h.ids.some((i) => draft.healthFlags.includes(i));
                return (
                  <Choice
                    key={h.title}
                    multi
                    icon={<Icon name={h.icon} size={20} />}
                    title={h.title}
                    on={on}
                    onClick={() => setDraft({ ...draft, healthFlags: on ? draft.healthFlags.filter((x) => !h.ids.includes(x)) : [...new Set([...draft.healthFlags, ...h.ids])] })}
                  />
                );
              })}
              {draft.healthFlags.length > 0 && (
                <div className="notice warn">
                  <Icon name="alert" />
                  <span>Mashqlarni boshlashdan oldin shifokor bilan maslahatlashing. Ilova tibbiy ko‘rik o‘rnini bosmaydi.</span>
                </div>
              )}
            </>
          )}
          {panel === 'activity' && (
            <>
              <h3 className="title">Kundalik faollik</h3>
              {(Object.keys(ACTIVITY) as ActivityLevel[]).map((a) => (
                <Choice key={a} on={draft.activity === a} onClick={() => setDraft({ ...draft, activity: a })} title={ACTIVITY[a].name} desc={ACTIVITY[a].desc} />
              ))}
            </>
          )}
          {panel && regenPanels.includes(panel) ? (
            <div className="stack gap-8 mt-8">
              <button className="btn btn-primary btn-block" disabled={panel === 'schedule' && draft.trainingDays.length !== draft.daysPerWeek} onClick={() => save(true)}>
                Saqlash va dasturni yangilash
              </button>
              {/* kunlar soni o'zgarsa eski dastur yangi jadvalga mos kelmaydi — faqat qayta tuzish */}
              {panel === 'schedule' && profile && draft.daysPerWeek !== profile.daysPerWeek ? (
                <p className="tiny faint" style={{ textAlign: 'center' }}>
                  Kunlar soni o‘zgargani uchun dastur yangi jadvalga qayta tuziladi{customSplitOf(profile) ? '; o‘zingiz tanlagan mushaklar taqsimoti ham moslanadi («Reja sozlamalari» → «Kunlar taqsimoti»)' : ''}.
                </p>
              ) : (
                <>
                  <button className="btn btn-ghost btn-block" disabled={panel === 'schedule' && draft.trainingDays.length !== draft.daysPerWeek} onClick={() => save(false)}>
                    Faqat saqlash
                  </button>
                  {stricter && (
                    <p className="tiny faint" style={{ textAlign: 'center' }}>
                      «Faqat saqlash»da hozirgi mashqlar o‘zgarmaydi — {panel === 'health' ? 'sog‘lig‘ingizga' : 'yangi cheklovga'} to‘g‘ri kelmaydiganlari qolishi mumkin. Xavfsizi — dasturni yangilash.
                    </p>
                  )}
                </>
              )}
            </div>
          ) : (
            <button className="btn btn-primary btn-block mt-8" onClick={() => save(false)}>
              Saqlash
            </button>
          )}
        </div>
      </Sheet>
    </div>
  );
}

function Item({ icon, label, value, onClick, last }: { icon: IconName; label: string; value?: string; onClick: () => void; last?: boolean }) {
  return (
    <button className="row gap-12" onClick={onClick} style={{ width: '100%', padding: '16px 16px', borderBottom: last ? 0 : '1px solid var(--line)', textAlign: 'left' }}>
      <Icon name={icon} size={20} style={{ color: 'var(--text-2)' }} />
      <span className="grow">{label}</span>
      {value && (
        <span className="small muted ellipsis" style={{ maxWidth: 150 }}>
          {value}
        </span>
      )}
      <Icon name="right" size={16} style={{ color: 'var(--text-3)' }} />
    </button>
  );
}
