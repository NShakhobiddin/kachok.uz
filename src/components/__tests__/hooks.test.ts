// Hook'lar shartli `return`dan keyin chaqirilmaydi: aks holda sahifa holati o'zgarganda (masalan mashg'ulot tugaganda) ilova yiqiladi
// («Rendered fewer hooks than expected»). TypeScript buni ko'rmaydi, shuning uchun butun manba tekshiriladi.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const SRC = path.resolve(__dirname, '../..');
const files = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.name === '__tests__' ? [] : d.isDirectory() ? files(path.join(dir, d.name)) : /\.tsx?$/.test(d.name) ? [path.join(dir, d.name)] : []));

/** shart — tugun yoki uning ichida (ichki funksiyalarga kirmasdan) */
const has = (n: ts.Node, ok: (x: ts.Node) => boolean): boolean => ok(n) || (!ts.isFunctionLike(n) && !!ts.forEachChild(n, (c) => has(c, ok)));
const isHook = (n: ts.Node) => ts.isCallExpression(n) && /^use[A-Z]/.test(ts.isPropertyAccessExpression(n.expression) ? n.expression.name.text : n.expression.getText());
const nameOf = (n: ts.FunctionLikeDeclaration) => (n.name ?? (ts.isVariableDeclaration(n.parent) ? n.parent.name : undefined))?.getText() ?? '';

export function lateHooks(file: string, text: string): string[] {
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: string[] = [];
  const visit = (n: ts.Node) => {
    if ((ts.isFunctionDeclaration(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n)) && n.body && ts.isBlock(n.body) && /^([A-Z]|use[A-Z])/.test(nameOf(n))) {
      let left = false;
      for (const s of n.body.statements) {
        if (left && has(s, isHook)) out.push(`${path.relative(SRC, file)}:${src.getLineAndCharacterOfPosition(s.getStart()).line + 1} ${nameOf(n)}`);
        left ||= has(s, ts.isReturnStatement);
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(src);
  return out;
}

describe("hook'lar tartibi", () => {
  it('kechikkan hook topiladi', () => {
    expect(lateHooks('a.tsx', 'function A() { const [x] = useState(0); if (!x) return null; const r = useRef(0); return <i ref={r} />; }')).toEqual([expect.stringContaining('A')]);
    expect(lateHooks('a.tsx', 'function A() { const r = useRef(0); const f = () => { return 1; }; useEffect(f); if (!r) return null; return <i />; }')).toEqual([]);
  });
  it('ilovada hech bir hook shartli return ortida emas', () => {
    expect(files(SRC).flatMap((f) => lateHooks(f, fs.readFileSync(f, 'utf8')))).toEqual([]);
  });
});
