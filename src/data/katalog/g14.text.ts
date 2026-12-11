// Data: RepDB (repdb.co). Katalog 14-guruh matnlari: bilak (docs/mashqlar-katalogi-tz.md, 3.2 va 8-bo‘limlar).
import type { BenefitId, Mistake } from '../../types';
import { C, S } from '../safetyText';
import type { JointRisk } from '../safety';
import { KB_HANDLE, M_ROUND, M_SHRUG, M_SIDE_LEAN, REVERSE_BEN, UNI_BEN } from './common';
import type { CatText } from './types';

type Benefit = { id: BenefitId; text: string };

const BREATH_WRIST = 'Ko‘targanda nafas chiqaring, tushirganda nafas oling — nafasni ushlab turmang.';
const BREATH_HOLD = 'Qorinni tarang tutib, qisqa va bir maromda nafas oling — nafasni ushlab turmang.';

const SEAT_UP = 'Skameykaga o‘tiring, bilaklarni sonlarga qo‘ying — kaftlar tepaga qaragan va tizzadan chiqib turadi.';
const SEAT_DOWN = 'Skameykaga o‘tiring, bilaklarni sonlarga qo‘ying — kaftlar pastga qaragan va tizzadan chiqib turadi.';
const PIN = 'Bilaklar songa yopishgan — faqat kaft harakatlanadi.';
const ROLL = 'Pastda og‘irlikni barmoq uchigacha dumalating — to‘liq amplituda.';
const SQUEEZE = 'Tepada 1 soniya qising, 2 soniyada tushiring.';
const REV_LIGHT = 'Bilak bukishdagi vazndan ancha yengil oling — orqa mushaklar tez charchaydi.';

const M_LIFT: Mistake = { title: 'Bilakni sondan ko‘tarish', why: 'Bitseps va yelka ishga qo‘shilib, bilak mushaklari yuki kamayadi.', fix: 'Bilakni songa bosib turing, vaznni kamaytiring.' };
const M_BOUNCE: Mistake = { title: 'Silkitib ko‘tarish', why: 'Inersiya ishlaydi, bilak paylari keskin zo‘riqadi.', fix: 'Har takrorni sekin, to‘xtab-to‘xtab bajaring.' };
const M_HALF: Mistake = { title: 'Yarim amplituda', why: 'Og‘ir vazn tufayli bilak to‘liq bukilmaydi va cho‘zilmaydi.', fix: 'Yengilroq vazn bilan 12–20 marta to‘liq amplitudada bajaring.' };
const M_FINGERS: Mistake = {
  title: 'Barmoqlarda nazoratni yo‘qotish',
  why: 'Barmoq uchiga dumalagan og‘irlik qo‘ldan tushib ketishi mumkin.',
  fix: 'Faqat nazorat ostida dumalating; ishonchsiz bo‘lsa — kaftda to‘xtating.',
};

const FLEX_BEN: Benefit = { id: 'grip', text: 'Bilak oldi mushaklarini kuchaytiradi — tortish, o‘lik tortish va osilishda ushlash mustahkamlanadi.' };
const JOINT_BEN: Benefit = { id: 'joints', text: 'Bilak va tirsak paylarini mustahkamlab, og‘ir tortishlarda bilakni himoya qiladi.' };
const BALANCE_BEN: Benefit = { id: 'joints', text: 'Bilak oldi va orqa mushaklari muvozanatini tiklaydi, tirsak tashqi qismini mustahkamlaydi.' };

const WHY = 'Yengil vazn, kichik amplituda — xavf past. Asosiy xato — og‘ir vaznni silkitib ko‘tarish.';
const REV_WHY = 'Xavf past. Bilak orqa mushaklari zaif — og‘ir vazn bilak va tirsak tashqi qismini zo‘riqtiradi.';
const SEAT_CHECK = 'Bilaklar sonda mahkam turibdi, kaftlar tizzadan chiqib turibdi.';

const WRIST_FLEX: JointRisk = {
  at: 'wrist',
  how: 'Pastda bilak orqaga to‘liq bukilganda og‘ir yuk bilak paylarini zo‘riqtiradi.',
  mod: 'Amplitudani qisqartiring, vaznni kamaytiring; og‘risa — EZ-shtanga yoki gantel.',
};
const WRIST_EXT: JointRisk = {
  at: 'wrist',
  how: 'Pastda bilak oldinga keskin «tashlansa», bilak orqa paylari zo‘riqadi.',
  mod: 'Juda yengil vazn, sekin tushirish; og‘risa — amplitudani qisqartiring.',
};
const ELBOW_EXT_TENNIS: JointRisk = {
  at: 'elbow',
  how: 'Bilak orqa mushaklari tirsak tashqi qismiga birikadi — og‘ir vazn shu yerdagi payni zo‘riqtiradi.',
  mod: 'Yengil vazn bilan sekin bajaring; tirsak tashqi qismi og‘risa to‘xtating.',
};

export const TEXT: Record<string, CatText> = {
  'barbell-wrist-curl': {
    setup: [SEAT_UP, 'Shtangani pastdan, yelka kengligida ushlang; bilaklar tizzadan osilib turadi.'],
    steps: ['Shtangani pastga — barmoq uchigacha dumalatib tushiring.', 'Barmoqlarni yumib, bilakni bukib shtangani tepaga ko‘taring.', 'Nazorat bilan qaytaring.'],
    cues: [PIN, ROLL, SQUEEZE],
    breathing: BREATH_WRIST,
    mistakes: [M_LIFT, M_BOUNCE, M_FINGERS],
    benefits: [FLEX_BEN, JOINT_BEN],
    safety: {
      risk: 1,
      why: WHY,
      joints: [WRIST_FLEX],
      check: [SEAT_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'ez-bar-wrist-curl': {
    setup: [SEAT_UP, 'EZ-shtangani ichki egilgan joylaridan pastdan ushlang; bilaklar tizzadan osilib turadi.'],
    steps: ['Shtangani pastga — barmoq uchigacha dumalatib tushiring.', 'Barmoqlarni yumib, bilakni bukib shtangani tepaga ko‘taring.', 'Nazorat bilan qaytaring.'],
    cues: [PIN, ROLL, 'EZ-shtanga burchagi bilakka to‘g‘ri shtangadan yengilroq.'],
    breathing: BREATH_WRIST,
    mistakes: [M_LIFT, M_BOUNCE, M_FINGERS],
    benefits: [FLEX_BEN, JOINT_BEN],
    safety: {
      risk: 1,
      why: WHY,
      joints: [WRIST_FLEX],
      check: [SEAT_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'db-reverse-wrist-curl': {
    setup: [SEAT_DOWN, 'Har qo‘lda bittadan yengil gantel ushlang.'],
    steps: [
      'Bilaklarni bo‘shatib, gantellarni polga tomon tushiring.',
      'Bilakni yozib, kaft orqasini shiftga tomon ko‘taring.',
      'Tepada bilak orqasini qising, so‘ng nazorat bilan tushiring.',
    ],
    cues: [PIN, REV_LIGHT, 'Barmoqlar bo‘sh — faqat bilak ishlaydi.'],
    breathing: BREATH_WRIST,
    mistakes: [M_LIFT, M_BOUNCE, M_HALF],
    benefits: [REVERSE_BEN, BALANCE_BEN],
    safety: {
      risk: 1,
      why: REV_WHY,
      joints: [WRIST_EXT, ELBOW_EXT_TENNIS],
      check: [SEAT_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'dumbbell-wrist-curl': {
    setup: ['Skameykaga o‘tiring, bir bilakni songa qo‘ying — kaft tepaga qaragan va tizzadan chiqib turadi.', 'Gantelni ushlang; bo‘sh qo‘l bilan bilakni songa bosib turish mumkin.'],
    steps: [
      'Gantelni barmoq uchigacha dumalatib tushiring.',
      'Barmoqlarni yumib, bilakni bukib gantelni tepaga ko‘taring.',
      'Nazorat bilan qaytaring.',
      'Bir tomonni tugatib, ikkinchi qo‘lga o‘ting.',
    ],
    cues: [PIN, ROLL, 'Ikki tomonda bir xil vazn va takror.'],
    breathing: BREATH_WRIST,
    mistakes: [M_LIFT, M_BOUNCE, M_FINGERS],
    benefits: [FLEX_BEN, UNI_BEN],
    safety: {
      risk: 1,
      why: WHY,
      joints: [WRIST_FLEX],
      check: [SEAT_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'wrist-curl': {
    setup: [SEAT_UP, 'Har qo‘lda bittadan gantel ushlang.'],
    steps: ['Ikkala gantelni barmoq uchigacha dumalatib tushiring.', 'Barmoqlarni yumib, bilaklarni bukib gantellarni tepaga ko‘taring.', 'Tepada qising, so‘ng nazorat bilan tushiring.'],
    cues: [PIN, ROLL, 'Bir qo‘lda bajarganingizdan yengilroq vazn oling.'],
    breathing: BREATH_WRIST,
    mistakes: [M_LIFT, M_BOUNCE, M_FINGERS],
    benefits: [FLEX_BEN, JOINT_BEN],
    safety: {
      risk: 1,
      why: WHY,
      joints: [WRIST_FLEX],
      check: [SEAT_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'kettlebell-reverse-wrist-curl': {
    setup: [SEAT_DOWN, 'Bitta yengil giryani ikki qo‘lda dastasidan ushlang — sharidan emas.'],
    steps: ['Bilaklarni bo‘shatib, giryani pastga tushiring.', 'Bilaklarni yozib, kaft orqasini tepaga ko‘taring.', 'Nazorat bilan tushiring.'],
    cues: [PIN, 'Eng yengil girya bilan boshlang — orqa mushaklar tez charchaydi.', 'Girya chayqalmasin.'],
    breathing: BREATH_WRIST,
    mistakes: [M_LIFT, M_BOUNCE, M_HALF],
    benefits: [REVERSE_BEN, BALANCE_BEN],
    safety: {
      risk: 1,
      why: REV_WHY,
      joints: [WRIST_EXT, ELBOW_EXT_TENNIS],
      check: [SEAT_CHECK, KB_HANDLE],
      stop: [S.wrist, S.elbow],
    },
  },

  'kettlebell-wrist-curl': {
    setup: [SEAT_UP, 'Har qo‘lda bittadan girya ushlang — dastasidan, shari pastda osilib turadi.'],
    steps: [
      'Giryalarni barmoq uchi tomon burilishiga nazorat bilan yo‘l qo‘ying.',
      'Bilaklarni bukib, giryalarni tepaga ko‘taring — og‘irlik chayqalmasin.',
      'Nazorat bilan tushiring.',
    ],
    cues: [PIN, 'Gantelga qaraganda yengilroq vazn oling — markazdan siljigan og‘irlik ushlashni qiyinlashtiradi.', 'Dastani qattiq ushlang.'],
    breathing: BREATH_WRIST,
    mistakes: [M_LIFT, M_BOUNCE, M_FINGERS],
    benefits: [FLEX_BEN, JOINT_BEN],
    safety: {
      risk: 1,
      why: WHY,
      joints: [WRIST_FLEX],
      check: [SEAT_CHECK, KB_HANDLE],
      stop: [S.wrist, S.elbow],
    },
  },

  'cable-wrist-curl': {
    setup: ['Pastki blokka kalta to‘g‘ri dasta taqing va blokka qarab skameykaga o‘tiring.', 'Dastani pastdan, yelka kengligida ushlang; bilaklarni sonlarga qo‘ying — kaftlar tizzadan chiqib turadi.'],
    steps: [
      'Kabel bilaklarni pastga tortsin — bilak oldi cho‘zilganini his qiling.',
      'Bilakni bukib, dastani tepaga ko‘taring.',
      'Tepada biroz to‘xtang, so‘ng nazorat bilan tushiring.',
    ],
    cues: [PIN, 'Sekin bajaring — kabel tortishi butun amplitudada.', SQUEEZE],
    breathing: BREATH_WRIST,
    mistakes: [M_LIFT, M_BOUNCE],
    benefits: [FLEX_BEN, JOINT_BEN],
    safety: {
      risk: 1,
      why: 'Blokda yengil vazn — xavf past.',
      joints: [WRIST_FLEX],
      check: [C.stack, SEAT_CHECK],
      stop: [S.wrist, S.elbow],
    },
  },

  'plate-pinch': {
    setup: ['Diskni qirrasi bilan polga tik qo‘ying va yoniga turing.', 'Cho‘nqayib, diskni qirrasidan bir qo‘lning barmoqlari va bosh barmoq orasida chimdib ushlang.'],
    steps: [
      'Bel tekis, oyoq bilan itarib tik turing.',
      'Qo‘l to‘g‘ri, tana yonida — diskni belgilangan vaqt ushlab turing.',
      'Vaqt tugagach, cho‘nqayib diskni nazorat bilan polga qo‘ying.',
      'Ikkinchi qo‘lga o‘ting.',
    ],
    cues: ['Barmoqlar to‘g‘ri, bosh barmoq qattiq bosadi.', 'Yelka pastda, gavda yonga og‘maydi.', 'Kaft quruq bo‘lsin — magneziya yordam beradi.'],
    breathing: BREATH_HOLD,
    mistakes: [
      { title: 'Diskni oyoq ustida ushlash', why: 'Barmoqlar charchab disk tushsa, oyoq panjasini jarohatlaydi.', fix: 'Diskni tana yonida, oyoqdan chetroqda ushlang.' },
      M_SIDE_LEAN,
      M_ROUND,
    ],
    benefits: [{ id: 'grip', text: 'Barmoq va bosh barmoq siqish kuchini oshiradi — og‘ir tortishlarda ushlash mustahkamlanadi.' }, UNI_BEN],
    safety: {
      risk: 1,
      why: 'Xavf past. Asosiy xavf — charchagan barmoqlardan disk oyoqqa tushishi.',
      joints: [],
      check: ['Diskni oyoq panjasidan chetroqda ushlang; poyabzal yopiq bo‘lsin.', 'Qirrasi butun, silliq disk tanlang; 5 kg dan boshlang.'],
      bail: 'Barmoqlar bo‘shay boshlasa, cho‘nqayib diskni polga qo‘ying — tashlab yubormang.',
      stop: [S.wrist],
    },
  },

  'wrist-roller': {
    setup: [
      'Bilak g‘altagi (yoki arqon bog‘langan tayoq) arqoniga yengil disk iling.',
      'Tik turing, g‘altakni ikki qo‘lda ustdan ushlang: tirsaklar bukilgan va tana yonida, bilaklar bel sathida oldinda.',
    ],
    steps: [
      'Bilaklarni navbat bilan oldinga burab, arqonni g‘altakka o‘rang — disk tepaga ko‘tariladi.',
      'Disk g‘altakka yetgach, teskari burab uni nazorat bilan tushiring.',
      'Ko‘tarish va tushirish — bir takror; belgilangan marta takrorlang.',
    ],
    cues: ['Har burashda bilakni oxirigacha buring — mayda burashlar emas.', 'Tirsaklar tana yonida, yelkalar bo‘sh.', 'Tushirishda ham burab tushiring — bo‘shatib yubormang.'],
    breathing: BREATH_HOLD,
    mistakes: [
      M_SHRUG,
      { title: 'Diskni erkin tushirib yuborish', why: 'Tushirishdagi ish yo‘qoladi, disk polga urilib arqonni uzishi mumkin.', fix: 'Tushirishda ham har burashni nazorat qiling.' },
      { title: 'Mayda burashlar', why: 'Bilak to‘liq amplitudada ishlamaydi.', fix: 'Har burashda bilakni oxirigacha buking.' },
    ],
    benefits: [{ id: 'grip', text: 'Bilak oldi va orqa mushaklarini birga charchatadi — ushlash va bilak chidamliligi oshadi.' }, JOINT_BEN],
    safety: {
      risk: 1,
      why: 'Yengil disk, sekin harakat — xavf past. Asosiy xato — og‘ir disk bilan bilakni zo‘riqtirish.',
      joints: [{ at: 'wrist', how: 'Og‘ir disk bilan ko‘p burash bilak paylarini zo‘riqtiradi.', mod: '2,5–5 kg disk bilan boshlang, takrorni kamaytiring.' }],
      check: ['Arqon tayoqqa mahkam bog‘langan va yemirilmagan.', 'Disk ostida oyoq yo‘q.'],
      stop: [S.wrist, S.elbow],
    },
  },
};
