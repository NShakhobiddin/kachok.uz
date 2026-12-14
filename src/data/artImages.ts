// Bezak rasmlari (Flow’da yaratiladi: yutuq nishonlari, dars muqovalari, tanishuv). Joylash: scripts/images/place_art.py —
// u rasmni public/art/ ga yozadi va shu ro‘yxatni yangilaydi. Ro‘yxatda yo‘q bo‘lsa — hozirgi belgi ko‘rsatiladi.
export type ArtGroup = 'badge' | 'lesson' | 'onb';
export const WITH_ART = new Set<string>([]);

export const artImg = (group: ArtGroup, id: string): string | null => (WITH_ART.has(`${group}/${id}`) ? `${import.meta.env.BASE_URL}art/${group}/${id}.webp` : null);
