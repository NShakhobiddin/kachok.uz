// Analitika eventlari uchun kichik "pochta qutisi": store va API qatlami shu yerga yozadi,
// src/lib/metrics.ts esa ishga tushganda o'qiydi. Import halqasi bo'lmasligi uchun bu fayl hech narsa import qilmaydi.
export type MetricProps = Record<string, string | number | boolean>;
type Sink = (event: string, props?: MetricProps) => void;

let sink: Sink | null = null;
const early: [string, MetricProps | undefined][] = [];

export function emit(event: string, props?: MetricProps): void {
  try {
    if (sink) sink(event, props);
    else if (early.length < 50) early.push([event, props]);
  } catch {
    /* analitika hech qachon ilovani buzmasin */
  }
}

export function setMetricsSink(fn: Sink | null): void {
  sink = fn;
  if (fn) for (const [e, p] of early.splice(0)) fn(e, p);
}
