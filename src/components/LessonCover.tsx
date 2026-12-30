import { artImg } from '../data/artImages';
import type { Lesson } from '../data/lessons';
import { Icon } from './ui/Icon';

/** Dars muqovasi; rasmi bo'lmasa — dars ikonkasi */
export function LessonCover({ l }: { l: Lesson }) {
  const src = artImg('lesson', l.id);
  return (
    <span className="lesson-cover" aria-hidden="true">
      {src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <Icon name={l.icon} />}
    </span>
  );
}
