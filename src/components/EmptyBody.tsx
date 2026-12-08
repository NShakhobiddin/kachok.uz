// Bo'sh holat (dizayn paketi, ekranlar/15-holatlar.png): kulrang tana va bitta jumla.
import type { ReactNode } from 'react';
import { BodyMap2D } from './BodyMap2D';

/** Bo'sh: kulrang tana va bitta jumla */
export function EmptyBody({ title = 'Hali natija yo‘q', text = 'Birinchi mashg‘ulotdan keyin ishlagan mushaklar shu yerda yonadi.', children }: { title?: string; text?: string; children?: ReactNode }) {
  return (
    <section className="st-card">
      <div className="st-empty">
        <span className="st-map" aria-hidden="true">
          <BodyMap2D height={96} />
        </span>
        <span className="st-empty-t">
          <h2 className="st-title">{title}</h2>
          <span className="st-text">{text}</span>
        </span>
      </div>
      {children}
    </section>
  );
}
