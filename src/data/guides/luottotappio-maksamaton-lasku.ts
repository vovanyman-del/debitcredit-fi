import type { Guide } from './types';

// Q&A page: "A customer does not pay an invoice — when can I book it as a credit loss and do I get the VAT back?"
// Facts verified 2026-12-21, verbatim:
// - Arvonlisäverolaki 1501/1993 (Finlex) 78 § 1 mom.: "Veron perusteesta saadaan vähentää: … 3) verollisena
//   ilmoitettua myyntiä koskeva luottotappio;" 78 § 2 mom.: "Edellä 1 momentin 3 kohdan perusteella vähennetystä
//   luottotappiosta myöhemmin kertynyt määrä lisätään veron perusteeseen."
// - AVL 139 § 1 mom.: "Edellä 78 §:n 1 momentissa tarkoitetut veron perusteesta vähennettävät erät sekä 78 §:n 2
//   momentissa tarkoitettu kertyneestä luottotappiosta tehtävä lisäys kohdistetaan sille kalenterikuukaudelle,
//   jolle se on hyvän kirjanpitotavan mukaan kirjanpidossa kirjattava."
// - AVL 137 § 2 mom. (cash-basis VAT): "Edellä 1 momentissa tarkoitettu vero kohdistetaan kuitenkin viimeistään
//   sille kalenterikuukaudelle, jonka aikana on kulunut 12 kuukautta tavaran toimittamisesta tai palvelun
//   suorittamisesta, jollei kyseessä ole myyntiä koskeva luottotappio."
// - Vero, syventävä ohje Arvonlisäverovelvollisen opas (VH/6955/00.01.00/2025, 1.1.2026), 9.2.3 Luottotappiot:
//   "veron perusteesta vähennettävä luottotappio ei sisällä veron osuutta"; "Ostajan sitä vastoin ei tarvitse
//   oikaista tekemäänsä vähennystä, kun kyse on luottotappiosta."; "Luottotappio kirjataan hyvän kirjanpitotavan
//   mukaan silloin, kun on todennäköistä, että saamisesta ei enää saada suoritusta. Kirjauksen perustana voi olla
//   esimerkiksi velallisen konkurssi, hakeutuminen saneerausmenettelyyn tai tulokseton perintä ja siihen liittyvä
//   tieto velallisen maksukyvyttömyydestä. Luottotappiokirjaukseen liittyvä näyttö on säilytettävä
//   kirjanpitoaineistossa."; "kertynyt myynti lisätään veron perusteeseen ilman arvonlisäveron osuutta.
//   Arvonlisävero tilitetään sen verokannan mukaisesti, joka oli voimassa silloin, kun tavara alun perin
//   toimitettiin tai palvelu suoritettiin. Vero kohdistetaan sen verokauden veroilmoitukselle, jolloin määrä on
//   kertynyt."; "Luottotappiosta ei ole kyse silloin, kun ostaja ei ole maksukyvytön ja ostaja ei vain suostu
//   maksamaan myyjän saatavaa. Luottotappiosta ei ole myöskään kyse silloin, kun saatavaa ei ole yritetty periä tai
//   asiasta on sovittu muuten. Vapaaehtoista muuhun kuin tuomioistuinmenettelyyn perustuvaa verolliseen myyntiin
//   kohdistuvan saatavan anteeksiantoa ei pidetä myyjän luottotappiona vaan alennukseen rinnastettavana eränä."
//   11.3 Maksuperuste: "vero kohdistetaan sille verokaudelle, jolloin myyntihinta tai sen osa on kertynyt".
// - Elinkeinoverolaki 360/1968 (Finlex) 17 § 2 kohta: deductible losses include "myyntisaamisten
//   arvonalenemiset, muun rahoitusomaisuuden lopullisiksi todetut arvonalenemiset".
// - Vero, syventävä ohje Saamisten arvonalenemisten vähennyskelpoisuus elinkeinotulon verotuksessa
//   (VH/3950/00.01.00/2025, 25.8.2025), 3.2: "Myyntisaamiset saadaan vähentää verotuksessa siltä osin kuin
//   suoritusta ei perustellusti enää odoteta kertyvän ja arvonaleneminen on ilmeinen. Niiden vähennyskelpoisuus ei
//   siten edellytä arvonalenemisen lopullisuutta. Näyttönä arvonalenemisen ilmeisyydestä voidaan pitää esimerkiksi
//   sitä, ettei saamista ole perimisyrityksistä huolimatta maksettu."; "jos verotuksessa vähennyskelpoiseksi
//   hyväksytty luottotappio osoittautuu myöhemmin aiheettomaksi, se luetaan EVL 4 §:n tai 5 a §:n nojalla tuloksi
//   sinä verovuonna, jona aiheettomuus on todettu."; "EVL 22 §:n 2 momentin mukaan menetys on lähtökohtaisesti sen
//   verovuoden kulua, jonka aikana se on todettu."; 4.1: final loss for other receivables e.g. confirmed bankruptcy
//   distribution list, restructuring programme; "Esimerkiksi riippumattomien osapuolten välillä tapahtuva velan
//   anteeksianto tai saamisen luovuttaminen alle nimellisarvon realisoivat yleensä lopullisen arvonalenemisen."; "Kun velallinen on kotitalous, ulosottoviranomaisen velkojalle
//   antamaa todistusta velallisen varattomuudesta voidaan myös lähtökohtaisesti pitää osoituksena lopullisesta
//   arvonalenemisesta."
// - Kirjanpitolaki 1336/1997 (Finlex) 5 luku 2 § 1 mom. 1 k.: "saamiset nimellisarvoon, kuitenkin enintään
//   todennäköiseen arvoon;" Ulosottokaari 705/2007 3 luku 95 § 1 mom.: "varattomuusestetodistus" (term only).
// - Vero, Yritystoiminta, tulonhankkimistoiminta ja harrastustoiminta henkilöverotuksessa (VH/8236/00.01.00/2024,
//   18.12.2024) 3.1: "Yhdenkertainen kirjanpito on aina maksuperusteista."; "Yhdenkertaista kirjanpitoa pitävien
//   liikkeenharjoittajien on kuitenkin oikaistava kirjanpito verotusta varten suoriteperusteiseksi, koska EVL 27 a §
//   mahdollistaa maksuperusteisen jaksottamisen vain ammatinharjoittajille."
// - Brief adjusted after verification: VAT is corrected in the month the credit loss is booked under good
//   accounting practice (AVL 139 §), i.e. when non-payment is probable — not only once the loss is final.
//   A sole trader's cash-basis books do not by themselves keep an unpaid sale out of taxable income: a
//   liikkeenharjoittaja adjusts to accrual for taxation; only an ammatinharjoittaja may tax on payment (EVL 27 a §).
// - Worked example (own arithmetic): 1 255,00 / 1,255 = 1 000,00 + VAT 255,00; later payment 400,00 / 1,255 =
//   318,73 + VAT 81,27.
const VERO = 'https://www.vero.fi';

const SRC = {
  avl: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
  evl: 'https://www.finlex.fi/fi/lainsaadanto/1968/360',
  kpl: 'https://www.finlex.fi/fi/lainsaadanto/1997/1336',
  vatGuide: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/335806/arvonlis%C3%A4verovelvollisen-opas/`,
  receivables: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/48615/saamisten-arvonalenemisten-vahennyskelpoisuus-elinkeinotulon-verotuksessa5/`,
  soleTrader: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/73274/yritystoiminta-tulonhankkimistoiminta-ja-harrastustoiminta-henkiloverotuksessa2/`,
};

export const luottotappioMaksamatonLasku: Guide = {
  slug: 'luottotappio-maksamaton-lasku',
  datePublished: '2026-12-24',
  dateModified: '2026-12-24',
  content: {
    ru: {
      title: 'Клиент не платит по счёту — когда можно списать его в кредитные потери и вернётся ли ALV?',
      description: 'Кредитная потеря (luottotappio): когда списать неоплаченный счёт, какие нужны доказательства, вычет в налоге, корректировка ALV и оплата после списания.',
      lead: 'Неоплаченный счёт можно списать в кредитные потери, когда после попыток взыскания оплаты уже обоснованно не ждут, — окончательной потери, например итогов банкротства, ждать не нужно. ALV с этой продажи уменьшают в декларации за налоговый период, в который входит месяц, к которому потерю по хорошей бухгалтерской практике относят в учёте; если клиент потом всё же заплатит, налог с полученной суммы платят снова.',
      body: [
        { t: 'h2', x: 'Окончательная или вероятная потеря' },
        { t: 'p', x: 'По закону о бухгалтерском учёте дебиторскую задолженность показывают по номиналу, но не выше вероятной стоимости. Поэтому списывать можно уже вероятную потерю (todennäköinen luottotappio): Vero пишет, что кредитную потерю записывают, когда вероятно, что оплаты больше не будет. Окончательная потеря (lopullinen luottotappio) — когда долг юридически пропал: утверждён список распределения в банкротстве, в программе санации долг сокращён или независимые стороны договорились о прощении долга (это для налога на прибыль; в ALV добровольное прощение приравнивается к скидке).' },
        { t: 'p', x: 'Основанием и доказательством служат, например:' },
        { t: 'ul', items: [
          'напоминания и безрезультатное взыскание (perintä) — с данными о неплатёжеспособности должника;',
          'банкротство (konkurssi) или заявление о санации (yrityssaneeraus);',
          'справка службы взыскания (ulosotto) о том, что у должника нет имущества (varattomuusestetodistus).',
        ] },
        { t: 'p', x: 'Доказательства хранят вместе с бухгалтерскими материалами. Не кредитная потеря: клиент платёжеспособен и просто отказывается платить, долг даже не пытались взыскать или о нём договорились иначе.' },
        { t: 'h2', x: 'Налог на прибыль (EVL)' },
        { t: 'p', x: 'В налогообложении предпринимательской деятельности снижение стоимости дебиторской задолженности за продажи вычитается, когда оплаты обоснованно уже не ждут и снижение стоимости очевидно; окончательность не требуется (EVL 17 §). Доказательством Vero считает, например, то, что долг не оплачен, несмотря на попытки взыскания. Обычно вычитают то, что по правилам хорошей бухгалтерской практики можно было записать в расходы. Если клиент позже заплатит, полученное становится доходом того года, когда это выяснилось. Для займов и других требований, не связанных с продажами, нужна окончательная потеря.' },
        { t: 'h2', x: 'ALV: уменьшение в месяце списания' },
        { t: 'p', x: 'Из налоговой базы вычитают кредитную потерю по продаже, задекларированной как облагаемая (AVL 78 §). Уменьшение относят к календарному месяцу, в котором потерю по хорошей бухгалтерской практике записывают в учёт (AVL 139 §), — старые декларации исправлять не нужно. База уменьшается на сумму без налога, то есть ALV с этой продажи уменьшает налог к уплате за этот месяц. Покупателю свой вычет исправлять не нужно. Если по списанному счёту позже придут деньги, их без налога добавляют к базе того периода, когда они получены, по ставке, действовавшей на дату продажи.' },
        { t: 'p', x: 'Пример. Счёт на 1 255 € = 1 000 € + ALV 25,5 % 255 €. Взыскание не дало результата, потерю записывают в ноябре: 1 000 € в расходы, ALV за ноябрь уменьшается на 255 €. В следующем году клиент платит 400 €: 318,73 € — доход, 81,27 € — ALV к уплате за месяц получения.' },
        { t: 'h2', x: 'Toiminimi и кассовый метод' },
        { t: 'p', x: 'Если ALV платится по кассовому методу (maksuperuste), налог с продажи начисляют в месяце, когда пришли деньги. Неоплаченный счёт в декларацию не попадал, правило «не позднее 12 месяцев» на кредитную потерю не распространяется — исправлять нечего. Если ALV уже задекларирован, его уменьшают как выше. Простая (yhdenkertainen) бухгалтерия toiminimi всегда кассовая, но для налога liikkeenharjoittaja должен перевести её на начисление: неоплаченные счета на конец года входят в доход, и их потерю потом вычитают. Только ammatinharjoittaja может облагаться по оплате (EVL 27 a §) — тогда неоплаченная продажа доходом не была и вычитать нечего.' },
        { t: 'h2', x: 'Частые ошибки' },
        { t: 'ul', items: [
          'Списывать долг клиента, который в состоянии платить, но спорит, — это не кредитная потеря.',
          'Простить долг по договорённости и записать как кредитную потерю: Vero считает это скидкой, тогда и покупатель должен уменьшить свой вычет.',
          'Уменьшать налоговую базу на всю сумму с ALV вместо суммы без налога.',
          'Исправлять декларацию месяца продажи вместо месяца, когда потерю записали.',
          'Забыть задекларировать ALV, когда после списания всё-таки пришла оплата.',
          'Не сохранить письма, отчёт о взыскании или справку о банкротстве.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 78, 137 ja 139 §', href: SRC.avl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 17 §', href: SRC.evl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 5 luku 2 §', href: SRC.kpl },
          { label: 'Vero: Arvonlisäverovelvollisen opas, 9.2.3 Luottotappiot', href: SRC.vatGuide },
          { label: 'Vero: Saamisten arvonalenemisten vähennyskelpoisuus elinkeinotulon verotuksessa', href: SRC.receivables },
          { label: 'Vero: Yritystoiminta… henkilöverotuksessa (yhdenkertainen kirjanpito)', href: SRC.soleTrader },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, можно ли уже списать неоплаченный счёт и как исправить ALV — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Нужно ли ждать окончания банкротства клиента?', a: 'Нет. Счёт за продажу можно списать, когда оплаты обоснованно уже не ждут, например после безрезультатного взыскания. Окончательная потеря нужна для займов и других требований, не связанных с продажами.' },
        { q: 'В декларации за какой месяц уменьшают ALV?', a: 'В декларации за календарный месяц, к которому кредитную потерю по хорошей бухгалтерской практике следует отнести в учёте. Декларацию месяца продажи не исправляют.' },
        { q: 'Клиент заплатил после списания. Что делать?', a: 'Полученная сумма без налога добавляется к налоговой базе месяца получения по ставке на дату продажи, а в налоге на прибыль она становится доходом этого года.' },
      ],
    },
    fi: {
      title: 'Asiakas ei maksa laskua – milloin saan kirjata sen luottotappioksi ja saanko arvonlisäveron takaisin?',
      description: 'Luottotappio maksamattomasta laskusta: milloin kirjataan, mikä riittää näytöksi, vähennys tuloverotuksessa, alv:n oikaisu ja myöhemmin kertyvä maksu.',
      lead: 'Maksamattoman laskun voi kirjata luottotappioksi, kun maksua ei perintäyrityksistä huolimatta perustellusti enää odoteta – lopullista menetystä, kuten konkurssin jakoluetteloa, ei tarvitse odottaa. Myynnin arvonlisävero oikaistaan sen verokauden ilmoituksella, johon kuuluu kuukausi, jolle luottotappio kirjataan, ja jos asiakas maksaa myöhemmin, kertyneestä määrästä tilitetään vero uudelleen.',
      body: [
        { t: 'h2', x: 'Lopullinen vai todennäköinen luottotappio' },
        { t: 'p', x: 'Kirjanpitolain mukaan saamiset merkitään taseeseen nimellisarvoon, kuitenkin enintään todennäköiseen arvoon. Siksi jo todennäköinen luottotappio kirjataan: Verohallinnon mukaan luottotappio kirjataan hyvän kirjanpitotavan mukaan silloin, kun on todennäköistä, että saamisesta ei enää saada suoritusta. Lopullinen luottotappio on kyseessä, kun saaminen on oikeudellisesti menetetty: konkurssin jakoluettelo on vahvistettu, saneerausohjelmassa saatavaa on leikattu tai riippumattomien osapuolten välillä velka on annettu anteeksi (tuloverotuksessa; arvonlisäverotuksessa vapaaehtoinen anteeksianto rinnastetaan alennukseen).' },
        { t: 'p', x: 'Kirjauksen perusteena ja näyttönä käyvät esimerkiksi:' },
        { t: 'ul', items: [
          'maksumuistutukset ja tulokseton perintä sekä tieto velallisen maksukyvyttömyydestä;',
          'velallisen konkurssi tai hakeutuminen yrityssaneeraukseen;',
          'ulosoton varattomuusestetodistus.',
        ] },
        { t: 'p', x: 'Näyttö säilytetään kirjanpitoaineistossa. Luottotappiosta ei ole kyse, jos maksukykyinen ostaja vain kieltäytyy maksamasta, saatavaa ei ole yritetty periä tai asiasta on sovittu muuten.' },
        { t: 'h2', x: 'Tuloverotus (EVL)' },
        { t: 'p', x: 'Elinkeinotulon verotuksessa myyntisaamisen arvonaleneminen on vähennyskelpoinen, kun suoritusta ei perustellusti enää odoteta kertyvän ja arvonaleneminen on ilmeinen; lopullisuutta ei vaadita (EVL 17 §). Näytöksi kelpaa esimerkiksi se, ettei saamista ole perimisyrityksistä huolimatta maksettu. Lähtökohtaisesti vähennyskelpoista on se, minkä hyvän kirjanpitotavan mukaan on saanut kirjata kuluksi. Jos luottotappio osoittautuu myöhemmin aiheettomaksi, se luetaan tuloksi sinä vuonna, jona aiheettomuus todetaan. Lainasaamisten ja muiden kuin myyntisaamisten menetys vähennetään vasta, kun se on lopullinen.' },
        { t: 'h2', x: 'Arvonlisävero: oikaisu luottotappion kirjauskuukaudelle' },
        { t: 'p', x: 'Veron perusteesta saa vähentää verollisena ilmoitettua myyntiä koskevan luottotappion (AVL 78 §). Oikaisu kohdistetaan sille kalenterikuukaudelle, jolle luottotappio hyvän kirjanpitotavan mukaan kirjataan (AVL 139 §) – myyntikuukauden ilmoitusta ei korjata. Veron perusteesta vähennetään veroton määrä, joten myynnin arvonlisävero pienentää kyseisen kuukauden maksettavaa veroa. Ostajan ei tarvitse oikaista vähennystään. Jos luottotappioksi kirjatusta saamisesta kertyy myöhemmin maksu, se lisätään verottomana veron perusteeseen sillä verokaudella, jolla se kertyy, alkuperäisen toimitushetken verokannalla.' },
        { t: 'p', x: 'Esimerkki: lasku 1 255 € = 1 000 € + alv 25,5 % 255 €. Perintä ei tuota tulosta, ja luottotappio kirjataan marraskuulle: 1 000 € kuluksi ja marraskuun myynnin veroa oikaistaan 255 €. Seuraavana vuonna asiakas maksaa 400 €: 318,73 € on tuottoa, ja 81,27 € tilitetään arvonlisäverona maksun kertymiskuukaudelta.' },
        { t: 'h2', x: 'Toiminimi ja maksuperuste' },
        { t: 'p', x: 'Jos arvonlisävero tilitetään maksuperusteisesti, myynnin vero kohdistetaan kuukaudelle, jolloin maksu kertyy. Maksamatonta laskua ei siis ole ilmoitettu, eikä 12 kuukauden enimmäisaika koske luottotappiota – oikaistavaa ei ole. Jos vero on jo ilmoitettu, se oikaistaan kuten edellä. Toiminimen yhdenkertainen kirjanpito on aina maksuperusteinen, mutta liikkeenharjoittajan on oikaistava se verotusta varten suoriteperusteiseksi: vuoden lopun maksamattomat laskut ovat tuloa, ja niiden luottotappio vähennetään myöhemmin. Vain ammatinharjoittaja voi jaksottaa tulot maksun mukaan (EVL 27 a §), jolloin maksamaton myynti ei ole ollut tuloa eikä vähennettävää synny.' },
        { t: 'h2', x: 'Yleiset virheet' },
        { t: 'ul', items: [
          'Maksukykyisen mutta riitauttavan asiakkaan saatava kirjataan luottotappioksi – kyse ei ole luottotappiosta.',
          'Sovittu anteeksianto kirjataan luottotappioksi: Verohallinto rinnastaa sen alennukseen, jolloin myös ostajan on oikaistava vähennyksensä.',
          'Veron perustetta oikaistaan arvonlisäverollisella summalla verottoman sijaan.',
          'Korjataan myyntikuukauden ilmoitusta eikä ilmoiteta oikaisua luottotappion kirjauskuukaudelta.',
          'Luottotappion jälkeen kertynyt maksu jää ilmoittamatta arvonlisäverolle.',
          'Perintäkirjeitä, perintätoimiston raporttia tai konkurssitietoa ei säilytetä.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 78, 137 ja 139 §', href: SRC.avl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 17 §', href: SRC.evl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 5 luku 2 §', href: SRC.kpl },
          { label: 'Vero: Arvonlisäverovelvollisen opas, 9.2.3 Luottotappiot', href: SRC.vatGuide },
          { label: 'Vero: Saamisten arvonalenemisten vähennyskelpoisuus elinkeinotulon verotuksessa', href: SRC.receivables },
          { label: 'Vero: Yritystoiminta, tulonhankkimistoiminta ja harrastustoiminta henkilöverotuksessa', href: SRC.soleTrader },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten voiko maksamattoman laskun jo kirjata luottotappioksi ja miten arvonlisävero oikaistaan, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Pitääkö asiakkaan konkurssin päättymistä odottaa?', a: 'Ei. Myyntisaamisen voi kirjata luottotappioksi, kun maksua ei perustellusti enää odoteta, esimerkiksi tuloksettoman perinnän jälkeen. Lopullisuutta vaaditaan lainasaamisilta ja muilta kuin myyntisaamisilta.' },
        { q: 'Miltä kuukaudelta arvonlisäveron oikaisu ilmoitetaan?', a: 'Siltä kalenterikuukaudelta, jolle luottotappio hyvän kirjanpitotavan mukaan kirjataan. Myyntikuukauden ilmoitusta ei korjata.' },
        { q: 'Asiakas maksoi luottotappiokirjauksen jälkeen. Mitä teen?', a: 'Kertynyt määrä lisätään verottomana kertymiskuukauden veron perusteeseen alkuperäisen toimitushetken verokannalla, ja tuloverotuksessa se on sen vuoden tuloa.' },
      ],
    },
    en: {
      title: 'A customer won’t pay an invoice — when can I book it as a credit loss, and do I get the VAT back?',
      description: 'Credit losses in Finland: when to write off an unpaid invoice, what evidence you need, income tax deduction, VAT correction and payment received later.',
      lead: 'You can write off an unpaid invoice as a credit loss once, despite collection efforts, payment can no longer reasonably be expected — you do not have to wait for a final loss such as a bankruptcy distribution. The VAT on the sale is corrected in the return for the tax period that includes the month in which the credit loss is booked, and if the customer pays later, VAT is due again on the amount received.',
      body: [
        { t: 'h2', x: 'Final or probable credit loss' },
        { t: 'p', x: 'Under the Accounting Act, receivables are shown at nominal value but at most at their probable value. A probable credit loss is therefore booked: the Tax Administration says a credit loss is booked under good accounting practice when it is probable that the receivable will no longer be paid. A final credit loss is one where the receivable is legally lost: a bankruptcy distribution list has been confirmed, the claim has been cut in a restructuring programme, or the debt has been forgiven between independent parties (for income tax; for VAT a voluntary forgiveness counts as a discount).' },
        { t: 'p', x: 'Grounds and evidence include, for example:' },
        { t: 'ul', items: [
          'payment reminders and unsuccessful collection, together with information on the debtor’s insolvency;',
          'the debtor’s bankruptcy or application for corporate restructuring;',
          'a certificate from the enforcement authority (ulosotto) that the debtor has no assets (varattomuusestetodistus).',
        ] },
        { t: 'p', x: 'Keep the evidence with your accounting records. It is not a credit loss if a solvent buyer simply refuses to pay, if no attempt was made to collect, or if the matter was settled otherwise.' },
        { t: 'h2', x: 'Income tax (Business Income Tax Act)' },
        { t: 'p', x: 'In business taxation, an impairment of a trade receivable is deductible when payment can no longer reasonably be expected and the impairment is evident; finality is not required (section 17). The fact that the receivable remains unpaid despite collection attempts is an example of sufficient evidence. As a rule, what may be expensed under good accounting practice is deductible. If a deducted credit loss later proves unfounded, it is taxed as income in the year this is established. Loans and receivables other than trade receivables are deductible only once the loss is final.' },
        { t: 'h2', x: 'VAT: corrected in the month the loss is booked' },
        { t: 'p', x: 'A credit loss on a sale reported as taxable may be deducted from the tax base (VAT Act section 78). The correction is allocated to the calendar month in which the credit loss is to be booked under good accounting practice (section 139) — you do not amend the return for the month of sale. The amount deducted excludes VAT, so the VAT on the sale reduces the tax payable for that month. The buyer does not have to correct its deduction. If a written-off receivable is later paid, the amount received, excluding VAT, is added to the tax base for the period in which it is received, at the rate in force when the goods or services were originally supplied.' },
        { t: 'p', x: 'Example: an invoice of €1,255 = €1,000 + 25.5% VAT €255. Collection fails and the credit loss is booked in November: €1,000 as an expense, and November’s output VAT is reduced by €255. The next year the customer pays €400: €318.73 is income and €81.27 is VAT payable for the month of receipt.' },
        { t: 'h2', x: 'Sole traders and the cash basis' },
        { t: 'p', x: 'If you report VAT on a cash basis, VAT on a sale falls on the month in which payment is received. An unpaid invoice has therefore not been reported, and the 12-month backstop does not apply to a credit loss — there is nothing to correct. If the VAT has already been reported, correct it as above. A sole trader’s single-entry books are always cash-based, but a trader (liikkeenharjoittaja) must adjust them to the accrual basis for taxation: unpaid invoices at year-end are income, and their later loss is deductible. Only a professional practitioner (ammatinharjoittaja) may be taxed on a payment basis (section 27 a), in which case the unpaid sale was never income and there is nothing to deduct.' },
        { t: 'h2', x: 'Common mistakes' },
        { t: 'ul', items: [
          'Writing off a receivable from a customer who can pay but disputes the invoice — that is not a credit loss.',
          'Booking an agreed debt forgiveness as a credit loss: the Tax Administration treats it as a discount, so the buyer must also correct its deduction.',
          'Reducing the tax base by the VAT-inclusive amount instead of the amount excluding VAT.',
          'Amending the return for the month of sale instead of reporting the correction for the month the loss is booked.',
          'Forgetting to report VAT when payment arrives after the write-off.',
          'Not keeping collection letters, the collection agency’s report or the bankruptcy information.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: VAT Act 1501/1993, sections 78, 137 and 139 (in Finnish)', href: SRC.avl },
          { label: 'Finlex: Business Income Tax Act 360/1968, section 17 (in Finnish)', href: SRC.evl },
          { label: 'Finlex: Accounting Act 1336/1997, chapter 5, section 2 (in Finnish)', href: SRC.kpl },
          { label: 'Vero: Arvonlisäverovelvollisen opas, 9.2.3 (in Finnish)', href: SRC.vatGuide },
          { label: 'Vero: Impairment of receivables in business income taxation (in Finnish)', href: SRC.receivables },
          { label: 'Vero: Business activity in personal taxation, single-entry books (in Finnish)', href: SRC.soleTrader },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as whether an unpaid invoice can already be written off and how to correct the VAT, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'Do I have to wait until the customer’s bankruptcy is over?', a: 'No. A trade receivable can be written off when payment can no longer reasonably be expected, for example after unsuccessful collection. Finality is required for loans and receivables other than trade receivables.' },
        { q: 'For which month is the VAT correction reported?', a: 'For the calendar month in which the credit loss is booked under good accounting practice. The return for the month of sale is not amended.' },
        { q: 'The customer paid after the write-off. What now?', a: 'Add the amount received, excluding VAT, to the tax base for the month of receipt at the rate of the original supply. In income tax it is income for that year.' },
      ],
    },
    et: {
      title: 'Klient ei maksa arvet – millal võin selle kanda lootusetu nõudena kahjumisse ja kas saan käibemaksu tagasi?',
      description: 'Lootusetu nõue Soomes (luottotappio): millal maksmata arve maha kanda, milliseid tõendeid on vaja, tulumaks, käibemaksu korrigeerimine ja hilisem makse.',
      lead: 'Maksmata arve võib kanda kahjumisse (luottotappio), kui sissenõudmiskatsetest hoolimata ei ole makse laekumist enam põhjust oodata – lõplikku kahju, näiteks pankroti jaotusnimekirja, ei pea ootama. Müügi käibemaksu (ALV) korrigeeritakse selle maksustamisperioodi deklaratsioonis, kuhu kuulub kuu, millesse kahjum kirjendatakse; kui klient hiljem maksab, tuleb laekunud summalt maks uuesti tasuda.',
      body: [
        { t: 'h2', x: 'Lõplik või tõenäoline kahjum' },
        { t: 'p', x: 'Soome raamatupidamisseaduse järgi kantakse nõuded bilanssi nimiväärtuses, kuid mitte kõrgemalt kui tõenäoline väärtus. Seepärast kirjendatakse juba tõenäoline kahjum: Soome maksuameti (Vero) järgi kirjendatakse kahjum hea raamatupidamistava kohaselt siis, kui on tõenäoline, et nõudelt enam makset ei laeku. Lõplik kahjum on siis, kui nõue on õiguslikult kadunud: pankroti jaotusnimekiri on kinnitatud, saneerimiskavas on nõuet vähendatud või sõltumatud osapooled on võla andeks andnud (tulumaksus; käibemaksus käsitletakse vabatahtlikku andestamist allahindlusena).' },
        { t: 'p', x: 'Aluseks ja tõendiks sobivad näiteks:' },
        { t: 'ul', items: [
          'meeldetuletused ja tulutu sissenõudmine (perintä) koos teabega võlgniku maksejõuetuse kohta;',
          'võlgniku pankrot või saneerimisavaldus;',
          'täitevameti (ulosotto) tõend vara puudumise kohta (varattomuusestetodistus).',
        ] },
        { t: 'p', x: 'Tõendid säilitatakse raamatupidamisdokumentide hulgas. Kahjumiga ei ole tegu, kui maksejõuline ostja lihtsalt keeldub maksmast, nõuet ei ole üritatud sisse nõuda või on muul viisil kokku lepitud.' },
        { t: 'h2', x: 'Tulumaks (EVL)' },
        { t: 'p', x: 'Ettevõtlustulu maksustamisel on müüginõude väärtuse langus maha arvatav, kui makset ei ole põhjust enam oodata ja väärtuse langus on ilmne; lõplikkust ei nõuta (EVL 17 §). Tõendiks sobib näiteks see, et nõuet ei ole sissenõudmiskatsetest hoolimata tasutud. Põhimõtteliselt on maha arvatav see, mida hea raamatupidamistava järgi tohtis kuluks kanda. Kui mahaarvatud kahjum osutub hiljem alusetuks, maksustatakse see tuluna selle aasta, mil see selgub. Laenunõuete ja muude kui müüginõuete puhul on vaja lõplikku kahju.' },
        { t: 'h2', x: 'Käibemaks: korrigeerimine kahjumi kirjendamise kuus' },
        { t: 'p', x: 'Maksustatavast väärtusest võib maha arvata maksustatavana deklareeritud müügi kahjumi (AVL 78 §). Korrigeerimine kuulub kalendrikuusse, millesse kahjum hea raamatupidamistava järgi kirjendatakse (AVL 139 §) – müügikuu deklaratsiooni ei parandata. Maha arvatakse maksuta summa, seega vähendab müügi käibemaks selle kuu tasumisele kuuluvat maksu. Ostja ei pea oma mahaarvamist korrigeerima. Kui mahakantud nõudelt laekub hiljem makse, lisatakse see maksuta maksustatavale väärtusele laekumise perioodil algse tarneaja maksumääraga.' },
        { t: 'p', x: 'Näide: arve 1 255 € = 1 000 € + käibemaks 25,5% 255 €. Sissenõudmine ei anna tulemust ja kahjum kirjendatakse novembrisse: 1 000 € kuluks ja novembri müügi käibemaksu vähendatakse 255 €. Järgmisel aastal maksab klient 400 €: 318,73 € on tulu ja 81,27 € tasutakse käibemaksuna laekumise kuu eest.' },
        { t: 'h2', x: 'FIE (toiminimi) ja kassapõhimõte' },
        { t: 'p', x: 'Kui käibemaksu arvestatakse kassapõhiselt (maksuperuste), kuulub müügi maks kuusse, mil raha laekus. Maksmata arvet ei ole deklareeritud ja 12 kuu ülempiir kahjumi kohta ei kehti – korrigeerida pole midagi. Kui maks on juba deklareeritud, korrigeeritakse seda nagu eespool. FIE lihtsustatud (yhdenkertainen) raamatupidamine on alati kassapõhine, kuid kaupleja (liikkeenharjoittaja) peab selle maksustamiseks viima tekkepõhiseks: aasta lõpu maksmata arved on tulu ja nende kahjum arvatakse hiljem maha. Ainult vabakutseline (ammatinharjoittaja) võib maksustada tulu laekumise järgi (EVL 27 a §) – siis ei olnud maksmata müük tulu ja maha arvata pole midagi.' },
        { t: 'h2', x: 'Sagedased vead' },
        { t: 'ul', items: [
          'Kahjumisse kantakse maksejõulise, kuid vaidlustava kliendi nõue – see ei ole kahjum.',
          'Kokkulepitud võla andestamine kirjendatakse kahjumina: Vero käsitleb seda allahindlusena, siis peab ka ostja oma mahaarvamist korrigeerima.',
          'Maksustatavat väärtust vähendatakse käibemaksuga summaga maksuta summa asemel.',
          'Parandatakse müügikuu deklaratsiooni, mitte ei deklareerita korrigeerimist kahjumi kirjendamise kuus.',
          'Pärast mahakandmist laekunud makselt jäetakse käibemaks deklareerimata.',
          'Sissenõudmiskirju, inkassofirma aruannet või pankrotiteavet ei säilitata.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 78, 137 ja 139 §', href: SRC.avl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 17 §', href: SRC.evl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 5 luku 2 §', href: SRC.kpl },
          { label: 'Vero: Arvonlisäverovelvollisen opas, 9.2.3 Luottotappiot', href: SRC.vatGuide },
          { label: 'Vero: Saamisten arvonalenemisten vähennyskelpoisuus elinkeinotulon verotuksessa', href: SRC.receivables },
          { label: 'Vero: Yritystoiminta, tulonhankkimistoiminta ja harrastustoiminta henkilöverotuksessa', href: SRC.soleTrader },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks kas maksmata arve võib juba maha kanda ja kuidas käibemaksu korrigeerida, sisalduvad teenuses lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kas pean ootama kliendi pankroti lõppu?', a: 'Ei. Müüginõude võib maha kanda, kui makset ei ole põhjust enam oodata, näiteks pärast tulutut sissenõudmist. Lõplikkust nõutakse laenunõuetelt ja muudelt kui müüginõuetelt.' },
        { q: 'Millise kuu eest käibemaksu korrigeerimine deklareeritakse?', a: 'Selle kalendrikuu eest, millesse kahjum hea raamatupidamistava järgi kirjendatakse. Müügikuu deklaratsiooni ei parandata.' },
        { q: 'Klient maksis pärast mahakandmist. Mida teha?', a: 'Laekunud summa lisatakse maksuta laekumiskuu maksustatavale väärtusele algse tarne maksumääraga ja tulumaksus on see selle aasta tulu.' },
      ],
    },
    uk: {
      title: 'Клієнт не оплачує рахунок — коли можна списати його в кредитні втрати і чи повернеться ALV?',
      description: 'Кредитна втрата (luottotappio): коли списати неоплачений рахунок, які потрібні докази, вирахування в податку, коригування ALV та оплата після списання.',
      lead: 'Неоплачений рахунок можна списати в кредитні втрати, коли після спроб стягнення оплати вже обґрунтовано не чекають, — остаточної втрати, наприклад підсумків банкрутства, чекати не потрібно. ALV з цього продажу зменшують у декларації за податковий період, що охоплює місяць, до якого втрату за хорошою бухгалтерською практикою відносять в обліку; якщо клієнт потім усе ж заплатить, податок з отриманої суми сплачують знову.',
      body: [
        { t: 'h2', x: 'Остаточна чи ймовірна втрата' },
        { t: 'p', x: 'За законом про бухгалтерський облік дебіторську заборгованість показують за номіналом, але не вище ймовірної вартості. Тому списують уже ймовірну втрату (todennäköinen luottotappio): Податкова адміністрація (Vero) пише, що кредитну втрату записують, коли ймовірно, що оплати більше не буде. Остаточна втрата (lopullinen luottotappio) — коли борг юридично втрачено: затверджено список розподілу в банкрутстві, у програмі санації борг скорочено або незалежні сторони домовилися про прощення боргу (це для податку на прибуток; в ALV добровільне прощення прирівнюється до знижки).' },
        { t: 'p', x: 'Підставою й доказом слугують, наприклад:' },
        { t: 'ul', items: [
          'нагадування та безрезультатне стягнення (perintä) разом з даними про неплатоспроможність боржника;',
          'банкрутство боржника (konkurssi) або заява про санацію (yrityssaneeraus);',
          'довідка служби стягнення (ulosotto) про відсутність у боржника майна (varattomuusestetodistus).',
        ] },
        { t: 'p', x: 'Докази зберігають разом з бухгалтерськими матеріалами. Це не кредитна втрата, якщо платоспроможний покупець просто відмовляється платити, борг навіть не намагалися стягнути або про нього домовилися інакше.' },
        { t: 'h2', x: 'Податок на прибуток (EVL)' },
        { t: 'p', x: 'В оподаткуванні підприємницької діяльності зниження вартості заборгованості за продаж вираховується, коли оплати обґрунтовано вже не чекають і зниження вартості очевидне; остаточність не вимагається (EVL 17 §). Доказом є, наприклад, те, що борг не сплачено попри спроби стягнення. Зазвичай вираховують те, що за хорошою бухгалтерською практикою можна було записати у витрати. Якщо вирахувану втрату пізніше визнають безпідставною, її оподатковують як дохід того року, коли це з’ясувалося. Для позик та інших вимог, не пов’язаних із продажем, потрібна остаточна втрата.' },
        { t: 'h2', x: 'ALV: зменшення в місяці списання' },
        { t: 'p', x: 'З податкової бази вираховують кредитну втрату з продажу, задекларованого як оподатковуваний (AVL 78 §). Зменшення відносять до календарного місяця, у якому втрату за хорошою бухгалтерською практикою записують в облік (AVL 139 §), — декларацію місяця продажу не виправляють. Базу зменшують на суму без податку, тож ALV з цього продажу зменшує податок до сплати за цей місяць. Покупцеві своє вирахування виправляти не потрібно. Якщо за списаним рахунком пізніше надійдуть гроші, їх без податку додають до бази періоду надходження за ставкою, що діяла на дату продажу.' },
        { t: 'p', x: 'Приклад. Рахунок на 1 255 € = 1 000 € + ALV 25,5 % 255 €. Стягнення не дало результату, втрату записують у листопаді: 1 000 € у витрати, ALV за листопад зменшується на 255 €. Наступного року клієнт платить 400 €: 318,73 € — дохід, 81,27 € — ALV до сплати за місяць надходження.' },
        { t: 'h2', x: 'Toiminimi і касовий метод' },
        { t: 'p', x: 'Якщо ALV сплачується за касовим методом (maksuperuste), податок з продажу відносять до місяця, коли надійшли гроші. Неоплачений рахунок у декларацію не потрапляв, а правило «не пізніше 12 місяців» на кредитну втрату не поширюється — виправляти нема чого. Якщо ALV уже задекларовано, його зменшують, як описано вище. Проста (yhdenkertainen) бухгалтерія toiminimi завжди касова, але для податку liikkeenharjoittaja має перевести її на нарахування: неоплачені на кінець року рахунки входять у дохід, а їхню втрату потім вираховують. Лише ammatinharjoittaja може оподатковуватися за оплатою (EVL 27 a §) — тоді неоплачений продаж доходом не був і вираховувати нема чого.' },
        { t: 'h2', x: 'Поширені помилки' },
        { t: 'ul', items: [
          'Списувати борг клієнта, який може платити, але сперечається, — це не кредитна втрата.',
          'Пробачити борг за домовленістю і записати як кредитну втрату: Vero вважає це знижкою, тоді й покупець має зменшити своє вирахування.',
          'Зменшувати податкову базу на всю суму з ALV замість суми без податку.',
          'Виправляти декларацію місяця продажу замість місяця, коли втрату записали.',
          'Забути задекларувати ALV, коли після списання все ж надійшла оплата.',
          'Не зберегти листи, звіт про стягнення чи відомості про банкрутство.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 78, 137 ja 139 §', href: SRC.avl },
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 17 §', href: SRC.evl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 5 luku 2 §', href: SRC.kpl },
          { label: 'Vero: Arvonlisäverovelvollisen opas, 9.2.3 Luottotappiot', href: SRC.vatGuide },
          { label: 'Vero: Saamisten arvonalenemisten vähennyskelpoisuus elinkeinotulon verotuksessa', href: SRC.receivables },
          { label: 'Vero: Yritystoiminta… henkilöverotuksessa (yhdenkertainen kirjanpito)', href: SRC.soleTrader },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, чи можна вже списати неоплачений рахунок і як виправити ALV — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Чи треба чекати завершення банкрутства клієнта?', a: 'Ні. Рахунок за продаж можна списати, коли оплати обґрунтовано вже не чекають, наприклад після безрезультатного стягнення. Остаточна втрата потрібна для позик та інших вимог, не пов’язаних із продажем.' },
        { q: 'У декларації за який місяць зменшують ALV?', a: 'За календарний місяць, до якого кредитну втрату за хорошою бухгалтерською практикою слід віднести в обліку. Декларацію місяця продажу не виправляють.' },
        { q: 'Клієнт заплатив після списання. Що робити?', a: 'Отриману суму без податку додають до податкової бази місяця надходження за ставкою на дату продажу, а в податку на прибуток вона стає доходом цього року.' },
      ],
    },
  },
};
