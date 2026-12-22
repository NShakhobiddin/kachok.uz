// Kerak bo'lganda yuklanadigan sahifa. React.lazy'dan farqi: kodi oldindan yuklansa, birinchi chizishning o'zidayoq tayyor —
// silliq o'tish yangi sahifani suratga olayotganda o'rnida skelet chiqib qolmaydi.
import { createElement, lazy, useState, type ComponentType } from 'react';

type Loader = () => Promise<{ default: ComponentType<any> }>; // eslint-disable-line @typescript-eslint/no-explicit-any
export interface LazyPage {
  (props: Record<string, unknown>): React.ReactNode;
  preload: () => Promise<unknown>;
  ready: () => boolean;
}

export function lazyPage(load: Loader): LazyPage {
  let page: ComponentType | null = null;
  const preload = () =>
    load().then((m) => {
      page = m.default;
      return m;
    });
  const Late = lazy(preload);
  // tanlov birinchi chizishda muzlaydi: sahifa ochiq turganda almashib, qayta yaratilib ketmasin
  const Page = (props: Record<string, unknown>) => {
    const [C] = useState<ComponentType>(() => page ?? Late);
    return createElement(C, props);
  };
  return Object.assign(Page, { preload, ready: () => page !== null });
}
