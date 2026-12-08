// GBMetrics analitikasi: ekran nomlari, tugma nomlari (shaxsiy sahifalar), navbat va Serverless orqali yuborish.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const scall = vi.fn();
vi.mock('../../api/serverless', () => ({
  serverless: () => true,
  scall: (name: string, input: object) => scall(name, input),
  tgInitData: () => '',
}));

const { buttonLabel, flush, screenOf, track, _test } = await import('../metrics');
const { emit, setMetricsSink } = await import('../metricsBus');

const el = (text: string, attrs: Record<string, string> = {}, dataset: Record<string, string> = {}) =>
  ({ textContent: text, dataset, getAttribute: (k: string) => attrs[k] ?? null }) as unknown as Element;

beforeEach(() => {
  _test.reset();
  scall.mockReset();
  scall.mockResolvedValue({ ok: true, n: 1 });
});

describe('metrics: ekranlar va tugmalar', () => {
  it('yo‘ldan ekran nomi va element', () => {
    expect(screenOf('/')).toEqual({ name: 'Bugun', section: '' });
    expect(screenOf('/exercise/bench-press')).toEqual({ name: 'Mashq', section: 'exercise', item: 'bench-press' });
    expect(screenOf('/exercise/%E0%A4')).toEqual({ name: 'Mashq', section: 'exercise', item: '%E0%A4' });
    expect(screenOf('/summary/abc')).toEqual({ name: 'Mashg‘ulot xulosasi', section: 'summary' });
    expect(screenOf('/friends').name).toBe('Do‘stlar');
  });

  it('tugma nomi: data-track ustun, matn qisqartiriladi, shaxsiy sahifada faqat data-track', () => {
    expect(buttonLabel(el('  Mashg‘ulotni\n   boshlash  '), false)).toBe('Mashg‘ulotni boshlash');
    expect(buttonLabel(el('x', { 'aria-label': 'Orqaga' }), false)).toBe('Orqaga');
    expect(buttonLabel(el('Ali Valiyev'), true)).toBeNull();
    expect(buttonLabel(el('Ali Valiyev', {}, { track: 'Do‘st kartasi' }), true)).toBe('Do‘st kartasi');
    expect(buttonLabel(el('a'.repeat(80)), false)).toHaveLength(40);
    expect(buttonLabel(el('   '), false)).toBeNull();
  });
});

describe('metrics: yuborish', () => {
  it('navbatdagi eventlar tgcloud track endpointiga ketadi', async () => {
    track('button_click', { button: 'Boshlash', screen: 'Bugun' });
    track('workout_completed', { sets: 12 });
    await flush();
    expect(scall).toHaveBeenCalledTimes(1);
    const [name, input] = scall.mock.calls[0];
    expect(name).toBe('track');
    expect(input.events.map((e: { event: string }) => e.event)).toEqual(['button_click', 'workout_completed']);
    expect(input.events[0]).toMatchObject({ properties: { button: 'Boshlash' } });
    expect(typeof input.events[0].ts).toBe('number');
    expect(_test.queue).toHaveLength(0);
  });

  it('server GBMetrics ulanmagan desa — sessiyada o‘chadi', async () => {
    scall.mockResolvedValue({ ok: false, off: true });
    track('app_open');
    await flush();
    track('screen_view');
    expect(_test.queue).toHaveLength(0);
    await flush();
    expect(scall).toHaveBeenCalledTimes(1);
  });

  it('tarmoq xatosida navbat saqlanadi', async () => {
    scall.mockRejectedValue(new Error('offline'));
    track('food_logged', { kcal: 350 });
    await flush();
    expect(_test.queue).toHaveLength(1);
  });

  it('store eventlari (emit) sink ulanganidan keyin yetib boradi', () => {
    const got: string[] = [];
    setMetricsSink(null);
    emit('lesson_completed', { lesson: 'protein' });
    setMetricsSink((e) => got.push(e));
    emit('goal_set');
    expect(got).toEqual(['lesson_completed', 'goal_set']);
    setMetricsSink(null);
  });
});
