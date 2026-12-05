// Admin hisobotlari (Mini App /admin sahifasi): { view, ...parametrlar }.
// Faqat settings.admin_ids dagilar (CI: repo Variables → ADMIN_TG_IDS). Boshqalarga — FORBIDDEN (o'z ID si bilan).
import { EndpointError } from 'sdk';
import { activityLog, audience, buttons, eventDetail, events, overview, requireAdmin, sendToUsers, userDetail, usersList } from '../lib/admin.js';
import { exportReport, sendDigest } from '../lib/reports.js';

export default async function (input, ctx) {
  const admin = await requireAdmin(ctx);
  const q = input && typeof input === 'object' ? input : {};
  switch (q.view) {
    case 'ping':
      return { ok: true, id: admin.id };
    case 'overview':
      return overview(q);
    case 'buttons':
      return buttons(q);
    case 'events':
      return events(q);
    case 'event':
      return eventDetail(q);
    case 'log':
      return activityLog(q);
    case 'users':
      return usersList(q);
    case 'user':
      return userDetail(q);
    case 'send':
      return sendToUsers(q, admin);
    case 'audience':
      return audience(q);
    case 'export':
      return exportReport(q, admin);
    case 'digest':
      return sendDigest(admin);
    default:
      throw new EndpointError('Noma’lum bo‘lim', { code: 'BAD_VIEW' });
  }
}
