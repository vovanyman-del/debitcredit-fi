import type { Guide } from './types';

// Q&A page: "I want to celebrate my company's anniversary — sauna and a restaurant with my wife, around 200 € for
// two. I am the only one working in the oy; my wife is a deputy board member but does not work in the company. Can
// the oy pay for it?" Facts verified 2026-12-07, verbatim; every link below answered HTTP 200 the same day:
// - Vero, syventävä ohje Henkilökuntaedut verotuksessa (VH/7540/00.01.00/2024, antopäivä 19.12.2024, voimassa
//   1.1.2025 – toistaiseksi; banner "Tämä ohje on päivitettävänä" concerns only the sports and culture benefit):
//   2.3.1: "Henkilökuntaan voivat kuulua myös yrityksen johtoon ja hallintoelimiin kuuluvat henkilöt (esimerkiksi
//   toimitusjohtaja, sekä hallituksen ja hallintoneuvoston jäsenet)."; "Jos hallituksen jäsen ei kuitenkaan
//   tosiasiassa osallistu hallitustyöskentelyyn eikä muutoin työskentele yrityksessä, hallituksen jäsen ei kuulu
//   yrityksen henkilökuntaan." (A deputy member who does no board work is treated the same way — our reading.)
//   2.3.2: "Henkilökuntaan kuuluvien perheenjäsenet ja puolisot eivät kuulu yrityksen henkilökuntaan, jos he eivät
//   työskentele yrityksessä. Yrityksen henkilökuntaan kuuluvan perheenjäsenelle tai puolisolle annetut edut ovat
//   siten lähtökohtaisesti veronalaista tuloa (KHO 1997:53). Tällainen tulo on yrityksen henkilökuntaan kuuluvan
//   saamaa palkkatuloa"; "Tämä edellyttää, että puolison tai perheenjäsenen osallistumista edun käyttämiseen
//   voidaan pitää tavanomaisena ja saatu etu on kohtuullinen huomioiden myös puolison osallistumisesta aiheutuvat
//   kustannukset. Työntekijän puoliso saattaa esimerkiksi osallistua työnantajan virkistystoimintana järjestämiin
//   tavanomaisiin tilaisuuksiin, kuten kesä- tai joulujuhliin."; "Osakeyhtiön henkilökuntaan kuuluvan osakkaan
//   perheenjäsenelle tai puolisolle yhtiöstä annetut edut voivat olla osakkaan saamaa peiteltyä osinkoa, jos etu
//   on annettu yksinomaan osakkuusaseman perusteella."
//   2.3.3: "yhtiön palveluksessa tosiasiallisesti työskentelevä osakas kuuluu yhtiön henkilökuntaan, vaikka hän ei
//   nostaisikaan yhtiöstä palkkaa"; "Yhtiössä työskentelevä osakas voi saada henkilökuntaedun verovapaasti myös
//   silloin, kun yhtiössä ei hänen lisäkseen työskentele muita työntekijöitä tai hänen lisäkseen yhtiössä
//   työskentelee vain osakkaan perheenjäseniä. Yhtiön henkilökunnan lukumäärällä saattaa kuitenkin olla merkitystä
//   arvioitaessa henkilökuntaedun tavanomaisuutta ja kohtuullisuutta"; "Pelkästään osakkuusasemansa perusteella
//   yhtiön osakas ei kuulu yhtiön henkilökuntaan. Osakeyhtiön osakkaalleen tai tämän omaiselle yksinomaan
//   osakkuusaseman perusteella antama etu voi olla peiteltyä osinkoa (verotusmenettelystä annettu laki (VML) 29 §
//   1 momentti)."
//   3.1.2: "Jos edun järjestämisestä aiheutuneet kokonaiskustannukset muodostuvat kohtuuttoman suuriksi suhteessa
//   edun saavan henkilökunnan määrään, etu ei ole lain tarkoittamalla tavalla tavanomainen ja kohtuullinen."
//   3.5.1: "Työnantajan järjestämä tavanomainen ja kohtuullinen, koko henkilökunnalle suunnattu virkistys- ja
//   harrastustoiminta on työntekijöille verovapaa etu (TVL 69 §:n 1 momentin 4 kohta)."; "Verovapaan virkistys- ja
//   harrastustoiminnan tulee olla työnantajan järjestämää. Tämä tarkoittaa, että työnantaja valitsee virkistys- ja
//   harrastustoiminnan tavan ja paikan". 3.5.2.3: "Päivästä käytettävällä nimityksellä ei ole merkitystä".
//   3.5.2.4: "Tavanomaisena virkistystoimintana pidetään myös työnantajan kustantamia henkilökunnan yhteisiä
//   pikkujoulu-, tilinpäätös-, kesä- tai muita vastaavia tavanomaisia juhlatilaisuuksia, jos niitä voidaan pitää
//   kustannuksiltaan ja järjestämistiheydeltään tavanomaisina ja kohtuullisina." No euro limit for parties appears
//   anywhere in the guidance, so none is stated.
// - Tuloverolaki 1535/1992 (Finlex) 69 § 1 mom. 4 k.: "etua työnantajan järjestämästä virkistys- tai
//   harrastustoiminnasta".
// - Vero, syventävä ohje Peitelty osinko (VH/3393/00.01.00/2025, antopäivä 28.8.2025): "Osakkaan omaisena voidaan
//   pitää esimerkiksi osakkaan puolisoa, avopuolisoa, lapsia, vanhempia tai isovanhempia."; KHO 2007:52 summary:
//   "Yhtiön ainoaa osakasta A:ta voitiin verottaa ... peitellystä osingosta" when the benefit went to the
//   shareholder's partner. Verotusmenettelylaki 1558/1995 (Finlex) 29 §.
// - Vero, syventävä ohje Edustusmenot tuloverotuksessa (VH/5618/00.01.00/2021, antopäivä 29.11.2021): "Yrityksen
//   omaan henkilökuntaan kohdistuvia menoja ei pidetä edustusmenoina."; "Henkilökuntaan kohdistuvat menot ovat
//   yritykselle yleensä kokonaan vähennyskelpoisia joko palkkamenoina tai muina tulonhankkimismenoina"; "Yrityksen
//   omistajan yksityismenot eivät ole liikkeen menoja. Yritysmuodosta riippuen kysymys on tällöin
//   vähennyskelvottomasta yksityismenosta tai peitellystä osingosta." Elinkeinoverolaki 360/1968 (Finlex) 8 § 1 mom.
//   8 k.: "50 prosenttia edustusmenojen määrästä".
// - Vero, syventävä ohje Markkinointi- ja edustustilaisuudet arvonlisäverotuksessa (A180/200/2017, antopäivä
//   19.12.2017): "Yritysten merkkipäiväjuhlissa (esimerkiksi 50-vuotisjuhlat), joihin on kutsuttu sekä
//   henkilökuntaa että ulkopuolisia asiakastahoja, ulkopuolisten vieraiden osalta on yleensä kyse
//   edustustilaisuudesta. Yrityksen henkilökunnan osalta merkkipäiväjuhlissa on kyse virkistystilaisuudesta tai
//   yksityiskulutuksesta. Henkilökunnan virkistystilaisuuksista aiheutuneet kulut voivat olla vallitsevan
//   oikeuskäytännön mukaan vähennyskelpoisia yleiskuluja siltä osin kuin ne kohdistuvat yhtiön vähennykseen
//   oikeuttavaan liiketoimintaan (KHO 29.6.1998/1229, KHO 2015:98)."; "Yrityksen henkilökuntaa voi kuitenkin olla
//   ... paikalla vain asiakkaita varten, jolloin näiden työntekijöiden osalta tilaisuuden ei voida katsoa olevan
//   edes osaksi virkistysluonteinen. Merkkipäiväjuhlien osalta henkilökunnan osallistumisesta aiheutuneiden kulujen
//   vähennyskelpoisuus ratkaistaan aina tapauskohtaisesti"; "Yrityksen työntekijöiden puolisoiden ja muiden
//   perheenjäsenten osalta yrityksen merkkipäiväjuhlien järjestämiskustannukset ovat aina vähennyskelvotonta
//   yksityiskulutusta." Arvonlisäverolaki 1501/1993 (Finlex) 114 § 1 mom. 3 k.: "edustustarkoitukseen käytettävät
//   tavarat ja palvelut".
// - Vero, Arvonlisäveroprosentit (ordinary page): "Alennettu verokanta: 13,5 % Alennettu verokanta oli 14 %
//   31.12.2025 saakka"; "ravintolapalvelut (tarjoilu myyjän omissa tiloissa)"; "alempi 13,5 %:n verokanta ei koske
//   ... alkoholijuomien tarjoilua"; general rate 25,5 %. The rate of a sauna service was NOT verified, so the
//   example uses only food and drinks and says the receipt shows the sauna's VAT.
// - Worked example (own arithmetic): food 140 € / 1,135 = 123,35 + VAT 16,65; wine 60 € / 1,255 = 47,81 + VAT
//   12,19; VAT total 28,84; half = 100 € gross with VAT 14,42 and net 85,58.
// - Revision 2026-12-07 (review): the owner's share is hedged («voi olla» verovapaata virkistystä); a dinner for
//   only the owner and spouse carries the most risk of being treated as yksityismeno / peitelty osinko (Edustusmenot
//   quote above); the VAT deduction is hedged — staff recreation VAT «voivat olla vähennyskelpoisia» and for
//   anniversaries «ratkaistaan aina tapauskohtaisesti» (alvEvents quotes above); the spouse share in the example is
//   «palkkaa tai peiteltyä osinkoa» (salary: deductible for the oy, withholding needs a cash salary; hidden dividend:
//   not deductible); FAQ 2 notes the spouse exception covers only customary staff events.
const VERO = 'https://www.vero.fi';

const SRC = {
  staff: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/62486/henkilokuntaedut-verotuksessa9/`,
  hiddenDividend: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/48147/peitelty-osinko11/`,
  edustus: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/48743/edustusmenot-tuloverotuksessa2/`,
  alvEvents: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/48462/markkinointi--ja-edustustilaisuudet-arvonlis%C3%A4verotuksessa/`,
  vatRates: `${VERO}/yritykset-ja-yhteisot/verot-ja-maksut/arvonlisaverotus/arvonlisaveroprosentit/`,
  tvl: 'https://www.finlex.fi/fi/lainsaadanto/1992/1535',
  evl: 'https://www.finlex.fi/fi/lainsaadanto/1968/360',
  avl: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
};

export const yrityksenVuosijuhlaOsakeyhtiossa: Guide = {
  slug: 'yrityksen-vuosijuhla-osakeyhtiossa',
  datePublished: '2026-12-10',
  dateModified: '2026-12-10',
  content: {
    ru: {
      title: 'Хочу отметить годовщину фирмы — сауна и ресторан с женой, около 200 €. Может ли Oy за это заплатить?',
      description: 'Годовщина фирмы в Oy, где работает только владелец: своя доля может быть отдыхом персонала без налога, доля жены — личный расход. ALV, пример 200 €.',
      lead: 'Своя доля может быть отдыхом персонала без налога: владелец, который реально работает в Oy, считается персоналом, даже если он там один, а праздник фирмы для персонала — это отдых персонала, если по расходам и частоте он обычный и разумный. Но ужин только для владельца и супруги рискованнее всего: его могут счесть личным расходом или скрытыми дивидендами. Долю жены, которая в фирме не работает, безопаснее оплатить самому: её ALV не вычитается никогда, а в подоходном налогообложении это ваша зарплата или скрытые дивиденды.',
      body: [
        { t: 'h2', x: 'Вы — персонал, даже если работаете один' },
        { t: 'p', x: 'Налоговая администрация (Vero) прямо пишет: акционер, который фактически работает в фирме, относится к её персоналу, даже если не получает зарплату, и может получать льготы персонала без налога и тогда, когда других работников нет. Условие одно для всех: отдых организует работодатель — фирма выбирает, как и где, — и он обычный и разумный по расходам и по частоте. Название дня значения не имеет. Число работников учитывается: если общие расходы неразумно велики по сравнению с числом получателей, льгота уже не обычная. Суммы в евро для праздников Vero не называет — оценивается каждый случай.' },
        { t: 'h2', x: 'Годовщина без клиентов — отдых, а не представительство' },
        { t: 'p', x: 'По разъяснению Vero о юбилеях фирм: для приглашённых клиентов это обычно представительское мероприятие, а для своего персонала — мероприятие отдыха или личное потребление. Расходы на свой персонал представительскими не считаются и обычно полностью вычитаются. Если позвать клиентов, их доля станет представительством: в подоходном налогообложении вычитается 50 % (EVL 8 §), ALV не вычитается совсем (AVL 114 §). ALV отдыха персонала может вычитаться в той части, в какой он относится к облагаемой ALV деятельности фирмы (KHO 2015:98), но для юбилеев фирм Vero решает это всегда по каждому случаю отдельно. Больше всего риска у ужина только для владельца и супруги: его могут счесть не отдыхом персонала, а личным расходом владельца (yksityismeno) или скрытыми дивидендами (peitelty osinko).' },
        { t: 'h2', x: 'Доля жены' },
        { t: 'p', x: 'Супруги персонала сами персоналом не являются, если не работают в фирме. Член правления, который фактически не участвует в работе правления и не работает в фирме, к персоналу тоже не относится; по нашему прочтению, то же касается заместителя члена правления. Льгота, данная супругу, по общему правилу — налогооблагаемая зарплата работника. Супруг может участвовать без налога в обычных праздниках вроде летнего или рождественского, если это принято и льгота разумна с учётом и его расходов. Но если льгота дана близкому только из-за того, что вы владелец, Vero может посчитать её скрытыми дивидендами (peitelty osinko). Для ALV ответ однозначен: доля супругов на юбилее фирмы — всегда личное потребление, налог не вычитается.' },
        { t: 'h2', x: 'Пример: 200 € на двоих' },
        { t: 'p', x: 'Счёт ресторана 200 € с налогом: еда 140 € (ALV 13,5 %) и вино 60 € (ALV 25,5 %). В еде 16,65 € ALV, в вине 12,19 €, всего 28,84 €. Если сауна в том же чеке, её ALV виден отдельной строкой. Ваша половина — 100 €: фирма может вычесть 14,42 € ALV, если мероприятие признают отдыхом персонала, и записать 85,58 € в расходы. Вторую половину, 100 €, вы платите сами — или фирма платит, а вы возвращаете деньги. Если фирма оставит долю жены на себе, ALV 14,42 € не вычитается, а 100 € — это ваша зарплата или скрытые дивиденды. Как зарплата сумма уменьшает налог фирмы, но требует удержания налога (а удержать его можно только из денежной зарплаты) и отчёта в Tulorekisteri; как скрытые дивиденды она налог фирмы не уменьшает.' },
        { t: 'h2', x: 'Как оформить' },
        { t: 'p', x: 'На чеке или в документе напишите: «юбилей фирмы, отдых персонала», дату, участников и как оплачена доля супруги. Если в том же году был и pikkujoulu, вместе они тоже должны оставаться обычными. Подробнее о праздниках и подарках персоналу — в нашем руководстве «Pikkujoulut и рождественские подарки в компании».' },
        { t: 'links', items: [
          { label: 'Vero: Henkilökuntaedut verotuksessa, 2.3.2, 2.3.3, 3.1.2, 3.5', href: SRC.staff },
          { label: 'Vero: Markkinointi- ja edustustilaisuudet arvonlisäverotuksessa', href: SRC.alvEvents },
          { label: 'Vero: Edustusmenot tuloverotuksessa', href: SRC.edustus },
          { label: 'Vero: Peitelty osinko', href: SRC.hiddenDividend },
          { label: 'Vero: Arvonlisäveroprosentit', href: SRC.vatRates },
          { label: 'Finlex: Tuloverolaki 1535/1992, 69 §', href: SRC.tvl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 8 §', href: SRC.evl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 114 §', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, можно ли провести праздник через фирму и как оформить долю супруга — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'А если пригласить на юбилей и клиентов?', a: 'Доля клиентов — представительство: в подоходном налогообложении вычитается 50 %, ALV не вычитается. Ваша доля остаётся отдыхом персонала, если вы там не только ради клиентов.' },
        { q: 'Жена — заместитель члена правления. Это не делает её долю необлагаемой?', a: 'Нет. Член правления, который фактически не участвует в работе правления и не работает в фирме, к персоналу не относится, поэтому её доля — не её льгота персонала. Исключение для супругов действует только на обычных праздниках персонала, а ужин на двоих в фирме из одного человека вряд ли к ним относится.' },
        { q: 'Есть ли лимит в евро для праздника без налога?', a: 'Нет. Vero оценивает, обычны ли и разумны расходы и частота с учётом числа работников, — каждый случай отдельно.' },
      ],
    },
    fi: {
      title: 'Haluan juhlia yritykseni vuosipäivää saunassa ja ravintolassa vaimoni kanssa, noin 200 €. Voiko osakeyhtiö maksaa?',
      description: 'Yrityksen vuosijuhla osakeyhtiössä, jossa työskentelee vain omistaja: oma osuus voi olla verovapaata virkistystä, puolison osuus yksityistä. Alv, esimerkki.',
      lead: 'Oma osuutesi voi olla verovapaata virkistystä: yhtiössä tosiasiallisesti työskentelevä osakas kuuluu henkilökuntaan, vaikka olisi ainoa työntekijä, ja yrityksen juhla henkilökunnalle on virkistystä, jos se on kustannuksiltaan ja järjestämistiheydeltään tavanomainen ja kohtuullinen. Pelkkä omistajan ja puolison illallinen on kuitenkin riskialttein vaihtoehto: se voidaan katsoa yksityismenoksi tai peitellyksi osingoksi. Yhtiössä työskentelemättömän vaimon osuus kannattaa maksaa itse: sen alv ei ole koskaan vähennettävissä, ja tuloverotuksessa se on palkkaasi tai peiteltyä osinkoa.',
      body: [
        { t: 'h2', x: 'Olet henkilökuntaa, vaikka työskentelisit yksin' },
        { t: 'p', x: 'Verohallinnon mukaan yhtiön palveluksessa tosiasiallisesti työskentelevä osakas kuuluu henkilökuntaan, vaikka ei nostaisi palkkaa, ja voi saada henkilökuntaedun verovapaasti silloinkin, kun muita työntekijöitä ei ole. Ehdot ovat samat kuin muille: virkistys on työnantajan järjestämää – yhtiö valitsee tavan ja paikan – ja se on kustannuksiltaan ja järjestämistiheydeltään tavanomaista ja kohtuullista. Päivän nimityksellä ei ole merkitystä. Henkilökunnan määrällä on: jos kokonaiskustannukset ovat kohtuuttoman suuret suhteessa edun saajien määrään, etu ei ole tavanomainen. Juhlille Vero ei anna euromäärää, vaan arvioi tapauskohtaisesti.' },
        { t: 'h2', x: 'Vuosijuhla ilman asiakkaita on virkistystä, ei edustusta' },
        { t: 'p', x: 'Verohallinnon ohjeen mukaan yrityksen merkkipäiväjuhla on ulkopuolisten vieraiden osalta yleensä edustustilaisuus ja henkilökunnan osalta virkistystilaisuus tai yksityiskulutusta. Omaan henkilökuntaan kohdistuvia menoja ei pidetä edustusmenoina, ja ne ovat yleensä kokonaan vähennyskelpoisia. Jos kutsut asiakkaita, heidän osuutensa on edustusta: tuloverotuksessa vähennetään 50 % (EVL 8 §), eikä alv:tä saa vähentää (AVL 114 §). Henkilökunnan virkistyksen alv voi olla vähennyskelpoinen siltä osin kuin se kohdistuu yhtiön verolliseen liiketoimintaan (KHO 2015:98), mutta merkkipäiväjuhlissa vähennyskelpoisuus ratkaistaan aina tapauskohtaisesti. Eniten riskiä on illallisessa, johon osallistuvat vain omistaja ja puoliso: se voidaan katsoa henkilökunnan virkistyksen sijaan omistajan yksityismenoksi tai peitellyksi osingoksi.' },
        { t: 'h2', x: 'Vaimon osuus' },
        { t: 'p', x: 'Henkilökunnan puolisot eivät kuulu henkilökuntaan, jos he eivät työskentele yrityksessä. Myöskään hallituksen jäsen, joka ei tosiasiassa osallistu hallitustyöskentelyyn eikä muuten työskentele yrityksessä, ei kuulu henkilökuntaan; käsityksemme mukaan sama koskee varajäsentä. Puolisolle annettu etu on lähtökohtaisesti henkilökuntaan kuuluvan veronalaista palkkaa. Puoliso voi olla mukana verovapaasti tavanomaisissa tilaisuuksissa, kuten kesä- tai joulujuhlissa, jos osallistuminen on tavanomaista ja etu kohtuullinen myös puolison kulut huomioiden. Jos etu on annettu omaiselle yksinomaan osakkuusaseman perusteella, se voi olla peiteltyä osinkoa. Arvonlisäverotuksessa vastaus on selvä: puolisoiden osuus yrityksen merkkipäiväjuhlasta on aina vähennyskelvotonta yksityiskulutusta.' },
        { t: 'h2', x: 'Esimerkki: 200 € kahdelta' },
        { t: 'p', x: 'Ravintolalasku on 200 € sis. alv: ruoka 140 € (alv 13,5 %) ja viini 60 € (alv 25,5 %). Ruoassa on alv:tä 16,65 € ja viinissä 12,19 €, yhteensä 28,84 €. Jos sauna on samalla kuitilla, sen alv näkyy omalla rivillään. Sinun puolikkaasi on 100 €: yhtiö voi vähentää 14,42 € alv:tä, jos tilaisuus hyväksytään virkistykseksi, ja kirjata kuluksi 85,58 €. Toisen puolikkaan, 100 €, maksat itse – tai yhtiö maksaa ja maksat sen takaisin. Jos yhtiö kustantaa vaimon osuuden, 14,42 € alv:tä ei saa vähentää, ja 100 € on palkkaasi tai peiteltyä osinkoa. Palkkana se on yhtiölle vähennyskelpoinen, mutta siitä on toimitettava ennakonpidätys (mikä edellyttää rahapalkkaa, josta pidättää) ja se ilmoitetaan tulorekisteriin; peiteltynä osinkona se ei ole yhtiölle vähennyskelpoinen.' },
        { t: 'h2', x: 'Näin dokumentoit' },
        { t: 'p', x: 'Merkitse kuittiin tai tositteeseen ”yrityksen vuosijuhla, henkilökunnan virkistys”, päivämäärä, osallistujat ja miten puolison osuus on maksettu. Jos samana vuonna on myös pikkujoulut, kokonaisuudenkin pitää pysyä tavanomaisena. Henkilökunnan juhlista ja lahjoista enemmän oppaassamme ”Pikkujoulut ja joululahjat”.' },
        { t: 'links', items: [
          { label: 'Vero: Henkilökuntaedut verotuksessa, 2.3.2, 2.3.3, 3.1.2 ja 3.5', href: SRC.staff },
          { label: 'Vero: Markkinointi- ja edustustilaisuudet arvonlisäverotuksessa', href: SRC.alvEvents },
          { label: 'Vero: Edustusmenot tuloverotuksessa', href: SRC.edustus },
          { label: 'Vero: Peitelty osinko', href: SRC.hiddenDividend },
          { label: 'Vero: Arvonlisäveroprosentit', href: SRC.vatRates },
          { label: 'Finlex: Tuloverolaki 1535/1992, 69 §', href: SRC.tvl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 8 §', href: SRC.evl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 114 §', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten voiko juhlan maksaa yhtiön kautta ja miten puolison osuus käsitellään, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Entä jos kutsun juhlaan myös asiakkaita?', a: 'Asiakkaiden osuus on edustusta: tuloverotuksessa vähennetään 50 %, eikä alv:tä saa vähentää. Oma osuutesi on edelleen virkistystä, jos et ole paikalla vain asiakkaiden takia.' },
        { q: 'Vaimoni on hallituksen varajäsen. Eikö hänen osuutensa ole silloin verovapaa?', a: 'Ei. Hallituksen jäsen, joka ei tosiasiassa osallistu hallitustyöskentelyyn eikä työskentele yrityksessä, ei kuulu henkilökuntaan, joten hänen osuutensa ei ole hänen henkilökuntaetuaan. Puolisoa koskeva poikkeus koskee vain henkilökunnan tavanomaisia tilaisuuksia, eikä kahden hengen illallinen yhden hengen yhtiössä juuri sellainen ole.' },
        { q: 'Onko verovapaalle juhlalle euroraja?', a: 'Ei. Vero arvioi tapauskohtaisesti, ovatko kustannukset ja järjestämistiheys tavanomaisia ja kohtuullisia henkilökunnan määrään nähden.' },
      ],
    },
    en: {
      title: 'I want to celebrate my company’s anniversary with my wife at a sauna and a restaurant, about €200. Can the Oy pay?',
      description: 'Company anniversary in an Oy where only the owner works: the owner’s share may be tax-free staff recreation, the spouse’s is private. VAT, an example.',
      lead: 'Your own share may be tax-free staff recreation: a shareholder who actually works in the Oy counts as staff even as the only worker, and a company celebration for staff is staff recreation if its cost and frequency are customary and reasonable. A dinner for only the owner and spouse is the riskiest case, though: it may be treated as a private expense or a hidden dividend. Your wife does not work in the company, so her share is best paid privately: its VAT is never deductible, and for income tax it is your salary or a hidden dividend.',
      body: [
        { t: 'h2', x: 'You are staff even if you work alone' },
        { t: 'p', x: 'The Tax Administration (Vero) says that a shareholder who actually works for the company belongs to its staff even without drawing a salary, and can receive staff benefits tax-free even when there are no other employees. The conditions are the same as for anyone: the recreation is organised by the employer — the company chooses the form and the place — and it is customary and reasonable in cost and frequency. What you call the day does not matter. Headcount does: if the total cost is unreasonably high relative to the number of people receiving the benefit, it is no longer customary. Vero gives no euro limit for parties; each case is assessed on its own.' },
        { t: 'h2', x: 'An anniversary without customers is recreation, not entertainment' },
        { t: 'p', x: 'According to Vero’s guidance, a company anniversary party is usually an entertainment event for outside guests, and recreation or private consumption for the company’s own staff. Costs aimed at your own staff are not entertainment expenses and are usually fully deductible. If you invite customers, their share is entertainment: 50% is deductible for income tax (EVL section 8) and the VAT is not deductible at all (VAT Act section 114). The VAT on staff recreation may be deductible to the extent it relates to the company’s VAT-taxable business (KHO 2015:98), but for anniversary parties the deduction is always decided case by case. A dinner attended only by the owner and spouse carries the most risk: instead of staff recreation it may be treated as the owner’s private expense (yksityismeno) or a hidden dividend (peitelty osinko).' },
        { t: 'h2', x: 'Your wife’s share' },
        { t: 'p', x: 'Staff members’ spouses are not staff unless they work in the company. A board member who does not actually take part in board work or otherwise work in the company is not staff either; in our reading, the same applies to a deputy member. A benefit given to a spouse is, as a rule, taxable salary of the staff member. A spouse can join tax-free in customary events such as a summer or Christmas party, if taking part is customary and the benefit is reasonable including the spouse’s costs. But if a relative receives a benefit only because you own the company, it may be a hidden dividend (peitelty osinko). For VAT the answer is clear: the spouses’ share of a company anniversary party is always non-deductible private consumption.' },
        { t: 'h2', x: 'Example: €200 for two' },
        { t: 'p', x: 'The restaurant bill is €200 including VAT: food €140 (VAT 13.5%) and wine €60 (VAT 25.5%). The food contains €16.65 of VAT and the wine €€12.19,28.84 in total. If the sauna is on the same receipt, its VAT is shown on its own line. Your half is €100: the company may deduct €14.42 of VAT if the event is accepted as staff recreation, and book €85.58 as an expense. The other half, €100, you pay yourself — or the company pays and you reimburse it. If the company covers your wife’s share, the €14.42 of VAT is not deductible, and the €100 is your salary or a hidden dividend. As salary it is deductible for the Oy but requires withholding (which needs a cash salary to withhold from) and a report to the Incomes Register; as a hidden dividend it is not deductible.' },
        { t: 'h2', x: 'How to document it' },
        { t: 'p', x: 'Write on the receipt or voucher “company anniversary, staff recreation”, the date, the participants and how the spouse’s share was paid. If there was also a Christmas party that year, the two together must still be customary. More on staff parties and gifts in our guide “Christmas parties and gifts in a Finnish company: tax, VAT and bookkeeping”.' },
        { t: 'links', items: [
          { label: 'Vero: Henkilökuntaedut verotuksessa, 2.3.2, 2.3.3, 3.1.2, 3.5 (in Finnish)', href: SRC.staff },
          { label: 'Vero: Markkinointi- ja edustustilaisuudet arvonlisäverotuksessa (in Finnish)', href: SRC.alvEvents },
          { label: 'Vero: Edustusmenot tuloverotuksessa (in Finnish)', href: SRC.edustus },
          { label: 'Vero: Peitelty osinko (in Finnish)', href: SRC.hiddenDividend },
          { label: 'Vero: Arvonlisäveroprosentit (in Finnish)', href: SRC.vatRates },
          { label: 'Finlex: Income Tax Act 1535/1992, section 69 (in Finnish)', href: SRC.tvl },
          { label: 'Finlex: Business Income Tax Act 360/1968, section 8 (in Finnish)', href: SRC.evl },
          { label: 'Finlex: VAT Act 1501/1993, section 114 (in Finnish)', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as whether a celebration can go through the company and how a spouse’s share is handled, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'What if I also invite customers?', a: 'The customers’ share is entertainment: 50% is deductible for income tax and the VAT is not deductible. Your own share stays staff recreation unless you are there only for the customers.' },
        { q: 'My wife is a deputy board member. Doesn’t that make her share tax-free?', a: 'No. A board member who does not actually take part in board work or work in the company is not staff, so her share is not her own staff benefit. The spouse exception applies only to customary staff events, which a dinner for two in a one-person company hardly is.' },
        { q: 'Is there a euro limit for a tax-free party?', a: 'No. Vero assesses case by case whether the cost and frequency are customary and reasonable relative to the number of staff.' },
      ],
    },
    et: {
      title: 'Tahan tähistada oma firma aastapäeva naisega saunas ja restoranis, umbes 200 €. Kas Oy võib selle eest maksta?',
      description: 'Firma aastapäev Soome Oy-s, kus töötab ainult omanik: omanikuosa võib olla maksuvaba töötajate meelelahutus, abikaasa osa erakulu. ALV, näide.',
      lead: 'Sinu oma osa võib olla maksuvaba töötajate meelelahutus: Oy-s tegelikult töötav osanik kuulub personali hulka ka siis, kui ta on ainus töötaja, ja firma pidu personalile on töötajate meelelahutus, kui see on kulult ja sageduselt tavapärane ja mõistlik. Kõige riskantsem on aga õhtusöök ainult omaniku ja abikaasaga: seda võidakse käsitleda erakuluna või varjatud dividendina. Firmas mittetöötava naise osa on kindlam ise maksta: selle käibemaksu (ALV) ei saa kunagi maha arvata ja tulumaksus on see sinu palk või varjatud dividend.',
      body: [
        { t: 'h2', x: 'Oled personal ka siis, kui töötad üksi' },
        { t: 'p', x: 'Soome maksuamet (Vero) kirjutab, et firmas tegelikult töötav osanik kuulub personali hulka ka siis, kui ta palka ei võta, ja võib saada personalisoodustusi maksuvabalt ka siis, kui teisi töötajaid ei ole. Tingimused on samad mis kõigil: meelelahutuse korraldab tööandja – firma valib viisi ja koha – ning see on kulult ja sageduselt tavapärane ja mõistlik. Päeva nimetusel ei ole tähtsust, töötajate arvul aga on: kui kogukulu on soodustuse saajate arvuga võrreldes ebamõistlikult suur, ei ole soodustus tavapärane. Peodele Vero eurosummat ei anna, iga juhtumit hinnatakse eraldi.' },
        { t: 'h2', x: 'Aastapäev ilma klientideta on meelelahutus, mitte esindus' },
        { t: 'p', x: 'Vero juhendi järgi on firma tähtpäevapidu väliskülaliste osas tavaliselt esindusüritus ja oma personali osas meelelahutus või eratarbimine. Oma personalile suunatud kulud ei ole esinduskulud ja on tavaliselt täielikult mahaarvatavad. Kui kutsud kliente, on nende osa esindus: tulumaksus arvatakse maha 50% (EVL 8 §) ja käibemaksu ei saa üldse maha arvata (AVL 114 §). Personali meelelahutuse käibemaksu võib saada maha arvata osas, mis on seotud firma maksustatava äritegevusega (KHO 2015:98), kuid tähtpäevapidude puhul otsustatakse mahaarvamine alati juhtumipõhiselt. Kõige rohkem riski on õhtusöögil, kus osalevad ainult omanik ja abikaasa: personali meelelahutuse asemel võidakse seda käsitleda omaniku erakuluna (yksityismeno) või varjatud dividendina (peitelty osinko).' },
        { t: 'h2', x: 'Naise osa' },
        { t: 'p', x: 'Personali abikaasad ei kuulu personali hulka, kui nad firmas ei tööta. Ka juhatuse liige, kes tegelikult juhatuse töös ei osale ega muul viisil firmas ei tööta, ei kuulu personali hulka; meie tõlgenduses kehtib sama asendusliikme kohta. Abikaasale antud soodustus on üldjuhul personali liikme maksustatav palk. Abikaasa võib maksuvabalt osaleda tavapärastel üritustel, näiteks suve- või jõulupeol, kui osalemine on tavapärane ja soodustus on mõistlik ka abikaasa kulusid arvestades. Kui aga lähedane saab soodustuse üksnes seetõttu, et sina oled omanik, võib see olla varjatud dividend (peitelty osinko). Käibemaksus on vastus selge: abikaasade osa firma tähtpäevapeost on alati mahaarvamatu eratarbimine.' },
        { t: 'h2', x: 'Näide: 200 € kahe peale' },
        { t: 'p', x: 'Restoraniarve on 200 € koos käibemaksuga: toit 140 € (ALV 13,5%) ja vein 60 € (ALV 25,5%). Toidus on käibemaksu 16,65 € ja veinis 12,19 €, kokku 28,84 €. Kui saun on samal kviitungil, on selle käibemaks näha eraldi real. Sinu pool on 100 €: firma võib maha arvata 14,42 € käibemaksu, kui üritus tunnistatakse meelelahutuseks, ja kirjendada kuluks 85,58 €. Teise poole, 100 €, maksad ise – või maksab firma ja sina hüvitad selle. Kui firma kannab naise osa, ei saa 14,42 € käibemaksu maha arvata ja 100 € on sinu palk või varjatud dividend. Palgana on see firmale mahaarvatav, kuid sellelt tuleb maks kinni pidada (selleks on vaja rahalist palka, millest kinni pidada) ja see deklareeritakse tuluregistrisse (Tulorekisteri); varjatud dividendina ei ole see firmale mahaarvatav.' },
        { t: 'h2', x: 'Kuidas dokumenteerida' },
        { t: 'p', x: 'Kirjuta kviitungile või dokumendile „firma aastapäev, personali meelelahutus“, kuupäev, osalejad ja kuidas abikaasa osa maksti. Kui samal aastal oli ka jõulupidu (pikkujoulu), peab ka nende kogum jääma tavapäraseks. Personali pidudest ja kingitustest lähemalt meie juhendis „Pikkujoulud ja jõulukingid Soome ettevõttes“.' },
        { t: 'links', items: [
          { label: 'Vero: Henkilökuntaedut verotuksessa, 2.3.2, 2.3.3, 3.1.2, 3.5 (soome keeles)', href: SRC.staff },
          { label: 'Vero: Markkinointi- ja edustustilaisuudet arvonlisäverotuksessa (soome keeles)', href: SRC.alvEvents },
          { label: 'Vero: Edustusmenot tuloverotuksessa (soome keeles)', href: SRC.edustus },
          { label: 'Vero: Peitelty osinko (soome keeles)', href: SRC.hiddenDividend },
          { label: 'Vero: Arvonlisäveroprosentit (soome keeles)', href: SRC.vatRates },
          { label: 'Finlex: Tuloverolaki 1535/1992, 69 §', href: SRC.tvl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 8 §', href: SRC.evl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 114 §', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks kas peo saab maksta firma kaudu ja kuidas käsitleda abikaasa osa, sisalduvad teenuses lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Mis siis, kui kutsun peole ka kliente?', a: 'Klientide osa on esindus: tulumaksus arvatakse maha 50% ja käibemaksu maha arvata ei saa. Sinu oma osa jääb personali meelelahutuseks, kui sa ei ole kohal ainult klientide pärast.' },
        { q: 'Mu naine on juhatuse asendusliige. Kas see ei tee tema osa maksuvabaks?', a: 'Ei. Juhatuse liige, kes tegelikult juhatuse töös ei osale ega firmas ei tööta, ei kuulu personali hulka, seega tema osa ei ole tema personalisoodustus. Abikaasade erand kehtib ainult personali tavapärastel üritustel ja kahe inimese õhtusöök ühe inimese firmas on vaevalt selline.' },
        { q: 'Kas maksuvabal peol on eurolimiit?', a: 'Ei. Vero hindab iga juhtumit eraldi: kas kulu ja sagedus on töötajate arvu arvestades tavapärased ja mõistlikud.' },
      ],
    },
    uk: {
      title: 'Хочу відзначити річницю фірми — сауна й ресторан із дружиною, близько 200 €. Чи може Oy за це заплатити?',
      description: 'Річниця фірми в Oy, де працює лише власник: своя частка може бути відпочинком персоналу без податку, частка дружини — особиста. ALV, приклад.',
      lead: 'Своя частка може бути відпочинком персоналу без податку: власник, який реально працює в Oy, належить до персоналу, навіть якщо він там один, а свято фірми для персоналу — це відпочинок персоналу, якщо за витратами й частотою воно звичайне й розумне. Але вечеря лише для власника й дружини найризикованіша: її можуть визнати особистою витратою або прихованими дивідендами. Частку дружини, яка у фірмі не працює, безпечніше оплатити самому: її ALV не відраховується ніколи, а в податку на дохід це ваша зарплата або приховані дивіденди.',
      body: [
        { t: 'h2', x: 'Ви — персонал, навіть якщо працюєте сам' },
        { t: 'p', x: 'Податкова адміністрація (Vero) прямо пише: акціонер, який фактично працює у фірмі, належить до її персоналу, навіть якщо не отримує зарплату, і може отримувати пільги персоналу без податку й тоді, коли інших працівників немає. Умови ті самі, що й для всіх: відпочинок організовує роботодавець — фірма обирає, як і де, — і він звичайний та розумний за витратами й частотою. Назва дня значення не має. Кількість працівників має: якщо загальні витрати нерозумно великі порівняно з кількістю отримувачів, пільга вже не звичайна. Суми в євро для свят Vero не називає — кожен випадок оцінюється окремо.' },
        { t: 'h2', x: 'Річниця без клієнтів — відпочинок, а не представницький захід' },
        { t: 'p', x: 'За роз’ясненням Vero про ювілеї фірм: для запрошених клієнтів це зазвичай представницький захід, а для свого персоналу — захід відпочинку або особисте споживання. Витрати на свій персонал представницькими не вважаються і зазвичай повністю відраховуються в податку на дохід. Якщо запросити клієнтів, їхня частка стане представницькою: у податку на дохід відраховується 50 % (EVL 8 §), ALV не відраховується зовсім (AVL 114 §). ALV відпочинку персоналу може відраховуватися в тій частині, що стосується оподатковуваної ALV діяльності фірми (KHO 2015:98), але для ювілеїв фірм Vero завжди вирішує це в кожному випадку окремо. Найбільше ризику у вечері лише для власника й дружини: її можуть визнати не відпочинком персоналу, а особистою витратою власника (yksityismeno) або прихованими дивідендами (peitelty osinko).' },
        { t: 'h2', x: 'Частка дружини' },
        { t: 'p', x: 'Чоловік чи дружина працівника самі до персоналу не належать, якщо не працюють у фірмі. Член правління, який фактично не бере участі в роботі правління і не працює у фірмі, до персоналу теж не належить; за нашим прочитанням, те саме стосується заступника члена правління. Пільга, надана чоловікові чи дружині працівника, за загальним правилом — оподатковувана зарплата працівника. Чоловік чи дружина працівника можуть брати участь без податку у звичайних святах на кшталт літнього чи різдвяного, якщо це прийнято і пільга розумна з урахуванням і витрат на нього чи неї. Але якщо пільгу надано близькій людині лише тому, що ви власник, Vero може вважати її прихованими дивідендами (peitelty osinko). Для ALV відповідь однозначна: частка чоловіка чи дружини на ювілеї фірми — завжди особисте споживання, податок не відраховується.' },
        { t: 'h2', x: 'Приклад: 200 € на двох' },
        { t: 'p', x: 'Рахунок ресторану 200 € з податком: їжа 140 € (ALV 13,5 %) і вино 60 € (ALV 25,5 %). У їжі 16,65 € ALV, у вині 12,19 €, разом 28,84 €. Якщо сауна в тому самому чеку, її ALV видно окремим рядком. Ваша половина — 100 €: фірма може відрахувати 14,42 € ALV, якщо захід визнають відпочинком персоналу, і записати 85,58 € у витрати. Другу половину, 100 €, ви платите самі — або платить фірма, а ви повертаєте гроші. Якщо фірма залишить частку дружини на собі, ALV 14,42 € не відраховується, а 100 € — це ваша зарплата або приховані дивіденди. Як зарплата сума зменшує податок фірми, але потребує утримання податку (а утримати його можна лише з грошової зарплати) і звіту в Tulorekisteri; як приховані дивіденди вона податок фірми не зменшує.' },
        { t: 'h2', x: 'Як оформити' },
        { t: 'p', x: 'На чеку або в документі напишіть: «ювілей фірми, відпочинок персоналу», дату, учасників і як оплачено частку дружини. Якщо того ж року був і pikkujoulu, разом вони теж мають залишатися звичайними. Докладніше про свята й подарунки персоналу — у нашому посібнику «Pikkujoulut ja joululahjat».' },
        { t: 'links', items: [
          { label: 'Vero: Henkilökuntaedut verotuksessa, 2.3.2, 2.3.3, 3.1.2, 3.5', href: SRC.staff },
          { label: 'Vero: Markkinointi- ja edustustilaisuudet arvonlisäverotuksessa', href: SRC.alvEvents },
          { label: 'Vero: Edustusmenot tuloverotuksessa', href: SRC.edustus },
          { label: 'Vero: Peitelty osinko', href: SRC.hiddenDividend },
          { label: 'Vero: Arvonlisäveroprosentit', href: SRC.vatRates },
          { label: 'Finlex: Tuloverolaki 1535/1992, 69 §', href: SRC.tvl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 8 §', href: SRC.evl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 114 §', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Звичайні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, чи можна провести свято через фірму і як оформити частку чоловіка чи дружини — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'А якщо запросити на ювілей і клієнтів?', a: 'Частка клієнтів — представницькі витрати: у податку на дохід відраховується 50 %, ALV не відраховується. Ваша частка лишається відпочинком персоналу, якщо ви там не лише заради клієнтів.' },
        { q: 'Дружина — заступник члена правління. Хіба це не робить її частку неоподатковуваною?', a: 'Ні. Член правління, який фактично не бере участі в роботі правління і не працює у фірмі, до персоналу не належить, тому її частка — не її пільга персоналу. Виняток для подружжя діє лише на звичайних святах персоналу, а вечеря на двох у фірмі з однієї людини навряд чи до них належить.' },
        { q: 'Чи є ліміт у євро для свята без податку?', a: 'Ні. Vero оцінює, чи звичайні й розумні витрати та частота з урахуванням кількості працівників, — кожен випадок окремо.' },
      ],
    },
  },
};
