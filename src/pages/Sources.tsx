import { SOURCES } from '../data/sources';
import { useBack } from '../lib/useBack';
import { BackButton } from '../components/ui/BackButton';

export default function Sources() {
  const back = useBack();
  return (
    <div className="page">
      <div className="back-bar">
        <BackButton onClick={back} />
      </div>
      <h1 className="display">Ilmiy manbalar</h1>
      <p className="muted mt-8">
        GYMbos’dagi har bir tavsiya — xalqaro tashkilotlar pozitsiyasi (ACSM, ISSN, JSST/WHO, EFSA) yoki meta-tahlillarga asoslangan. Har bir manba mualliflari, jurnali va DOI raqami bilan
        tekshirilgan.
      </p>
      <div className="stack gap-10 mt-16">
        {SOURCES.map((s) => (
          <div key={s.id} className="card tight stack gap-6">
            <span className="strong small">{s.short}</span>
            <span className="small">{s.finding}</span>
            <span className="tiny faint" style={{ lineHeight: 1.45 }}>
              {s.cite}
            </span>
            {s.doi && (
              <a className="tiny" href={`https://doi.org/${s.doi}`} target="_blank" rel="noreferrer noopener">
                doi:{s.doi}
              </a>
            )}
          </div>
        ))}
      </div>

      <h2 className="title mt-24">Tana xaritasi</h2>
      <div className="card tight stack gap-6 mt-12">
        <span className="small">
          Tana xaritasi rasmlari (erkak va ayol) va mushak chegaralari <b>Z-Anatomy</b> — the libre 3D atlas of anatomy (G. Kervyn, M. Zielinski, L. Vinent), CC BY-SA 4.0 — modelidan olingan 2D qolip asosida chizilgan. Asos: <b>BodyParts3D</b>, © The
          Database Center for Life Science (DBCLS), K. Okubo; Mitsuhashi va boshq., Nucleic Acids Res 2009.
        </span>
        <span className="tiny faint" style={{ lineHeight: 1.45 }}>
          Moslashtirish: har mushak chegarasi qolipdan saqlangan, ko‘rinishi (gavda, kulrang uslub) sun’iy intellekt yordamida qayta chizilgan, so‘ng chegaralar rasmga qayta moslangan. Rasm va
          chegaralar ham CC BY-SA 4.0 litsenziyasi ostida.
        </span>
        <a className="tiny" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer noopener">
          creativecommons.org/licenses/by-sa/4.0
        </a>
      </div>

      <h2 className="title mt-24">Ikonkalar</h2>
      <div className="card tight stack gap-6 mt-12">
        <span className="small">
          Interfeys ikonkalari — <b>Tabler Icons</b> (tabler.io/icons), MIT litsenziya, Copyright (c) 2020-2024 Paweł Kuna. Ovqat belgilarining bir qismi — <b>Lucide</b> (lucide.dev), ISC
          litsenziya, © Lucide Contributors.
        </span>
        <span className="tiny faint" style={{ lineHeight: 1.45 }}>
          Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction,
          including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to
          do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED
          “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
          THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR
          THE USE OR OTHER DEALINGS IN THE SOFTWARE.
        </span>
      </div>

      <h2 className="title mt-24">Mushak faolligi (EMG)</h2>
      <p className="small muted mt-8">
        Har bir mashqdagi % MVIC qiymatlari — sirt elektromiografiya tadqiqotlaridan; ≈ belgili qiymatlar tadqiqotlardagi oraliq, nisbiy farq yoki o‘xshash mashq asosida baholangan. Manbalar har bir
        mashq sahifasidagi «Mushak faolligi» bo‘limida.
      </p>
    </div>
  );
}
