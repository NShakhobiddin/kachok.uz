// Darslar (Natija → «Bugungi dars»): tepada bugungi dars va nechta o'qilgani, pastda qolganlari — bo'limlar bo'yicha qisqa ro'yxat.
import { Link } from 'react-router-dom';
import { LessonCover } from '../components/LessonCover';
import { BackButton } from '../components/ui/BackButton';
import { Icon } from '../components/ui/Icon';
import { LESSONS } from '../data/lessons';
import { lessonsRead, todayLesson } from '../lib/lessons';
import { useBack } from '../lib/useBack';
import { useStore } from '../store/useStore';
import '../styles/body-groups.css';

export default function Lessons() {
  const hasProfile = useStore((s) => !!s.profile);
  // anketadan oldin «Natija» yo'q — «Mashqlar» → «Hammasi»dan kelinadi
  const back = useBack(hasProfile ? '/progress' : '/library?tab=all');
  const done = useStore((s) => s.lessonsDone);
  const now = todayLesson(done);
  const n = lessonsRead(done);
  const rest = LESSONS.filter((l) => l.id !== now.id);
  const cats = Array.from(new Set(rest.map((l) => l.category)));
  return (
    <div className="page">
      <header className="mg-head">
        <BackButton onClick={back} />
        <div className="mg-title">
          <h1 className="display">Darslar</h1>
        </div>
      </header>
      <div className="stack gap-20">
        <section className="card les-now" aria-label="Bugungi dars">
          <div className="les-now-t">
            <LessonCover l={now} />
            <div>
              <span className="small muted">
                {done.includes(now.id) ? 'Takrorlash uchun' : 'Bugungi dars'} · {now.minutes} daqiqa
              </span>
              <h2>{now.title}</h2>
            </div>
          </div>
          <Link to={`/lesson/${now.id}`} className="btn btn-primary btn-block">
            O‘qish
          </Link>
          <div className="les-bar" aria-hidden="true">
            <i style={{ width: `${(n / LESSONS.length) * 100}%` }} />
          </div>
          <span className="small muted num">
            {n} / {LESSONS.length} o‘qildi
          </span>
        </section>
        {cats.map((c) => (
          <section key={c} className="stack gap-8">
            <h2 className="eyebrow">{c}</h2>
            {rest
              .filter((l) => l.category === c)
              .map((l) => (
                <Link key={l.id} to={`/lesson/${l.id}`} className="card tight row gap-12" style={{ color: 'inherit' }}>
                  <LessonCover l={l} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="strong">{l.title}</div>
                    <div className="small muted">
                      {l.minutes} daqiqa{done.includes(l.id) ? ' · o‘qilgan' : ''}
                    </div>
                  </div>
                  {done.includes(l.id) ? <Icon name="check" size={20} style={{ color: 'var(--accent)' }} /> : <Icon name="play" size={16} style={{ color: 'var(--text-3)' }} />}
                </Link>
              ))}
          </section>
        ))}
      </div>
    </div>
  );
}
