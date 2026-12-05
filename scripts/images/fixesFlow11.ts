// Flow-11: mashqlar va rasmlarning to‘liq auditi (2026-11-30) — 122 ta mashqning 241 ta kadri ko‘zdan kechirildi,
// har bir topilma to‘liq o‘lchamda tasdiqlandi. Tuzilma — fixesFlow8.ts dagidek.
// Ishlatish: npx vite-node scripts/images/flow-pack5.ts -- <chiqish> <istalgan-papka> flow11
// 1–15 — texnika yoki jihoz xatosi (muhim); 16 dan keyin — juftlik mosligi, uslub (yuz, shortik), yorug‘lik.
import type { Flow8Job } from './fixesFlow8';

const START = 'Boshlang‘ich holat';
const HEAD_M = 'the head and face écorché like the body — skin removed, facial muscles visible, completely bald, no hair';
const FACE_F = 'the face écorché like the body — skin removed, facial muscles visible; keep the neat low hair bun';
const SHORTS = 'opaque dark-grey athletic shorts that fully cover the hips and buttocks — no muscle fibres show through the fabric, nothing is cut away; where the glutes work, the lime glow shows softly through the shorts';

export const FLOW11: Flow8Job[] = [
  /* ================= 1–15: texnika va jihoz ================= */
  {
    id: 'hip-thrust',
    problem: 'Yuqori nuqtada tos to‘liq ko‘tarilmagan (tizza sathidan past); ikki kadrda disk turi va bosh har xil.',
    check: 'A: kuraklar skameyka chetida, gavda va son bir tekis chiziqda polga parallel, boldir tik, shtanga tos bukilish joyida, iyak ichkarida. B: tos 25–30 sm pastda, o‘sha disk.',
    a: {
      from: 'current',
      mode: 'edit',
      phaseUz: 'Yuqori nuqta',
      change:
        'the hips rise to FULL lockout: the shoulder blades rest on the bench edge, the torso and the thighs form ONE straight line parallel to the floor (the hips are level with the knees and the shoulders, never sagging below them), the shins vertical, the knees bent about 90°, the barbell resting across the hip crease; chin tucked, eyes looking toward the knees; the same bench, barbell and plates',
    },
    b: { from: 'A', mode: 'pair', phaseUz: 'Pastki nuqta', change: 'the bottom: the hips lowered about 25–30 cm toward the floor (not touching it), the upper back still on the bench edge, the barbell still resting on the hips, chin tucked; exactly the same plates and head rendering as image 1' },
  },
  {
    id: 'incline-db-press',
    problem: 'Pastki nuqtada gantellar iyak oldida, tirsaklar ko‘krak oldiga qisilgan (Flow-10 dan keyin ham).',
    check: 'Gantellar ko‘krak yuqori qismining IKKI YONIDA, o‘mrovdan sal pastda, bir-biridan yelkadan kengroq; tirsaklar yonga-pastga ~45–60°, gantel ostida; gantel iyakdan aniq pastda.',
    a: {
      from: 'currentPair',
      mode: 'pair',
      phaseUz: 'Pastki nuqta',
      change:
        'the bottom: lower BOTH dumbbells OUT TO THE SIDES of the upper chest — each dumbbell beside the chest just below the collarbone, the two dumbbells far apart (wider than the shoulders), clearly BELOW the chin and never in front of the face; the ELBOWS point out and down about 45–60° from the torso, directly under the dumbbells, forearms vertical; the same grip and bench angle',
    },
  },
  {
    id: 'db-bench',
    problem: 'Pastki kadrda gantel hali o‘mrov sathida — ko‘krak uchi chizig‘igacha tushmagan.',
    check: 'Gantel dastasi ko‘krak uchi chizig‘ida, ko‘krakning yonida; bo‘yindan aniq uzoq (kamida bilak uzunligi); bilak tik; tirsak skameyka sathida.',
    b: {
      from: 'current',
      mode: 'pair',
      phaseUz: 'Pastki nuqta',
      change:
        'the bottom: each dumbbell lowered to the side of the chest so that the dumbbell HANDLE is level with the NIPPLES — a full hand-width below the collarbone and at least a forearm length away from the chin and neck; the dumbbell just outside the torso; forearms vertical; the elbows at the level of the bench top, 45–70° from the torso; head, back, hips and feet unchanged',
    },
  },
  {
    id: 'goblet-squat',
    problem: 'Yuqori kadrda gantelning yuqori boshi shaffof, kaft uni ushlamagan.',
    check: 'Bitta qattiq olti qirrali gantel ko‘krakka tik tutilgan; ikki kaft yuqori boshining ostidan «kosacha» qilib ushlagan; hech qayeri shaffof emas.',
    b: {
      from: 'currentPair',
      mode: 'edit',
      phaseUz: 'Yuqori nuqta',
      change:
        'ONLY the dumbbell and the hands: one SOLID hexagonal dumbbell held vertically against the chest, both palms cupping the underside of its TOP head with the fingers wrapped around the head, the bottom head hanging below the hands; the whole dumbbell solid metal, nothing transparent or ghosted',
    },
  },
  {
    id: 'pec-deck',
    problem: 'Qisqargan kadrda chap bilak ko‘krak ustida ko‘ndalang yotibdi, dastaklar o‘rtada emas — o‘ng yelka oldida uchrashadi.',
    check: 'Ikkala dastak ko‘krak o‘rtasi (to‘sh) oldida, ~40 sm oldinda uchrashadi; qo‘llar deyarli to‘g‘ri, simmetrik; bilak ko‘krakni kesib o‘tmaydi.',
    b: {
      from: 'current',
      mode: 'pair',
      phaseUz: 'Qisqargan holat',
      change:
        'the contracted position: BOTH arms swing forward in a wide arc, mirror-symmetric, until the two vertical handles meet at the MIDLINE in front of the sternum, about 40 cm in front of the chest; the arms almost straight with only a soft bend at the elbows; no forearm crosses the chest; the back stays on the pad',
    },
  },
  {
    id: 'preacher-curl',
    female: true,
    problem: 'Yuqori nuqtada qo‘lning yuqori qismi yostiqdan ko‘tarilgan (faqat tirsak yostiq chetida); pastki kadrda esa yostiqda — tirsak sirpanadi.',
    check: 'Qo‘lning yuqori qismi qiya yostiqda, B dagi bilan bir joyda; bilak tikdan sal oldin to‘xtagan; EZ-shtanga yelka sathida, yuz oldida.',
    a: {
      from: 'currentPair',
      mode: 'pair',
      phaseUz: 'Yuqori nuqta',
      change:
        'the top of the curl: the upper arms stay flat on the angled pad EXACTLY where they are in image 1 (the elbows do not move or lift), only the elbows bend until the forearms are just short of vertical, the EZ bar in front of the face at about shoulder height; the same EZ bar and grip',
    },
  },
  {
    id: 'nordic-curl',
    female: true,
    problem: 'Tushishda tos bukilgan (dumba orqaga chiqqan); oyoq mahkamlanmagan — tovon divanning old devoriga tiralgan xolos.',
    check: 'Tizza–tos–yelka–bosh bir to‘g‘ri chiziqda; tovon va to‘piq yumshoq tayanch OSTIGA ilingan (tayanch ularni yuqoridan bosib turadi); faqat son orqasi yonadi.',
    a: {
      from: 'current',
      mode: 'edit',
      phaseUz: 'Tushish',
      change:
        '(1) the hips are fully extended: knees, hips, shoulders and head form ONE straight line as the body leans forward (no bend at the hips, the buttocks do not stick out, neutral lower back); (2) the heels and ankles are hooked UNDER a padded overhang — the low front edge of the heavy sofa/bench sticks out over the ankles and presses down on them from above',
    },
    b: {
      from: 'currentPair',
      mode: 'edit',
      phaseUz: START,
      change:
        'ONLY the feet and the glow: the heels and ankles hooked UNDER the same padded overhang that presses on them from above; glow only on the hamstrings (back of the thighs) with a faint glow on the glutes and calves — no glow on the front of the thighs',
    },
  },
  {
    id: 'cat-cow',
    female: true,
    problem: '«Sigir» holatida bel egilmagan — orqa to‘g‘ri chiziq, faqat bosh tepaga qayrilgan.',
    check: 'Bel aniq pastga egilgan (botiq), qorin polga tushgan, ko‘krak oldinga, dum suyagi tepaga; nigoh sal oldinga-tepaga (bo‘yin qayrilmagan); qo‘l va tizza o‘sha joyda.',
    b: {
      from: 'currentPair',
      mode: 'edit',
      phaseUz: '«Sigir» holati',
      change:
        'the cow position: the lower back sags into a clear concave curve, the belly drops toward the floor, the chest pushes forward between the arms, the tailbone points up, the gaze slightly forward and up with a long neck (not cranked back); the hands and knees stay in the same places',
    },
  },
  {
    id: 'thread-needle',
    female: true,
    problem: 'Pastki holatda anatomiya buzilgan: tayanch qo‘l orqadan «qanot»dek chiqqan, yelka burilgan; o‘tkaziladigan qo‘l tizza tomonga ketgan.',
    check: 'Tayanch kaft yelka ostida, qo‘l to‘g‘ri; ikkinchi qo‘l kaft yuqoriga, ko‘krak va tayanch qo‘l OSTIDAN qarama-qarshi tomonga cho‘zilgan; o‘sha yelka va boshning yoni polda; tos tizzalar ustida; qo‘l-oyoq soni to‘g‘ri.',
    a: {
      from: 'currentPair',
      mode: 'pair',
      phaseUz: 'Pastki holat',
      change:
        'the threaded position: the left hand stays planted under the left shoulder with the arm straight; the right arm slides UNDER the chest and under the left arm, palm up, reaching out to the left side along the mat; the right shoulder and the right side of the head rest on the mat; the hips stay directly over the knees; anatomically correct shoulders and arms — exactly two arms, no twisted joints',
    },
  },
  {
    id: 'supine-twist',
    female: true,
    problem: 'Burilish ko‘rinmaydi: tizzalar yonga yotqizilmagan, A va B deyarli bir xil; yuz oddiy teri, shortik qisman yo‘q.',
    check: 'A: tos va tizza ~90° bukik, ikkala tizza bir-birining ustida bir yonga polga yotqizilgan, ikkala yelka polda, qo‘llar «T», bosh teskari tomonga. Yuz terisiz, shortik yopiq.',
    a: {
      from: 'currentPair',
      mode: 'pair',
      phaseUz: 'Cho‘zilgan holat',
      change: `the twist: hips and knees bent about 90°, both knees stacked together and lowered to the RIGHT all the way onto the mat, both shoulders flat on the mat, the arms out in a T, the head turned to the left; ${FACE_F}; ${SHORTS}`,
    },
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: `ONLY (1) ${FACE_F}; (2) ${SHORTS}. Pose, camera and glow stay the same` },
  },
  {
    id: 'figure-four',
    female: true,
    problem: '«4» shakli yo‘q: ustki oyoq tanaga parallel bukilgan, boldir sonni kesib o‘tmaydi; shortik deyarli yo‘q.',
    check: 'Chalqancha yotib, o‘ng to‘piq chap tizza ustida, o‘ng tizza yonga ochilgan, o‘ng boldir chap sonni ko‘ndalang kesib o‘tadi («4»); A da chap oyoq poldan ko‘tarilgan, qo‘llar chap son orqasidan tortadi. Shortik yopiq.',
    a: {
      from: 'fresh',
      mode: 'fresh',
      phaseUz: 'Cho‘zilgan holat',
      change: `lying on her back on a mat, side view: the RIGHT ankle crossed over the LEFT knee, the right knee turned OUT to the side so the right shin lies ACROSS the left thigh (a clear "4" shape); the left foot lifted off the floor, both hands clasped behind the left thigh pulling it toward the chest; head and shoulders relaxed on the mat; glow on the right glute and outer hip; ${SHORTS}`,
    },
    b: { from: 'A', mode: 'pair', phaseUz: START, change: 'the start: the left foot back on the floor with the left knee bent, the right ankle still crossed over the left knee in the same "4" shape, the hands resting on the mat' },
  },
  {
    id: 'doorway-chest',
    female: true,
    problem: 'Ikkala kadr deyarli bir xil va orqadan: cho‘zilish (eshik tekisligidan oldinga qadam) ko‘rinmaydi, ko‘krak umuman ko‘rinmaydi.',
    check: 'Yon (yoki old 3/4) kamera; bilak eshik ramasida yelka sathida; A da gavda va tos eshik tekisligidan oldinga o‘tgan, old oyoq qadam tashlagan — yelka ko‘krakka nisbatan orqada; ko‘krak yonadi.',
    a: {
      from: 'fresh',
      mode: 'fresh',
      phaseUz: 'Cho‘zilgan holat',
      change:
        'SIDE view (camera at a right angle to the door frame): the right forearm rests vertically against the door frame with the elbow at shoulder height; the torso and hips have moved FORWARD past the plane of the door with the right foot stepped forward, so the right shoulder is drawn back behind the chest; torso upright; glow on the right pectoral (chest) with a faint glow on the front deltoid',
    },
    b: { from: 'A', mode: 'pair', phaseUz: START, change: 'the start: standing in the doorway with the torso in the plane of the door, the forearm on the frame at shoulder height, feet side by side; no forward lean' },
  },
  {
    id: 'neck-stretch',
    female: true,
    problem: 'Noto‘g‘ri qo‘l: bosh o‘ngga egilgan, lekin chap qo‘l bosh ustida — cho‘ziladigan chap yelka ko‘tarilib qolgan; yorug‘lik qisilgan tomonda.',
    check: 'Bosh o‘ngga egilgan; O‘NG kaft boshning chap yonida; chap qo‘l pastda bo‘sh, chap yelka tushirilgan; yorug‘lik CHAP trapetsiya va bo‘yinning chap yonida.',
    a: {
      from: 'current',
      mode: 'edit',
      phaseUz: 'Cho‘zilgan holat',
      change:
        'ONLY the arms and the glow: the head tilted to her right; her RIGHT arm goes over the top of the head and the right palm rests lightly on the LEFT side of the head; the LEFT arm hangs relaxed down at her side with the left shoulder pressed down; the lime glow on the LEFT upper trapezius and the left side of the neck (the stretched side), no glow on the right side',
    },
  },
  {
    id: 't-bar-row',
    female: true,
    problem: 'Qo‘llar V-dastakning tutqichlarida emas (grif va ilgakni ushlagan); yuqori kadrda dastak chalkash; yorug‘lik orqada emas, yelka va qo‘lda.',
    check: 'V-dastak disklar ortida grif ostiga ilingan; ikkala kaft dastakning ikkita parallel tutqichini o‘rab ushlagan (kaftlar bir-biriga qaragan); kuchli yorug‘lik orqaning keng mushagi va o‘rtasida.',
    a: {
      from: 'current',
      mode: 'edit',
      phaseUz: 'Pastki nuqta',
      change:
        '(1) a close-grip V-handle hooked under the bar right behind the plates; BOTH hands closed around the two parallel grips of the V-handle (neutral grip, palms facing each other); nothing else is held; (2) the glow: strong on the lats and the mid-back (rhomboids, middle trapezius), only faint on the rear delts, biceps and forearms',
    },
    b: { from: 'A', mode: 'pair', phaseUz: 'Yuqori nuqta', change: 'the top: the V-handle pulled to the upper abdomen, the plate end of the bar rising with it, the elbows driven back past the torso, the back flat at the same angle; exactly the same V-handle and grip as image 1' },
  },
  {
    id: 'cable-curl',
    problem: 'Blok trenajyori fizik jihatdan mumkin emas: shkiv polda, kichik yuk to‘plami sterjenda osilib turibdi, minora va yo‘naltiruvchi yo‘q.',
    check: 'To‘g‘ri blok minorasi: baland po‘lat rama, yuk to‘plami ichida ikkita yo‘naltiruvchi sterjenda, pastki shkiv minora asosida; trosdan dastakkacha uzluksiz; ikki kadrda bir xil.',
    a: {
      from: 'current',
      mode: 'edit',
      phaseUz: 'Yuqori nuqta',
      change:
        'ONLY the cable machine: replace it with a proper cable tower — a tall rectangular steel frame standing on the floor, the weight stack inside the frame on two vertical guide rods, the LOW pulley mounted at the base of the tower; one continuous cable runs from the low pulley to the handle in the hands; the tower stands at the same place behind the athlete',
    },
    b: { from: 'A', mode: 'pair', phaseUz: 'Pastki nuqta', change: 'the bottom: the elbows fully extended, the handle at the front of the thighs; the same cable tower and cable as image 1' },
  },

  /* ================= 16+: juftlik, uslub, yorug‘lik ================= */
  {
    id: 'rdl',
    problem: 'Boshida soch va teri; dumba yonmaydi; ikki kadr turli kameradan (yondan va orqadan).',
    check: 'Bosh terisiz, sochsiz; dumba ham yonadi; B o‘sha yon kameradan — tik turib, shtanga son oldida.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Pastki nuqta', change: `(1) ${HEAD_M}; (2) the lime glow also on the glutes (through the shorts) in addition to the hamstrings and the lower back. Pose, barbell and camera stay the same` },
    b: { from: 'A', mode: 'pair', phaseUz: 'Yuqori nuqta', change: 'standing tall at the top: hips and knees extended, shoulders back, the barbell hanging at the front of the thighs; the SAME side camera as image 1' },
  },
  {
    id: 'deadlift',
    problem: 'Yuqori kadr old tomondan — asosiy kadr yon-orqa 3/4 dan; «Harakat»da rasm sakraydi, asosiy mushaklar ko‘rinmaydi.',
    check: 'B o‘sha 3/4 kameradan: tik turgan, tos va tizza to‘liq yozilgan, shtanga son o‘rtasida; dumba, son orqasi va bel yonadi.',
    b: { from: 'current', mode: 'pair', phaseUz: 'Yuqori nuqta', change: 'lockout: standing tall, hips and knees fully extended, shoulders over the bar, the barbell at mid-thigh; the SAME 3/4 side-rear camera as image 1, so the glutes, hamstrings and lower back are visible and glow' },
  },
  {
    id: 'machine-shoulder-press',
    problem: 'Ikki kadrda trenajyor har xil: A da bitta to‘g‘ri dasta bosh ortidan o‘tadi (bosh ortidan jim), B da ikkita alohida richag.',
    check: 'A ham B dagi trenajyorda: dastaklar yelkalar yonida, yelkadan sal yuqorida, boshdan oldinda; bosh ortida hech narsa yo‘q.',
    a: { from: 'currentPair', mode: 'pair', phaseUz: START, change: 'the start: the two handles lowered to just above shoulder height, beside and slightly in front of the shoulders (never behind the head), the elbows below the handles; the SAME machine and levers as image 1' },
  },
  {
    id: 'back-extension',
    problem: 'Pastki nuqtada umurtqa qattiq bukilgan, bosh ko‘krakka egilgan.',
    check: 'Gavda yostiqdan pastga osilgan, orqa TEKIS, bo‘yin umurtqa bilan bir chiziqda; bukilish faqat tos bo‘g‘imida.',
    b: { from: 'currentPair', mode: 'edit', phaseUz: 'Pastki nuqta', change: 'the bottom: the torso hangs down from the hip pad with a FLAT back (neutral spine, no rounding), the neck neutral in line with the spine; the bend happens only at the hips' },
  },
  {
    id: 'farmers-carry',
    problem: 'Ikki kadrda odam qarama-qarshi tomonga yurmoqda — «Harakat»da yo‘nalish almashadi; asosiy mushak (trapetsiya) xira.',
    check: 'B da odam A dagi bilan BIR tomonga qarab yuradi, faqat boshqa oyoq oldinda; trapetsiya yuqori qismi aniq yonadi.',
    b: { from: 'current', mode: 'pair', phaseUz: 'Keyingi qadam', change: 'the next step: the other foot forward (a short step, feet hip-width, no crossing), the body facing and walking in EXACTLY the same direction as image 1; the upper trapezius clearly glowing, forearms and obliques fainter' },
  },
  {
    id: 'chin-up',
    problem: 'A da ko‘krak yonadi, orqaning keng mushagi yonmaydi; B da turnik boshqa balandlikda (kamera ko‘chgan).',
    check: 'Yorug‘lik orqaning keng mushagi va bitsepsda, ko‘krak yonmaydi; B da turnik rasmda A dagi joyda, oyoqlar kadr ichida.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Yuqori nuqta', change: 'ONLY the glow: lime glow on the lats (the sides of the torso under the armpits) and the biceps; the chest has NO glow (natural red muscle)' },
    b: { from: 'A', mode: 'pair', phaseUz: 'Pastki nuqta', change: 'the bottom (dead hang): arms straight, the same supinated grip on the same bar, legs straight; the bar stays at the SAME place in the image, the feet inside the frame; lats and biceps glow' },
  },
  {
    id: 'side-plank',
    female: true,
    problem: 'A da kaftga tayanib, B da bilakka — «Harakat»da tayanch almashadi.',
    check: 'B ham A dagidek to‘g‘ri qo‘lda (kaft yelka ostida), faqat tos polga tushgan.',
    b: { from: 'current', mode: 'pair', phaseUz: START, change: 'the start: the hips lowered to the mat, supported on the SAME straight arm with the hand under the shoulder as in image 1' },
  },
  {
    id: 'single-leg-bridge',
    female: true,
    problem: 'Shortik yo‘q (faqat sport ko‘ylagi); yuqori kadrda bo‘sh oyoq tayanch sondan ancha baland ko‘tarilgan.',
    check: 'Yopiq shortik; A da bo‘sh oyoq to‘g‘ri va tayanch son bilan bir chiziqda.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Yuqori nuqta', change: `(1) ${SHORTS}; (2) the free leg straight and in line with the supporting thigh (not raised higher than that line)` },
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: `ONLY ${SHORTS}. Pose, camera and glow stay the same` },
  },
  {
    id: 'glute-kickback',
    female: true,
    problem: 'Shortik yo‘q yoki uzilgan (A da son atrofida ip, B da umuman yo‘q).',
    check: 'Ikkala kadrda bir xil yopiq shortik.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Yuqori nuqta', change: `ONLY ${SHORTS}. Pose, camera and glow stay the same` },
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: `ONLY ${SHORTS}. Pose, camera and glow stay the same` },
  },
  {
    id: 'pull-up',
    problem: 'Ikki kadrda tana o‘lchami har xil (A da oyoq ~30% katta) — «Harakat»da odam kattalashib-kichrayadi.',
    check: 'A ning tana nisbatlari va kamera masofasi B dagidek; iyak turnik ustida, tirsaklar pastga.',
    a: { from: 'currentPair', mode: 'pair', phaseUz: 'Yuqori nuqta', change: 'the top: the chin above the bar, the elbows bent down by the sides; exactly the same body proportions, size and camera distance as image 1' },
  },
  {
    id: 'hip-abduction',
    female: true,
    problem: 'Ochilgan holatda yostiqlar tizzalar bilan birga ochilmagan; qo‘llar dastaklarda emas.',
    check: 'Yostiqlar oyoqlar bilan birga tashqariga burilgan, tizzalarning tashqi tomoniga tiralgan; qo‘llar dastaklarda (B dagidek).',
    a: { from: 'current', mode: 'edit', phaseUz: 'Ochilgan holat', change: 'the two abduction pads swung outward together with the legs, pressing against the OUTSIDE of the knees; the hands holding the side handles as in the start position' },
  },
  {
    id: 'superman',
    female: true,
    problem: 'Boshlang‘ich kadrda deyarli yorug‘lik yo‘q — bel va dumba yonmaydi.',
    check: 'Bel va dumba yonadi (A dagidek), orqa yuqorisi xira.',
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: 'ONLY the glow: lime glow on the lower back and the glutes (faint on the upper back), the same as in the top position' },
  },
  {
    id: 'pushdown',
    problem: 'Boshlang‘ich kadrda butun qo‘l, bitseps ham yonadi.',
    check: 'Faqat triseps (qo‘lning orqa tomoni) yonadi; bitseps yonmaydi.',
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: 'ONLY the glow: lime glow only on the triceps (the back of the upper arm); the biceps and the front of the arm have no glow' },
  },
  {
    id: 'clamshell',
    female: true,
    problem: 'Ishlayotgan ustki dumba deyarli yonmaydi — yorug‘lik bel chizig‘i va pastki sonda.',
    check: 'Ustki tomondagi dumba (o‘rta va katta dumba) aniq yonadi; pastdagi son yonmaydi.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Yuqori nuqta', change: 'ONLY the glow: a clear lime glow on the TOP-side gluteus medius and maximus (the upper hip and buttock); no glow on the floor-side hip or along the waistband' },
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: 'ONLY the glow: a clear lime glow on the TOP-side gluteus medius and maximus; no glow on the floor-side hip or along the waistband' },
  },
  /* ---------- ayol figuralar: yuz va shortik ---------- */
  {
    id: 'hamstring-stretch',
    female: true,
    problem: 'Yuz oddiy teri bilan chizilgan.',
    check: 'Yuz terisiz (mushaklari ko‘rinadi), soch past tugunda; poza o‘zgarmagan.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Cho‘zilgan holat', change: `ONLY ${FACE_F}. Everything else identical` },
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: `ONLY ${FACE_F}. Everything else identical` },
  },
  {
    id: 'quad-stretch',
    female: true,
    problem: 'Shortik shaffof; yorug‘lik cho‘zilayotgan son oldida emas, tayanch oyoqda.',
    check: 'Shortik yopiq; bukilgan (ushlangan) oyoqning son oldi aniq yonadi, tayanch oyoq yonmaydi.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Cho‘zilgan holat', change: `(1) ${SHORTS}; (2) a clear lime glow on the quadriceps of the BENT (held) leg; the standing leg has no glow` },
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: `ONLY ${SHORTS}. Pose, camera and glow stay the same` },
  },
  {
    id: 'childs-pose',
    female: true,
    problem: 'Shortik deyarli yo‘q (dumba ochiq); cho‘zilgan holatda peshona polga tegmaydi.',
    check: 'Yopiq shortik; A da peshona qo‘llar orasida polda.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Cho‘zilgan holat', change: `(1) ${SHORTS}; (2) the forehead resting on the mat between the outstretched arms` },
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: `ONLY ${SHORTS}. Pose, camera and glow stay the same` },
  },
  {
    id: 'hip-flexor-stretch',
    female: true,
    problem: 'Yuz oddiy teri; shortik ingichka tasmaga aylangan (dumba va son ochiq).',
    check: 'Yuz terisiz; yopiq shortik; yorug‘lik orqa (tiz cho‘kkan) oyoqning son oldi va tos oldida — o‘zgarmagan.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Tiz cho‘kib turish', change: `ONLY (1) ${FACE_F}; (2) ${SHORTS}. Pose, camera and glow stay the same` },
  },
  {
    id: 'down-dog',
    female: true,
    problem: 'Yuz oddiy teri bilan chizilgan.',
    check: 'Yuz terisiz; poza o‘zgarmagan.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Cho‘zilgan holat', change: `ONLY ${FACE_F}. Everything else identical` },
  },
  {
    id: 'single-leg-rdl',
    female: true,
    problem: 'Shortik dumba ustida shaffof yoki yo‘q.',
    check: 'Ikkala kadrda yopiq shortik.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Pastki nuqta', change: `ONLY ${SHORTS}. Pose, camera and glow stay the same` },
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: `ONLY ${SHORTS}. Pose, camera and glow stay the same` },
  },
  {
    id: 'step-up',
    problem: 'Boshlang‘ich kadrda shortik faqat son oldida — dumba ochiq; dumba yonmaydi.',
    check: 'Yopiq shortik; qutidagi oyoq dumbasi yonadi (B dagidek).',
    a: { from: 'current', mode: 'edit', phaseUz: START, change: `(1) ${SHORTS}; (2) the glow on the glute of the leg on the box` },
  },
  {
    id: 'bw-split-squat',
    problem: 'Yuqori kadrda shortik dumba ustida kesilgan.',
    check: 'Yopiq shortik.',
    b: { from: 'currentPair', mode: 'edit', phaseUz: 'Yuqori nuqta', change: `ONLY ${SHORTS}. Pose, camera and glow stay the same` },
  },
  {
    id: 'pigeon',
    female: true,
    problem: 'Yorug‘lik orqa (to‘g‘ri) oyoq dumbasida — cho‘ziladigani old (bukilgan) oyoq dumbasi.',
    check: 'Old, bukilgan oyoq tomonidagi dumba yonadi; orqa oyoq son oldi xira.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Cho‘zilgan holat', change: 'ONLY the glow: lime glow on the glute of the FRONT, bent leg (its outer hip and buttock); only a faint glow on the front of the rear leg thigh; no glow on the rear-leg buttock' },
    b: { from: 'currentPair', mode: 'edit', phaseUz: 'Chuqurroq holat', change: 'ONLY the glow: lime glow on the glute of the FRONT, bent leg; only a faint glow on the front of the rear leg thigh; no glow on the rear-leg buttock' },
  },
  /* ---------- yorug‘lik noto‘g‘ri mushakda ---------- */
  {
    id: 'cable-lateral-raise',
    problem: 'Bir qo‘llik mashq, lekin ustunni ushlagan (ishlamayotgan) yelka ham yonadi.',
    check: 'Faqat ishlayotgan qo‘lning o‘rta deltasi yonadi; trapetsiya xira.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Yuqori nuqta', change: 'ONLY the glow: lime glow only on the side deltoid of the WORKING arm (the arm holding the cable handle), faint on its upper trapezius; the other shoulder and the torso flank have no glow' },
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: 'ONLY the glow: lime glow only on the side deltoid of the WORKING arm, faint on its upper trapezius; the other shoulder and the torso flank have no glow' },
  },
  {
    id: 'barbell-row',
    problem: 'Dumba yonadi — mashqda ishlamaydi; orqa keng mushagi kuchsiz.',
    check: 'Orqaning keng mushagi va yuqori orqa yonadi, bel xira; dumba yonmaydi.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Yuqori nuqta', change: 'ONLY the glow: strong on the lats and the upper back, faint on the lower back; NO glow on the glutes' },
    b: { from: 'currentPair', mode: 'edit', phaseUz: 'Pastki nuqta', change: 'ONLY the glow: strong on the lats and the upper back, faint on the lower back; NO glow on the glutes' },
  },
  {
    id: 'ohp',
    problem: 'Boshlang‘ich kadrda butun qo‘l (bitseps va bilak) yonadi.',
    check: 'Old delta yonadi (o‘rta delta va triseps xira); bitseps va bilak yonmaydi.',
    b: { from: 'currentPair', mode: 'edit', phaseUz: START, change: 'ONLY the glow: on the front deltoids (faint on the side delts and triceps); no glow on the biceps or forearms' },
  },
  {
    id: 'kb-swing',
    problem: 'Pastki kadrda old delta va ko‘krak yuqorisi yonadi — mashqda ishlamaydi.',
    check: 'Faqat dumba va son orqasi yonadi (bel xira).',
    b: { from: 'currentPair', mode: 'edit', phaseUz: 'Pastki nuqta', change: 'ONLY the glow: on the glutes and hamstrings, faint on the lower back; no glow on the shoulders or chest' },
  },
  {
    id: 'bulgarian',
    problem: 'Asosiy mushak — dumba deyarli yonmaydi, faqat sonlar.',
    check: 'Old oyoq dumbasi aniq yonadi.',
    a: { from: 'current', mode: 'edit', phaseUz: 'Pastki nuqta', change: 'ONLY the glow: a clear lime glow on the glute of the FRONT leg (through the shorts), the thigh glow unchanged' },
    b: { from: 'currentPair', mode: 'edit', phaseUz: 'Yuqori nuqta', change: 'ONLY the glow: a clear lime glow on the glute of the FRONT leg (through the shorts), the thigh glow unchanged' },
  },
];
