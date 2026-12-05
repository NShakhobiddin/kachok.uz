// «Bugungi karta» vidjeti: o'qiladigan manba (widget/card.html) → bot yuboradigan siqilgan HTML.
// Telegram cheklovi: HTML siqilganda (zlib) ≤ 4 KB — skript esbuild bilan qisqartiriladi (nomlar, bo'shliqlar), CSS — faqat qatorlar birlashtiriladi.
import fs from "node:fs";
import { transformSync } from "esbuild";

export function buildWidget(
  src = fs.readFileSync(new URL("./widget/card.html", import.meta.url), "utf8"),
): string {
  const m =
    /^\s*(?:<!--[\s\S]*?-->\s*)?<style>([\s\S]*?)<\/style>([\s\S]*?)<script>([\s\S]*?)<\/script>\s*$/.exec(
      src,
    );
  if (!m)
    throw new Error(
      "widget/card.html: <style>…</style> … <script>…</script> kutilgan",
    );
  const css = m[1]
    .split("\n")
    .map((l) => l.trim())
    .join("");
  // iife — yuqori darajadagi nomlar ham qisqaradi; es2020 — vidjet muhiti (QuickJS)
  const js = transformSync(m[3], {
    minify: true,
    format: "iife",
    target: "es2020",
    charset: "utf8",
    legalComments: "none",
  }).code.trim();
  return `<style>${css}</style>${m[2].trim()}<script>${js}</script>`;
}
