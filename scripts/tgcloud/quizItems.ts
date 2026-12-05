// «Kunlik savol» (bot kartasi) — ilovadagi darslar testlaridan: [savol, [javoblar], to'g'ri javob, izoh, dars nomi].
import { LESSONS } from "../../src/data/lessons";

export const quizItems = (): [string, string[], number, string, string][] =>
  LESSONS.flatMap((l) => l.quiz.map((q) => ({ ...q, lesson: l.title }))).map(
    (q, i) => {
      // darslarda to'g'ri javob ko'pincha o'rtada — kartada joyi savoldan savolga almashadi (aylantirish, tartib saqlanadi)
      const n = q.options.length;
      const shift = (q.correct - (i % n) + n) % n;
      return [
        q.q,
        [...q.options.slice(shift), ...q.options.slice(0, shift)],
        i % n,
        q.explain,
        q.lesson,
      ];
    },
  );
