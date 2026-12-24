import type { Guide } from './types';

// Q&A page: "I sell gift cards to customers — when is the sale booked and when is VAT paid on it?"
// Facts verified 2026-12-24, verbatim:
// - Arvonlisäverolaki 1501/1993 (Finlex) 18 e § 1 mom.: "Arvosetelillä tarkoitetaan välinettä, johon liittyy velvoite
//   hyväksyä se tavaroiden tai palvelujen myynnin vastikkeeksi tai vastikkeen osaksi ja johon liittyvät myytävät
//   tavarat tai palvelut taikka mahdollisten myyjien henkilöllisyys on mainittu joko välineessä itsessään tai sitä
//   koskevissa asiakirjoissa, kuten sen käyttöehdoissa."; 18 e § 3 mom.: "Yksikäyttöarvosetelillä tarkoitetaan
//   arvoseteliä, johon liittyvistä tavaroiden ja palvelujen myynneistä suoritettavan arvonlisäveron määrä sekä
//   tavaroiden ja palvelujen myyntimaa on tiedossa arvosetelin liikkeeseenlaskuhetkellä. Monikäyttöarvosetelillä
//   tarkoitetaan arvoseteliä, joka ei ole yksikäyttöarvoseteli."
// - AVL 18 f § 1 mom.: "Arvosetelin luovutus ei ole arvoseteliin liittyvien tavaroiden tai palvelujen myynneistä
//   erillinen tavaran tai palvelun myynti."; 18 f § 2 mom.: "Yksikäyttöarvoseteliin liittyvien tavaroiden tai
//   palvelujen myyjän arvosetelin myynnistä saamaa vastiketta pidetään näiden tavaroiden ja palvelujen myynnistä
//   saatuna 15 §:n 1 momentin 2 kohdan mukaisena vastikkeena tai sen osana."; 15 § 1 mom.: the obligation to pay
//   VAT arises when "1) myyty tavara on toimitettu tai palvelu suoritettu; 2) vastike tai sen osa on kertynyt ennen
//   1 kohdassa mainittua ajankohtaa".
// - AVL 84 §: "Suoritettava vero on 25,5 prosenttia veron perusteesta, ellei 85 tai 85 a §:ssä toisin säädetä.";
//   85 § 1 mom. (L 1358/2025, in force 1.1.2026): "... vero on 13,5 prosenttia veron perusteesta: ... 2) ravintola-
//   ja ateriapalvelut, lukuun ottamatta 2 momentin 3 kohdassa tarkoitettujen tavaroiden luovutuksia"; 85 § 2 mom.
//   3 k.: the reduced rate does not apply to "alkoholi- ja alkoholijuomaverolaissa tarkoitettuihin alkoholijuomiin
//   ja tupakkavalmisteisiin". No reduced rate for hairdressing services found in 85 § → 25,5 %.
// - Vero, syventävä ohje Arvoseteleiden arvonlisäverotuksesta (VH/961/00.01.00/2026, 1.7.2026, voimassa
//   1.7.2026 – toistaiseksi): 2.2 "Tavaroiden tai palvelujen myyntimaa ja verokanta on kuitenkin oltava
//   tiedossa."; "Lahjakortti, jota voi käyttää eri verokannan alaisten tavaroiden tai palvelujen ostoon, on
//   monikäyttöarvoseteli."; 3.2 "Yksikäyttöarvosetelistä maksetut vastikkeet rinnastetaan siis ennakkomaksuihin.
//   Tämä tarkoittaa sitä, että tavaran tai palvelun myyjän on suoritettava veroa yksikäyttöarvosetelin myynnistä
//   maksetuista vastikkeista jo niiden kertymishetkellä."; "Tavaroiden tosiasiallista toimittamista tai palveluiden
//   tosiasiallista suorittamista arvoseteliä vastaan ei pidetä uutena itsenäisenä myyntinä eikä veroa siis
//   suoriteta setelien myynnistä saadun vastikkeen osalta enää uudestaan."; Esimerkki 3: a voucher for one
//   restaurant meal is a yksikäyttöarvoseteli, VAT "ravintolapalvelun mukaisella verokannalla maksuhetkellä"; extras
//   paid in cash are taxed normally; "Monikäyttöarvoseteliin liittyvien tavaroiden tai palvelujen myynti verotetaan
//   vasta silloin, kun tavarat tosiasiallisesti toimitetaan tai palvelut tosiasiallisesti suoritetaan arvoseteliä
//   vastaan."; "Jos loppukäyttäjä ei lunasta monikäyttöarvoseteliä sen voimassaoloaikana, maksetusta vastikkeesta ei
//   ole suoritettava veroa, vaikka arvosetelin myyjä pitää vastikkeen itsellään."; intro: "Uutta
//   arvonlisäverokantaa sovelletaan tavaran tai palvelun myyntiin, kun veron suorittamisvelvollisuus syntyy lain
//   voimaantulopäivänä tai sen jälkeen."
// - Kirjanpitolaki 1336/1997 (Finlex) 2 luku 3 § (Kirjaamisperusteet): "Menon kirjaamisperusteena on
//   tuotannontekijän vastaanottaminen ja tulon kirjaamisperusteena suoritteen luovuttaminen (suoriteperuste), jollei
//   jäljempänä toisin säädetä."; "Meno ja tulo saadaan kirjata perustuen myös veloitukseen (laskuperuste) tai
//   maksuun (maksuperuste)."; 3 luku 4 § (Lasku- ja maksuperusteisuuden oikaiseminen): "Vähäisiä kirjauksia, jotka on
//   tehty laskuperusteisesti tai maksuperusteisesti, ei ole tarpeen oikaista ja täydentää suoriteperusteen
//   mukaisiksi ennen tilinpäätöksen laatimista, ellei niiden yhteisvaikutus ole olennainen."; 1 luku 1 a § 3 mom.:
//   "Ammatin- ja liikkeenharjoittaja on velvollinen laatimaan tilinpäätöksen, jos sekä päättyneellä että sitä
//   välittömästi edeltäneellä tilikaudella on ylittynyt vähintään kaksi 4 b §:ssä säädetyistä rajoista." (So the
//   3:4 § year-end adjustment binds a toiminimi only when it must prepare a tilinpäätös; the note says so.)
// - Kirjanpitoasetus 1339/1997 balance sheet schema contains the item "Saadut ennakot" (liability).
// - Own reasoning, not quoted from a source: an unused card stays a liability until it is redeemed; once it has
//   expired and nothing is owed any more, the advance is moved to income. Not stated: whether VAT paid on an expired
//   single-purpose card can be recovered (the guidance's "no tax on unused" sentence concerns multi-purpose vouchers
//   only) — left out; VAT cash basis (maksuperusteinen arvonlisävero) interplay — left out.
// - Worked example (own arithmetic): salon 100,00 / 1,255 = 79,68 + VAT 20,32; restaurant 40,00 / 1,135 = 35,24 +
//   VAT 4,76 (food), 10,00 / 1,255 = 7,97 + VAT 2,03 (wine).
const VERO = 'https://www.vero.fi';

const SRC = {
  vouchers: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/71147/arvoseteleiden-arvonlisaverotuksesta3/`,
  vouchersSv: `${VERO}/sv/Detaljerade_skatteanvisningar/anvisningar/71147/om-mervardesbeskattning-av-vouchrar/`,
  avl: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
  kpl: 'https://www.finlex.fi/fi/lainsaadanto/1997/1336',
};

export const lahjakorttienMyynti: Guide = {
  slug: 'lahjakorttien-myynti',
  datePublished: '2026-12-28',
  dateModified: '2026-12-28',
  content: {
    ru: {
      title: 'Я продаю клиентам подарочные карты — когда записывать продажу и когда платить с неё ALV?',
      description: 'Подарочные карты ресторана или салона: одноцелевой и многоцелевой ваучер, когда платить ALV, аванс до использования и неиспользованные карты.',
      lead: 'Деньги за подарочную карту сначала записываются как полученный аванс, а продажей становятся, когда карту используют (или доходом, когда она истекла). ALV зависит от вида карты: если на неё можно купить в Финляндии только товары и услуги с одной ставкой ALV, налог платится уже при продаже карты, иначе — только когда картой расплачиваются.',
      body: [
        { t: 'h2', x: 'Два вида карт: одноцелевая и многоцелевая' },
        { t: 'p', x: 'Подарочная карта, которую фирма обязана принять в оплату своих товаров или услуг, по закону об ALV — ваучер (arvoseteli, AVL 18 e §). Одноцелевой ваучер (yksikäyttöarvoseteli) — тот, по которому уже при выпуске известны сумма ALV и страна продажи. Все остальные — многоцелевые (monikäyttöarvoseteli). Налоговая администрация (Vero) прямо пишет: подарочная карта, на которую можно купить товары или услуги с разными ставками ALV, — многоцелевая.' },
        { t: 'ul', items: [
          'карта салона, на которую можно получить только стрижку и купить средства для волос (всё по 25,5 %), — как правило, одноцелевая;',
          'карта ресторана на конкретное блюдо или меню без алкоголя — одноцелевая (ресторанное питание 13,5 %);',
          'карта ресторана на сумму, которую можно потратить и на еду (13,5 %), и на вино или пиво (25,5 %), — многоцелевая.',
        ] },
        { t: 'h2', x: 'Когда платится ALV' },
        { t: 'p', x: 'По одноцелевой карте полученные деньги приравнены к авансу: ALV платится в том налоговом периоде, когда деньги получены, по ставке тех товаров или услуг, на которые выпущена карта. Когда клиент потом приходит с картой, это не новая продажа, и второй раз ALV не платится; доплату сверх карты облагают как обычно. По многоцелевой карте при продаже ALV не платится вообще. Налог возникает только тогда, когда картой расплачиваются, — по ставкам того, что клиент фактически купил, в периоде этой покупки. Если многоцелевую карту так и не использовали, ALV с неё не платится, даже если деньги остаются у фирмы.' },
        { t: 'note', x: 'Ставка определяется моментом, когда возникает обязанность заплатить налог. Многоцелевую карту, проданную в 2025 году и использованную в 2026-м, облагают по ставкам 2026 года — например, ресторанное питание по 13,5 %, а не по 14 %.' },
        { t: 'h2', x: 'Как записать в бухгалтерии' },
        { t: 'p', x: 'Закон о бухгалтерском учёте связывает доход с передачей товара или услуги (suoriteperuste, KPL 2:3 §). Пока карта не использована, фирма должна клиенту товар или услугу, поэтому полученные деньги — это обязательство «полученные авансы» (saadut ennakot), а не выручка.' },
        { t: 'ul', items: [
          'одноцелевая карта: при продаже — банк в дебет, в кредит полученный аванс без налога и ALV к уплате; при использовании — аванс переносится в выручку, без нового ALV;',
          'многоцелевая карта: при продаже — вся сумма в полученный аванс, без ALV; при использовании — аванс переносится в выручку по ставкам купленного, ALV начисляется в этот момент;',
          'карта истекла и фирма клиенту больше ничего не должна — остаток аванса переносится в доходы; с многоцелевой карты ALV при этом не начисляется.',
        ] },
        { t: 'note', x: 'В течение года продажи можно записывать и по поступлению денег (maksuperuste, KPL 2:3 §), но при составлении tilinpäätös такие записи приводятся к suoriteperuste; не исправлять можно только мелкие записи, если их общий эффект несущественен (KPL 3:4 §). Неиспользованные карты на конец года — это аванс, а не выручка. Toiminimi обязан составлять tilinpäätös, только если превышает пределы размера микропредприятия (KPL 1:1 a §). Правила ALV одинаковы для toiminimi и Oy.' },
        { t: 'h2', x: 'Пример' },
        { t: 'p', x: 'Салон продаёт подарочную карту на 100 € только на свои услуги и средства для волос (25,5 %). Это одноцелевая карта: при продаже 79,68 € — аванс, 20,32 € — ALV за период продажи. Когда клиент стрижётся по карте, 79,68 € переносятся в выручку, нового ALV нет. Ресторан продаёт карту на 50 €, которую можно потратить на еду и напитки, в том числе алкоголь. При продаже 50 € — аванс без ALV. Клиент ест на 40 € и заказывает бокал вина за 10 €: еда — 35,24 € выручки и 4,76 € ALV (13,5 %), вино — 7,97 € выручки и 2,03 € ALV (25,5 %), в периоде ужина. Если бы карта истекла неиспользованной, 50 € перешли бы в доходы без ALV.' },
        { t: 'h2', x: 'Частые ошибки' },
        { t: 'ul', items: [
          'записать всю карту ресторана сразу как продажу с ALV 25,5 % — налог заплачен рано и по неверной ставке;',
          'не заплатить ALV при продаже одноцелевой карты и начислить его только при использовании;',
          'начислить ALV второй раз, когда клиент расплачивается одноцелевой картой;',
          'держать истёкшие карты в авансах годами или начислить ALV с неиспользованной многоцелевой карты;',
          'не учитывать, что ставка ALV зависит от момента возникновения налога, а не от даты продажи многоцелевой карты.',
        ] },
        { t: 'links', items: [
          { label: 'Vero: Arvoseteleiden arvonlisäverotuksesta', href: SRC.vouchers },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 15, 18 e, 18 f, 84 ja 85 §', href: SRC.avl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1 luku 1 a §, 2 luku 3 § ja 3 luku 4 §', href: SRC.kpl },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, одноцелевая у вас карта или многоцелевая и как записать неиспользованные карты — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Нужно ли платить ALV, когда я продаю подарочную карту?', a: 'Только если карта одноцелевая: на неё можно купить в Финляндии только товары и услуги с одной ставкой ALV. С многоцелевой карты ALV платится, когда ею расплачиваются.' },
        { q: 'Подарочная карта ресторана — одноцелевая или многоцелевая?', a: 'Если на неё можно купить и еду (13,5 %), и алкоголь (25,5 %), она многоцелевая. Карта на конкретное блюдо или меню без алкоголя — одноцелевая.' },
        { q: 'Что делать с истёкшими неиспользованными картами?', a: 'Перенести остаток аванса в доходы, когда фирма клиенту больше ничего не должна. С многоцелевой карты ALV при этом не платится; с одноцелевой он уже был заплачен при продаже.' },
      ],
    },
    fi: {
      title: 'Myyn lahjakortteja asiakkaille — milloin myynti kirjataan ja milloin siitä maksetaan arvonlisävero?',
      description: 'Ravintolan tai kampaamon lahjakortit: yksikäyttö- ja monikäyttöarvoseteli, milloin alv maksetaan, saatu ennakko käyttöön asti ja vanhentuneet kortit.',
      lead: 'Lahjakortista saatu raha kirjataan ensin saaduksi ennakoksi, ja myynniksi se muuttuu, kun kortti käytetään (tai tuotoksi, kun kortti vanhenee). Arvonlisävero riippuu kortin lajista: jos kortilla voi ostaa Suomessa vain yhden verokannan tavaroita tai palveluja, vero maksetaan jo kortin myynnistä, muuten vasta kun kortilla maksetaan.',
      body: [
        { t: 'h2', x: 'Kaksi lajia: yksikäyttö- ja monikäyttöarvoseteli' },
        { t: 'p', x: 'Lahjakortti, joka yrityksen on hyväksyttävä tavaroidensa tai palvelujensa maksuksi, on arvonlisäverolaissa arvoseteli (AVL 18 e §). Yksikäyttöarvoseteli on arvoseteli, johon liittyvän myynnin arvonlisäveron määrä ja myyntimaa ovat tiedossa jo setelin liikkeeseenlaskuhetkellä. Muut ovat monikäyttöarvoseteleitä. Verohallinnon mukaan lahjakortti, jota voi käyttää eri verokannan alaisten tavaroiden tai palvelujen ostoon, on monikäyttöarvoseteli.' },
        { t: 'ul', items: [
          'kampaamon lahjakortti, jolla saa vain kampaamopalveluja ja hiustenhoitotuotteita (kaikki 25,5 %), on yleensä yksikäyttöarvoseteli;',
          'ravintolan lahjakortti tiettyyn annokseen tai menuun ilman alkoholia on yksikäyttöarvoseteli (ravintolapalvelu 13,5 %);',
          'rahamääräinen ravintolan lahjakortti, jonka voi käyttää sekä ruokaan (13,5 %) että viiniin tai olueen (25,5 %), on monikäyttöarvoseteli.',
        ] },
        { t: 'h2', x: 'Milloin arvonlisävero maksetaan' },
        { t: 'p', x: 'Yksikäyttöarvosetelistä saatu maksu rinnastetaan ennakkomaksuun: vero maksetaan sen verokauden myynnistä, jolloin maksu on saatu, sen tavaran tai palvelun verokannalla, johon kortti oikeuttaa. Kun asiakas käyttää kortin, kyse ei ole uudesta myynnistä, eikä veroa makseta uudestaan; kortin päälle maksettu lisäosto verotetaan normaalisti. Monikäyttöarvosetelin myynnistä ei makseta veroa lainkaan. Vero syntyy vasta, kun kortilla maksetaan, sen mukaan, mitä asiakas tosiasiallisesti ostaa, ja ostohetken verokaudelta. Jos monikäyttöarvoseteliä ei käytetä, siitä ei makseta veroa, vaikka yritys pitää rahat.' },
        { t: 'note', x: 'Verokanta määräytyy sen mukaan, milloin veron suorittamisvelvollisuus syntyy. Vuonna 2025 myyty ja vuonna 2026 käytetty monikäyttöarvoseteli verotetaan vuoden 2026 verokannoilla – esimerkiksi ravintola-ateria 13,5 %:lla eikä 14 %:lla.' },
        { t: 'h2', x: 'Miten myynti kirjataan' },
        { t: 'p', x: 'Kirjanpitolain mukaan tulon kirjaamisperuste on suoritteen luovuttaminen (KPL 2:3 §). Niin kauan kuin korttia ei ole käytetty, yritys on asiakkaalle velkaa tavaran tai palvelun, joten saatu raha on velka eli saatu ennakko, ei myyntiä.' },
        { t: 'ul', items: [
          'yksikäyttöarvoseteli: myytäessä pankki debet, kredit saatu ennakko verottomana ja arvonlisäverovelka; käytettäessä ennakko siirretään myynniksi ilman uutta veroa;',
          'monikäyttöarvoseteli: myytäessä koko summa saaduksi ennakoksi ilman veroa; käytettäessä ennakko siirretään myynniksi ostettujen tuotteiden verokannoilla, ja vero kirjataan silloin;',
          'kortti vanheni, eikä yritys ole asiakkaalle enää mitään velkaa: jäljellä oleva ennakko siirretään tuotoksi; monikäyttöarvosetelistä ei tällöin kirjata veroa.',
        ] },
        { t: 'note', x: 'Myynnit saa kirjata tilikauden aikana myös maksuperusteisesti (KPL 2:3 §), mutta tilinpäätöstä laadittaessa kirjaukset oikaistaan suoriteperusteisiksi; vain vähäiset kirjaukset saa jättää oikaisematta, ellei niiden yhteisvaikutus ole olennainen (KPL 3:4 §). Tilikauden lopussa käyttämättömät kortit ovat saatuja ennakoita, eivät myyntiä. Toiminimen on laadittava tilinpäätös vain, jos mikroyrityksen kokorajat ylittyvät (KPL 1:1 a §). Arvonlisäverosäännöt ovat samat toiminimelle ja osakeyhtiölle.' },
        { t: 'h2', x: 'Esimerkki' },
        { t: 'p', x: 'Kampaamo myy 100 €:n lahjakortin, jolla saa vain sen omia palveluja ja hiustenhoitotuotteita (25,5 %). Kortti on yksikäyttöarvoseteli: myytäessä 79,68 € kirjataan saaduksi ennakoksi ja 20,32 € myyntikauden arvonlisäveroksi. Kun asiakas käyttää kortin, 79,68 € siirretään myynniksi ilman uutta veroa. Ravintola myy 50 €:n lahjakortin, jonka voi käyttää ruokaan ja juomiin, myös alkoholiin. Myytäessä 50 € kirjataan saaduksi ennakoksi ilman veroa. Asiakas syö 40 eurolla ja tilaa lasin viiniä 10 eurolla: ruoka on 35,24 € myyntiä ja 4,76 € veroa (13,5 %), viini 7,97 € myyntiä ja 2,03 € veroa (25,5 %) illallisen verokaudelta. Jos kortti olisi vanhentunut käyttämättä, 50 € olisi siirretty tuotoksi ilman arvonlisäveroa.' },
        { t: 'h2', x: 'Yleiset virheet' },
        { t: 'ul', items: [
          'ravintolan koko lahjakortti kirjataan heti myynniksi 25,5 %:n verolla – vero maksetaan liian aikaisin ja väärällä verokannalla;',
          'yksikäyttöarvosetelin vero jätetään maksamatta myyntikaudelta ja kirjataan vasta käytettäessä;',
          'yksikäyttöarvosetelin vero kirjataan toiseen kertaan, kun asiakas maksaa kortilla;',
          'vanhentuneet kortit jäävät vuosiksi saatuihin ennakoihin, tai käyttämättömästä monikäyttöarvosetelistä maksetaan vero;',
          'unohdetaan, että verokanta määräytyy veron syntymishetken eikä monikäyttöarvosetelin myyntipäivän mukaan.',
        ] },
        { t: 'links', items: [
          { label: 'Vero: Arvoseteleiden arvonlisäverotuksesta', href: SRC.vouchers },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 15, 18 e, 18 f, 84 ja 85 §', href: SRC.avl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1 luku 1 a §, 2 luku 3 § ja 3 luku 4 §', href: SRC.kpl },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten onko lahjakortti yksikäyttö- vai monikäyttöarvoseteli ja miten käyttämättömät kortit kirjataan, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Pitääkö arvonlisävero maksaa jo lahjakorttia myytäessä?', a: 'Vain jos kortti on yksikäyttöarvoseteli eli sillä voi ostaa Suomessa vain yhden verokannan tavaroita tai palveluja. Monikäyttöarvosetelistä vero maksetaan, kun kortilla maksetaan.' },
        { q: 'Onko ravintolan lahjakortti yksikäyttö- vai monikäyttöarvoseteli?', a: 'Jos sillä voi ostaa sekä ruokaa (13,5 %) että alkoholia (25,5 %), se on monikäyttöarvoseteli. Tiettyyn annokseen tai menuun ilman alkoholia oikeuttava kortti on yksikäyttöarvoseteli.' },
        { q: 'Mitä vanhentuneille käyttämättömille korteille tehdään?', a: 'Jäljellä oleva ennakko siirretään tuotoksi, kun yritys ei ole asiakkaalle enää mitään velkaa. Monikäyttöarvosetelistä ei tällöin makseta veroa; yksikäyttöarvosetelin vero on maksettu jo myytäessä.' },
      ],
    },
    en: {
      title: 'I sell gift cards to customers — when is the sale booked and when do I pay VAT on it?',
      description: 'Gift cards of a restaurant or salon in Finland: single- and multi-purpose vouchers, when VAT is due, advance until redeemed and unused expired cards.',
      lead: 'Money received for a gift card is first booked as an advance received; it becomes a sale when the card is redeemed (or income when it expires). VAT depends on the type of card: if it can only buy goods or services at one VAT rate in Finland, VAT is paid when the card is sold; otherwise only when the card is used for payment.',
      body: [
        { t: 'h2', x: 'Two types: single-purpose and multi-purpose vouchers' },
        { t: 'p', x: 'A gift card that the business must accept as payment for its goods or services is a voucher under the VAT Act (section 18 e). A single-purpose voucher (yksikäyttöarvoseteli) is one where the amount of VAT and the country of sale are known when it is issued. All others are multi-purpose vouchers (monikäyttöarvoseteli). The Tax Administration states that a gift card that can be used to buy goods or services at different VAT rates is a multi-purpose voucher.' },
        { t: 'ul', items: [
          'a salon gift card that only buys hairdressing and hair-care products (all 25.5 %) is usually single-purpose;',
          'a restaurant gift card for a specific dish or menu without alcohol is single-purpose (restaurant meals 13.5 %);',
          'a restaurant gift card for an amount that can be spent on food (13.5 %) as well as wine or beer (25.5 %) is multi-purpose.',
        ] },
        { t: 'h2', x: 'When VAT is paid' },
        { t: 'p', x: 'Payment for a single-purpose voucher is treated as an advance payment: VAT is paid for the tax period in which the money is received, at the rate of the goods or services the card is for. When the customer later uses the card, it is not a new sale and VAT is not paid again; anything paid on top is taxed as usual. No VAT is paid when a multi-purpose voucher is sold. VAT arises only when the card is used for payment, at the rates of what the customer actually buys, in the period of that purchase. If a multi-purpose voucher is never redeemed, no VAT is paid on it, even though the business keeps the money.' },
        { t: 'note', x: 'The rate depends on when the obligation to pay VAT arises. A multi-purpose voucher sold in 2025 and used in 2026 is taxed at 2026 rates — for example, a restaurant meal at 13.5 %, not 14 %.' },
        { t: 'h2', x: 'How to book it' },
        { t: 'p', x: 'Under the Accounting Act, income is recognised when the goods or service is delivered (accrual basis, chapter 2, section 3). As long as the card has not been used, the business owes the customer goods or a service, so the money is a liability — advances received (saadut ennakot) — not revenue.' },
        { t: 'ul', items: [
          'single-purpose voucher: on sale, debit bank, credit advances received (net of VAT) and VAT payable; on redemption, move the advance to sales with no new VAT;',
          'multi-purpose voucher: on sale, the whole amount to advances received with no VAT; on redemption, move the advance to sales at the rates of what was bought and book the VAT then;',
          'the card has expired and nothing is owed any more: move the remaining advance to income; no VAT is booked on a multi-purpose voucher at that point.',
        ] },
        { t: 'note', x: 'Sales may also be booked on a cash basis during the year (Accounting Act chapter 2, section 3), but when financial statements are prepared the entries are adjusted to the accrual basis; only minor entries may be left unadjusted, unless their combined effect is material (chapter 3, section 4). Cards unused at year-end are advances, not sales. A sole trader (toiminimi) must prepare financial statements only if it exceeds the micro-company size limits (chapter 1, section 1 a). The VAT rules are the same for a toiminimi and a limited company.' },
        { t: 'h2', x: 'Example' },
        { t: 'p', x: 'A salon sells a €100 gift card that only buys its own services and hair-care products (25.5 %). It is a single-purpose voucher: on sale, €79.68 is booked as an advance and €20.32 as VAT for the period of sale. When the customer uses the card, €79.68 is moved to sales with no new VAT. A restaurant sells a €50 gift card that can be spent on food and drinks, alcohol included. On sale, €50 is booked as an advance with no VAT. The customer eats for €40 and orders a glass of wine for €10: the food is €35.24 sales and €4.76 VAT (13.5 %), the wine €7.97 sales and €2.03 VAT (25.5 %), in the period of the dinner. Had the card expired unused, the €50 would have gone to income with no VAT.' },
        { t: 'h2', x: 'Common mistakes' },
        { t: 'ul', items: [
          'booking a whole restaurant gift card as a sale at 25.5 % straight away — VAT paid too early and at the wrong rate;',
          'not paying VAT when a single-purpose card is sold and booking it only on redemption;',
          'booking VAT a second time when the customer pays with a single-purpose card;',
          'leaving expired cards in advances for years, or paying VAT on an unused multi-purpose voucher;',
          'forgetting that the rate follows the moment VAT arises, not the date the multi-purpose voucher was sold.',
        ] },
        { t: 'links', items: [
          { label: 'Vero: Arvoseteleiden arvonlisäverotuksesta (in Finnish)', href: SRC.vouchers },
          { label: 'Vero: Om mervärdesbeskattning av vouchrar (in Swedish)', href: SRC.vouchersSv },
          { label: 'Finlex: VAT Act 1501/1993, sections 15, 18 e, 18 f, 84, 85 (in Finnish)', href: SRC.avl },
          { label: 'Finlex: Accounting Act 1336/1997, chapter 1 section 1 a, chapter 2 section 3, chapter 3 section 4 (in Finnish)', href: SRC.kpl },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as whether a gift card is a single- or multi-purpose voucher and how unused cards are booked, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'Do I pay VAT when I sell a gift card?', a: 'Only if it is a single-purpose voucher, i.e. it can only buy goods or services at one VAT rate in Finland. On a multi-purpose voucher VAT is paid when the card is used for payment.' },
        { q: 'Is a restaurant gift card single-purpose or multi-purpose?', a: 'If it can buy both food (13.5 %) and alcohol (25.5 %), it is multi-purpose. A card for a specific dish or menu without alcohol is single-purpose.' },
        { q: 'What do I do with expired, unused cards?', a: 'Move the remaining advance to income once nothing is owed to the customer. No VAT is paid on a multi-purpose voucher then; on a single-purpose one it was already paid at sale.' },
      ],
    },
    et: {
      title: 'Müün klientidele kinkekaarte — millal müük kirjendada ja millal sellelt käibemaksu maksta?',
      description: 'Restorani või juuksuri kinkekaardid Soomes: ühe- ja mitmeotstarbeline vautšer, millal tasuda käibemaksu, ettemaks kasutamiseni ja aegunud kaardid.',
      lead: 'Kinkekaardi eest saadud raha kirjendatakse esmalt saadud ettemaksuna ja müügiks muutub see siis, kui kaart kasutatakse (või tuluks, kui kaart aegub). Käibemaks (ALV) sõltub kaardi liigist: kui sellega saab Soomes osta ainult ühe maksumääraga kaupu või teenuseid, makstakse maks juba kaardi müümisel, muidu alles siis, kui kaardiga makstakse.',
      body: [
        { t: 'h2', x: 'Kaks liiki: ühe- ja mitmeotstarbeline vautšer' },
        { t: 'p', x: 'Kinkekaart, mille ettevõte peab oma kaupade või teenuste eest maksena vastu võtma, on Soome käibemaksuseaduse järgi vautšer (arvoseteli, AVL 18 e §). Üheotstarbeline vautšer (yksikäyttöarvoseteli) on selline, mille puhul käibemaksu summa ja müügiriik on teada juba väljastamisel. Kõik ülejäänud on mitmeotstarbelised (monikäyttöarvoseteli). Soome maksuamet (Vero) kirjutab, et kinkekaart, millega saab osta eri maksumääraga kaupu või teenuseid, on mitmeotstarbeline vautšer.' },
        { t: 'ul', items: [
          'juuksuri kinkekaart, millega saab ainult juuksuriteenuseid ja juuksehooldustooteid (kõik 25,5 %), on tavaliselt üheotstarbeline;',
          'restorani kinkekaart kindlale roale või menüüle ilma alkoholita on üheotstarbeline (restoranitoit 13,5 %);',
          'rahasummaga restorani kinkekaart, mida saab kasutada nii toidule (13,5 %) kui ka veinile või õllele (25,5 %), on mitmeotstarbeline.',
        ] },
        { t: 'h2', x: 'Millal käibemaks tasutakse' },
        { t: 'p', x: 'Üheotstarbelise vautšeri eest saadud makset käsitletakse ettemaksuna: maks tasutakse selle maksuperioodi eest, mil raha saadi, nende kaupade või teenuste maksumääraga, milleks kaart on mõeldud. Kui klient hiljem kaarti kasutab, ei ole see uus müük ja maksu teist korda ei tasuta; kaardile lisaks makstut maksustatakse tavapäraselt. Mitmeotstarbelise vautšeri müügilt käibemaksu ei tasuta. Maks tekib alles siis, kui kaardiga makstakse, vastavalt sellele, mida klient tegelikult ostab, ja ostu maksuperioodil. Kui mitmeotstarbelist vautšerit kunagi ei kasutata, ei tasuta sellelt maksu, kuigi raha jääb ettevõttele.' },
        { t: 'note', x: 'Maksumäär sõltub sellest, millal tekib kohustus maks tasuda. 2025. aastal müüdud ja 2026. aastal kasutatud mitmeotstarbelist vautšerit maksustatakse 2026. aasta määradega – näiteks restoranitoit 13,5 %, mitte 14 %.' },
        { t: 'h2', x: 'Kuidas kirjendada' },
        { t: 'p', x: 'Soome raamatupidamisseaduse järgi kirjendatakse tulu kauba või teenuse üleandmisel (tekkepõhiselt, KPL 2:3 §). Kuni kaarti ei ole kasutatud, võlgneb ettevõte kliendile kauba või teenuse, seega on saadud raha kohustis – saadud ettemaksed (saadut ennakot) –, mitte müügitulu.' },
        { t: 'ul', items: [
          'üheotstarbeline vautšer: müümisel pank deebetisse, kreeditisse saadud ettemaks maksuta ja tasumisele kuuluv käibemaks; kasutamisel kantakse ettemaks müügiks ilma uue maksuta;',
          'mitmeotstarbeline vautšer: müümisel kogu summa saadud ettemaksuks ilma maksuta; kasutamisel kantakse ettemaks müügiks ostetu maksumääradega ja maks kirjendatakse siis;',
          'kaart aegus ja ettevõte ei võlgne kliendile enam midagi: allesjäänud ettemaks kantakse tuluks; mitmeotstarbeliselt vautšerilt sel hetkel käibemaksu ei kirjendata.',
        ] },
        { t: 'note', x: 'Majandusaasta jooksul võib müüki kirjendada ka laekumise alusel (KPL 2:3 §), kuid aastaaruande (tilinpäätös) koostamisel korrigeeritakse kanded tekkepõhiseks; korrigeerimata võib jätta ainult väheolulised kanded, kui nende koosmõju ei ole oluline (KPL 3:4 §). Aasta lõpus kasutamata kaardid on saadud ettemaksed, mitte müük. FIE (toiminimi) peab aastaaruande koostama ainult siis, kui ta ületab mikroettevõtja suuruspiirid (KPL 1:1 a §). Käibemaksureeglid on FIE-le ja osaühingule samad.' },
        { t: 'h2', x: 'Näide' },
        { t: 'p', x: 'Juuksur müüb 100 € kinkekaardi, millega saab ainult tema teenuseid ja juuksehooldustooteid (25,5 %). See on üheotstarbeline vautšer: müümisel kirjendatakse 79,68 € saadud ettemaksuks ja 20,32 € müügiperioodi käibemaksuks. Kui klient kaarti kasutab, kantakse 79,68 € müügiks ilma uue maksuta. Restoran müüb 50 € kinkekaardi, mida saab kasutada toidule ja jookidele, ka alkoholile. Müümisel kirjendatakse 50 € saadud ettemaksuks ilma maksuta. Klient sööb 40 euro eest ja tellib klaasi veini 10 euro eest: toit on 35,24 € müüki ja 4,76 € maksu (13,5 %), vein 7,97 € müüki ja 2,03 € maksu (25,5 %) õhtusöögi maksuperioodil. Kui kaart oleks aegunud kasutamata, oleks 50 € kantud tuluks ilma käibemaksuta.' },
        { t: 'h2', x: 'Sagedased vead' },
        { t: 'ul', items: [
          'kogu restorani kinkekaart kirjendatakse kohe müügiks 25,5 % maksuga – maks tasutakse liiga vara ja vale määraga;',
          'üheotstarbelise kaardi müügilt jäetakse maks tasumata ja kirjendatakse alles kasutamisel;',
          'üheotstarbelise kaardi maks kirjendatakse teist korda, kui klient kaardiga maksab;',
          'aegunud kaardid jäävad aastateks ettemaksetesse või kasutamata mitmeotstarbeliselt vautšerilt tasutakse maks;',
          'unustatakse, et maksumäär sõltub maksu tekkimise hetkest, mitte mitmeotstarbelise vautšeri müügikuupäevast.',
        ] },
        { t: 'links', items: [
          { label: 'Vero: Arvoseteleiden arvonlisäverotuksesta', href: SRC.vouchers },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 15, 18 e, 18 f, 84 ja 85 §', href: SRC.avl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1 luku 1 a §, 2 luku 3 § ja 3 luku 4 §', href: SRC.kpl },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks kas kinkekaart on ühe- või mitmeotstarbeline vautšer ja kuidas kasutamata kaarte kirjendada, kuuluvad teenuse sisse lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kas käibemaks tuleb tasuda juba kinkekaardi müümisel?', a: 'Ainult siis, kui kaart on üheotstarbeline vautšer ehk sellega saab Soomes osta ainult ühe maksumääraga kaupu või teenuseid. Mitmeotstarbeliselt vautšerilt tasutakse maks, kui kaardiga makstakse.' },
        { q: 'Kas restorani kinkekaart on ühe- või mitmeotstarbeline?', a: 'Kui sellega saab osta nii toitu (13,5 %) kui ka alkoholi (25,5 %), on see mitmeotstarbeline. Kindlale roale või menüüle ilma alkoholita mõeldud kaart on üheotstarbeline.' },
        { q: 'Mida teha aegunud kasutamata kaartidega?', a: 'Kanda allesjäänud ettemaks tuluks, kui ettevõte ei võlgne kliendile enam midagi. Mitmeotstarbeliselt vautšerilt siis maksu ei tasuta; üheotstarbelise maks on tasutud juba müümisel.' },
      ],
    },
    uk: {
      title: 'Я продаю клієнтам подарункові картки — коли записувати продаж і коли платити з нього ALV?',
      description: 'Подарункові картки ресторану чи салону: одноцільовий і багатоцільовий ваучер, коли платити ALV, аванс до використання та невикористані картки.',
      lead: 'Гроші за подарункову картку спочатку записують як отриманий аванс, а продажем вони стають, коли картку використовують (або доходом, коли вона спливла). ALV залежить від виду картки: якщо нею можна купити у Фінляндії лише товари й послуги з однією ставкою ALV, податок платять уже під час продажу картки, інакше — лише коли нею розраховуються.',
      body: [
        { t: 'h2', x: 'Два види карток: одноцільова й багатоцільова' },
        { t: 'p', x: 'Подарункова картка, яку фірма зобов’язана прийняти в оплату своїх товарів чи послуг, за законом про ALV — ваучер (arvoseteli, AVL 18 e §). Одноцільовий ваучер (yksikäyttöarvoseteli) — той, за яким уже під час випуску відомі сума ALV і країна продажу. Усі інші — багатоцільові (monikäyttöarvoseteli). Податкова адміністрація (Vero) прямо пише: подарункова картка, якою можна купити товари чи послуги з різними ставками ALV, — багатоцільова.' },
        { t: 'ul', items: [
          'картка салону, на яку можна отримати лише стрижку й купити засоби для волосся (усе 25,5 %), — як правило, одноцільова;',
          'картка ресторану на конкретну страву чи меню без алкоголю — одноцільова (ресторанне харчування 13,5 %);',
          'картка ресторану на суму, яку можна витратити і на їжу (13,5 %), і на вино чи пиво (25,5 %), — багатоцільова.',
        ] },
        { t: 'h2', x: 'Коли платиться ALV' },
        { t: 'p', x: 'За одноцільовою карткою отримані гроші прирівнюються до авансу: ALV платять у тому податковому періоді, коли гроші отримано, за ставкою тих товарів чи послуг, на які випущено картку. Коли клієнт потім приходить із карткою, це не новий продаж, і вдруге ALV не платять; доплату понад картку оподатковують як звичайно. З продажу багатоцільової картки ALV не платять узагалі. Податок виникає лише тоді, коли карткою розраховуються, — за ставками того, що клієнт фактично купив, у періоді цієї покупки. Якщо багатоцільову картку так і не використали, ALV з неї не платять, навіть якщо гроші залишаються у фірми.' },
        { t: 'note', x: 'Ставка визначається моментом, коли виникає обов’язок сплатити податок. Багатоцільову картку, продану у 2025 році й використану у 2026-му, оподатковують за ставками 2026 року — наприклад, ресторанне харчування за 13,5 %, а не за 14 %.' },
        { t: 'h2', x: 'Як записати в бухгалтерії' },
        { t: 'p', x: 'Закон про бухгалтерський облік пов’язує дохід із передачею товару чи послуги (suoriteperuste, KPL 2:3 §). Поки картку не використано, фірма винна клієнтові товар чи послугу, тому отримані гроші — це зобов’язання «отримані аванси» (saadut ennakot), а не виручка.' },
        { t: 'ul', items: [
          'одноцільова картка: під час продажу — банк у дебет, у кредит отриманий аванс без податку та ALV до сплати; під час використання — аванс переносять у виручку, без нового ALV;',
          'багатоцільова картка: під час продажу — уся сума в отриманий аванс, без ALV; під час використання — аванс переносять у виручку за ставками купленого, ALV нараховують у цей момент;',
          'картка спливла і фірма клієнтові більше нічого не винна — залишок авансу переносять у доходи; з багатоцільової картки ALV при цьому не нараховують.',
        ] },
        { t: 'note', x: 'Протягом року продажі можна записувати й за надходженням грошей (maksuperuste, KPL 2:3 §), але під час складання tilinpäätös такі записи приводять до suoriteperuste; не виправляти можна лише дрібні записи, якщо їхній загальний вплив несуттєвий (KPL 3:4 §). Невикористані картки на кінець року — це аванс, а не виручка. Toiminimi зобов’язаний складати tilinpäätös, лише якщо перевищує межі розміру мікропідприємства (KPL 1:1 a §). Правила ALV однакові для toiminimi та Oy.' },
        { t: 'h2', x: 'Приклад' },
        { t: 'p', x: 'Салон продає подарункову картку на 100 € лише на свої послуги й засоби для волосся (25,5 %). Це одноцільова картка: під час продажу 79,68 € — аванс, 20,32 € — ALV за період продажу. Коли клієнт стрижеться за карткою, 79,68 € переносять у виручку, нового ALV немає. Ресторан продає картку на 50 €, яку можна витратити на їжу й напої, зокрема алкоголь. Під час продажу 50 € — аванс без ALV. Клієнт їсть на 40 € і замовляє келих вина за 10 €: їжа — 35,24 € виручки і 4,76 € ALV (13,5 %), вино — 7,97 € виручки і 2,03 € ALV (25,5 %), у періоді вечері. Якби картка спливла невикористаною, 50 € перейшли б у доходи без ALV.' },
        { t: 'h2', x: 'Часті помилки' },
        { t: 'ul', items: [
          'записати всю картку ресторану одразу як продаж з ALV 25,5 % — податок сплачено зарано й за неправильною ставкою;',
          'не сплатити ALV під час продажу одноцільової картки й нарахувати його лише під час використання;',
          'нарахувати ALV вдруге, коли клієнт розраховується одноцільовою карткою;',
          'тримати прострочені картки в авансах роками або нарахувати ALV з невикористаної багатоцільової картки;',
          'не враховувати, що ставка ALV залежить від моменту виникнення податку, а не від дати продажу багатоцільової картки.',
        ] },
        { t: 'links', items: [
          { label: 'Vero: Arvoseteleiden arvonlisäverotuksesta', href: SRC.vouchers },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 15, 18 e, 18 f, 84 ja 85 §', href: SRC.avl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1 luku 1 a §, 2 luku 3 § ja 3 luku 4 §', href: SRC.kpl },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, одноцільова у вас картка чи багатоцільова і як записати невикористані картки — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Чи треба платити ALV, коли я продаю подарункову картку?', a: 'Лише якщо картка одноцільова: нею можна купити у Фінляндії лише товари й послуги з однією ставкою ALV. З багатоцільової картки ALV платять, коли нею розраховуються.' },
        { q: 'Подарункова картка ресторану — одноцільова чи багатоцільова?', a: 'Якщо нею можна купити і їжу (13,5 %), і алкоголь (25,5 %), вона багатоцільова. Картка на конкретну страву чи меню без алкоголю — одноцільова.' },
        { q: 'Що робити з простроченими невикористаними картками?', a: 'Перенести залишок авансу в доходи, коли фірма клієнтові більше нічого не винна. З багатоцільової картки ALV тоді не платять; з одноцільової його вже сплачено під час продажу.' },
      ],
    },
  },
};
