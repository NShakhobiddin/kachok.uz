// Telefondagi rasm → kichik JPEG (AI uchun): katta rasm sekin yuklanadi va ko'proq sarflaydi, 768 px ovqatni tanishga yetadi.
// Qayta chizilgani uchun rasm ichidagi joy (GPS), vaqt va telefon ma'lumotlari ketmaydi.
const SIDE = 768;
/** data-URL uzunligi (server 220 ming belgigacha oladi) */
const MAX = 190_000;

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => no(new Error('photo'));
    img.src = src;
  });

/** Rasm bo'lmasa yoki ochilmasa — xato */
export async function shrinkPhoto(file: Blob): Promise<string> {
  const src = URL.createObjectURL(file);
  try {
    const img = await load(src);
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) throw new Error('photo');
    for (const [side, q] of [[SIDE, 0.8], [SIDE, 0.6], [640, 0.55], [512, 0.5]]) {
      const k = Math.min(1, side / Math.max(w, h));
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w * k));
      cv.height = Math.max(1, Math.round(h * k));
      const cx = cv.getContext('2d');
      if (!cx) break;
      // shaffof rasm (PNG) JPEG'da qora bo'lib qolmasin
      cx.fillStyle = '#fff';
      cx.fillRect(0, 0, cv.width, cv.height);
      cx.drawImage(img, 0, 0, cv.width, cv.height);
      const url = cv.toDataURL('image/jpeg', q);
      if (url.startsWith('data:image/jpeg') && url.length <= MAX) return url;
    }
    throw new Error('photo');
  } finally {
    URL.revokeObjectURL(src);
  }
}
