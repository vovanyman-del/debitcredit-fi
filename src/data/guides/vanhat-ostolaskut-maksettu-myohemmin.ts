import type { Guide } from './types';

// Q&A page: "I have supplier invoices from earlier this year and some even older; I didn't pay them at the time, I
// paid them all now. In which period do they go into the books?" Facts verified 2026-12-07, verbatim:
// - Kirjanpitolaki 1336/1997 (Finlex) 2 luku 3 §: "Menon kirjaamisperusteena on tuotannontekijän vastaanottaminen
//   ja tulon kirjaamisperusteena suoritteen luovuttaminen (suoriteperuste), jollei jäljempänä toisin säädetä.";
//   "Meno ja tulo saadaan kirjata perustuen myös veloitukseen (laskuperuste) tai maksuun (maksuperuste). Jos menot
//   ja tulot kirjataan maksuperusteen mukaan, on ostovelat ja myyntisaamiset voitava jatkuvasti selvittää."
// - KPL 3 luku 3 § 1 mom. 6 kohta: "tilikaudelle kuuluvien tuottojen ja kulujen huomioon ottaminen riippumatta
//   niihin perustuvien maksujen suorituspäivästä".
// - KPL 3 luku 4 §: "Vähäisiä kirjauksia, jotka on tehty laskuperusteisesti tai maksuperusteisesti, ei ole tarpeen
//   oikaista ja täydentää suoriteperusteen mukaisiksi ennen tilinpäätöksen laatimista, ellei niiden yhteisvaikutus
//   ole olennainen."
// - KPL 2 luku 7 § 2 mom.: "Tositteen, kirjanpidon tai muun kirjanpitoaineiston sisältöä ei saa muuttaa tai poistaa
//   tilinpäätöksen laatimisen jälkeen."
// - KPL 1 luku 1 a § 2 mom.: "Liiketapahtumista tulee tehdä merkinnät siten, että kirjanpitovelvollinen voi
//   jatkuvasti selvittää ostovelkojen ja myyntisaamisten määrän ja kirjanpidosta voidaan saada tarvittavat tiedot
//   verovelvollisuuden täyttämiseksi. Sen estämättä, mitä tämän luvun 2 §:ssä säädetään, ammatin- ja
//   liikkeenharjoittaja ei ole velvollinen pitämään kahdenkertaista kirjanpitoa, mikäli ..."
// - Arvonlisäverolaki 1501/1993 (Finlex) 141 § 1 kohta: deductions are allocated to the calendar month during which
//   "ostettu tavara tai palvelu on vastaanotettu"; 142 §: "Tilikauden aikana saadaan tilikaudelle 141 §:n 1 kohdan
//   mukaan kuuluva vähennys kohdistaa sille kalenterikuukaudelle, jonka aikana vähennykseen oikeutettua on
//   toimitetusta tavarasta tai suoritetusta palvelusta veloitettu. Jos veloitusta ei käytetä, vähennys saadaan
//   kohdistaa sille kalenterikuukaudelle, jonka aikana ostohinta tai sen osa on maksettu." / "Tilikauden päättyessä
//   veloittamatta tai, jos veloitusta ei käytetä, maksamatta olevista 1 momentissa tarkoitetuista ostoista vähennys
//   kohdistetaan tilikauden viimeiselle kalenterikuukaudelle."
// - AVL 137 § 1 mom. (448/2024, in force 1.1.2025): "Verovelvollinen, jonka kalenterivuoden liikevaihto on enintään
//   500 000 euroa ... saa kohdistaa myynnistä suoritettavan veron ... sille kalenterikuukaudelle, jonka aikana
//   myyntihinta tai sen osa on kertynyt."; 143 § 1 mom.: "Myynnistä suoritettavan veron kohdistamiseen 137 §:ää
//   soveltavan verovelvollisen on kohdistettava vähennys 141 §:n 1 kohdassa tarkoitetuissa tilanteissa sille
//   kalenterikuukaudelle, jonka aikana ostohinta tai sen osa on maksettu".
// - Vero, Pienyrityksen maksuperusteinen alv (updated 29.5.2026): "Yritykset, joiden kalenterivuoden liikevaihto on
//   enintään 500 000 euroa, voivat tilittää arvonlisäveroa maksuperusteisesti."; the business allocates "ostoista
//   vähennettävän arvonlisäveron sille verokaudelle, jolloin se ... itse maksaa ostamansa tavaran tai palvelun";
//   the cash basis covers domestic sales and purchases only (not imports, exports, EU trade, reverse charge).
// - Laki oma-aloitteisten verojen verotusmenettelystä 768/2016 (Finlex) 25 §: "Verovelvollisen on korjattava
//   veroilmoituksessa oleva virhe antamalla kyseiseltä verokaudelta oikaisuilmoitus."; "Verovelvollisen on
//   korjattava veroilmoituksessa oleva virhe kolmen vuoden kuluessa 4 §:ssä tarkoitetusta ajankohdasta."; 4 §: time
//   limits run "sitä kalenterivuotta seuraavan vuoden alusta, johon kuuluvalta asianomaisen veron verokaudelta vero
//   olisi tullut ilmoittaa ja maksaa" (non-calendar financial year with monthly periods: from the start of the year
//   following the end of the financial year).
// - Vero, Arvonlisäveron ilmoitus- ja maksuohjeet (updated 27.11.2026): replacement return for the period with the
//   error ("Korvaava ilmoitus korvaa aiemman ilmoituksen kokonaan"), OmaVero: choose the period and "Korjaa";
//   "Jos veron määrä muuttuu enintään 500 euroa, voit korjata virheen myös toisella tavalla" (in the return whose
//   due date comes next); "Virhe pitää korjata 3 vuoden kuluessa siitä tilikaudesta tai verovuodesta, jonka verosta
//   on kyse."
// - Elinkeinoverolaki 360/1968 (Finlex) 22 §: "Meno on sen verovuoden kulua, jonka aikana sen
//   suorittamisvelvollisuus on syntynyt, jollei jäljempänä muuta säädetä. Vähäiset menoerät saadaan kuitenkin lukea
//   sen verovuoden kuluksi, jona niiden maksu on tapahtunut."
// - Laki verotusmenettelystä 1558/1995 (Finlex) 64 §: "Oikaisuvaatimus on tehtävä kolmen vuoden kuluessa verovuoden
//   päättymistä seuraavan vuoden alusta."
// - Vero, Osakeyhtiö: muutoksenhaku (updated 14.4.2026): "Verotuksen päättymiseen asti veroilmoitusta voi korjata
//   antamalla uuden veroilmoituksen."; "Oikaisuvaatimuksen voi tehdä heti verotuksen päättymisen jälkeen.";
//   "Verovuoden 2023 verotusta koskeva oikaisuvaatimus on oltava Verohallinnossa viimeistään 31.12.2026."
// - Worked example (own arithmetic): 1 000 × 25,5 % = 255; 500 × 25,5 % = 127,50; 255 + 127,50 = 382,50;
//   1 000 + 500 = 1 500; tax year 2025 → 3 years from 1.1.2026 → 31.12.2028.
// - Not used (could not be verified on an official source): the KILA guidance on presenting prior-period expenses
//   in the open year's financial statements.
// - Revision 2026-12-07 (review): Vero, Pienyrityksen maksuperusteinen alv: "tilinpäätöksen laatimisvelvollisuudesta
//   vapautetut ... toiminimet voivat soveltaa maksuperustetta" (regardless of turnover) — now stated. AVL 142 § 2 mom.
//   restated as in the law (not yet invoiced, or if invoicing is not used not yet paid, at year end → last calendar
//   month of the financial year; an invoiced purchase stays in its invoice month). ≤ 500 € correction: Vero "tee
//   korjaus viimeistään sen verokauden ilmoituksella, jonka määräpäivä on seuraavana" — per tax period, not for
//   errors that do not change the tax (tax-free EU sales, reverse charge, 0 %). Example income tax: the 2025
//   taxation of a calendar-year oy ended by 31.10.2026, and a new return is possible only until taxation ends
//   (Osakeyhtiö muutoksenhaku quote above), so only oikaisuvaatimus remains (EVL 22 § minor-expense exception noted).
//   The 3-year VAT limit runs from the year following the financial year or year concerned. Financial statements
//   are «laadittu» (prepared); only the tax return is «annettu» (filed).
// Updated for 2027 (2026-12-24): worked example moved one year (own arithmetic): invoices October 2026 / March
//   2027, paid November 2027; taxation of 2026 for a calendar-year oy ends by 31.10.2027; tax year 2026 →
//   3 years from 1.1.2027 → 31.12.2029.
const VERO = 'https://www.vero.fi';

const SRC = {
  kpl: 'https://www.finlex.fi/fi/lainsaadanto/1997/1336',
  avl: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
  evl: 'https://www.finlex.fi/fi/lainsaadanto/1968/360',
  ovml: 'https://www.finlex.fi/fi/lainsaadanto/2016/768',
  vml: 'https://www.finlex.fi/fi/lainsaadanto/1995/1558',
  cashVat: `${VERO}/yritykset-ja-yhteisot/verot-ja-maksut/arvonlisaverotus/pienyrityksen-maksuperusteinen-alv/`,
  vatFiling: `${VERO}/yritykset-ja-yhteisot/verot-ja-maksut/arvonlisaverotus/ilmoitus-ja-maksuohjeet/`,
  appeal: `${VERO}/yritykset-ja-yhteisot/verot-ja-maksut/osakeyhtio-ja-osuuskunta/veroilmoitus/muutoksenhaku/`,
};

export const vanhatOstolaskutMaksettuMyohemmin: Guide = {
  slug: 'vanhat-ostolaskut-maksettu-myohemmin',
  datePublished: '2026-12-10',
  dateModified: '2027-01-01',
  content: {
    ru: {
      title: 'Счета поставщиков за этот год и даже за прошлый я оплатил только сейчас. В какой период они идут в бухгалтерию?',
      description: 'Старые счета поставщиков оплачены поздно: к какому периоду относится расход, когда вычитать ALV и как исправить уже поданную декларацию ALV или налога.',
      lead: 'В бухгалтерии расход относится к тому финансовому году, когда получен товар или услуга, а не к дню оплаты: по оплате можно записывать только в течение года. Счета этого года остаются расходами этого года, а счета уже закрытого года касаются налога на прибыль и ALV того года; только при кассовом методе ALV вычет делается сейчас, в месяце оплаты.',
      body: [
        { t: 'h2', x: 'Бухгалтерия: день оплаты не решает' },
        { t: 'p', x: 'По закону о бухгалтерском учёте расход записывается по получению товара или услуги (KPL 2:3 §). Тот же параграф разрешает в течение года записывать расходы по счёту или по оплате, если долги поставщикам можно в любой момент выяснить. Но в финансовой отчётности расходы года учитываются независимо от дня оплаты (KPL 3:3 § 1 mom. 6 kohta): неоплаченные счета показываются как долг поставщикам. Не исправлять можно только мелкие записи по оплате, если вместе они несущественны (KPL 3:4 §).' },
        { t: 'p', x: 'Значит, счета этого года — расходы этого финансового года, оплачены ли они в марте или в ноябре. Разница лишь в том, какой датой расход записан.' },
        { t: 'h2', x: 'Счета прошлого года' },
        { t: 'p', x: 'Если отчётность за прошлый год ещё не составлена, счёт записывается в прошлый год как долг поставщику. Если она уже составлена, бухгалтерию того года менять нельзя (KPL 2:7 §), и счёт записывается в текущий открытый год. Для налогов расход всё равно относится к своему году — об этом ниже. Toiminimi с одинарной (простой) бухгалтерией (KPL 1:1 a §) обычно записывает по оплатам, но и он обязан всегда знать сумму неоплаченных счетов поставщиков.' },
        { t: 'h2', x: 'ALV: какой метод у фирмы' },
        { t: 'p', x: 'Обычно ALV с покупки вычитается в декларации за месяц, когда товар или услуга получены; в течение финансового года вычет можно отнести к месяцу счёта (а если счета не используются — к месяцу оплаты). Покупки, по которым на конец финансового года ещё не выставлен счёт (или, если счета не используются, которые ещё не оплачены), относятся к последнему месяцу финансового года; покупка со счётом вычитается в месяце счёта (AVL 141–142 §). Забытый вычет исправляется заменяющей декларацией (korvaava ilmoitus) в OmaVero за тот период, к которому он относится. Если налог за период меняется не больше чем на 500 €, исправление можно сделать и в обычной декларации — не позже той, срок подачи которой наступает следующим после обнаружения ошибки; это не касается ошибок, не меняющих сумму налога (необлагаемые продажи в ЕС, обратное начисление, 0 %). Срок — 3 года с начала года, следующего за финансовым или календарным годом, о налоге которого речь.' },
        { t: 'p', x: 'При кассовом методе ALV (оборот за календарный год не больше 500 000 €, AVL 137 §) налог с покупок вычитается в декларации за месяц оплаты (AVL 143 §). Toiminimi, освобождённый от обязанности составлять финансовую отчётность, может применять кассовый метод независимо от оборота. Тогда ALV и по старым счетам вычитается сейчас, а прежние декларации не исправляются. Кассовый метод действует только для торговли внутри Финляндии. И он не меняет бухгалтерию: в отчётности расходы по-прежнему относятся к году получения.' },
        { t: 'h2', x: 'Налог на прибыль' },
        { t: 'p', x: 'По закону о налогообложении предпринимательского дохода расход относится к тому налоговому году, когда возникла обязанность его оплатить (EVL 22 §); только мелкие расходы можно вычесть в год оплаты. Существенный счёт прошлого года вычитается в налогообложении прошлого года. Если декларация уже подана, до окончания налогообложения можно подать новую декларацию, после — требование об исправлении (oikaisuvaatimus) в течение 3 лет с начала года, следующего за налоговым (VML 64 §). Дважды один расход не вычитается, даже если он виден в бухгалтерии открытого года.' },
        { t: 'h2', x: 'Пример' },
        { t: 'p', x: 'Фирма, у которой финансовый год совпадает с календарным, в ноябре 2027 года оплачивает два счёта: за март 2027 года на 1 255 € (1 000 € + ALV 25,5 % 255 €) и за октябрь 2026 года на 627,50 € (500 € + ALV 127,50 €). Отчётность за 2026 год уже составлена, а налоговая декларация подана.' },
        { t: 'ul', items: [
          'Бухгалтерия: оба счёта идут в бухгалтерию 2027 года — 1 500 € расходов и 382,50 € ALV.',
          'Налог на прибыль: 1 000 € вычитается за 2027 год, 500 € относятся к 2026 году — налогообложение 2026 года к тому времени уже закончилось (31.10.2027), поэтому остаётся oikaisuvaatimus не позже 31.12.2029, если сумма не считается мелкой (EVL 22 §).',
          'Обычный ALV: 255 € относятся к марту 2027 года, 127,50 € — к октябрю 2026 года. Каждое изменение меньше 500 €, поэтому их можно исправить не позже декларации, срок подачи которой наступает следующим; иначе — заменяющая декларация за каждый период.',
          'Кассовый ALV: все 382,50 € вычитаются в декларации за ноябрь 2027 года.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a §, 2:3 §, 2:7 §, 3:3 § ja 3:4 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 137 ja 141–143 §', href: SRC.avl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 22 §', href: SRC.evl },
          { label: 'Finlex: Laki oma-aloitteisten verojen verotusmenettelystä 768/2016, 4 ja 25 §', href: SRC.ovml },
          { label: 'Finlex: Laki verotusmenettelystä 1558/1995, 64 §', href: SRC.vml },
          { label: 'Vero: Pienyrityksen maksuperusteinen alv', href: SRC.cashVat },
          { label: 'Vero: Arvonlisäveron ilmoitus- ja maksuohjeet (korjaaminen)', href: SRC.vatFiling },
          { label: 'Vero: Osakeyhtiön muutoksenhaku', href: SRC.appeal },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, в какой период записать поздно оплаченный счёт и как исправить декларацию ALV — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Можно ли записать старый счёт в расходы датой оплаты?', a: 'Счёт текущего финансового года в течение года — да, но в отчётности расход относится к периоду получения. Счёт закрытого года для налога вычитается как расход того года.' },
        { q: 'Нужно ли исправлять старые декларации ALV?', a: 'При обычном методе — да: заменяющая декларация за тот период или, если налог за период меняется не больше чем на 500 €, исправление не позже ближайшей по сроку декларации. При кассовом методе — нет: вычет делается за месяц оплаты.' },
        { q: 'Сколько времени есть на исправление?', a: 'И для ALV, и для налога на прибыль — 3 года с начала года, следующего за годом, о котором речь. Для 2026 года — до 31.12.2029.' },
      ],
    },
    fi: {
      title: 'Maksoin vasta nyt tämän vuoden ja vanhempiakin ostolaskuja. Mille kaudelle ne kirjataan?',
      description: 'Vanhat ostolaskut maksettu vasta nyt: mille tilikaudelle kulu kuuluu, milloin alv vähennetään ja miten jo annettu alv- tai veroilmoitus korjataan.',
      lead: 'Kirjanpidossa kulu kuuluu sille tilikaudelle, jonka aikana tavara tai palvelu vastaanotettiin, eikä maksupäivä ratkaise – maksun mukaan saa kirjata vain tilikauden aikana. Tämän vuoden laskut ovat siis tämän vuoden kuluja, mutta päättyneen vuoden laskut koskevat sen vuoden tuloveroa ja arvonlisäveroa; vain maksuperusteisessa alv:ssä vähennys tehdään nyt, maksukuukaudelta.',
      body: [
        { t: 'h2', x: 'Kirjanpito: maksupäivä ei ratkaise' },
        { t: 'p', x: 'Kirjanpitolain mukaan menon kirjaamisperuste on tuotannontekijän vastaanottaminen (KPL 2:3 §). Saman pykälän mukaan menon saa tilikauden aikana kirjata myös laskun tai maksun perusteella, kunhan ostovelat voidaan jatkuvasti selvittää. Tilinpäätöksessä tilikaudelle kuuluvat kulut otetaan kuitenkin huomioon maksupäivästä riippumatta (KPL 3:3 §:n 1 mom. 6 kohta): maksamattomat laskut kirjataan ostovelaksi. Vain vähäisiä maksuperusteisia kirjauksia ei tarvitse oikaista, ellei niiden yhteisvaikutus ole olennainen (KPL 3:4 §).' },
        { t: 'p', x: 'Tämän vuoden laskut ovat siis tämän tilikauden kuluja, maksoitpa ne maaliskuussa tai marraskuussa. Ero näkyy vain siinä, minkä päivän kirjauksena kulu on kirjanpidossa.' },
        { t: 'h2', x: 'Edellisen vuoden laskut' },
        { t: 'p', x: 'Jos edellisen tilikauden tilinpäätöstä ei ole vielä laadittu, lasku kirjataan vielä sille tilikaudelle ostovelaksi. Jos tilinpäätös on jo laadittu, sen kirjanpitoa ei saa enää muuttaa (KPL 2:7 §), joten lasku kirjataan avoimelle tilikaudelle. Verotuksessa kulu kuuluu silti omalle vuodelleen – siitä alempana. Yhdenkertaista kirjanpitoa pitävä toiminimi (KPL 1:1 a §) kirjaa yleensä maksujen mukaan, mutta senkin on voitava jatkuvasti selvittää ostovelkojen määrä.' },
        { t: 'h2', x: 'Arvonlisävero: kumpaa menettelyä yritys käyttää' },
        { t: 'p', x: 'Tavallisesti ostojen arvonlisävero vähennetään sen kuukauden ilmoituksella, jonka aikana tavara tai palvelu vastaanotettiin; tilikauden aikana vähennyksen saa kohdistaa laskun kuukaudelle (tai, jos laskua ei käytetä, maksukuukaudelle). Ostot, joita ei tilikauden päättyessä ole vielä laskutettu – tai, jos laskuperustetta ei käytetä, joita ei ole vielä maksettu – kohdistetaan tilikauden viimeiselle kalenterikuukaudelle; laskutettu osto vähennetään laskun kuukaudelta (AVL 141–142 §). Unohtunut vähennys korjataan antamalla OmaVerossa korvaava ilmoitus sille verokaudelle, jota virhe koskee. Jos veron määrä muuttuu verokaudella enintään 500 euroa, korjauksen voi tehdä myös viimeistään sillä ilmoituksella, jonka määräpäivä on ensimmäisenä virheen huomaamisen jälkeen; tämä ei koske virheitä, jotka eivät vaikuta veron määrään (veroton EU-myynti, käännetty verovelvollisuus, 0 %). Määräaika on 3 vuotta sen vuoden alusta, joka seuraa tilikautta tai vuotta, jonka verosta on kyse.' },
        { t: 'p', x: 'Maksuperusteisessa arvonlisäverotuksessa (kalenterivuoden liikevaihto enintään 500 000 €, AVL 137 §) ostojen vero vähennetään sen kuukauden ilmoituksella, jonka aikana lasku maksetaan (AVL 143 §). Tilinpäätöksen laatimisvelvollisuudesta vapautettu toiminimi voi käyttää maksuperustetta liikevaihdosta riippumatta. Silloin vanhojenkin laskujen alv vähennetään nyt, eikä aiempia ilmoituksia korjata. Maksuperuste koskee vain kotimaan kauppaa. Se ei myöskään muuta kirjanpitoa: tilinpäätöksessä kulut kuuluvat edelleen vastaanottokaudelle.' },
        { t: 'h2', x: 'Tulovero' },
        { t: 'p', x: 'Elinkeinoverolain mukaan meno on sen verovuoden kulua, jonka aikana sen suorittamisvelvollisuus on syntynyt (EVL 22 §); vain vähäiset menoerät saa lukea maksuvuoden kuluksi. Edellisen vuoden olennainen lasku vähennetään siis edellisen vuoden verotuksessa. Jos sen veroilmoitus on jo annettu, ilmoitusta voi korjata uudella veroilmoituksella verotuksen päättymiseen asti, ja sen jälkeen tehdään oikaisuvaatimus 3 vuoden kuluessa verovuoden päättymistä seuraavan vuoden alusta (VML 64 §). Samaa kulua ei vähennetä kahteen kertaan, vaikka se näkyy avoimen vuoden kirjanpidossa.' },
        { t: 'h2', x: 'Esimerkki' },
        { t: 'p', x: 'Kalenterivuoden tilikautta noudattava yritys maksaa marraskuussa 2027 kaksi laskua: maaliskuun 2027 laskun 1 255 € (1 000 € + alv 25,5 % 255 €) ja lokakuun 2026 laskun 627,50 € (500 € + alv 127,50 €). Vuoden 2026 tilinpäätös on jo laadittu ja veroilmoitus annettu.' },
        { t: 'ul', items: [
          'Kirjanpito: molemmat laskut kirjataan vuoden 2027 kirjanpitoon, yhteensä 1 500 € kuluja ja 382,50 € arvonlisäveroa.',
          'Tulovero: 1 000 € vähennetään vuoden 2027 verotuksessa, 500 € kuuluu vuodelle 2026 – vuoden 2026 verotus on tuolloin jo päättynyt (31.10.2027), joten jäljellä on oikaisuvaatimus viimeistään 31.12.2029, ellei meno ole vähäinen (EVL 22 §).',
          'Tavallinen alv: 255 € kuuluu maaliskuulle 2027 ja 127,50 € lokakuulle 2026. Kumpikin muutos jää alle 500 €:n, joten ne voi korjata myös viimeistään seuraavana määräpäivänä annettavalla ilmoituksella; muuten korvaava ilmoitus kummallekin kaudelle.',
          'Maksuperusteinen alv: koko 382,50 € vähennetään marraskuun 2027 ilmoituksella.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a §, 2:3 §, 2:7 §, 3:3 § ja 3:4 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 137 ja 141–143 §', href: SRC.avl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 22 §', href: SRC.evl },
          { label: 'Finlex: Laki oma-aloitteisten verojen verotusmenettelystä 768/2016, 4 ja 25 §', href: SRC.ovml },
          { label: 'Finlex: Laki verotusmenettelystä 1558/1995, 64 §', href: SRC.vml },
          { label: 'Vero: Pienyrityksen maksuperusteinen alv', href: SRC.cashVat },
          { label: 'Vero: Arvonlisäveron ilmoitus- ja maksuohjeet (korjaaminen)', href: SRC.vatFiling },
          { label: 'Vero: Osakeyhtiön muutoksenhaku', href: SRC.appeal },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten mille kaudelle myöhään maksettu lasku kirjataan ja miten alv-ilmoitus korjataan, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Voinko kirjata vanhan laskun kuluksi maksupäivänä?', a: 'Avoimen tilikauden laskun voi tilikauden aikana kirjata maksun perusteella, mutta tilinpäätöksessä kulu kuuluu vastaanottokaudelle. Päättyneen vuoden lasku vähennetään verotuksessa sen vuoden kuluna.' },
        { q: 'Pitääkö vanhat alv-ilmoitukset korjata?', a: 'Tavallisessa menettelyssä kyllä: korvaava ilmoitus kyseiselle kaudelle tai, jos vero muuttuu verokaudella enintään 500 euroa, korjaus viimeistään seuraavana määräpäivänä annettavalla ilmoituksella. Maksuperusteisessa alv:ssä ei: vähennys tehdään maksukuukaudelta.' },
        { q: 'Kuinka kauan korjaus on mahdollista?', a: 'Sekä alv:n että tuloveron korjaukseen on 3 vuotta kyseistä vuotta seuraavan vuoden alusta. Vuoden 2026 osalta 31.12.2029 asti.' },
      ],
    },
    en: {
      title: 'I only now paid supplier invoices from earlier this year, and some even older. Which period do they go into?',
      description: 'Old supplier invoices paid late in Finland: which financial year the expense belongs to, when to deduct VAT and how to correct a VAT or tax return.',
      lead: 'In the books an expense belongs to the financial year in which the goods or service were received, not to the payment date — recording by payment is allowed only during the year. This year’s invoices are this year’s expenses, but invoices from a closed year affect that year’s income tax and VAT; only under cash-based VAT is the deduction made now, in the month of payment.',
      body: [
        { t: 'h2', x: 'Bookkeeping: the payment date does not decide' },
        { t: 'p', x: 'Under the Accounting Act an expense is recorded when the goods or service are received (KPL 2:3 §). The same section allows expenses to be recorded during the year by invoice or by payment, as long as trade payables can be established at any time. In the financial statements, however, the year’s expenses are taken into account regardless of the payment date (KPL chapter 3, section 3, subsection 1, paragraph 6): unpaid invoices are shown as trade payables. Only minor payment-based entries need not be adjusted, unless together they are material (KPL 3:4 §).' },
        { t: 'p', x: 'So this year’s invoices are expenses of this financial year, whether you paid them in March or in November. The only difference is the date under which the expense is recorded.' },
        { t: 'h2', x: 'Invoices from last year' },
        { t: 'p', x: 'If last year’s financial statements have not been prepared yet, the invoice is still recorded in last year as a trade payable. If they have been prepared, that year’s books may no longer be changed (KPL 2:7 §), so the invoice is recorded in the open financial year. For tax, the expense still belongs to its own year — see below. A sole trader (toiminimi) keeping single-entry books (KPL 1:1 a §) usually records by payment, but must also be able to establish their unpaid supplier invoices at any time.' },
        { t: 'h2', x: 'VAT: which method does the company use?' },
        { t: 'p', x: 'Normally VAT on a purchase is deducted in the return for the month in which the goods or service were received; during the financial year the deduction may be allocated to the invoice month (or, if invoices are not used, the payment month). Purchases not yet invoiced at the end of the financial year — or, if the invoice basis is not used, not yet paid — go to the last calendar month of the financial year; an invoiced purchase is deducted in its invoice month (AVL 141–142 §). A missed deduction is corrected with a replacement return (korvaava ilmoitus) in OmaVero for the period it belongs to. If the tax for a period changes by no more than €500, the correction can also be made no later than in the return whose due date comes next after the error is found; this does not apply to errors that do not change the amount of tax (tax-free EU sales, reverse charge, 0%). The time limit is 3 years from the start of the year following the financial year or year concerned.' },
        { t: 'p', x: 'Under cash-based VAT (calendar-year turnover up to €500,000, AVL 137 §), VAT on purchases is deducted in the return for the month in which the invoice is paid (AVL 143 §). A toiminimi exempt from preparing financial statements can use the cash basis regardless of turnover. The VAT on old invoices is then deducted now, and earlier returns are not corrected. The cash basis covers domestic trade only. Nor does it change the books: in the financial statements the expenses still belong to the period of receipt.' },
        { t: 'h2', x: 'Income tax' },
        { t: 'p', x: 'Under the Business Income Tax Act an expense belongs to the tax year in which the obligation to pay it arose (EVL 22 §); only minor expenses may be deducted in the year of payment. A material invoice from last year is therefore deducted in last year’s taxation. If that tax return has been filed, it can be corrected with a new return until the tax assessment is completed; after that, a request for rectification (oikaisuvaatimus) is filed within 3 years from the start of the year following the tax year (VML 64 §). The same expense is not deducted twice, even though it appears in the open year’s books.' },
        { t: 'h2', x: 'Example' },
        { t: 'p', x: 'A company with a calendar financial year pays two invoices in November 2027: one from March 2027 for €1,255 (€1,000 + 25.5% VAT €255) and one from October 2026 for €627.50 (€500 + VAT €127.50). The 2026 financial statements have already been prepared and the tax return filed.' },
        { t: 'ul', items: [
          'Bookkeeping: both invoices go into the 2027 books — €1,500 of expenses and €382.50 of VAT.',
          'Income tax: €1,000 is deducted for 2027; €500 belongs to 2026 — the 2026 taxation has by then ended (31 October 2027), so what remains is an oikaisuvaatimus by 31 December 2029, unless the amount is minor (EVL 22 §).',
          'Ordinary VAT: €255 belongs to March 2027 and €127.50 to October 2026. Each change is under €500, so both can be corrected at the latest in the return whose due date comes next; otherwise a replacement return for each period.',
          'Cash-based VAT: the full €382.50 is deducted in the November 2027 return.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Accounting Act 1336/1997, 1:1 a, 2:3, 2:7, 3:3 and 3:4 (in Finnish)', href: SRC.kpl },
          { label: 'Finlex: VAT Act 1501/1993, sections 137 and 141–143 (in Finnish)', href: SRC.avl },
          { label: 'Finlex: Business Income Tax Act 360/1968, section 22 (in Finnish)', href: SRC.evl },
          { label: 'Finlex: Act on the Assessment Procedure for Self-Assessed Taxes 768/2016, sections 4 and 25 (in Finnish)', href: SRC.ovml },
          { label: 'Finlex: Act on Assessment Procedure 1558/1995, section 64 (in Finnish)', href: SRC.vml },
          { label: 'Vero: Pienyrityksen maksuperusteinen alv', href: SRC.cashVat },
          { label: 'Vero: Arvonlisäveron ilmoitus- ja maksuohjeet (korjaaminen)', href: SRC.vatFiling },
          { label: 'Vero: Osakeyhtiön muutoksenhaku', href: SRC.appeal },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as which period a late-paid invoice belongs to and how to correct a VAT return, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'Can I record an old invoice as an expense on the payment date?', a: 'For an invoice from the open financial year, yes, during the year — but in the financial statements the expense belongs to the period of receipt. An invoice from a closed year is deducted for tax as an expense of that year.' },
        { q: 'Do I have to correct old VAT returns?', a: 'Under the ordinary method, yes: a replacement return for that period or, if the tax for a period changes by no more than €500, a correction at the latest in the return due next. Under cash-based VAT, no: the deduction is made for the month of payment.' },
        { q: 'How long do I have to make the correction?', a: 'For both VAT and income tax, 3 years from the start of the year following the year concerned. For 2026, until 31 December 2029.' },
      ],
    },
    et: {
      title: 'Maksin alles nüüd selle aasta ja ka vanemaid ostuarveid. Millisesse perioodi need kirjendatakse?',
      description: 'Vanad ostuarved Soomes hilja makstud: millisesse majandusaastasse kulu kuulub, millal käibemaks maha arvata ja kuidas esitatud deklaratsiooni parandada.',
      lead: 'Raamatupidamises kuulub kulu sellesse majandusaastasse, mil kaup või teenus saadi, mitte maksepäeva järgi – maksete järgi võib kirjendada ainult aasta jooksul. Selle aasta arved on selle aasta kulud, kuid lõppenud aasta arved puudutavad tolle aasta tulumaksu ja käibemaksu (ALV); ainult kassapõhise käibemaksu korral tehakse mahaarvamine nüüd, maksekuu eest.',
      body: [
        { t: 'h2', x: 'Raamatupidamine: maksepäev ei otsusta' },
        { t: 'p', x: 'Soome raamatupidamisseaduse järgi kirjendatakse kulu kauba või teenuse saamise järgi (KPL 2:3 §). Sama paragrahv lubab aasta jooksul kirjendada kulusid ka arve või makse järgi, kui võlad tarnijatele on igal ajal kindlaks tehtavad. Aruandes võetakse majandusaasta kulud siiski arvesse maksepäevast sõltumata (KPL 3:3 § 1 mom. punkt 6): tasumata arved kajastatakse võlana tarnijatele. Parandamata võib jätta ainult väikesed maksepõhised kanded, kui need koos ei ole olulised (KPL 3:4 §).' },
        { t: 'p', x: 'Selle aasta arved on seega selle majandusaasta kulud, olgu need makstud märtsis või novembris. Erinevus on vaid selles, millise kuupäevaga kulu kirjendatakse.' },
        { t: 'h2', x: 'Eelmise aasta arved' },
        { t: 'p', x: 'Kui eelmise majandusaasta aruanne on veel koostamata, kirjendatakse arve veel eelmisse aastasse võlana tarnijale. Kui aruanne on juba koostatud, ei tohi tolle aasta raamatupidamist enam muuta (KPL 2:7 §) ja arve kirjendatakse avatud majandusaastasse. Maksustamises kuulub kulu ikkagi oma aastasse – sellest allpool. Lihtsat raamatupidamist (yhdenkertainen kirjanpito) pidav füüsilisest isikust ettevõtja (toiminimi, KPL 1:1 a §) kirjendab tavaliselt maksete järgi, kuid ka tema peab saama igal ajal teada tasumata ostuarvete summa.' },
        { t: 'h2', x: 'Käibemaks: millist meetodit ettevõte kasutab' },
        { t: 'p', x: 'Tavaliselt arvatakse ostu käibemaks maha selle kuu deklaratsioonis, mil kaup või teenus saadi; majandusaasta jooksul võib mahaarvamise kanda arve kuusse (või, kui arveid ei kasutata, maksekuusse). Ostud, mille kohta majandusaasta lõpuks pole veel arvet esitatud – või, kui arvepõhisust ei kasutata, mis on veel tasumata –, kantakse majandusaasta viimasesse kalendrikuusse; arvega ost arvatakse maha arve kuus (AVL 141–142 §). Unustatud mahaarvamine parandatakse OmaVeros asendava deklaratsiooniga (korvaava ilmoitus) selle perioodi eest, kuhu see kuulub. Kui maks muutub maksustamisperioodi kohta kuni 500 €, võib parandada ka hiljemalt selles deklaratsioonis, mille tähtpäev on pärast vea avastamist järgmisena; see ei kehti vigade kohta, mis maksusummat ei muuda (maksuvaba ELi-müük, pöördmaksustamine, 0%). Tähtaeg on 3 aastat asjaomasele majandusaastale või aastale järgneva aasta algusest.' },
        { t: 'p', x: 'Kassapõhise käibemaksu korral (kalendriaasta käive kuni 500 000 €, AVL 137 §) arvatakse ostude maks maha selle kuu deklaratsioonis, mil arve makstakse (AVL 143 §). Aruande koostamise kohustusest vabastatud toiminimi võib kasutada kassapõhisust käibest sõltumata. Siis arvatakse ka vanade arvete käibemaks maha nüüd ja varasemaid deklaratsioone ei parandata. Kassapõhisus kehtib ainult Soome-sisesele kaubandusele. Raamatupidamist see ei muuda: aruandes kuuluvad kulud endiselt saamise perioodi.' },
        { t: 'h2', x: 'Tulumaks' },
        { t: 'p', x: 'Soome ettevõtlustulu maksustamise seaduse järgi kuulub kulu sellesse maksuaastasse, mil tekkis kohustus see tasuda (EVL 22 §); ainult väikesed kulud võib maha arvata maksmise aastal. Eelmise aasta oluline arve arvatakse seega maha eelmise aasta maksustamises. Kui tolle aasta deklaratsioon on esitatud, võib seda kuni maksustamise lõpuni parandada uue deklaratsiooniga, pärast seda esitatakse parandusnõue (oikaisuvaatimus) 3 aasta jooksul maksuaastale järgneva aasta algusest (VML 64 §). Sama kulu kaks korda maha ei arvata, kuigi see on näha avatud aasta raamatupidamises.' },
        { t: 'h2', x: 'Näide' },
        { t: 'p', x: 'Kalendriaastaga majandusaastat pidav ettevõte maksab novembris 2027 kaks arvet: 2027. aasta märtsi arve 1 255 € (1 000 € + käibemaks 25,5% 255 €) ja 2026. aasta oktoobri arve 627,50 € (500 € + käibemaks 127,50 €). 2026. aasta aruanne on juba koostatud ja tulumaksudeklaratsioon esitatud.' },
        { t: 'ul', items: [
          'Raamatupidamine: mõlemad arved lähevad 2027. aasta raamatupidamisse – 1 500 € kulusid ja 382,50 € käibemaksu.',
          'Tulumaks: 1 000 € arvatakse maha 2027. aasta eest, 500 € kuulub 2026. aastasse – 2026. aasta maksustamine on selleks ajaks juba lõppenud (31.10.2027), seega jääb üle oikaisuvaatimus hiljemalt 31.12.2029, kui summa ei ole väike (EVL 22 §).',
          'Tavaline käibemaks: 255 € kuulub 2027. aasta märtsi ja 127,50 € 2026. aasta oktoobri perioodi. Kumbki muudatus on alla 500 €, seega võib need parandada hiljemalt järgmisena tähtpäevaga deklaratsioonis; muidu asendav deklaratsioon kummagi perioodi eest.',
          'Kassapõhine käibemaks: kogu 382,50 € arvatakse maha 2027. aasta novembri deklaratsioonis.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a §, 2:3 §, 2:7 §, 3:3 § ja 3:4 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 137 ja 141–143 §', href: SRC.avl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 22 §', href: SRC.evl },
          { label: 'Finlex: Laki oma-aloitteisten verojen verotusmenettelystä 768/2016, 4 ja 25 §', href: SRC.ovml },
          { label: 'Finlex: Laki verotusmenettelystä 1558/1995, 64 §', href: SRC.vml },
          { label: 'Vero: Pienyrityksen maksuperusteinen alv', href: SRC.cashVat },
          { label: 'Vero: Arvonlisäveron ilmoitus- ja maksuohjeet (korjaaminen)', href: SRC.vatFiling },
          { label: 'Vero: Osakeyhtiön muutoksenhaku', href: SRC.appeal },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks millisesse perioodi hilja makstud arve kirjendada ja kuidas käibemaksudeklaratsiooni parandada, sisalduvad teenuses lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kas vana arve võib kirjendada kuluks maksepäevaga?', a: 'Avatud majandusaasta arve puhul aasta jooksul jah, kuid aruandes kuulub kulu saamise perioodi. Lõppenud aasta arve arvatakse maksustamises maha tolle aasta kuluna.' },
        { q: 'Kas vanu käibemaksudeklaratsioone tuleb parandada?', a: 'Tavalise meetodi korral jah: asendav deklaratsioon selle perioodi eest või, kui maks muutub perioodi kohta kuni 500 €, parandus hiljemalt järgmisena tähtpäevaga deklaratsioonis. Kassapõhise käibemaksu korral ei: mahaarvamine tehakse maksekuu eest.' },
        { q: 'Kui kaua on parandamiseks aega?', a: 'Nii käibemaksu kui ka tulumaksu puhul 3 aastat asjaomasele aastale järgneva aasta algusest. 2026. aasta kohta kuni 31.12.2029.' },
      ],
    },
    uk: {
      title: 'Рахунки постачальників за цей рік і навіть старіші я оплатив лише зараз. До якого періоду їх відносити в обліку?',
      description: 'Старі рахунки постачальників оплачено пізно: до якого фінансового року належить витрата, коли відраховувати ALV і як виправити подану декларацію.',
      lead: 'У бухгалтерії витрата належить до того фінансового року, коли отримано товар чи послугу, а не до дня оплати: за оплатою можна записувати лише протягом року. Рахунки цього року залишаються витратами цього року, а рахунки вже закритого року стосуються податку на прибуток і ALV того року; лише за касового методу ALV відраховують зараз, у місяці оплати.',
      body: [
        { t: 'h2', x: 'Бухгалтерія: день оплати не вирішує' },
        { t: 'p', x: 'За законом про бухгалтерський облік витрата записується за отриманням товару чи послуги (KPL 2:3 §). Той самий параграф дозволяє протягом року записувати витрати за рахунком або за оплатою, якщо борги постачальникам можна будь-коли з’ясувати. Але у фінансовій звітності витрати року враховуються незалежно від дня оплати (KPL 3:3 § 1 mom. 6 kohta): неоплачені рахунки показуються як борг постачальникам. Не виправляти можна лише дрібні записи за оплатою, якщо разом вони несуттєві (KPL 3:4 §).' },
        { t: 'p', x: 'Отже, рахунки цього року — витрати цього фінансового року, хоч оплачені вони в березні, хоч у листопаді. Різниця лише в тому, якою датою витрату записано.' },
        { t: 'h2', x: 'Рахунки минулого року' },
        { t: 'p', x: 'Якщо звітність за минулий рік ще не складено, рахунок записується в минулий рік як борг постачальнику. Якщо її вже складено, облік того року змінювати не можна (KPL 2:7 §), і рахунок записується в поточний відкритий рік. Для податків витрата все одно належить до свого року — про це нижче. Toiminimi з простим (одинарним) обліком (KPL 1:1 a §) зазвичай записує за оплатами, але й він повинен завжди знати суму неоплачених рахунків постачальників.' },
        { t: 'h2', x: 'ALV: який метод у фірми' },
        { t: 'p', x: 'Зазвичай ALV з покупки відраховується в декларації за місяць, коли товар чи послугу отримано; протягом фінансового року відрахування можна віднести до місяця рахунку (а якщо рахунки не використовуються — до місяця оплати). Покупки, за якими на кінець фінансового року ще не виставлено рахунок (або, якщо рахунки не використовуються, які ще не оплачено), належать до останнього місяця фінансового року; покупка з рахунком відраховується в місяці рахунку (AVL 141–142 §). Забуте відрахування виправляється замінною декларацією (korvaava ilmoitus) в OmaVero за той період, до якого воно належить. Якщо податок за період змінюється не більше ніж на 500 €, виправлення можна зробити й у звичайній декларації — не пізніше тієї, строк подання якої настає наступним після виявлення помилки; це не стосується помилок, що не змінюють суму податку (неоподатковувані продажі в ЄС, зворотне нарахування, 0 %). Строк — 3 роки з початку року, що настає за фінансовим або календарним роком, про податок якого йдеться.' },
        { t: 'p', x: 'За касового методу ALV (оборот за календарний рік не більше 500 000 €, AVL 137 §) податок із покупок відраховується в декларації за місяць оплати (AVL 143 §). Toiminimi, звільнений від обов’язку складати фінансову звітність, може застосовувати касовий метод незалежно від обороту. Тоді ALV і за старими рахунками відраховується зараз, а попередні декларації не виправляються. Касовий метод діє лише для торгівлі в межах Фінляндії. І він не змінює облік: у звітності витрати, як і раніше, належать до періоду отримання.' },
        { t: 'h2', x: 'Податок на прибуток' },
        { t: 'p', x: 'За законом про оподаткування підприємницького доходу витрата належить до того податкового року, коли виник обов’язок її оплатити (EVL 22 §); лише дрібні витрати можна відрахувати в рік оплати. Суттєвий рахунок минулого року відраховується в оподаткуванні минулого року. Якщо декларацію вже подано, до закінчення оподаткування можна подати нову декларацію, а після — вимогу про виправлення (oikaisuvaatimus) протягом 3 років з початку року, що настає за податковим (VML 64 §). Двічі одна витрата не відраховується, навіть якщо вона видна в обліку відкритого року.' },
        { t: 'h2', x: 'Приклад' },
        { t: 'p', x: 'Фірма, фінансовий рік якої збігається з календарним, у листопаді 2027 року оплачує два рахунки: за березень 2027 року на 1 255 € (1 000 € + ALV 25,5 % 255 €) і за жовтень 2026 року на 627,50 € (500 € + ALV 127,50 €). Звітність за 2026 рік уже складено, а податкову декларацію подано.' },
        { t: 'ul', items: [
          'Бухгалтерія: обидва рахунки йдуть в облік 2027 року — 1 500 € витрат і 382,50 € ALV.',
          'Податок на прибуток: 1 000 € відраховується за 2027 рік, 500 € належать до 2026 року — оподаткування 2026 року на той час уже закінчилося (31.10.2027), тож лишається oikaisuvaatimus не пізніше 31.12.2029, якщо сума не вважається дрібною (EVL 22 §).',
          'Звичайний ALV: 255 € належать до березня 2027 року, 127,50 € — до жовтня 2026 року. Кожна зміна менша за 500 €, тож їх можна виправити не пізніше декларації, строк подання якої настає наступним; інакше — замінна декларація за кожен період.',
          'Касовий ALV: усі 382,50 € відраховуються в декларації за листопад 2027 року.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a §, 2:3 §, 2:7 §, 3:3 § ja 3:4 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 137 ja 141–143 §', href: SRC.avl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 22 §', href: SRC.evl },
          { label: 'Finlex: Laki oma-aloitteisten verojen verotusmenettelystä 768/2016, 4 ja 25 §', href: SRC.ovml },
          { label: 'Finlex: Laki verotusmenettelystä 1558/1995, 64 §', href: SRC.vml },
          { label: 'Vero: Pienyrityksen maksuperusteinen alv', href: SRC.cashVat },
          { label: 'Vero: Arvonlisäveron ilmoitus- ja maksuohjeet (korjaaminen)', href: SRC.vatFiling },
          { label: 'Vero: Osakeyhtiön muutoksenhaku', href: SRC.appeal },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, до якого періоду записати пізно оплачений рахунок і як виправити декларацію ALV — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Чи можна записати старий рахунок у витрати датою оплати?', a: 'Рахунок поточного фінансового року протягом року — так, але у звітності витрата належить до періоду отримання. Рахунок закритого року для податку відраховується як витрата того року.' },
        { q: 'Чи потрібно виправляти старі декларації ALV?', a: 'За звичайного методу — так: замінна декларація за той період або, якщо податок за період змінюється не більше ніж на 500 €, виправлення не пізніше найближчої за строком декларації. За касового методу — ні: відрахування робиться за місяць оплати.' },
        { q: 'Скільки часу є на виправлення?', a: 'І для ALV, і для податку на прибуток — 3 роки з початку року, що настає за роком, про який ідеться. Для 2026 року — до 31.12.2029.' },
      ],
    },
  },
};
