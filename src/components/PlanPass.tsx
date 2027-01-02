// «Dastur tayyor»: reja zal abonementi ko'rinishida — uchta katta son, birinchi 12 mashg'ulot sanasi va reja tafsilotlari.
// Sanalar faqat kelgusi kunlarni ko'rsatadi (bajarilganini belgilab bormaydi — u «Natija»da).
import { useEffect, useRef, useState } from 'react';
import { METHOD_INFO, whyWithoutMethod } from '../engine/methods';
import { DAYS_SHORT, datesOn, fmtDate, isoDate, weekdayIdx } from '../lib/date';
import type { Program } from '../types';
import { Logo } from './Logo';
import { Icon } from './ui/Icon';

const FIRST = 12;

export function PlanPass({ program, kcal, protein, equipment }: { program: Program; kcal: number; protein: number; /** jihoz qatori (og'irlik qo'shib bo'lmaydigan jihozda) */ equipment?: string }) {
  const dates = datesOn(program.days.map((d) => d.weekday), FIRST);
  const first = dates[0];
  const min = Math.round(program.days.reduce((a, d) => a + d.estMin, 0) / program.days.length);
  return (
    <section className="pass" aria-label="Dasturingiz">
      <div className="pass-top">
        <Logo size={22} tone="light" flat />
        <span>Abonement</span>
      </div>
      <div className="pass-big">
        <span>
          <b>{program.days.length}</b>kun haftasiga
        </span>
        <span>
          <b>~{min}</b>daqiqa
        </span>
        <span>
          <b>{kcal}</b>kkal kuniga
        </span>
      </div>
      <div className="pass-cut" />
      <ol className="pass-days" aria-label={`Birinchi ${FIRST} ta mashg‘ulot`}>
        {dates.map((d, i) => (
          <li key={isoDate(d)} className={i ? '' : 'now'}>
            <i>{DAYS_SHORT[weekdayIdx(d)]}</i>
            {d.getDate()}
          </li>
        ))}
      </ol>
      {first && (
        <p className="pass-cap">
          Birinchi {FIRST} ta mashg‘ulot, {isoDate(first) === isoDate() ? 'bugun' : fmtDate(first)}dan boshlab
        </p>
      )}
      <div className="pass-cut" />
      <dl className="pass-facts">
        <Fact k="Uslub" v={METHOD_INFO[program.method ?? 'hypertrophy'].name} />
        <Fact k="Tizim" v={program.split} />
        <Fact k="Kunlar" v={program.days.map((d) => DAYS_SHORT[d.weekday]).join(' · ')} />
        <Fact k="Oqsil" v={`${protein} g / kun`} />
        {equipment && <Fact k="Jihoz" v={equipment} wide />}
      </dl>
    </section>
  );
}

function Fact({ k, v, wide }: { k: string; v: string; wide?: boolean }) {
  return (
    <div className={wide ? 'wide' : undefined}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

/** «Nega aynan shunday?»: reja sababi va keyin nimani o'zgartirish mumkinligi — bosilganda ochiladi */
export function PlanWhy({ why, note }: { why: string; note: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  // ochilgan matn pastga yopishgan tugma ostida qolmasin
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (open) box.current?.scrollIntoView({ block: 'end', behavior: reduce ? 'auto' : 'smooth' });
  }, [open]);
  return (
    <div>
      <button className="pass-why" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="pass-why">
        Nega aynan shunday? <Icon name={open ? 'up' : 'down'} size={18} />
      </button>
      {open && (
        <div id="pass-why" ref={box} className="card stack gap-12 pass-why-box">
          <p className="muted small">{whyWithoutMethod(why)}</p>
          <p className="muted small">{note}</p>
        </div>
      )}
    </div>
  );
}
