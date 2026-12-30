// Ovqat lug'ati: foods.ts da yo'q taomlar va hamma ovqatning boshqa nomlari (so'zlashuv, ruscha, turlicha yozilishi).
// Qiymatlar — odatiy porsiya qo'l o'lchovida (kaft, musht, hovuch, qoshiq; engine/hands.ts), an'anaviy retsept bo'yicha taxminiy.
// Faqat «Nima yedingiz?» oynasi ochilganda yuklanadi (alohida bo'lak), oflaynda ham ishlaydi.
//
// Qator:  Nomi | boshqa nomlari ; bilan | odatiy o'lchov va grammi | kaft musht hovuch qoshiq | rasm (xuddi shu taomniki bo'lsa)
// =id | boshqa nomlari        — foods.ts dagi mahsulotning boshqa nomlari
// @turkum belgi               — keyingi qatorlarning turkumi va belgisi
import { fold } from '../lib/fold';
import { HAND, handsMacro, mulHands, type Hands } from '../engine/hands';
import { plainName } from '../engine/foodText';
import type { FoodIconName } from './foodIcons';
import { FOOD_DB, type FoodCat, type FoodItem } from './foods';
import { RECIPE_FOODS } from './recipes';

const TEXT = `
=osh|palov;plov;osh palov;toy oshi;choyxona palov;choyxona oshi;samarqand oshi;toshkent oshi;fargona oshi;andijon oshi;devzira osh;goshtli osh;qovurma palov;bayram oshi
=osh-tovuq|tovuqli osh;tovuq osh;tovuqli palov
=somsa|samsa;goshtli somsa;gosht somsa;tandir somsa;qiymali somsa;parmuda;parmuda somsa;uchburchak somsa;somsa goshtli
=somsa-kok|kok somsa;kokatli somsa;ismaloqli somsa;yalpizli somsa
=somsa-qovoq|qovoqli somsa;oshqovoqli somsa;qovoq somsa
=lagmon|lagman;uygur lagmon;uygurcha lagmon;chozma lagmon;goshtli lagmon;suyuq lagmon
=qovurma-lagmon|qovurilgan lagmon;kovurma lagman;jarenniy lagman;jarkop lagmon;boso lagmon;quruq lagmon
=mastava|mastaba;guruchli shorva
=shorva|shurpa;shurva;shorpa;goshtli shorva;gosht shorva;mol goshti shorva;qoy goshti shorva;qaynatma shorva;sup;goshtli sup
=kuza-shorva|koza shorva;kuzacha shorva
=manti|goshtli manti;mantu;manty;qiymali manti
=manti-qovoq|qovoqli manti;oshqovoqli manti;qovoq manti
=chuchvara|shorvali chuchvara;tushbera;dushbara
=chuchvara-qovurma|qovurilgan chuchvara;qovurma chuchvara;jarenniy pelmen
=moshxorda|mosh horda;moshli shorva;mosh shorva
=moshkichiri-dish|moshkichiri;mosh kichiri;moshkichri
=qozon-kabob|kazan kabob;kazan kebab;qozonkabob
=dimlama|damlama;dumlama
=shashlik|kabob;kebab;gosht kabob;mol shashlik;qoy shashlik;kuskavoy shashlik;kuskavoy;jaz shashlik
=shashlik-tovuq|tovuq shashlik;tovuq kabob;tovuqli shashlik;kuriniy shashlik;joja kabob
=lula|lyulya;lula kebab;lyulya kebab;qiyma kabob;qiyma shashlik;molotiy;molotiy shashlik
=jigar-kabob|jigar shashlik;jigar kabob
=norin|naryn;nariyn;norin qazi bilan
=hasip|hasib
=achchiq-chuchuk|achuchuk;achichuk;shakarob;achchiqchuchuk;shakarop
=chalop|chalob
=gumma|gummi
=tandir-gosht|tandir kabob;tandir goshti;tandir gosht
=qovurma|qovurma;mol gosht qovurma;gosht qovurma;qovurdoq;kovurdok;kavurma;qovurilgan gosht;jarenniy gosht
=jiz|jiz biz;jizbiz;jizzakcha jiz
=qazi|kazi;ot qazisi;qazi qarta
=tovuq-qovurma|tovuqli kartoshka;tovuq kartoshka;tovuq jarkop;kartoshka tovuq
=baliq-qovurma|qovurilgan baliq;baliq qovurma;jarenniy baliq;jarenaya riba;baliq
=xonim|hanum;honim;goshtli xonim;kartoshkali xonim
=beshbarmoq|beshbarmak;bishbarmak
=shivit-oshi|shivit;xorazm lagmoni;yashil lagmon
=ugra-oshi|ugra;ugra osh;ugra shorva;lapsha shorva;lapsha sup;sup lapsha;uy lapshasi
=halim|xalisa;halisa;haleem
=shirguruch|sutli guruch;shirgurunch;ris kasha;guruch botqa;guruch kasha;guruchli kasha;sutli botqa
=mampar|mamparcha
=tuxum-barak|tuhum barak;tuxumbarak;tuhumbarak
=qatlama|katlama;yogli qatlama;qatlama non
=dolma|kovatok;kovatoki osh;tok oshi;tok dolma;tok bargli dolma;tok bargida dolma
=bogirsoq|borsok;baursak;bogursoq;pishiriq
=sumalak|sumalyak
=nisholda|nishalda;nishollo
=chak-chak|chakchak
=parvarda|parvarda konfet
=chicken-breast|tovuq;tovuq goshti;tovuq filesi;tovuq file;tovuq koragi;tovuq kokrak;file;kurinaya grudka;grudka;kuritsa;qaynatilgan tovuq;tovuq filesi pishgan
=chicken-thigh|tovuq soni;tovuq oyogi;tovuq oyoqchasi;okorochka;okorok;tovuq son;bedro
=beef|mol goshti;gosht;govyadina;qaynatilgan gosht;qaynatma gosht;yogsiz gosht;pishgan gosht
=lamb|qoy goshti;qozi goshti;baranina;qozichoq goshti;qoy gosht
=mince|qiyma;farsh;mol qiyma
=liver|jigar;mol jigari;qovurilgan jigar;pechen
=fish-white|oq baliq;baliq filesi;bugda baliq;pechda baliq;pishirilgan baliq;riba
=salmon|losos;qizil baliq;syomga;semga
=tuna|tunets;tunes;tuna;tunets konserva
=egg|tuxum;qaynatilgan tuxum;qaynagan tuxum;varyoniy yaytso;yaytso;yaitso;tovuq tuxumi;tuxim
=egg-white|tuxum oqi;tuxum oq;belok
=sausage|kolbasa;doktorskaya;qaynatilgan kolbasa;doktor kolbasa;halol kolbasa
=hotdog-sausage|sosiska;sosiski;sosis;qaynatilgan sosiska
=milk|sut;moloko;sigir suti;qaynagan sut
=qatiq|kefir;katik;qatiq kefir;uy qatigi
=suzma|syuzma;suzma qatiq
=tvorog|tvarog;tvorog 5;uy tvorogi
=tvorog-0|yogsiz tvorog;obezjirenniy tvorog
=yogurt-greek|grek yogurti;grecheskiy yogurt;oq yogurt;yogsiz yogurt
=yogurt-sweet|yogurt;shirin yogurt;mevali yogurt;activia;aktivia;yugurt
=cheese|pishloq;sir;qattiq pishloq;golland pishloq;rossiyskiy sir;gauda
=brynza|brinza;feta;fetaki
=qaymoq|kaymak;qaymoqcha;uy qaymogi
=smetana|smitana;slivka smetana
=whey|protein;protein kukuni;protein kokteyl;protein kokteyli;vey;whey;protein shake;protein ichimlik
=non|obi non;tandir non;uy noni;lepeshka;lepyoshka;issiq non;nonvoy noni;hleb;qora obi non
=patir|patir non;yogli patir;samarqand noni;yogli non
=shirmoy-non|shirmoy;shirmon
=bread-white|buxanka;oq non;buhanka non;tostlik non;tost non;toster noni;kirpich non
=bread-rye|qora non;javdar noni;chorniy hleb;kepakli non;bugdoy kepagi noni;grubiy non
=lavash|lavash non;yupqa lavash;arman lavash;yupqa non
=rice|guruch;ris;qaynatilgan guruch;pishgan guruch;garnir guruch;oq guruch;guruch garnir
=buckwheat|grechka;grechixa;pishgan grechka;grechka garnir;marjumak
=oats|suli;suli yormasi;gerkules quruq;ovsyanka quruq
=pasta|makaron;spagetti;vermishel;makarona;rojki;spageti;pasta;pishgan makaron
=potato|kartoshka;qaynatilgan kartoshka;varyoniy kartoshka;kartofel;kartoshka qaynatma
=potato-fried|qovurilgan kartoshka;kartoshka qovurma;jarenniy kartoshka;jarenaya kartoshka
=corn-flakes|kornfleks;corn flakes;hlopya;quruq nonushta;suhoy zavtrak;hlopi
=salad|salat;pomidor bodring;pomidor bodring salat;sabzavot salat;ovoshnoy salat;bodring pomidor;yangi salat;svejiy salat;yogsiz salat
=salad-oil|yogli salat;salat yog bilan;yog bilan salat
=tomato|pomidor;pamidor;pomidorcha;cherri;pomidor cherri
=cucumber|bodring;ogurets;badring
=carrot|sabzi;morkov;morkovka;xom sabzi
=chickpea|noxat;nohat;nohut;qaynatilgan noxat;nut
=mung|mosh;pishgan mosh;mash
=beans|loviya;fasol;qizil loviya;pishgan loviya;lobiya
=lentil|yasmiq;chechevitsa;chechevisa;qizil yasmiq
=apple|olma;yabloko;yashil olma;qizil olma
=banana|banan
=grape|uzum;vinograd;kishmish uzum;husayni uzum
=pomegranate|anor;granat
=watermelon|tarvuz;arbuz
=melon|qovun;dinya;mirzachol qovun;torpeda
=apricot|orik;abrikos
=peach|shaftoli;persik
=persimmon|hurmo;korolyok;yangi xurmo
=orange|apelsin
=raisin|mayiz;kishmish;izyum
=dried-apricot|turshak;kuraga;quritilgan orik
=dates|finik;quruq xurmo;xurmo quruq
=walnut|yongoq;gretskiy oreh;oreh
=almond|bodom;mindal
=pistachio|pista;fistashka;xandon pista
=sunflower|semechka;kungaboqar pistasi;qora pista;semichka;pista semechka
=peanut-butter|yeryongoq pastasi;arahisovaya pasta;peanut butter;yeryongoq moyi
=oil|yog;osimlik yogi;paxta yogi;kungaboqar yogi;moy;maslo;rastitelnoe maslo
=butter|sariyog;slivochnoe maslo;sari yog;maslo slivochnoe
=mayo|mayonez;mayonnaise;mayanez
=ketchup|ketchup sous
=sugar|shakar;qand;oq qand;sahar
=honey|asal;myod
=chocolate|shokolad;sutli shokolad;alpen gold;alyonka;milka;qora shokolad
=cookies|pechenye;pechene;pecheniye;pechenya;biskvit pechenye
=cake|tort;tort bolagi;shokoladli tort;tort boladi
=icecream|muzqaymoq;marojni;morojenoe;marojenoe;plombir;marojenniy
=halva|holva;halva;kungaboqar halvasi
=navvot|novvot;navot;nabat
=tea|choy;shakarsiz choy;chay;achchiq choy
=coffee-milk|sutli qahva;sutli kofe;kofe sut;qahva sut;kofe s molokom
=cola|kola;koka kola;coca cola;pepsi;fanta;sprite;gazirovka;limonad;gazli ichimlik;gaz suv shirin
=juice|sharbat;sok;olma sharbati;apelsin sharbati;paket sharbat;yablochniy sok;dena;bliss
=kompot|meva kompot;kampot
=ayran|ayron
=shawarma|lavash;shaurma;shaverma;doner;goshtli lavash;katta lavash;donar;doner kabob;shavarma;lavash goshtli
=burger|gamburger;hamburger;goshtli burger;mol burger
=pizza|pitsa;pitza;pepperoni;goshtli pitsa;margarita pitsa
=hotdog|xot dog;hot dog;hod dog;hotdok
=fries|fri;kartoshka fri;kartofel fri;fri kartoshka;free kartoshka

@dish rice
Shavla|shovla;shavlya;shovlya|likopcha 350|.5 2 .5 1
Qovurilgan guruch|jarenniy ris;tuxumli guruch;chahan;fried rice|likopcha 300|.4 2 .3 .8
Guruchli tovuq|tovuq guruch;tovuqli guruch;ris kuritsa|likopcha 350|1.1 1.7 .3 .6
Guruchli go‘sht|gosht guruch;goshtli guruch|likopcha 350|1 1.7 .3 .8
Biryani|biryani osh|likopcha 350|.8 2 .3 1.3
Rizotto|risotto|porsiya 300|.2 1.8 .2 1
Suyuq osh|suyuk osh;suyuqosh|kosa 400|.4 1 .4 .4
Oshi burida|burida;oshi burda|kosa 400|.3 1.4 .3 .3
Go‘ja|goja oshi;gudja;joxori goja|kosa 350|.15 1 .1 .1
Sutli osh|sutosh;sut osh|kosa 350|.3 1.3 0 .4

@dish noodles
Go‘shtli makaron|makaron po flotski;flotski makaron;qiymali makaron;makaron gosht;makaron goshtli|likopcha 300|.8 1.8 .1 .7
Qovurilgan makaron|makaron qovurma;jarenniy makaron|likopcha 300|.1 2.2 .1 1
Pishloqli makaron|makaron sir;mak end chiz;mac and cheese;pishloqli pasta|likopcha 300|.4 2 0 .9
Tovuqli makaron|tovuq makaron;makaron tovuq|likopcha 300|.9 1.8 .1 .5
Tuxumli makaron|makaron tuxum|likopcha 300|.5 1.9 0 .7
Spagetti bolonyeze|bolonyeze;bolonez;bolonese;pasta bolonez;spagetti bolonez|likopcha 350|.7 2 .4 .8
Karbonara|pasta karbonara;spagetti karbonara|likopcha 350|.8 2 0 1.8
Alfredo|fettuchini;fettuchine;pasta alfredo;tovuqli alfredo;slivochniy pasta|likopcha 350|.8 2 .1 1.7
Lazanya|lazaniya;lasagna|bo‘lak 300|.9 1.2 .3 1.1
Ravioli|ravioli goshtli|porsiya 250|.5 1.8 .1 .8
Kesma osh|kesma;kespe;kesma lagmon|kosa 400|.4 1.3 .3 .4
Umoch|umach;umoch oshi;umachoshi|kosa 400|.2 1 .3 .4
Atala|atala oshi;unli atala|kosa 300|.05 1 0 1
Rollton|rolton;doshirak;dashirak;bigbon;tez tayyorlanadigan lapsha;lapsha quruq;mivina;rolton lapsha|paket 90|.1 1.4 0 1.1
Ramen|koreyscha lapsha;ramyon;ramyun;samyang|kosa 500|.6 1.8 .2 1
Vok|wok;lapsha vok;vok lapsha;tovuqli vok;udon|porsiya 350|.8 1.7 .5 1
Kuksi|kuksu;kuksi kosa;koreyscha kuksi|kosa 500|.6 1.5 .6 .3
Funchoza|fuchoza;funchuza;funchoza salat|porsiya 200|.2 1 .5 .8
Makaron zapekanka|zapekanka makaron;pechda makaron|porsiya 300|.6 1.6 .1 .9

@dish dumpling
Pelmen|pelmeni;goshtli pelmen;qaynatilgan pelmen;pelmen shorvali|porsiya 250|.9 1.5 0 1|chuchvara
Tovuqli pelmen|tovuq pelmen|porsiya 250|1 1.5 0 .6
Varenik|vareniki;kartoshkali varenik;kartoshkali chuchvara|porsiya 250|.1 2.2 .1 .5
Tvorogli varenik|vareniki tvorog|porsiya 250|.6 1.9 0 .4
Kartoshkali manti|kartoshka manti;manti kartoshka|dona 50|.05 .35 .05 .2
Tovuqli manti|tovuq manti|dona 50|.15 .27 .05 .15
Jusayli manti|jusay manti;kokatli manti;kok manti|dona 50|.05 .3 .1 .15
Xinkali|hinkali;hingali|dona 70|.25 .4 0 .2
Gyoza|gedza;gyodza;dimsam;dim sum|5 dona 125|.4 .8 .1 .5
Pigodi|pyanse;pigodi koreys;byan se|dona 150|.4 1 .3 .5
Mantapar|qovurilgan manti;qovurma manti|dona 60|.15 .35 .05 .4
Oshqovoqli xonim|qovoqli xonim;honim qovoq|porsiya 250|.1 1.5 .7 .6
Go‘shtli xamir rulet|xamirli rulet;goshtli rulet xamir|porsiya 250|.6 1.4 .1 .9

@dish soup
Borsh|borsch;borshch;goshtli borsh;ukrain borsh|kosa 400|.5 .6 .8 .4
Karam sho‘rva|shi;shchi;karamli shorva;kapustniy sup|kosa 400|.5 .4 1 .4
Rassolnik|rasolnik|kosa 400|.4 .8 .5 .4
Solyanka|salyanka;solyanka sup|kosa 400|.9 .2 .5 1
Okroshka|akroshka;okroshka kefir;okroshka kvas|kosa 350|.5 .4 .8 .4
Baliq sho‘rva|uha;uxa;baliqli shorva;ribniy sup|kosa 400|.8 .5 .4 .3
Xarcho|harcho;harcho sup|kosa 400|.6 .7 .4 .7
Tovuq sho‘rva|tovuqli shorva;kuriniy sup;tovuq sup;tovuqli sup|kosa 400|.7 .5 .4 .3
Tovuq bulyoni|bulyon;bulon;kuriniy bulyon;tovuq suvi|kosa 300|.2 0 0 .2
Go‘shtli bulyon|gosht bulyon;gosht suvi;qaynatma suvi|kosa 300|.25 0 0 .3
Piyova|piyava;piyova shorva;pyova|kosa 400|.5 .4 .8 1
Qovurma sho‘rva|kovurma shurpa;qovurma shurpa|kosa 400|.7 .6 .6 .8
No‘xat sho‘rva|nohat shorva;noxatli shorva;nohot shorva;goroxoviy sup;gorohoviy sup|kosa 400|.6 1 .4 .5
Loviya sho‘rva|loviyali shorva;fasolli sup;fasoleviy sup|kosa 400|.4 .9 .5 .5
Yasmiq sho‘rva|chechevitsa sup;merjimek;mercimek|kosa 350|.4 .9 .3 .4
Grechkali sho‘rva|grechka sup;grechka shorva|kosa 400|.4 .8 .3 .3
Frikadelkali sho‘rva|frikadelka sup;frikadelki sup;teftelli shorva;do‘ppi sho‘rva;duppi shorva|kosa 400|.7 .5 .4 .5
Qo‘ziqorinli sho‘rva|gribnoy sup;qoziqorin shorva;gribniy sup|kosa 400|.1 .6 .6 .7
Pishloqli sho‘rva|sirniy sup;pishloq shorva|kosa 400|.4 .6 .3 1
Sabzavotli sho‘rva|sabzavot shorva;ovoshnoy sup|kosa 400|.05 .6 1 .4
Pyure sho‘rva|krem sup;krem shorva;sup pyure;qovoqli krem sup|kosa 300|.1 .6 .7 .9
Tom yam|tomyam;tom yum|kosa 400|.7 .3 .5 .9
Kalla-pocha|kalla pocha;kalla poycha;hash;xash;kallapocha|kosa 400|1.4 0 0 .9
Tovuqli chuchvara|tovuqli chuchvara shorva|kosa 350|.6 1.2 .2 .4
Meva pyuresi|bolalar pyuresi;meva pyure;pyure meva|idish 100|0 .1 .9 0

@dish pot
Qurutob|kurutob;krutob;qurutop|porsiya 350|.5 2 .5 1.4
No‘xat sho‘rak|nohat shorak;noxat shurak;nohot shorak;nohat shurak;buxoro noxat|kosa 350|1 1.3 .3 .7
Ijjon|ijon;ijan;hom gosht ijjon|porsiya 150|1.3 .05 .3 .3
Basma|basma ovqat;dam basma;dimlangan basma|porsiya 400|.7 .7 1.4 .7
Karam do‘lma|golubtsi;golubsi;karamli dolma;karam golubsi|2 dona 300|.7 .7 1 .7
Qalampir do‘lma|farshirovanniy perets;perets dolma;qalampirli dolma;bolgarskiy dolma;tolma|2 dona 300|.7 .7 1 .6
Pomidor do‘lma|pomidorli dolma|2 dona 280|.6 .5 1 .6
Kartoshka do‘lma|kartoshkali dolma|2 dona 300|.7 1.2 .2 .7
Baqlajon do‘lma|baqlajonli dolma;farshirovanniy baklajan|2 dona 300|.6 .3 1.4 1
Qovoqcha do‘lma|kabachki dolma|2 dona 300|.6 .3 1.4 .7
Go‘shtli jarkop|jarkop;jarkoye;gosht kartoshka;goshtli kartoshka;kartoshka gosht;dimlangan kartoshka|likopcha 350|.8 1.2 .3 1
Quyrdak|kuirdak;kuyrdak|likopcha 300|1.2 .8 .2 1.3
Kartoshka pyuresi|pyure;kartoshka pyure;kartofelnoe pyure;pyureshka|porsiya 200|.05 .9 0 .4
Pechda kartoshka|zapechyoniy kartoshka;kartoshka po derevenski;ayday kartoshka;aydahoo;kartoshka duhovka|porsiya 200|.05 1.4 0 .6
Gulyash|gulash;gulyash gosht|porsiya 200|1.3 .15 .3 .7
Befstroganov|befstroganof;stroganov|porsiya 200|1.2 .2 .2 1.2
Azu|azu gosht;azu tatar|porsiya 300|1 .7 .4 .9
Dimlangan go‘sht|tushyoniy gosht;tushenka uy;gosht dimlama|porsiya 150|1.4 0 .2 .7
Say|goshtli say;gosht say;gosay;qovurma say;jusay say|porsiya 250|.9 .1 1 1.2
Ganfan|gan fan;ganpan;ganfan osh|likopcha 400|.8 1.8 .7 1.1
Dapanji|dapanczi;dapandji;dapanji tovuq|porsiya 400|1.2 1.4 .6 1.2
Karri|karri tovuq;tovuqli karri;curry|porsiya 300|1.1 .2 .6 1.2
Chaxoxbili|chahohbili;chahohbili tovuq|porsiya 300|1.3 .1 .8 .6
Satsivi|sasivi|porsiya 200|1 .1 .1 1.6
Loviya qovurma|loviya say;fasol qovurma;yashil loviya qovurma;struchkoviy fasol|porsiya 200|.2 .5 .7 .8
Qovurilgan loviya go‘shtli|loviyali gosht;gosht loviya|porsiya 300|.9 .9 .4 .8
Mosh qovurma|qovurma mosh|porsiya 250|.4 1.2 .2 .6
Non palov|nonpalov;non osh|likopcha 300|.4 2 .3 1.6
Nonto‘g‘rama|nontograma;toqqiz tograma;tograma|kosa 400|.7 1.4 .4 .5
Baqlajonli go‘sht|baqlajon gosht;gosht baqlajon|porsiya 300|.9 .1 1 1.2
Musaqqa|musaka;musaqa|porsiya 300|.8 .5 .8 1.3
Kuskus go‘shtli|goshtli kuskus|porsiya 300|.8 1.4 .4 .7
=rcp-beef-buckwheat|grechka gosht;grechka goshtli;grechka po kupecheski
=rcp-chicken-buckwheat|tovuqli grechka;grechka tovuq;grechka kuritsa;grechka s kuritsey
Halisa bug‘doy|bugdoy halisa;halisa uy|kosa 350|.7 1.1 0 .4
Plov bulg‘ur|bulgur palov;bulgurli osh|likopcha 300|.5 1.6 .3 .9

@dish skewer
Steyk|steak;stek;mol steyk;ribay;ribeye;steik|porsiya 200|2 0 0 .7
Bifshteks|bifshteks tuxum bilan;bifsteks|porsiya 150|1.5 0 0 .6
Otbivnoy|atbivnoy;otbivnaya;tovuq otbivnoy|porsiya 150|1.4 .3 0 .8
Shnitsel|shnisel;tovuq shnitsel;venskiy shnitsel|porsiya 150|1.2 .6 0 .9
Grilda tovuq|gril tovuq;tovuq gril;kuritsa gril;gril;grill tovuq;yarim tovuq|porsiya 250|2.3 0 0 .5
Qovurilgan tovuq|jarenaya kuritsa;jarenniy tovuq;tovuq qovurilgan;qovurilgan tovuq soni|porsiya 200|1.9 .1 0 .9
Tabaka|sipler tabaka;tovuq tabaka;siplyonok tabaka|porsiya 300|2.6 0 0 1
Pechda tovuq|tovuq duhovkada;tovuq pechda;zapechyonaya kuritsa;tovuq tandirda;tandir tovuq|porsiya 200|2 0 0 .3
Barra kabob|barra;yosh qoy goshti kabob|porsiya 250|2.2 0 0 1.5
Qovurg‘a kabob|qovurga;rebrishki;qabirga;ryobrishki;qovurga shashlik|porsiya 200|1.6 0 0 1.5
Charvi kabob|charvi shashlik;charvili jigar|six 80|.5 0 0 1.2
Baliq kabob|baliq shashlik;baliq gril;grilda baliq|porsiya 200|1.8 0 0 .4
Sabzavot gril|ovoshi gril;gril sabzavot;sabzavot kabob;ovosh gril|porsiya 200|0 .1 1.5 .5
Iskandar kabob|iskandar;iskender|porsiya 350|1.6 1 .3 1.3
Adana kabob|adana;adana kebab|porsiya 200|1.4 .1 .2 1.3
Kofte|kyufta;kofta;kyofte;turk kotlet|5 dona 200|1.6 .3 0 .9
Likopchada doner|doner likopcha;shaurma likopchada;shaurma tarelka|porsiya 350|1.3 .9 .5 1.2
Yaxna go‘sht|yahna;yahna gosht;sovuq gosht|porsiya 100|1.2 0 0 .1

@meat beef
Xolodes|holodets;studen;zalivnoye;zalivnoe|bo‘lak 150|1.1 0 0 .5
Kotlet|kotleta;mol kotlet;goshtli kotlet;kotleti;uy kotleti;kotlit|dona 80|.6 .2 0 .3
Tovuq kotlet|tovuqli kotlet;kuriniy kotlet;kotlet tovuq|dona 80|.6 .2 0 .15
Baliq kotlet|baliqli kotlet;ribniy kotlet|dona 80|.5 .2 0 .15
Kartoshka kotlet|kartoshkali kotlet;draniki;draniq|dona 70|.05 .4 0 .3
Tefteli|teftel;ejiki;tefteli sousli|3 dona 180|1 .4 .1 .7
Frikadelka|frikadelki|5 dona 100|.8 .1 0 .4
Go‘shtli rulet|goshtli rulet tuxum;myasnoy rulet|bo‘lak 100|.9 .1 0 .5
Kurka go‘shti|kurka;indeyka;kurka filesi;indeyka file;kurka koragi|porsiya 150|1.4 0 0 0|chicken-breast
Ot go‘shti|konina;ot gosht|porsiya 150|1.5 0 0 0
Quyon go‘shti|quyon;krolik|porsiya 150|1.5 0 0 0
O‘rdak go‘shti|ordak;utka|porsiya 150|1.4 0 0 1.4
G‘oz go‘shti|goz;gus|porsiya 150|1.5 0 0 1.4
Bedana|bedana gosht;perepelka;bedana kabob|2 dona 160|1.6 0 0 .4
Echki go‘shti|echki;kozlyatina|porsiya 150|1.4 0 0 0
Buzoq go‘shti|buzoq;telyatina|porsiya 150|1.4 0 0 .1
Dudlangan go‘sht|kopchoniy gosht;dudlangan mol goshti;sur gosht;basturma|porsiya 50|.7 0 0 .1
Dudlangan tovuq|kopchoniy tovuq;kopchyonaya kuritsa|porsiya 150|1.5 0 0 .3
Dudlangan kolbasa|servelat;salami;kopchoniy kolbasa;quruq kolbasa;kopchonka;sarvelat|5 bo‘lak 50|.4 0 0 1.1
Sardelka|sardelki;shpikachka|dona 100|.5 .05 0 1.2|hotdog-sausage
Vetchina|vetchina tovuq;ham|3 bo‘lak 60|.4 0 0 .1
Qovurilgan sosiska|sosiska qovurma;jarenniy sosiska|2 dona 100|.5 .05 0 1.5|hotdog-sausage
Til|mol tili;qaynatilgan til;yazik;govyajiy yazik|porsiya 100|.9 0 0 .9
Yurak|mol yuragi;serdse|porsiya 120|1.2 0 0 0
Tovuq yuragi|kurinie serdechki;serdechki;tovuq yurak|porsiya 120|1.1 0 0 .1
Buyrak|pochki;mol buyragi|porsiya 120|1.1 0 0 0
Tovuq jigari|kurinaya pechen;tovuq jigar|porsiya 120|1.2 .05 0 .2|liver
Jigar qovurma piyozli|jigar piyoz;pechen luk|porsiya 200|1.3 .1 .4 .8|liver
Tovuq oshqozoni|pupok;pupki;tovuq qurugi;jeludki;kurinie jeludki;tovuq toshqonasi|porsiya 120|1.2 0 0 0
Qorin|rubes;mol qorni|porsiya 150|.9 0 0 .2
Tovuq qanoti|qanot;qanotcha;krilishki;kriliya;wings;tovuq qanotlari;krilya|3 dona 120|1.2 .1 0 .8
Tovuq boldiri|golen;goleni;tovuq golen;kurinaya golen|2 dona 160|1.6 0 0 .2|chicken-thigh
Naggets|nagets;nagetsi;nuggets;tovuq naggets;nagitsi|6 dona 100|.6 .4 0 .9
Strips|strips tovuq;tovuq strips;kfs;kfc;kefsi;qarsildoq tovuq|3 dona 130|1.1 .5 0 .9
Tushyonka|tushonka;gosht konserva;tushenka|porsiya 150|1 0 0 1.2
Qiyma qovurma|qovurilgan qiyma;qiyma qovurilgan;jarenniy farsh|porsiya 100|1.1 0 .1 .4|mince
Jizza|jizzah;jizza yog|osh qoshiq 20|.15 0 0 .8

@meat egg
Qovurilgan tuxum|glazunya;yaichnitsa;yaishnitsa;tuxum qovurma;yaichnisa;tuxum qovurilgan;tuhum kovurma|2 dona 110|.65 0 0 .7|egg
Omlet|amlet;tuxum omlet;sutli omlet|porsiya 150|.7 .1 0 .8|rcp-omelet-tomato
Pomidorli tuxum|tuxum pomidor;tuxumli pomidor;pomidor tuxum|porsiya 200|.65 0 .6 .8|rcp-omelet-tomato
Shakshuka|shakshuka tuxum;menemen;chirbuli|porsiya 250|.7 .1 .9 .9
Kolbasali tuxum|tuxum kolbasa;kolbasa tuxum|porsiya 180|.9 0 0 1.5
Sosiskali tuxum|tuxum sosiska;sosiska tuxum|porsiya 180|.9 .05 0 1.5
Pishloqli omlet|omlet pishloq;sirniy omlet|porsiya 170|1 .1 0 1.1
Kartoshkali tuxum|tuxum kartoshka;kartoshka tuxum|porsiya 250|.6 1 0 1.1
Tuxum do‘lma|farshirovannie yaytsa;toldirilgan tuxum|2 dona 100|.5 .05 0 .8
Bedana tuxumi|perepelinoe yaytso;bedana tuxum;perepelinie yaytsa|5 dona 55|.3 0 0 .2|egg
Pashot|pashot tuxum;yaytso pashot|dona 50|.27 0 0 .15|egg
Go‘shtli tuxum|tuxum gosht;gosht tuxum|porsiya 200|1.4 0 0 1

@meat fish
Zog‘ora baliq|zogora;sazan;karp;zogora qovurma;sazan qovurilgan|porsiya 200|1.6 .1 0 .7|baliq-qovurma
Laqqa baliq|laqqa;som;som baliq|porsiya 200|1.5 0 0 .5
Sudak|sudak baliq;sudak file|porsiya 150|1.2 0 0 0|fish-white
Treska|treska file;mintay;heck;hek;tilapiya;pangasius|porsiya 150|1.1 0 0 0|fish-white
Forel|farel;gulmoy;gulmohi|porsiya 150|1.4 0 0 .2
Skumbriya|skumbriya dudlangan;makrel|porsiya 100|.8 0 0 1
Selyodka|seld;selyotka;selodka;tuzlangan baliq|porsiya 100|.7 0 0 .8
Sardina|sardina konserva;saira;sayra;baliq konserva;ribniy konserva;shproti;shprot|banka 150|1.1 0 0 1.3
Quritilgan baliq|vobla;sushyonaya riba;qoq baliq|porsiya 50|.8 0 0 0
Baliq barmoqlari|ribnie palochki;baliq palochka;fish and chips|5 dona 130|.6 .7 0 .7
Krab tayoqchalari|krabovie palochki;krab palochka;krabli tayoqcha;krab;surimi|5 dona 100|.3 .25 0 0
Krevetka|krevetki;shrimp|porsiya 100|.8 0 0 0
Kalmar|kalmari;halqa kalmar|porsiya 100|.7 .05 0 .1
Ikra|qizil ikra;baliq ikrasi;chyornaya ikra|osh qoshiq 20|.2 0 0 .1
Dudlangan losos|kopchoniy losos;slabosol losos;tuzlangan losos|3 bo‘lak 60|.5 0 0 .15|salmon

@dairy milk
Qurt|kurt;kurut;qurut;kurt uy|3 dona 30|.35 .05 0 .15
Ryajenka|ryajenka kefir;snejok|stakan 250|.3 .25 0 .6
Qimiz|kumis;kimiz|stakan 250|.2 .3 0 .3
Shokoladli sut|kakaoli sut;nesquik sut|stakan 250|.3 .65 0 .4
Slivki|slivka;slivki 10;sliv|osh qoshiq 20|0 0 0 .2
Quyultirilgan sut|sgushyonka;sgushonka;sgushchyonka;varyoniy sgushonka;quyuq sut|osh qoshiq 20|.05 .25 0 .1
Bolalar tvorogi|tvorojok;danissimo;danone;danon;tvorojok shirin;chudo tvorojok|idish 100|.25 .35 0 .3
Glazurlangan syrok|sirok;syrok;glazirovanniy sirok;tvorojniy sirok|dona 40|.15 .35 0 .7
Eritilgan pishloq|plavlenniy sir;hochland;hohland;prezident pishloq;yantar;viola;drujba|bo‘lak 25|.1 0 0 .4
Dudlangan pishloq|kosichka;kopchoniy sir;sir kosichka;chechil|porsiya 50|.5 0 0 .6|cheese
Motsarella|mozzarella;mosarella|porsiya 50|.45 0 0 .5|cheese
Adigey pishlog‘i|adigeyskiy sir;yumshoq pishloq|porsiya 50|.4 0 0 .5|brynza
Suluguni|suluguni pishloq|porsiya 50|.45 0 0 .6
Yogurt ichimligi|ichiladigan yogurt;pitevoy yogurt;imunele;imunel|dona 200|.2 .6 0 .2
Sut kokteyli|milkshake;milksheyk;molochniy kokteyl;muzqaymoqli kokteyl|stakan 300|.3 1.1 0 .8
Protein batonchigi|protein bar;proteinli batonchik;protein batonchik;proteinli shokolad|dona 60|.7 .3 0 .3
Geyner|gainer;geyner kokteyl|stakan 300|1 1.5 0 .1
Soya suti|soevoe moloko;bodom suti;suli suti;kokos suti;osimlik suti|stakan 250|.2 .2 0 .15

@grain non
Kulcha|kulcha non;shirin kulcha|dona 80|.05 1.2 0 .3
Yopgan non|katta non;gijduvon noni|chorak 70|0 1 0 0|non
Zog‘ora non|zagora non;joxori non;makkajoxori non|chorak 80|.05 1 0 .1
Jizzali non|jizzali patir;jizza non|chorak 80|.1 1.1 0 .8
Go‘shtli non|gosht non;goshtli patir;gosht patir|chorak 120|.4 1.1 .1 .6
Piyozli non|piyozli patir|chorak 80|.05 1.1 .05 .3
Qotgan non|suhari;suxari;suharik;qoq non;suhariki|4 bo‘lak 40|0 .8 0 0
Baget|bagetka;fransuz non|bo‘lak 60|0 .9 0 0
Bulochka|bulochki;shirin bulochka;bulka;bulka non;maykali bulochka;mayizli bulochka|dona 80|.05 1.1 0 .3
Kruassan|kruasan;kurasson;shokoladli kruassan;croissant|dona 60|.1 .7 0 .9
Bublik|teshikkulcha;teshik kulcha;simit;sushki;baranka|dona 70|.05 1.1 0 .1
Kreker|kraker;tuzli pechenye;ritz|6 dona 30|0 .5 0 .3
Xlebsi|hlebsi;hlebtsi;parhez noni;guruch noni;ris hlebsi|3 dona 25|0 .45 0 0
Pita|pita non;tortilya;tortilla|dona 60|0 .9 0 .05
Kirieshki|kirishki;suharchiki|paket 40|0 .75 0 .3
Tost|qovurilgan tost;kuydirilgan non|2 bo‘lak 60|.05 .85 0 .1|bread-white
Grenki|tuxumli non;non tuxumda;sutli tuxumli non;fransuz tosti|2 bo‘lak 120|.3 .9 0 .8

@grain sandwich
Kolbasali buterbrod|buterbrod;butirbrod;kolbasa non;non kolbasa;buterbrod kolbasa|dona 80|.15 .6 0 .5
Pishloqli buterbrod|pishloq non;non pishloq;buterbrod sir;sirli non|dona 60|.25 .55 0 .4|rcp-egg-cheese-bread
Sariyog‘li non|sariyog non;non sariyog;yogli non ustiga;non maslo;non bilan sariyog|bo‘lak 50|0 .55 0 .65
Qaymoqli non|qaymoq non;non qaymoq;non bilan qaymoq|bo‘lak 80|0 .85 0 .6
Asalli non|asal non;non asal|bo‘lak 70|0 1.1 0 0
Murabboli non|murabbo non;non murabbo;non varene|bo‘lak 70|0 1 0 0
Shokoladli non|nutella non;non nutella;shokolad pasta non|bo‘lak 70|.05 .85 0 .45
Tuxumli sendvich|tuxum sendvich;non tuxum sendvich|dona 130|.4 .8 .1 .6|rcp-egg-cheese-bread
Tovuqli sendvich|sendvich;sandvich;tovuq sendvich;sandwich;klab sendvich;klub sendvich|dona 200|.8 1.1 .3 .8
Tunetsli sendvich|tunes sendvich|dona 180|.7 1 .3 .6
Go‘shtli sendvich|gosht sendvich;non gosht|dona 200|.9 1.1 .2 .7
Panini|panini tovuq|dona 200|.8 1.2 .2 .8

@grain wheat
Suli bo‘tqasi|kasha;botqa;ovsyanka;gerkules;suli botqa;ovsyanniy kasha;ovsyanaya kasha;suli kasha;sutli suli;sutli ovsyanka;ovsyanka sut|kosa 250|.3 1 0 .4|rcp-oat-tvorog
Suvli suli bo‘tqasi|suvli ovsyanka;ovsyanka suvda;suvda ovsyanka|kosa 250|.1 .9 0 .1
Manka|manniy kasha;mannaya kasha;manka botqa;manniy|kosa 250|.3 1 0 .4
Sutli grechka|grechka sut;grechka s molokom|kosa 300|.3 1 0 .4
Perlovka|perlovka kasha;arpa kasha;arpa;arpali kasha|porsiya 200|0 1.35 0 0
Tariq bo‘tqasi|pshyonka;pshonka;pshyonniy kasha;tariq;tariq kasha|porsiya 200|.1 1.2 0 .2
Bulg‘ur|bulgur|porsiya 200|0 .95 0 0
Kuskus|kus kus|porsiya 200|0 1.2 0 0
Kinoa|quinoa;kino yorma|porsiya 200|.1 1.1 0 .1
Makkajo‘xori bo‘tqasi|mamaliga;joxori botqa;kukuruznaya kasha;joxori kasha|porsiya 200|0 1 0 .2
Bug‘doy bo‘tqasi|bugdoy kasha;pshenichnaya kasha;bugdoy yormasi;artek|porsiya 200|0 1.1 0 .1
Granola|granola yogurt|porsiya 50|.05 .8 0 .6
Myusli|musli;myusli sut|porsiya 50|.05 .85 0 .25|corn-flakes
Popkorn|popkorn tuzli;popcorn;bodroq|porsiya 40|.05 .6 0 .5
Qaynatilgan makkajo‘xori|makkajoxori;kukuruza;joxori;makka;varyonaya kukuruza;sota|dona 200|.05 1.05 0 .15
Konserva makkajo‘xori|konserva joxori;konservalangan makkajoxori|porsiya 100|.05 .4 0 .05

@veg salad
Olivye|olivie;olivye salat;salat olivye;alivye;zimniy salat;qishki salat|porsiya 200|.4 .5 .3 1.7
Vinegret|vinegret salat;venegret|porsiya 200|0 .5 1 1
Sezar|sezar salat;tovuqli sezar;cezar;caesar;tsezar|porsiya 250|1 .4 .6 1.5
Grek salati|grecheskiy salat;greek salat;grek salat|porsiya 250|.25 0 1.3 1.5
Shuba|selyodka pod shuboy;seld pod shuboy;shuba salat;podshuba|porsiya 200|.4 .5 .7 1.6
Krab salati|krabli salat;kraboviy salat|porsiya 200|.4 .6 .2 1.5
Karam salati|karamli salat;kapusta salat;salat karam|porsiya 150|0 0 1 .7
Sabzi salati|morkovcha;koreyscha sabzi;markovcha;koreyskaya morkov;sabzi salat;koreyscha salat|porsiya 100|0 .05 .8 .7
Lavlagi salati|lavlagili salat;svekla salat;lavlagi sarimsoq|porsiya 150|0 .1 1.1 .8
Turp salati|turp salat;turpli salat;redka salat|porsiya 150|0 0 1 .4
Bahor salati|rediska salat;bahor salat;redis salat|porsiya 200|0 0 1.1 .5
Tovuqli salat|tovuq salat;kuriniy salat|porsiya 200|.9 .1 .6 .8|rcp-beans-chicken-salad
Go‘shtli salat|gosht salat;toshkent salati;toshkent salat;erkak kaprizi;mujskoy kapriz|porsiya 200|.8 .1 .6 1.4
Loviyali salat|loviya salat;fasol salat|porsiya 200|.3 .7 .5 .8
No‘xatli salat|noxat salat;nohat salat|porsiya 200|.3 .8 .5 .7
Tunetsli salat|tunes salat;tuna salat;tunetsli|porsiya 250|.9 0 .9 .6|rcp-tuna-salad
Qarsildoq baqlajon|hrustyashiy baklajan;qarsildoq baklajan;xrustyashie baklajani;baqlajon salat|porsiya 250|.1 .8 1 1.2
Tuxumli salat|tuxum salat|porsiya 200|.6 .1 .5 1.1
Avokadoli salat|avokado salat|porsiya 200|.2 0 .9 1.4
Salat bargi|ayzberg;salat list;rukola;salat yapragi|porsiya 50|0 0 .2 0
Suzmali salat|suzma salat;bodring suzma;jajiq|porsiya 200|.4 0 .7 .4
Meva salati|fruktoviy salat;mevali salat;fruktoviy|porsiya 200|0 .1 1.5 0

@veg carrot
Karam|kapusta;oq karam;hom karam;pekin karam|porsiya 100|0 0 .6 0
Dimlangan karam|tushyonaya kapusta;karam qovurma;karam dimlama;qovurilgan karam|porsiya 200|.05 0 1.3 .6
Gulkaram|svetnaya kapusta;gul karam;tsvetnaya kapusta|porsiya 150|.05 0 .9 0
Brokkoli|brokoli;broccoli|porsiya 150|.1 0 .9 0
Baqlajon|baklajan;qovurilgan baqlajon;baqlajon qovurma;baklajan jarenniy|porsiya 150|0 0 1 1.1
Qovoqcha|kabachok;kabachki;qovurilgan qovoqcha;kabachok qovurma|porsiya 150|0 .1 .8 .7
Oshqovoq|qovoq;tikva;pechda qovoq;qovoq dimlama|porsiya 200|0 0 1.2 0
Lavlagi|svekla;qizilcha;qaynatilgan lavlagi|dona 150|0 0 1.3 0
Turp|kok turp;redka|porsiya 100|0 0 .6 0
Rediska|redis;rediska dona|porsiya 100|0 0 .5 0
Sholg‘om|sholgom;repa|dona 150|0 0 .9 0
Bulg‘or qalampiri|bolgarskiy perets;shirin qalampir;perets;qalampir;bulgor qalampir;paprika|dona 150|0 0 .9 0
Piyoz|luk;oq piyoz;qizil piyoz|dona 80|0 0 .6 0
Ko‘k piyoz|zelyoniy luk;kok piyoz|hovuch 30|0 0 .2 0
Sarimsoq|chesnok;sarimsoqpiyoz|2 bo‘lak 8|0 0 .2 0
Ko‘katlar|kokat;kokat;zelen;ukrop;kashnich;petrushka;shivit kokat;rayhon|hovuch 30|0 0 .2 0
Ismaloq|shpinat;spinach|porsiya 100|.05 0 .4 0
Yashil no‘xat|goroshek;zelyoniy goroshek;yashil nohat|porsiya 100|.1 .3 0 0
Yashil loviya|struchkovaya fasol;yashil fasol|porsiya 150|.05 0 .9 0
Qo‘ziqorin|gribi;grib;shampinon;zamburug;shampinoni;veshenka;qovurilgan qoziqorin|porsiya 150|.15 0 .4 .5
Avokado|avakado;avocado|yarim dona 100|0 0 .5 1.1
Tuzlangan bodring|bodring tuzlama;solyoniy ogurets;marinovanniy ogurets;tuzli bodring|2 dona 120|0 0 .3 0
Tuzlangan pomidor|solyoniy pomidor;tuzli pomidor|2 dona 150|0 0 .6 0
Tuzlangan karam|kvashenaya kapusta;karam tuzlama;tuzlama;solyoniy kapusta;kimchi|porsiya 100|0 0 .5 0
Zaytun|olivki;maslini;zaytun meva;olivka|10 dona 40|0 0 .05 .4
Sabzavotli ragu|ragu;ovoshnoe ragu;dimlangan sabzavot;tushyonie ovoshi;sabzavot dimlama;soute;sote|porsiya 250|0 .4 1.3 .7
Bug‘da pishgan sabzavot|bugda sabzavot;ovoshi na paru;meksikanskaya smes;muzlatilgan sabzavot|porsiya 200|0 .2 1 0
Baqlajon ikrasi|baklajannaya ikra;kabachkovaya ikra;ikra kabachkovaya;ikra sabzavot|porsiya 100|0 0 .6 .5
Lecho|lecho salat;qishki tuzlama|porsiya 150|0 0 1 .3

@veg bean
Hummus|humus;xumus;hummus non|porsiya 80|.1 .4 0 .6
Falafel|falafel nohat|4 dona 100|.25 .7 0 .9
Tofu|soya pishloq;tofu qovurma|porsiya 100|.45 0 0 .2
Soya go‘shti|soevoe myaso;soya gosht;soya|porsiya 100|.5 .1 0 .4
Pomidorli loviya|fasol tomatda;loviya tomat;heinz loviya|porsiya 200|.3 .8 .1 .1|beans
Qora loviya|chyorniy fasol;oq loviya;beliy fasol|porsiya 150|.3 .8 0 0|beans

@fruit apple
Nok|grusha;nashvati|dona 170|0 0 1.8 0
Gilos|chereshnya|hovuch 130|0 0 1.6 0
Olcha|vishnya|hovuch 130|0 0 1.3 0
Qulupnay|klubnika;qulupnoy;strawberry|hovuch 150|0 0 1 0
Malina|malina meva|hovuch 100|0 0 1 0
Smorodina|qoragat;qora smorodina;qizil smorodina|hovuch 100|0 0 1.1 0
Golubika|chernika;blueberry;ejevika;maymunjon|hovuch 100|0 0 1.1 0
Olxo‘ri|sliva;olhori|3 dona 120|0 0 1.2 0
Qora olxo‘ri (quruq)|chernosliv;quritilgan olhori;qaroli|5 dona 40|0 0 2 0
Tog‘olcha|alucha;alicha;kok sulton|hovuch 100|0 0 .8 0
Anjir|injir;yangi anjir|2 dona 100|0 0 1.5 0
Quritilgan anjir|quruq anjir;sushyoniy injir|3 dona 40|0 0 2 0
Behi|ayva;bihi|dona 200|0 0 2.2 0
Kivi|kivi meva|dona 80|0 0 1 0
Mandarin|mandarin dona|2 dona 160|0 0 1.7 0
Limon|limon bolagi|bo‘lak 20|0 0 .1 0
Greypfrut|greyfrut;pomelo;pamelo|yarim dona 200|0 0 1.6 0
Ananas|ananas bolagi|porsiya 150|0 0 1.5 0
Mango|mango meva|dona 200|0 0 2.4 0
Nektarin|nektarina;tukli shaftoli|dona 140|0 0 1.3 0
Tut|tutovnik;oq tut;shotut;shelkovitsa|hovuch 130|0 0 1.1 0
Jiyda|jida;loh|hovuch 40|0 0 2.2 0
Do‘lana|dolana;boyarishnik|hovuch 80|0 0 1.3 0
Chilonjiyda|chilon jiyda;unabi|hovuch 60|0 0 1.5 0
Quritilgan olma|olma qoqi;sushyoniy yabloko;quritilgan meva;suhofrukt;meva qoqi|hovuch 30|0 0 1.5 0|dried-apricot
Kokos|kokos yongogi|porsiya 40|0 0 .3 1
Muzlatilgan meva|zamorojenniy fruktlar;yagoda;rezavor|porsiya 150|0 0 1.3 0

@nut nut
Yeryong‘oq|arahis;araxis;er yongoq;eryongoq|hovuch 30|.1 .05 0 1.1
Keshyu|kesho;cashew;keshyu yongoq|hovuch 30|.05 .15 0 1
Funduk|findiq;finduk|hovuch 30|.05 0 .1 1.4
Aralash yong‘oq|oreshki;yongoq aralash;miks yongoq;assorti yongoq|hovuch 30|.1 .1 0 1.1|walnut
Qovoq urug‘i|tikvennie semechki;qovoq pista;oq pista|hovuch 30|.2 0 0 1
Kunjut|kunjut urugi;kunjut|osh qoshiq 10|0 0 .05 .45
Zig‘ir urug‘i|len;zigir;semena lna;chia;chia urugi|osh qoshiq 10|0 0 .1 .4
O‘rik danagi|danak;orik magizi;shorak danak;danak shorak|hovuch 30|.15 0 .1 1.1
Tuzli yeryong‘oq|solyoniy arahis;pivo yongogi;kozinak;kazinaki|hovuch 30|.1 .1 0 1.1
Bodom pastasi|mindalnaya pasta;yongoq pastasi|osh qoshiq 16|.05 .02 0 .7|peanut-butter

@fat droplet
Zaytun yog‘i|olivkovoe maslo;zaytun moyi;olive oil|osh qoshiq 14|0 0 0 1|oil
Zig‘ir yog‘i|zigir moyi;lnyanoe maslo;kunjut yogi;makkajoxori yogi|osh qoshiq 14|0 0 0 1|oil
Margarin|margarin yog;margarin rama|choy qoshiq 5|0 0 0 .3
Dumba yog‘i|dumba;kurdyuk;qoy yogi;charvi|bo‘lak 20|0 0 0 1.3
Eritilgan sariyog‘|topyonoe maslo;gi;ghi|osh qoshiq 14|0 0 0 1
Oq sous|chesnochniy sous;sarimsoqli sous;sous;pishloqli sous;sirniy sous;tartar;reynj|osh qoshiq 20|0 .03 0 .7|mayo
Soya sousi|soeviy sous;soy sous|osh qoshiq 15|0 .05 0 0
Adjika|ajika;hrenovina;achchiq sous;chili sous;tomat sous;tomat pasta;garchitsa;xantal;gorchitsa|osh qoshiq 20|0 .03 .1 0
Barbekyu sousi|barbekyu;bbq;teriyaki;tkemali|osh qoshiq 20|0 .2 0 0|ketchup

@fast sandwich
Tovuqli lavash|tovuq lavash;kuriniy lavash;lavash tovuqli;tovuq shaurma;tovuqli shaurma|dona 350|1 1.6 .4 1.5|shawarma
Pishloqli lavash|sirli lavash;lavash sir;lavash pishloq;goshtli pishloqli lavash|dona 370|1.2 1.6 .4 2|shawarma
Mini lavash|kichik lavash;lavash mini|dona 220|.6 1.1 .2 1|shawarma
Achchiq lavash|qalampirli lavash;ostriy lavash|dona 350|1 1.6 .4 1.7|shawarma
Haggi|hagi;xaggi;hagi goshtli;haggi tovuqli|dona 300|1 1.5 .3 1.4
Nonkabob|non kabob;goshtli non kabob;goshtli nonkabob;nonkabob mini;non kabob katta|dona 300|1.1 1.6 .3 1.2
Donar nonda|doner nonda;pita doner|dona 300|1 1.6 .3 1.1
Burrito|buritto;burito|dona 300|.8 1.6 .4 1
Tako|taco;takos|dona 120|.4 .5 .2 .5
Kesadilya|kesadiya;quesadilla|dona 200|.8 1 .1 1.4
Falafel lavash|falafelli lavash|dona 300|.4 1.8 .5 1.3
Shashlikli lavash|lavash kabob;lavash shashlik|dona 300|1.2 1.2 .3 .9
Uy lavashi|uy lavash;lavash uy|dona 250|.8 1 .4 .5|rcp-lavash-roll

@fast burger
Chizburger|cheeseburger;pishloqli burger;sirburger;chisburger|dona 230|.9 1.1 .2 1.3|burger
Tovuqli burger|chikenburger;chiken burger;tovuq burger;chickenburger|dona 220|.8 1.4 .2 1.1|burger
Dabl burger|double burger;big mak;bigmak;big mac;big burger;ikki qavatli burger|dona 300|1.5 1.2 .2 1.7|burger
Mini burger|slayder;kichik burger|dona 120|.4 .7 .1 .6|burger

@fast pizza
Tovuqli pitsa|pitsa tovuq;tovuq pitsa|bo‘lak 110|.4 .9 .05 .45|pizza
Pishloqli pitsa|to‘rt pishloqli pitsa;4 sir pitsa;tort pishloqli pitsa|bo‘lak 110|.4 .9 0 .7|pizza
Kolbasali pitsa|pitsa kolbasa;salyami pitsa|bo‘lak 110|.35 .9 .05 .6|pizza
Kalsone|kaltsone;yopiq pitsa|dona 300|.9 2 .1 1.4
Xachapuri|hachapuri;hachapuri adjarcha;adjarskiy hachapuri|dona 300|1 2 0 2
Lahmajun|lahmacun;lamajo;lamadjo|dona 150|.4 1.1 .2 .6
Pide|pida;turk pitsa;goshtli pide|dona 300|1 2 .2 1.2

@fast fries
Chips|chipsi;lays;leys;pringles;kartoshka chips;cheetos;chitos|paket 80|.1 1.1 0 1.7
Nachos|nachos sous|porsiya 100|.1 1.5 0 1.6
Kartoshka donalari|kartoshka dolki;dolki;aydaho kartoshka;kartoshka po selski|porsiya 150|.05 1.2 0 1
Qovurilgan pishloq|sirnie palochki;pishloq tayoqchalari;mozzarella sticks|5 dona 120|.7 .7 0 1.4
Korn dog|korndog;corn dog;koreyscha hot dog|dona 120|.3 .9 0 1
Kumpir|kroshka kartoshka;toldirilgan kartoshka|dona 350|.4 1.6 .3 1.4
Naggets va fri|naggets fri;tovuq fri|porsiya 220|.7 1.6 0 2

@fast fish
Sushi|roll;rolli;rollar;roli;sushi roll;filadelfiya;kaliforniya|8 dona 240|.5 1.6 .1 .4
Qovurilgan rol|goryachie rolli;issiq rol;zapechyoniy roll;tempura roll|8 dona 260|.6 1.7 .1 1.2
Kimbap|kimpab;kimbab|8 dona 220|.4 1.4 .3 .4
Poke|pouk;poke boul|porsiya 350|1 1.5 .6 .8
Tokpokki|topokki;tteokbokki|porsiya 250|.1 2.3 .2 .2

@fast bread
Pirojki (kartoshkali)|pirojki;pirojok;perashka;pirashka;kartoshkali pirojki;kartoshkali gumma;perajki|dona 90|.05 .9 .05 .6|gumma
Go‘shtli pirojki|gosht pirojki;goshtli perashka;jigarli pirojki;goshtli gumma|dona 90|.3 .8 0 .7|gumma
Belyash|beliash;belyashi;peremech|dona 120|.5 1 .05 1.1
Cheburek|chiburek;chebureki;goshtli cheburek|dona 150|.5 1.2 .05 1.6
Kutab|qutab;kokatli kutab;goshtli kutab|dona 120|.3 .8 .1 .5
Varaqi|varaki;xorazm varaqi;baraki;baraqi|3 dona 180|.7 1.3 .1 1.3
Kartoshkali somsa|kartoshka somsa;somsa kartoshka|dona 110|.05 1 0 .7|somsa
Tovuqli somsa|tovuq somsa;somsa tovuq|dona 120|.4 1 .05 .7|somsa
Pishloqli somsa|sirli somsa;somsa sir;pishloq somsa|dona 110|.4 .9 0 1|somsa
Qatlama somsa|sloyoniy somsa;varaqi somsa;sloyka somsa;gijduvon somsa|dona 120|.4 1 .05 1.2|somsa
Mini somsa|kichik somsa mini;mayda somsa|3 dona 120|.4 1 .05 .9|somsa
Sosiskali xamir|sosiska v teste;sosiska teste;hamirli sosiska|dona 100|.3 .9 0 .9
Sloyka|sloyka tvorog;qatlama bulochka;sloyoniy bulochka|dona 90|.1 .8 0 .9
Pishloqli lepyoshka|sirli lepyoshka;hachapuri imeretin;pishloqli non|bo‘lak 100|.4 .9 0 .6
Go‘shtli pirog|kurnik;osetin pirog;osetinskiy pirog;goshtli piroq|bo‘lak 150|.6 1.1 .1 .8

@sweet pancakes
Quymoq|kuymak;blin;blini;blinchik;quymoqcha;blinchiki;kuymok|2 dona 120|.2 1 0 .5
Go‘shtli blinchik|goshtli quymoq;blin gosht;goshtli blin|2 dona 200|.7 1.1 .1 .8
Tvorogli blinchik|tvorogli blin;blin tvorog;tvorogli quymoq|2 dona 200|.6 1.2 0 .6
Shokoladli blin|blin shokolad;nutella blin;banan blin|dona 150|.15 1.4 .2 .8
Oladi|olad;oladya;oladushki;oladyi|3 dona 150|.2 1.2 0 .6
Pankeyk|pancake;panchakey;pankeyki|3 dona 150|.25 1.3 0 .6
Sirniki|sirnik;syrniki;tvorogli kotlet|3 dona 180|.9 .7 0 .8|rcp-syrniki
Tvorogli zapekanka|zapekanka;tvorojnaya zapekanka;tvorog zapekanka|porsiya 200|1 .8 0 .5
Belgiya vaflisi|belgiyskie vafli;issiq vafli;gong kong vafli|dona 100|.2 1.1 0 .9

@sweet cake
Napoleon|napoleon tort;napaleon|bo‘lak 120|.15 1 0 1.8|cake
Medovik|asalli tort;medoviy tort|bo‘lak 120|.1 1.5 0 1.3|cake
Chizkeyk|cheesecake;chiskeyk|bo‘lak 120|.3 .7 0 1.7
Tiramisu|tiramissu|porsiya 120|.2 .8 0 1.4
Pirojniy|pirojnoe;pirojni;kartoshka pirojniy;korzinka pirojniy|dona 80|.1 .9 0 1.1
Ekler|eklers;zavarnoe;profitrol|dona 70|.1 .5 0 1
Keks|keks bolagi;maffin;mafin;muffin;kapkeyk;cupcake|dona 80|.1 1 0 .9
Rulet|biskvit rulet;shirin rulet;mak rulet;kokosovniy rulet|bo‘lak 60|.05 .9 0 .4
Sharlotka|olmali pirog;pirog;olma pirog;yablochniy pirog|bo‘lak 120|.1 1.1 .3 .2
Pahlava|paxlava;baklava;pahlava bolagi|dona 50|.05 .6 0 .8
Brauni|brownie|bo‘lak 60|.05 .75 0 .9
Ponchik|ponchiki;donat;donut;pyshka|dona 70|.05 .8 0 1
Biskvit|biskvit bolagi|bo‘lak 60|.1 .8 0 .1
Vafli tort|vafelniy tort;shokoladli vafli tort|bo‘lak 40|.03 .6 0 .8

@sweet candy
Konfet|kanfet;konfeta;konfetlar;shokoladli konfet;karamel;karamelka;lolipop|2 dona 25|.02 .35 0 .3
Shokoladli batonchik|snikers;snickers;mars;twix;tviks;bounty;baunti;kit kat;kitkat;batonchik;nuts|dona 50|.1 .75 0 .75|chocolate
Kinder syurpriz|kinder;kinder bueno;kinder shokolad|dona 40|.1 .45 0 1
Vafli|vafli pechenye;vafli artek;vafli qutida|3 dona 40|.03 .65 0 .7
Pryanik|praniki;pryaniki|dona 40|.03 .75 0 .05
Oreo|oreo pechenye|3 dona 35|.03 .6 0 .45|cookies
Yubileynoe|yubileyniy;suli pechenye;ovsyannoe pechenye;kurabye;kurabiye|3 dona 45|.05 .75 0 .5|cookies
Rahat-lukum|rahat lukum;lokum;lukum|3 dona 50|0 .95 0 0
Zefir|zefir oq;marshmellou;marshmallow|2 dona 60|0 1.05 0 0
Marmelad|marmelad dona;ayiqcha marmelad;jeleyniy konfet;haribo|5 dona 40|0 .75 0 0
Jele|jele desert;kisel desert|porsiya 150|.05 .55 0 0
Pashmak|pashmak holva;pishmaniye|porsiya 40|.05 .75 0 .3
Halvaytar|halvoytar;holvaytar|porsiya 100|.1 1.1 0 1.2
Samarqand holvasi|yongoqli holva;kunjutli holva;qoqon holvasi;milliy holva|bo‘lak 40|.05 .65 0 .55|halva
Qandolat|qandolat aralash;orama;urama;qushtili;qush tili;hvorost|3 dona 60|.1 .9 0 .9
Shirin pishiriq|shirinlik;shirin;pechenye aralash;desert|porsiya 60|.05 .9 0 .7
Murabbo|varenye;jem;djem;povidlo;varene;orik murabbo|osh qoshiq 25|0 .35 0 0
Shokolad pastasi|nutella;shokoladli pasta|osh qoshiq 20|.03 .25 0 .45
Shinni|dushob;uzum shinnisi;tut shinnisi|osh qoshiq 20|0 .3 0 0
Shokoladli muzqaymoq|marojni shokolad;magnum;eskimo|dona 90|.1 .6 0 1.1|icecream
Mevali muzqaymoq|sorbet;fruktoviy lyod;muzli lolipop|dona 80|0 .5 .1 0|icecream

@drink tea
Ko‘k choy|kok choy;zelyoniy chay;yashil choy;95 choy|piyola 150|0 0 0 0|tea
Qora choy|chorniy chay;fomil choy;ahmad choy|piyola 150|0 0 0 0|tea
Limon choy|limonli choy;novvotli choy;navvot choy|piyola 150|0 .15 0 0|tea
Shakarli choy|shirin choy;shakar choy;choy shakar bilan;sladkiy chay|piyola 150|0 .2 0 0|tea
Sutli choy|sut choy;shirchoy;choy sut;sutli qora choy;qozoq choy|piyola 200|.1 .15 0 .15
Shir choy (yog‘li)|yogli shirchoy;tuzli sutli choy|kosa 300|.2 .2 0 .7

@drink coffee
Qora qahva|qahva;kofe;kofi;amerikano;espresso;americano;kofe shakarsiz|chashka 200|0 0 0 0
Shakarli qahva|kofe shakar;shirin kofe;kofe s saharom|chashka 200|0 .2 0 0
Kapuchino|kapuchina;cappuccino;flet uayt|chashka 250|.2 .2 0 .3|coffee-milk
Latte|late;kofe latte;ays latte;muzli latte|stakan 350|.3 .3 0 .45|coffee-milk
Raf|raf kofe;mokko;mokka;moka;karamelli latte|stakan 300|.2 .8 0 .8
3 tasi birda qahva|3 v 1;uch birda;makkofe;maccoffee;nescafe 3v1;3in1;nescafe;neskafe|chashka 200|0 .35 0 .15
Kakao|kakao sut;kakao sutli;issiq shokolad;nesquik|stakan 250|.25 .6 0 .3

@drink glass
Suv|voda;ichimlik suvi;gazli suv;mineral suv;mineralka;hydrolife;bonaqua|stakan 250|0 0 0 0
Shakarsiz kola|kola zero;zero kola;coca cola zero;pepsi zero;diet kola;pepsi max|stakan 250|0 0 0 0|cola
Energetik|red bull;flash energetik;gorilla;adrenalin;energetik ichimlik;18 plyus;monster;flesh|banka 450|0 1.1 0 0
Muzli choy|ice tea;ays ti;aysti;lipton;fuze tea;sovuq choy;holodniy chay|stakan 250|0 .35 0 0
Yangi siqilgan sharbat|fresh;fresh apelsin;anor sharbati;sabzi sharbati;tabiiy sharbat;fresh sok|stakan 250|0 .1 1.8 0|juice
Smuzi|smoothie;smuzi meva;bananli kokteyl;mevali kokteyl|stakan 300|.15 .4 1.5 .1
Moxito|mohito;mojito;moxito ichimlik;moxito shirin|stakan 300|0 .6 .1 0
Kisel|kisel ichimlik|stakan 250|0 .75 0 0
Kvas|kvas ichimlik|stakan 250|0 .37 0 0
Pivo|piva;beer;alkogolsiz pivo;kulmbacher;sarbast|banka 500|0 1.1 0 0
Vino|vina;sharob;qizil vino;oq vino;shampan;shampanskoe|bokal 150|0 .65 0 0
Aroq|vodka;arak;konyak;viski;whiskey|50 ml 50|0 .62 0 0
Izotonik|gatorade;povereyd;powerade;sport ichimligi|shisha 500|0 .65 0 0
Kokos suvi|kokosovaya voda|stakan 250|0 .25 0 0
Namatak damlamasi|shipovnik;giyohli choy;romashka choy;zanjabil choy;imbir choy|stakan 200|0 .05 0 0
Limonli suv|detoks suv;limon suv;olma sirkali suv|stakan 250|0 0 0 0
`;

const nums = (s: string) => s.split(' ').map(Number) as Hands;

const foods: FoodItem[] = [];
/** boshqa nomlar: [nom, foods.ts id yoki lug'at id] — aniq moslik uchun */
const aka: [string, string][] = [];
let cat: FoodCat = 'dish';
let icon: FoodIconName = 'pot';
for (const line of TEXT.split('\n')) {
  if (!line) continue;
  if (line[0] === '@') {
    const [c, i] = line.slice(1).split(' ');
    cat = c as FoodCat;
    icon = i as FoodIconName;
    continue;
  }
  const [name, other, unit, hands, img] = line.split('|');
  const names = other.split(';').filter(Boolean);
  if (name[0] === '=') {
    for (const n of names) aka.push([n, name.slice(1)]);
    continue;
  }
  const at = unit.lastIndexOf(' ');
  const g = Number(unit.slice(at + 1));
  const h = mulHands(nums(hands), 100 / g);
  const id = `lx-${fold(name).replace(/ /g, '-')}`;
  const m = handsMacro(h);
  // shirinlik va ichimlikning uglevodi — shakar: non yoki guruchdagidek oqsili yo'q
  if (cat === 'drink' || cat === 'sweet') m.p = Math.max(0, Math.round((m.p - h[1] * HAND[1].p * (cat === 'drink' ? 1 : 0.5)) * 10) / 10);
  foods.push({ id, name, alt: names.join(' '), cat, icon, ...m, h, units: [{ name: unit.slice(0, at), g }], ...(img ? { img } : {}) });
  for (const n of [name, name.replace(/\s*\([^)]*\)/g, ''), ...names]) aka.push([n, id]);
}

/** Lug'at taomlari (foods.ts dagilarsiz) */
export const LEX_FOODS = foods;
/** Hamma ovqat: baza, retseptlar va lug'at */
export const ANY_FOODS: FoodItem[] = [...FOOD_DB, ...RECIPE_FOODS, ...foods];
export const ANY_MAP: Record<string, FoodItem> = Object.assign(Object.create(null), Object.fromEntries(ANY_FOODS.map((f) => [f.id, f])));
/** [nom, ovqat]: oldin so'zlashuvdagi ma'nosi («lavash» — shaurma, non emas), keyin bazadagi nomlar */
export const FOOD_NAMES: [string, FoodItem][] = [
  ...aka.map(([n, id]): [string, FoodItem] => [n, ANY_MAP[id]]),
  ...ANY_FOODS.flatMap((f): [string, FoodItem][] => [f.name, plainName(f), f.name.replace(/\s*\([^)]*\)/g, ''), ...f.name.split(' / ')].map((n) => [n, f])),
];
