// «Bugungi karta» vidjetidan so'rov (Bot API 10.4): r:KUN — yangi holat, w:KUN — +1 stakan suv (lib/card.js).
import { onWidgetQuery } from '../lib/card.js';

export default async function (query) {
  await onWidgetQuery(query);
}
