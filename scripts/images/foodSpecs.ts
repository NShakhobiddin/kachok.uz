// Taom rasmlari uchun tavsiflar (ingliz tilida — generatorlar yaxshiroq tushunadi).
// Milliy taomlar (dishes.ts) va retseptlar (recipes.ts): idish, porsiya, ko‘rinishi. Uslub — ilova dizayni (qora fon, lime aksent).

export interface FoodShot {
  /** nima tasvirlanadi */
  dish: string;
  /** idish va xizmat ko‘rinishi */
  serve: string;
  /** variant tanlashda nimaga qarash kerak (o‘zbekcha, ROYXAT.md uchun) */
  check?: string;
}

const LAGAN = 'a round traditional Uzbek ceramic lagan plate with a cobalt-blue Rishton pattern';
const KOSA = 'a traditional Uzbek ceramic kosa bowl with a cobalt-blue and white cotton-flower (paxta) pattern';
const PLATE = 'a simple matte dark stone plate';
const BOARD = 'a dark wooden serving board';

export const DISH_SHOTS: Record<string, FoodShot> = {
  osh: { dish: 'Uzbek plov (osh): golden-orange long-grain rice with julienned yellow and orange carrots, chunks of lamb on top, a whole head of garlic and chickpeas', serve: `a generous heap on ${LAGAN}, a small side of achchiq-chuchuk tomato-onion salad` },
  somsa: { dish: 'two triangular Uzbek tandoor samsa with golden, blistered, sesame-sprinkled crust, one broken open showing minced lamb and onion filling', serve: BOARD },
  lagmon: { dish: 'Uzbek lagman: thick hand-pulled noodles in rich broth topped with stir-fried beef, bell pepper, tomato, onion and fresh herbs', serve: KOSA },
  manti: { dish: 'five large steamed Uzbek manti dumplings with thin translucent dough, juicy lamb and onion filling, a small bowl of white yogurt (qatiq) beside', serve: LAGAN },
  shashlik: { dish: 'three skewers of grilled Uzbek lamb shashlik with charred edges, raw onion rings and fresh dill', serve: `${PLATE}, metal skewers` },
  shorva: { dish: 'Uzbek shurpa: clear golden broth with a large piece of lamb on the bone, whole potato, carrot chunks, bell pepper and fresh herbs', serve: KOSA },
  mastava: { dish: 'Uzbek mastava rice soup with small beef pieces, potato, carrot, tomato, topped with a spoon of white yogurt and chopped greens', serve: KOSA },
  chuchvara: { dish: 'Uzbek chuchvara: small meat dumplings in clear broth with fresh dill and a swirl of yogurt', serve: KOSA },
  dimlama: { dish: 'Uzbek dimlama: slow-braised layers of beef, potato, cabbage leaves, carrot, bell pepper and tomato, juicy and glossy', serve: LAGAN },
  moshxorda: { dish: 'Uzbek mashkhurda: thick green mung bean and rice soup with beef pieces, topped with yogurt and herbs', serve: KOSA },
  'qozon-kabob': { dish: 'Uzbek kazan kabob: fried lamb pieces and golden fried potato wedges with raw onion rings', serve: LAGAN },
  norin: { dish: 'Uzbek naryn: very thin hand-cut cold noodles mixed with finely sliced boiled horse meat and onion', serve: PLATE },
  'qovurma-lagmon': { dish: 'Uzbek fried lagman (qovurma lagman): thick noodles stir-fried with beef, bell pepper, tomato and garlic', serve: LAGAN },
  'osh-tovuq': { dish: 'Uzbek chicken plov: long-grain rice with carrots and chickpeas topped with pieces of chicken', serve: LAGAN },
  'tandir-gosht': { dish: 'Uzbek tandoor lamb (tandir go‘sht): large juicy roasted lamb pieces with crisp brown skin on a bed of flatbread, red onion and herbs', serve: BOARD },
  qovurma: { dish: 'Uzbek qovurma: pan-fried beef pieces with onion and spices in a little fat', serve: PLATE },
  'jigar-kabob': { dish: 'two skewers of grilled lamb liver kebab alternated with small pieces of fat, onion rings', serve: `${PLATE}, metal skewers` },
  lula: { dish: 'two skewers of grilled minced-lamb lula kebab, onion rings, dill', serve: `${PLATE}, metal skewers` },
  'shashlik-tovuq': { dish: 'three skewers of grilled chicken shashlik with charred edges, onion rings and herbs', serve: `${PLATE}, metal skewers` },
  'tovuq-qovurma': { dish: 'Uzbek chicken and potato stew (jarkop style): chicken pieces with potato chunks, onion and herbs', serve: KOSA },
  'baliq-qovurma': { dish: 'pan-fried whole river fish pieces with golden crust, lemon slice and herbs', serve: PLATE },
  xonim: { dish: 'Uzbek khanum: steamed rolled dough with meat and potato filling, sliced into thick spiral rounds, with yogurt sauce', serve: LAGAN },
  beshbarmoq: { dish: 'beshbarmak: wide flat boiled noodles topped with sliced boiled meat and onion in broth', serve: LAGAN },
  'shivit-oshi': { dish: 'Khorezm shivit oshi: bright green dill noodles topped with a meat and vegetable sauce and yogurt', serve: LAGAN },
  mampar: { dish: 'mampar: short torn noodle soup with beef, bell pepper, tomato and herbs in red broth', serve: KOSA },
  'ugra-oshi': { dish: 'Uzbek ugra noodle soup: thin homemade noodles in clear broth with beef, carrot and greens', serve: KOSA },
  'kuza-shorva': { dish: 'kuza shurpa: clear lamb broth with chickpeas and vegetables served in a small clay pot (kuza)', serve: 'a small brown clay pot with a lid beside it' },
  halim: { dish: 'Uzbek halim: smooth thick porridge of wheat and meat with melted butter on top and cinnamon', serve: KOSA },
  'moshkichiri-dish': { dish: 'Uzbek mosh kichiri: mung bean and rice porridge with fried onion and a fried egg on top', serve: LAGAN },
  shirguruch: { dish: 'Uzbek shirguruch: creamy milk rice porridge with a small piece of butter melting on top', serve: KOSA },
  'manti-qovoq': { dish: 'five steamed manti dumplings with orange pumpkin filling visible through thin dough, yogurt beside', serve: LAGAN },
  'chuchvara-qovurma': { dish: 'pan-fried Uzbek chuchvara dumplings with golden crispy bottoms, yogurt and herbs', serve: PLATE },
  'somsa-kok': { dish: 'two Uzbek samsa with green herb filling, golden crust, one broken open', serve: BOARD },
  'somsa-qovoq': { dish: 'two Uzbek samsa with orange pumpkin filling, golden crust, one broken open', serve: BOARD },
  dolma: { dish: 'Uzbek dolma: ten grape-leaf rolls stuffed with minced meat and rice, with a small bowl of yogurt', serve: PLATE },
  hasip: { dish: 'Uzbek hasip: home-made lamb sausage sliced into rounds showing rice and meat filling', serve: BOARD },
  gumma: { dish: 'three golden deep-fried Uzbek gumma pies (pirozhki), one broken open showing filling', serve: BOARD },
  'tuxum-barak': { dish: 'Uzbek tukhum barak: boiled half-moon dumplings with egg filling, glossy with butter', serve: PLATE },
  qatlama: { dish: 'Uzbek qatlama: flaky layered pan-fried flatbread, golden and crisp, torn to show layers', serve: BOARD },
  bogirsoq: { dish: 'Uzbek boursak (bo‘g‘irsoq): a pile of small golden deep-fried dough pieces', serve: PLATE },
  jiz: { dish: 'Uzbek jiz: crispy pan-fried lamb pieces with onion rings and herbs', serve: PLATE },
  qazi: { dish: 'Uzbek kazy: horse meat sausage sliced into rounds showing meat and white fat marbling', serve: BOARD },
  'achchiq-chuchuk': { dish: 'Uzbek achichuk salad: thinly sliced ripe tomatoes and sweet onion rings with black pepper and basil', serve: PLATE },
  chalop: { dish: 'Uzbek chalop: cold yogurt soup with diced cucumber and fresh dill', serve: KOSA },
  sumalak: { dish: 'Uzbek sumalak: dark brown glossy sprouted-wheat pudding (Navruz dish)', serve: KOSA },
  nisholda: { dish: 'Uzbek nishalda: fluffy white whipped sweet cream-like dessert', serve: 'a small glass bowl with a teaspoon' },
  'chak-chak': { dish: 'chak-chak: honey-coated fried dough pieces pressed into a golden mound with chopped nuts', serve: PLATE },
  parvarda: { dish: 'Uzbek parvarda: small white pillow-shaped pulled-sugar candies dusted with flour', serve: 'a small ceramic dish next to a piala tea cup' },
  non: { dish: 'Uzbek tandoor non: round flatbread with a stamped center pattern, sesame and nigella seeds, golden crust', serve: BOARD },
  patir: { dish: 'Uzbek patir non: rich layered round flatbread with glossy golden crust and stamped center', serve: BOARD },
  'shirmoy-non': { dish: 'Uzbek shirmoy non: soft glossy round milk bread with sesame', serve: BOARD },
};

export const RECIPE_SHOTS: Record<string, FoodShot> = {
  'oat-tvorog': { dish: 'oatmeal porridge mixed with cottage cheese, topped with banana slices and cinnamon', serve: KOSA },
  'omelet-tomato': { dish: 'fluffy omelet with tomato pieces and herbs, a slice of rye bread', serve: PLATE },
  syrniki: { dish: 'six golden baked cottage-cheese pancakes (syrniki) with a spoon of Greek yogurt and honey', serve: PLATE },
  'greek-bowl': { dish: 'Greek yogurt bowl topped with diced apple, walnuts and a drizzle of honey', serve: KOSA },
  'egg-cheese-bread': { dish: 'two halved boiled eggs, cheese slices, tomato and cucumber, a quarter of Uzbek non', serve: PLATE },
  'lavash-roll': { dish: 'lavash wrap with omelet, cheese and tomato, cut in half showing layers', serve: BOARD },
  'protein-shake': { dish: 'tall glass of banana protein shake, a banana and oats beside', serve: 'a tall glass on a dark stone surface' },
  'chicken-buckwheat': { dish: 'grilled chicken breast slices with buckwheat and fresh tomato-cucumber salad', serve: PLATE },
  'light-plov': { dish: 'light Uzbek chicken plov: rice with lots of carrots, chickpeas and lean chicken breast pieces', serve: LAGAN },
  'lentil-soup': { dish: 'red lentil soup with beef pieces, potato, carrot and herbs', serve: KOSA },
  'mastava-light': { dish: 'light mastava rice soup with lean beef, vegetables and a spoon of yogurt', serve: KOSA },
  dimlama: { dish: 'Uzbek dimlama with lean beef, potato, cabbage, carrot and bell pepper', serve: LAGAN },
  'chicken-lagman': { dish: 'stir-fried noodles with chicken strips, bell pepper and tomato', serve: LAGAN },
  'moshxorda-light': { dish: 'mung bean and rice soup with lean beef and yogurt', serve: KOSA },
  'beans-chicken-salad': { dish: 'red bean salad with shredded chicken, cucumber, tomato and herbs, lemon dressing', serve: KOSA },
  'baked-fish': { dish: 'baked white fish fillet on roasted potato, zucchini and bell pepper, lemon wedge', serve: PLATE },
  'oven-kebab': { dish: 'oven-baked chicken thigh skewers with achichuk tomato-onion salad and a quarter of non', serve: PLATE },
  'stuffed-zucchini': { dish: 'baked zucchini halves stuffed with minced beef and rice, topped with tomato and melted cheese', serve: PLATE },
  'chicken-stirfry': { dish: 'chicken and vegetable stir-fry (bell pepper, zucchini, carrot) with a side of white rice', serve: PLATE },
  'herb-tvorog': { dish: 'cottage cheese mixed with dill and garlic, cucumber slices and a slice of rye bread', serve: PLATE },
  'beef-buckwheat': { dish: 'buckwheat cooked with beef pieces, onion, carrot and tomato', serve: KOSA },
  'tuna-salad': { dish: 'tuna salad with red beans, cucumber, tomato and a halved boiled egg', serve: KOSA },
  'lentil-patties': { dish: 'golden lentil patties with garlic Greek yogurt sauce and herbs', serve: PLATE },
  'veg-frittata': { dish: 'oven-baked vegetable frittata with spinach and red pepper, one slice cut out', serve: 'a dark cast-iron pan' },
  'mung-salad': { dish: 'mung bean salad with tomato, cucumber, onion, herbs and a halved boiled egg', serve: KOSA },
  'chickpea-eggplant': { dish: 'chickpea and eggplant ragout in tomato sauce topped with Greek yogurt and herbs', serve: KOSA },
  'lentil-soup-veg': { dish: 'thick red lentil soup without meat, with potato and carrot, lemon and herbs', serve: KOSA },
  moshkichiri: { dish: 'mung bean and rice porridge with fried onion and an egg on top', serve: LAGAN },
  'qatiq-almond': { dish: 'a glass of kefir (qatiq), a handful of almonds and a green apple', serve: 'a glass and a small dish on a dark stone surface' },
  'tvorog-honey': { dish: 'cottage cheese with honey and chopped walnuts', serve: KOSA },
  'suzma-toast': { dish: 'two rye bread slices spread with suzma (strained yogurt), topped with cucumber slices and dill', serve: BOARD },
  'eggs-cucumber': { dish: 'two boiled eggs (one halved) and fresh cucumber slices with a pinch of salt', serve: PLATE },
  chalop: { dish: 'cold yogurt soup with diced cucumber and dill', serve: KOSA },
  'egg-white-omelet': { dish: 'light egg-white omelet with spinach and tomato', serve: PLATE },
};

/* ---------------- Mahsulotlar (foods.ts: taom va retsept emas) ---------------- */

const SMALL = 'a small matte dark ceramic bowl';
const GLASS = 'a clear drinking glass';
const PIALA = 'a traditional Uzbek piala tea bowl with a cobalt-blue cotton-flower pattern';

/** ilovadagi odatiy porsiya ko‘rinishida (1 dona, 1 stakan, 1 porsiya); cho‘chqa go‘shti yo‘q.
 *  check — variant tanlashda tekshiriladigan asosiy belgi (generator ko‘p adashadigan joy). */
export const PRODUCT_SHOTS: Record<string, FoodShot> = {
  // Go‘sht, baliq, tuxum
  'chicken-breast': { dish: 'one grilled skinless chicken breast sliced on the diagonal to show juicy white meat inside, light golden grill marks, a small sprig of parsley', serve: PLATE, check: 'oq go‘sht, terisiz, kesigida pishgan (pushti emas)' },
  'chicken-thigh': { dish: 'two roasted bone-in chicken thighs with golden-brown crisp skin', serve: PLATE, check: 'ikki dona son, terisi qizarib pishgan' },
  beef: { dish: 'several slices of lean boiled beef, grey-brown cooked meat with visible fibres and no fat cap, a few parsley leaves', serve: PLATE, check: 'qaynatilgan go‘sht (qizil xom emas), yog‘siz' },
  lamb: { dish: 'a few pieces of roasted lamb on the bone with browned edges, juicy', serve: PLATE, check: 'pishgan qo‘y go‘shti, suyakli bo‘laklar' },
  mince: { dish: 'a neat mound of fresh raw minced beef, red with small white fat specks', serve: BOARD, check: 'xom qiyma — qizil, mayda' },
  liver: { dish: 'pan-fried beef liver slices, dark brown, with soft golden fried onion on top', serve: PLATE, check: 'to‘q jigarrang tilimlar, piyoz bilan' },
  'fish-white': { dish: 'one baked white fish fillet (hake or pike-perch) with flaky white flesh, a lemon slice and dill', serve: PLATE, check: 'oq baliq filesi, pishgan' },
  salmon: { dish: 'one seared salmon fillet with orange-pink flesh and crisp skin, a lemon wedge', serve: PLATE, check: 'eti pushti-to‘q sariq, terisi qarsildoq' },
  tuna: { dish: 'flaked canned tuna in its own juice, a plain open tin can with no label beside it', serve: SMALL, check: 'bankada yozuv va rasm yo‘q' },
  egg: { dish: 'three whole brown chicken eggs and one hard-boiled egg cut in half showing a bright yellow yolk', serve: PLATE, check: '3 ta butun + 1 ta yarimta, sarig‘i sariq' },
  'egg-white': { dish: 'two hard-boiled egg halves with the yolks removed, smooth and white', serve: PLATE, check: 'sarig‘i olingan oq yarimtalar' },
  sausage: { dish: 'round slices of pale-pink boiled beef sausage (doktorskaya style) with a fine smooth texture, and the cut end of the sausage', serve: BOARD, check: 'och pushti, bir xil tekis ichi' },
  'hotdog-sausage': { dish: 'three boiled pink beef frankfurter sausages', serve: PLATE, check: '3 dona sosiska, nonsiz' },
  // Sut mahsulotlari
  milk: { dish: 'a tall glass of fresh white milk, a small ceramic milk jug beside it', serve: GLASS, check: 'stakanda oq sut' },
  qatiq: { dish: 'Uzbek qatiq: a glass of thick, matte-white drinking yogurt (kefir), and a little of it poured into a piala beside the glass; visibly thicker and more matte than milk', serve: GLASS, check: 'sutdan quyuqroq va xira; yonida piyola' },
  suzma: { dish: 'Uzbek suzma: very thick strained yogurt that holds its shape, creamy white with a spoon swirl and a little chopped dill', serve: KOSA, check: 'juda quyuq, shaklini saqlaydi' },
  tvorog: { dish: 'fresh crumbly cottage cheese (tvorog) with dry white curds, not runny', serve: KOSA, check: 'sochiluvchan donador (yogurtga o‘xshamasin)' },
  'tvorog-0': { dish: 'low-fat cottage cheese with fine, moist white curds', serve: SMALL, check: 'mayda donador oq tvorog' },
  'yogurt-greek': { dish: 'thick plain Greek yogurt with a smooth spoon swirl on top', serve: 'a small glass bowl', check: 'oq, quyuq, ustida hech narsa yo‘q' },
  'yogurt-sweet': { dish: 'sweet pink strawberry yogurt with a few berries on top', serve: 'a small plain glass jar without any label', check: 'pushti, idishda yozuv yo‘q' },
  cheese: { dish: 'a wedge and several thin slices of hard yellow cheese with a few small holes', serve: BOARD, check: 'qattiq sariq pishloq' },
  brynza: { dish: 'cubes of white brined cheese (brynza) with slightly crumbly edges', serve: SMALL, check: 'oq kubiklar' },
  qaymoq: { dish: 'Uzbek qaymoq: thick ivory clotted cream with a slightly yellow top layer, a torn piece of round Uzbek non bread beside it', serve: PIALA, check: 'quyuq sarg‘ish-oq qaymoq, yonida non' },
  smetana: { dish: 'thick white sour cream (smetana) with a spoon standing upright in it', serve: SMALL, check: 'quyuq oq, qoshiq tik turadi' },
  whey: { dish: 'one heaped scoop of vanilla whey protein powder, a plain black shaker bottle without any branding beside it', serve: 'a dark slate stone surface', check: 'kukun qoshiqda; shakerda logotip yo‘q' },
  // Non va yormalar
  'bread-white': { dish: 'a few slices of white sandwich loaf bread with a golden crust', serve: BOARD, check: 'oq buxanka tilimlari' },
  'bread-rye': { dish: 'a few slices of dark rye bread (Borodinsky style) with coriander seeds on the crust', serve: BOARD, check: 'to‘q jigarrang qora non' },
  lavash: { dish: 'a thin, soft lavash flatbread sheet folded in quarters, pale with light brown baked spots', serve: BOARD, check: 'yupqa yumshoq lavash (pita emas)' },
  rice: { dish: 'boiled fluffy long-grain white rice with separate grains', serve: KOSA, check: 'oq guruch, donalari ajralgan (osh emas)' },
  buckwheat: { dish: 'boiled buckwheat (grechka): brown grains with a small piece of butter melting on top', serve: KOSA, check: 'jigarrang grechka donalari' },
  oats: { dish: 'dry rolled oats (oat flakes) with a small wooden scoop', serve: SMALL, check: 'quruq suli parchalari (bo‘tqa emas)' },
  pasta: { dish: 'boiled penne pasta glossy with a little butter', serve: PLATE, check: 'pishgan makaron' },
  potato: { dish: 'two boiled peeled potatoes sprinkled with fresh dill', serve: PLATE, check: 'qaynatilgan, po‘sti archilgan, ukropli' },
  'potato-fried': { dish: 'home-style pan-fried potato slices, golden and crispy, with soft fried onion', serve: PLATE, check: 'uy usulida qovurilgan tilimlar (fri emas)' },
  'corn-flakes': { dish: 'dry golden corn flakes, no milk', serve: KOSA, check: 'quruq bodroqlar, sutsiz' },
  // Sabzavot va dukkaklilar
  salad: { dish: 'Uzbek fresh salad of chopped tomato and cucumber with thin onion and herbs, no dressing', serve: KOSA, check: 'pomidor-bodring, yog‘siz' },
  'salad-oil': { dish: 'tomato and cucumber salad glistening with sunflower oil', serve: KOSA, check: 'xuddi shu salat, yog‘i yaltiraydi' },
  tomato: { dish: 'two ripe red tomatoes, one of them sliced', serve: BOARD, check: 'qizil pomidor' },
  cucumber: { dish: 'two short fresh green cucumbers with bumpy skin (local type), one sliced into rounds', serve: BOARD, check: 'kalta g‘adir-budur bodring' },
  carrot: { dish: 'fresh orange carrots and yellow Uzbek carrots with a little of their green tops', serve: BOARD, check: 'sariq va qizil sabzi' },
  chickpea: { dish: 'boiled chickpeas, plump and beige', serve: SMALL, check: 'pishgan no‘xat' },
  mung: { dish: 'boiled small green mung beans (mosh)', serve: SMALL, check: 'kichik yashil mosh' },
  beans: { dish: 'boiled red kidney beans', serve: SMALL, check: 'qizil loviya' },
  lentil: { dish: 'boiled brown lentils', serve: SMALL, check: 'jigarrang yasmiq' },
  // Mevalar
  apple: { dish: 'two fresh red-green apples, one cut in half', serve: 'a dark slate stone surface', check: 'olma, biri yarimta' },
  banana: { dish: 'a bunch of three ripe yellow bananas', serve: 'a dark slate stone surface', check: '3 ta sariq banan' },
  grape: { dish: 'a bunch of long green Uzbek husayni grapes (lady-finger shape)', serve: PLATE, check: 'cho‘zinchoq yashil uzum' },
  pomegranate: { dish: 'a whole pomegranate and a half showing glossy ruby seeds', serve: 'a dark slate stone surface', check: 'yarimtasida yaltiroq qizil donalar' },
  watermelon: { dish: 'one large triangular slice of red watermelon with black seeds and a green rind', serve: PLATE, check: 'bitta katta bo‘lak' },
  melon: { dish: 'slices of Uzbek winter melon (qovun) with pale cream-white to light-green juicy flesh and a netted yellow rind — not orange cantaloupe', serve: PLATE, check: 'eti oq-sarg‘ish (to‘q sariq emas), po‘sti sariq to‘rsimon' },
  apricot: { dish: 'fresh ripe orange apricots, one halved showing the pit', serve: PLATE, check: 'o‘rik, biri yarimta' },
  peach: { dish: 'two ripe peaches, one halved', serve: 'a dark slate stone surface', check: 'shaftoli, biri yarimta' },
  persimmon: { dish: 'two ripe orange persimmons with green leafy tops, one cut open', serve: 'a dark slate stone surface', check: 'to‘q sariq xurmo, bandi yashil' },
  orange: { dish: 'two oranges, one cut into segments', serve: 'a dark slate stone surface', check: 'apelsin bo‘laklari' },
  raisin: { dish: 'a handful of dark and golden Uzbek raisins', serve: SMALL, check: 'qora va sariq mayiz' },
  'dried-apricot': { dish: 'Uzbek dried apricots (turshak): whole, wrinkled, natural sun-dried, brownish-amber colour (not bright orange)', serve: SMALL, check: 'tabiiy jigarrang-sariq turshak' },
  dates: { dish: 'a few soft, glossy dark-brown medjool dates', serve: SMALL, check: 'quruq xurmo (finik)' },
  // Yong‘oqlar
  walnut: { dish: 'shelled walnut halves and a few whole walnuts in shell', serve: SMALL, check: 'chaqilgan va butun yong‘oq' },
  almond: { dish: 'a handful of raw almonds', serve: SMALL, check: 'bodom' },
  pistachio: { dish: 'roasted pistachios in shells, a few opened showing green kernels', serve: SMALL, check: 'po‘choqli pista' },
  sunflower: { dish: 'a small pile of roasted black sunflower seeds in shell', serve: SMALL, check: 'qora kungaboqar pistasi' },
  'peanut-butter': { dish: 'creamy peanut butter with a spoon, a plain unlabeled glass jar beside it', serve: SMALL, check: 'bankada yozuv yo‘q' },
  // Yog‘lar va souslar
  oil: { dish: 'golden sunflower oil in a small plain glass bottle, a tablespoon of oil beside it', serve: 'a dark slate stone surface', check: 'oddiy shisha, yorliqsiz' },
  butter: { dish: 'a block of pale-yellow butter with one slice cut off', serve: SMALL, check: 'sariyog‘ bo‘lagi' },
  mayo: { dish: 'white mayonnaise with a spoon', serve: SMALL, check: 'oq mayonez' },
  ketchup: { dish: 'red tomato ketchup with a spoon', serve: SMALL, check: 'qizil ketchup, shishasiz' },
  // Shirinliklar
  sugar: { dish: 'white sugar cubes and a little granulated sugar', serve: SMALL, check: 'qand va shakar' },
  honey: { dish: 'golden honey with a wooden honey dipper', serve: SMALL, check: 'asal, yog‘och qoshiqcha' },
  chocolate: { dish: 'a broken dark chocolate bar, a few pieces, no wrapper', serve: BOARD, check: 'qog‘ozsiz shokolad bo‘laklari' },
  cookies: { dish: 'a few round golden butter cookies', serve: PLATE, check: 'pechenye' },
  cake: { dish: 'one slice of layered honey cake (medovik) with cream between thin layers', serve: PLATE, check: 'bitta bo‘lak qatlamli tort' },
  icecream: { dish: 'vanilla ice cream (plombir) in a waffle cone, no wrapper', serve: 'a dark slate stone surface', check: 'vafli kornetda oq muzqaymoq' },
  halva: { dish: 'pieces of grey-beige sunflower halva with a fibrous crumbly texture', serve: SMALL, check: 'kulrang-bej kungaboqar holvasi' },
  navvot: { dish: 'Uzbek navvot: large transparent amber sugar crystals grown on cotton threads', serve: PIALA, check: 'shaffof sariq kristallar' },
  // Ichimliklar
  tea: { dish: 'Uzbek green tea: light golden-green tea in a piala, and a matching teapot (choynak) with the same cobalt-blue cotton pattern behind', serve: PIALA, check: 'piyolada ko‘k choy, orqada choynak' },
  'coffee-milk': { dish: 'a cup of latte coffee with smooth milk foam', serve: 'a dark ceramic cup on a saucer', check: 'sutli qahva' },
  cola: { dish: 'a glass of dark cola with ice cubes and bubbles, no bottle and no logo', serve: GLASS, check: 'stakanda, logotip yo‘q' },
  juice: { dish: 'a glass of fresh orange juice', serve: GLASS, check: 'apelsin sharbati' },
  kompot: { dish: 'Uzbek homemade kompot: a glass of translucent amber-red fruit drink with dried apricots and cherries visible inside', serve: GLASS, check: 'shaffof, ichida mevalar ko‘rinadi' },
  ayran: { dish: 'a glass of frothy salted ayran yogurt drink, thinner than qatiq, with a mint leaf on top', serve: GLASS, check: 'ko‘pikli, qatiqdan suyuqroq' },
  // Fastfud
  shawarma: { dish: 'Tashkent-style lavash shawarma: a thick wrap cut in half showing chicken, French fries, cabbage, tomato and white sauce', serve: BOARD, check: 'kesigida tovuq va fri ko‘rinadi' },
  burger: { dish: 'a beef burger with cheese, lettuce and tomato', serve: BOARD, check: 'burger' },
  pizza: { dish: 'one slice of cheese and beef pizza with melted mozzarella', serve: PLATE, check: 'bitta bo‘lak, cho‘chqa go‘shti yo‘q' },
  hotdog: { dish: 'a beef hot dog in a bun with ketchup and mustard', serve: BOARD, check: 'hot-dog' },
  fries: { dish: 'a portion of golden French fries', serve: PLATE, check: 'kartoshka fri' },
};

/** birinchi navbatda — kundalikda eng ko‘p yoziladigan mahsulotlar (ovqat qo‘shish plitkalari va qidiruv) */
export const PRODUCT_FIRST = [
  'egg', 'chicken-breast', 'qatiq', 'tea', 'rice', 'buckwheat', 'potato', 'salad', 'tvorog', 'milk', 'apple', 'banana',
  'bread-rye', 'beef', 'oats', 'yogurt-greek', 'cheese', 'tomato', 'cucumber', 'fish-white', 'lavash', 'coffee-milk', 'walnut', 'grape',
];
