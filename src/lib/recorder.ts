// Mikrofondan qisqa ovoz yozish («Nima qilib beray?»): eng ko'pi 20 soniya, faqat nutq uchun yetarli sifatda (fayl kichik bo'lsin).
// Ovoz telefonda saqlanmaydi: matnga aylantirishga yuborilgach — yo'qoladi.

export const MAX_SEC = 20;
/** server qabul qiladigan hajm (base64 belgilar) — tgcloud/lib/wishAi.js MAX_AUDIO */
export const MAX_CHARS = 220_000;
const TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'];

export const canRecord = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

export type RecordError = 'denied' | 'nomic' | 'fail';
export interface Recording {
  /** to'xtatib, ovozni olish; null — hech narsa yozilmadi yoki juda katta */
  stop: () => Promise<{ data: string; type: string } | null>;
  cancel: () => void;
}

const toBase64 = (b: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).replace(/^[^,]*,/, ''));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });

/** Yozishni boshlash (bosish ichida chaqiriladi: brauzer ruxsat so'raydi). Xato — RecordError */
export async function record(): Promise<Recording | RecordError> {
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
  } catch (e) {
    const name = (e as DOMException)?.name;
    return name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : name === 'NotFoundError' ? 'nomic' : 'fail';
  }
  const off = () => stream.getTracks().forEach((t) => t.stop());
  try {
    const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: 32_000 });
    const parts: Blob[] = [];
    rec.ondataavailable = (e) => void (e.data.size && parts.push(e.data));
    const ended = new Promise<void>((resolve) => {
      rec.onstop = () => resolve();
      rec.onerror = () => resolve();
    });
    rec.start();
    const end = async () => {
      if (rec.state !== 'inactive') rec.stop();
      await ended;
      off();
    };
    return {
      cancel: () => void end(),
      stop: async () => {
        await end();
        const blob = new Blob(parts, { type: rec.mimeType || mimeType || 'audio/webm' });
        if (!blob.size) return null;
        const data = await toBase64(blob);
        return data.length > MAX_CHARS ? null : { data, type: blob.type };
      },
    };
  } catch {
    off();
    return 'fail';
  }
}
