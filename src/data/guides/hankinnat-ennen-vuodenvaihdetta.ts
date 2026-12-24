import type { Guide } from './types';

// Q&A page: "Is it worth buying equipment or other things before the year ends to reduce taxes?"
// Facts verified 2026-12-17, verbatim:
// - Elinkeinoverolaki 360/1968 (Finlex) 22 §: "Meno on sen verovuoden kulua, jonka aikana sen suorittamisvelvollisuus
//   on syntynyt, jollei jäljempänä muuta säädetä. Vähäiset menoerät saadaan kuitenkin lukea sen verovuoden kuluksi,
//   jona niiden maksu on tapahtunut."
// - EVL 23 §: "Korko ja vuokra samoin kuin muu sellainen meno, jonka suuruus määräytyy ajan kulumisen perusteella, on
//   sen verovuoden kulua, jolta se suoritetaan."
// - EVL 28 §: "Vaihto-omaisuuden hankintameno on sen verovuoden kulua, jona vaihto-omaisuus on luovutettu, kulutettu
//   tai menetetty."
// - EVL 30 §: "Menojäännös on verovuoden aikana käyttöönotetun irtaimen käyttöomaisuuden hankintamenojen ja
//   aikaisemmin käyttöönotetun irtaimen käyttöomaisuuden poistamattomien hankintamenojen summa …"; "Verovuoden poiston
//   suuruus saa olla enintään 25 prosenttia menojäännöksestä."; 5 mom.: "Enintään 1 200 euron suuruinen menojäännös
//   saadaan poistaa kerralla."
// - EVL 33 §: "poistetaan verovelvollisen vaatiessa irtaimen kuluvan käyttöomaisuuden hankintameno kokonaisuudessaan
//   sinä verovuonna, jona omaisuus on otettu käyttöön, jos käyttöomaisuuden: [1) todennäköinen taloudellinen
//   käyttöaika on enintään kolme vuotta; 2) hankintameno on enintään 1 200 euroa]"; "Edellä 1 momentin 2 kohdassa
//   tarkoitettuna pienhankintana pidetään käyttöomaisuushyödykettä tai, jos useat käyttöomaisuushyödykkeet yhdessä
//   muodostavat kiinteän kokonaisuuden, tällaista käyttöomaisuushyödykkeiden muodostamaa kokonaisuutta.
//   Pienhankintoina saadaan verovuonna vähentää yhteensä enintään 3 600 euroa." (The two list items are confirmed
//   by the Vero guide annex: "todennäköinen taloudellinen käyttöaika enintään 3 vuotta tai hankintameno enintään
//   1 200 euroa, kuitenkin enintään 3 600 euroa verovuodessa".)
// - Vero, syventävä ohje Poistot elinkeinoverotuksessa (VH/3556/00.01.00/2025, 3.9.2025), 2.4: "Hyödykkeestä saa
//   siten tehdä verotuksessa poistot ensimmäistä kertaa sinä verovuonna, jonka aikana hyödyke on otettu käyttöön.
//   Sillä, missä vaiheessa verovuotta käyttöönotto on tapahtunut, ei ole merkitystä. Pelkästään hyödykkeen
//   tilaamista, toimittamista, laskuttamista, asentamista tai koekäyttöä ei pidetä käyttöön ottamisena"; 4.2:
//   "verovelvollinen ei voi tehdä verotuksessa poistoja, ellei vastaavia poistoja tehdä tulosvaikutteisesti myös
//   kirjanpidossa."
// - Vero, syventävä ohje Koneiden ja laitteiden korotetut poistot verovuosina 2020–2025 (31.1.2023, päivitetty
//   23.8.2023): "enintään 50 prosenttia koneen tai laitteen poistamatta olevasta hankintamenosta"; "Lakia ei
//   sovelleta verovuonna 2026." No extension for 2026 found (searched vero.fi / government proposals 2026).
// - Vero, Poistot (osakeyhtiö, päivitetty 1.1.2026): "Koneista, kalustosta ja niihin verrattavasta irtaimesta
//   käyttöomaisuudesta voi tehdä enintään 25 %:n vuotuisen poiston."
// - Laki tuloverolain muuttamisesta 1099/2026 (vahvistettu 27.11.2026, julkaistu 1.12.2026; HE 151/2026 vp), TVL
//   124 § 2 mom.: yhteisöveroprosentti 18; "Lagens 124 § 2 mom. tillämpas första gången vid beskattningen för
//   skatteåret 2027." Enacted law — no "according to Vero" hedge. Vero news (päivitetty 30.11.2026):
//   "Yhteisöveroprosentti alenee 20 prosentista 18 prosenttiin verovuonna 2027."
// - Corrections 2026-12-17: taken-into-use applies to fixed assets only (EVL 30, 33 §), goods/services count when
//   received (EVL 22 §); December VAT deduction requires December invoicing (AVL 142 §); 3-year rule wording =
//   "todennäköinen taloudellinen käyttöaika" in all locales.
// - Kirjanpitolaki 1336/1997 (Finlex) 3 luku 3 §: "tilikaudelle kuuluvien tuottojen ja kulujen huomioon ottaminen
//   riippumatta niihin perustuvien maksujen suorituspäivästä (suoriteperuste)"; "Vähäisiä kirjauksia, jotka on tehty
//   laskuperusteisesti tai maksuperusteisesti, ei ole tarpeen oikaista ja täydentää suoriteperusteen mukaisiksi ennen
//   tilinpäätöksen laatimista, ellei niiden yhteisvaikutus ole olennainen."
// - Arvonlisäverolaki 1501/1993 (Finlex) 141 §: deduction "kohdistetaan sille kalenterikuukaudelle, jonka aikana:
//   ostettu tavara tai palvelu on vastaanotettu"; 142 §: during the financial year "sille kalenterikuukaudelle, jonka
//   aikana … on veloitettu"; 143 § 1 mom.: a taxpayer applying 137 § (turnover up to 500 000 €) "on kohdistettava
//   vähennys … sille kalenterikuukaudelle, jonka aikana ostohinta tai sen osa on maksettu".
// - Vero, Yritystoiminta, tulonhankkimistoiminta ja harrastustoiminta henkilöverotuksessa (VH/8236/00.01.00/2024):
//   "Verovelvollisen elantomenot eivät ole verotuksessa vähennyskelpoisia (TVL 31 § 4 momentti)" (as verified for
//   lounas-yrityksen-kortilla.ts, 18.11.2026).
// - Worked example (own arithmetic): 1 000 € + 25,5 % VAT = 1 255 €; 20 % × 1 000 = 200 €; 18 % × 1 000 = 180 €;
//   25 % × 10 000 = 2 500 €, 20 % × 2 500 = 500 €; 25 % × 7 500 = 1 875 €.
// - Left out (not verified on an official source): exact sole-trader marginal rates and the capital/earned income
//   split percentages; a fiscal year that is not the calendar year is described generally.
// Updated for 2027 (verified 2026-12-24): the page now speaks of year-end 2027. corporateRate (30.11.2026): "Uutta 18
//   prosentin verokantaa sovelletaan ensimmäisen kerran verovuodelta 2027 toimitettavassa verotuksessa." Increased
//   depreciation covers tax years 2020–2025 only; no extension found. Own arithmetic: 18 % × 1 000 = 180 €;
//   25 % × 10 000 = 2 500 €, 18 % × 2 500 = 450 €; 25 % × 7 500 = 1 875 €.
const VERO = 'https://www.vero.fi';

const SRC = {
  evl: 'https://www.finlex.fi/fi/lainsaadanto/1968/360',
  kpl: 'https://www.finlex.fi/fi/lainsaadanto/1997/1336',
  avl: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
  depreciationGuide: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/102183/poistot-elinkeinoverotuksessa4/`,
  oyDepreciation: `${VERO}/yritykset-ja-yhteisot/verot-ja-maksut/osakeyhtio-ja-osuuskunta/tuloverotus/poistot/`,
  oyDepreciationEn: `${VERO}/en/businesses-and-corporations/taxes-and-charges/limited-companies-and-cooperatives/income-tax/depreciation-expenses/`,
  soleDepreciation: `${VERO}/yritykset-ja-yhteisot/verot-ja-maksut/liikkeen-tai-ammatinharjoittaja/vahennykset/poistot-ja-pienhankinnat/`,
  soleDepreciationEn: `${VERO}/en/businesses-and-corporations/taxes-and-charges/taxation-of-self-employed-individuals/deductions/depreciation-and-full-deductions-for-low-value-assets/`,
  increased: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/82959/koneiden-ja-laitteiden-korotetut-poistot-verovuosina-2020-2025/`,
  corporateRate: `${VERO}/tietoa-verohallinnosta/uutishuone/verotuksen_muutoksia/yhteisoveroprosentti-alenee-ja-elinkeinotoiminnan-tappioiden-vahentamisaika-pitenee/`,
};

export const hankinnatEnnenVuodenvaihdetta: Guide = {
  slug: 'hankinnat-ennen-vuodenvaihdetta',
  datePublished: '2026-12-21',
  dateModified: '2027-01-01',
  content: {
    ru: {
      title: 'Стоит ли купить технику или что-то ещё до конца года, чтобы заплатить меньше налогов?',
      description: 'Покупка в декабре ради налогов: экономия — лишь доля цены, год определяет поставка, мелкие покупки до 1 200 € сразу (до 3 600 €), остальное — 25 % в год.',
      lead: 'Только если вещь вам и так нужна. Покупка уменьшает налогооблагаемую прибыль, поэтому oy экономит не больше 18 % цены, а владелец toiminimi — свою предельную ставку налога; остальные деньги всё равно потрачены. И в расходы 2027 года покупка попадает, только если её получили до 31 декабря (оборудование — ещё и начали использовать), — заказа или оплаты в декабре мало.',
      body: [
        { t: 'h2', x: 'Сколько покупка экономит на самом деле' },
        { t: 'p', x: 'Расход уменьшает прибыль, а налог платится с прибыли. Для oy ставка налога за 2027 налоговый год — 18 % (laki 1099/2026; за 2026 год ещё 20 %): ноутбук за 1 000 € снижает налог на 180 €, а 820 € фирма тратит из своих денег. У toiminimi прибыль облагается как личный доход владельца по прогрессивной шкале, с делением на капитальный и трудовой доход, поэтому экономия равна его предельной ставке. ALV фирма-плательщик вычитает в любом случае, так что он не довод для покупки.' },
        { t: 'h2', x: 'Год определяет получение, а не заказ или оплата' },
        { t: 'p', x: 'По закону о налогообложении предпринимательского дохода (EVL 22 §) расход относится к году, когда возникла обязанность за него заплатить, — обычно когда товар получен или услуга оказана. Бухгалтерия тоже ведётся по начислению: расходы учитываются в своём периоде независимо от даты оплаты (KPL 3:3 §). Для оборудования важно ещё и начало использования: Vero прямо пишет, что заказ, доставка, выставление счёта, монтаж или пробный запуск сами по себе не считаются вводом в эксплуатацию. Заказ в декабре с поставкой в январе — расход следующего года. Товар для перепродажи становится расходом, только когда продан или израсходован (EVL 28 §), — склад «под Новый год» налог не уменьшает. Если финансовый год фирмы не календарный, всё это относится к его концу.' },
        { t: 'h2', x: 'Мелкие покупки: до 1 200 € сразу, но не больше 3 600 € в год' },
        { t: 'p', x: 'Вещь стоимостью не больше 1 200 € можно по выбору фирмы списать целиком в году, когда её начали использовать (EVL 33 §). Таких мелких покупок за налоговый год можно списать в сумме не больше 3 600 €. Несколько вещей, которые вместе образуют одно целое, считаются одной покупкой: компьютерный комплект не делится на части, чтобы каждая уложилась в 1 200 €. Вещь, вероятный экономический срок службы которой не больше трёх лет, тоже можно списать сразу, независимо от цены.' },
        { t: 'h2', x: 'Дорогое оборудование: не больше 25 % в год' },
        { t: 'p', x: 'Машины, оборудование и мебель дороже этих порогов списываются амортизацией — не больше 25 % остаточной стоимости в год (EVL 30 §). В первый год месяц ввода не важен: машина, введённая в декабре, даёт такую же амортизацию, как купленная в январе. Но это лишь четверть цены, а амортизацию для налога можно сделать, только если такая же учтена в бухгалтерии. Повышенная амортизация 50 % действовала только в 2020–2025 годах; на 2027 год её нет.' },
        { t: 'h2', x: 'Предоплата за следующий год' },
        { t: 'p', x: 'Годовая подписка или аренда на 2028 год, оплаченная в декабре, — расход 2028 года: такие расходы относятся к периоду, за который платят (EVL 23 §), а в бухгалтерии они переносятся на следующий год. Мелкие суммы закон разрешает учесть по дате оплаты, если в совокупности они несущественны. У toiminimi вычитается только деловая доля покупки: личные расходы на жизнь не вычитаются.' },
        { t: 'h2', x: 'Пример' },
        { t: 'p', x: 'Oy покупает ноутбук за 1 000 € + ALV 25,5 % = 1 255 €. Его доставили и начали использовать 20.12.2027: 1 000 € списываются в 2027 году как мелкая покупка, налог меньше на 180 €, а 255 € ALV фирма вычитает в декабрьской декларации, если счёт выставлен в декабре (при кассовом методе — в месяце оплаты). Если ноутбук приедет 5.1.2028, расход относится к 2028 году. Станок за 10 000 €, введённый в декабре 2027 года, даёт в 2027 году не больше 2 500 € амортизации (налог меньше на 450 €), в 2028 году — не больше 1 875 €.' },
        { t: 'links', items: [
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 22, 23, 28, 30 ja 33 §', href: SRC.evl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 3 luku 3 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 141–143 §', href: SRC.avl },
          { label: 'Vero: Poistot elinkeinoverotuksessa', href: SRC.depreciationGuide },
          { label: 'Vero: Koneiden ja laitteiden korotetut poistot verovuosina 2020–2025', href: SRC.increased },
          { label: 'Vero: Yhteisöveroprosentti alenee 18 prosenttiin', href: SRC.corporateRate },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, в какой год попадёт покупка и можно ли списать её сразу — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Я оплатил заказ 30 декабря, а товар придёт в январе. Это расход этого года?', a: 'Нет. Расход относится к году, когда товар получен, а оборудование — когда его начали использовать. Оплата в декабре год не меняет.' },
        { q: 'Можно ли списать сразу ноутбук за 1 100 €?', a: 'Да, если цена без ALV не больше 1 200 € и общая сумма таких мелких покупок за налоговый год не превышает 3 600 €.' },
        { q: 'Есть ли в 2027 году повышенная амортизация 50 %?', a: 'Нет. Она применялась только в 2020–2025 годах. В 2027 году для машин и оборудования действует обычный максимум — 25 % в год.' },
      ],
    },
    fi: {
      title: 'Kannattaako ennen vuodenvaihdetta ostaa laitteita tai muuta, jotta verot pienenevät?',
      description: 'Joulukuun hankinnat ja verot: säästö on vain osa hinnasta, vuoden ratkaisee toimitus, pienhankinnat 1 200 € kerralla (3 600 €), muut 25 % vuodessa.',
      lead: 'Vain jos tarvitset hankinnan joka tapauksessa. Hankinta pienentää verotettavaa tulosta, joten osakeyhtiö säästää enintään 18 % hinnasta ja toiminimen omistaja oman rajaveroprosenttinsa verran – loput rahat on silti käytetty. Lisäksi hankinta on vuoden 2027 kulu vain, jos se on vastaanotettu (käyttöomaisuus myös otettu käyttöön) viimeistään 31.12.; tilaus tai maksu joulukuussa ei riitä.',
      body: [
        { t: 'h2', x: 'Paljonko hankinta oikeasti säästää' },
        { t: 'p', x: 'Kulu pienentää tulosta, ja vero maksetaan tuloksesta. Osakeyhtiön verokanta on verovuonna 2027 18 % (laki 1099/2026; verovuonna 2026 vielä 20 %): 1 000 euron kannettava pienentää veroa 180 eurolla, ja 820 euroa yhtiö maksaa omista rahoistaan. Toiminimen tulos verotetaan omistajan tulona progressiivisesti ja jaetaan pääoma- ja ansiotuloon, joten säästö on omistajan rajaveroprosentin suuruinen. Arvonlisäveron verovelvollinen yritys vähentää joka tapauksessa, joten se ei ole syy ostaa.' },
        { t: 'h2', x: 'Vuoden ratkaisee vastaanotto, ei tilaus tai maksu' },
        { t: 'p', x: 'Elinkeinoverolain 22 §:n mukaan meno on sen verovuoden kulua, jonka aikana sen suorittamisvelvollisuus on syntynyt – yleensä kun tavara on vastaanotettu tai palvelu suoritettu. Kirjanpidossakin noudatetaan suoriteperustetta: kulut otetaan huomioon maksupäivästä riippumatta (KPL 3:3 §). Käyttöomaisuudessa ratkaisee lisäksi käyttöönotto: Verohallinnon mukaan pelkkää tilaamista, toimittamista, laskuttamista, asentamista tai koekäyttöä ei pidetä käyttöön ottamisena. Joulukuussa tilattu ja tammikuussa toimitettu on seuraavan vuoden kulu. Myytäväksi ostettu tavara on kulua vasta, kun se on myyty tai kulutettu (EVL 28 §), joten varaston kasvattaminen ei pienennä veroa. Jos tilikausi ei ole kalenterivuosi, sama koskee tilikauden loppua.' },
        { t: 'h2', x: 'Pienhankinnat: enintään 1 200 € kerralla, yhteensä 3 600 € vuodessa' },
        { t: 'p', x: 'Enintään 1 200 euron käyttöomaisuushyödykkeen saa vaatimuksesta vähentää kokonaan sinä verovuonna, jona se on otettu käyttöön (EVL 33 §). Pienhankintoina saa vähentää verovuodessa yhteensä enintään 3 600 euroa. Jos useat hyödykkeet muodostavat kiinteän kokonaisuuden, ne ovat yksi hankinta: tietokonekokonaisuutta ei jaeta osiin, jotta kukin jäisi alle 1 200 euron. Hyödykkeen, jonka todennäköinen taloudellinen käyttöaika on enintään kolme vuotta, saa vähentää kerralla hinnasta riippumatta.' },
        { t: 'h2', x: 'Kalliimmat koneet: enintään 25 % vuodessa' },
        { t: 'p', x: 'Rajat ylittävät koneet, laitteet ja kalusteet vähennetään poistoina, enintään 25 % menojäännöksestä vuodessa (EVL 30 §). Käyttöönottokuukaudella ei ole merkitystä: joulukuussa käyttöön otetusta koneesta saa saman poiston kuin tammikuussa hankitusta. Se on kuitenkin vain neljännes hinnasta, ja verotuksessa poiston voi tehdä vain, jos vastaava poisto tehdään myös kirjanpidossa. Korotetut 50 prosentin poistot koskivat vain verovuosia 2020–2025, joten niitä ei voi tehdä verovuonna 2027.' },
        { t: 'h2', x: 'Ennakkoon maksetut ensi vuoden menot' },
        { t: 'p', x: 'Joulukuussa maksettu vuoden 2028 vuosilisenssi tai vuokra on vuoden 2028 kulu: ajan kulumisen perusteella määräytyvä meno on sen vuoden kulua, jolta se suoritetaan (EVL 23 §), ja kirjanpidossa se siirretään siirtosaamisiin. Vähäiset menoerät saa kirjata maksun mukaan, jos niiden yhteisvaikutus ei ole olennainen. Toiminimessä vähennetään vain liiketoiminnan osuus: elantomenot eivät ole vähennyskelpoisia.' },
        { t: 'h2', x: 'Esimerkki' },
        { t: 'p', x: 'Osakeyhtiö ostaa kannettavan: 1 000 € + alv 25,5 % = 1 255 €. Se toimitetaan ja otetaan käyttöön 20.12.2027: 1 000 € vähennetään vuonna 2027 pienhankintana, vero pienenee 180 eurolla, ja 255 € arvonlisäveroa vähennetään joulukuun ilmoituksella, jos se on laskutettu joulukuussa (maksuperusteisesti maksukuukaudelta). Jos kone tulee 5.1.2028, kulu kuuluu vuodelle 2028. Joulukuussa 2027 käyttöön otetusta 10 000 euron koneesta saa vuonna 2027 enintään 2 500 € poistoa (vero pienenee 450 eurolla) ja vuonna 2028 enintään 1 875 €.' },
        { t: 'links', items: [
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 22, 23, 28, 30 ja 33 §', href: SRC.evl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 3 luku 3 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 141–143 §', href: SRC.avl },
          { label: 'Vero: Poistot elinkeinoverotuksessa', href: SRC.depreciationGuide },
          { label: 'Vero: Poistot ja pienhankinnat (liikkeen- ja ammatinharjoittaja)', href: SRC.soleDepreciation },
          { label: 'Vero: Koneiden ja laitteiden korotetut poistot verovuosina 2020–2025', href: SRC.increased },
          { label: 'Vero: Yhteisöveroprosentti alenee 18 prosenttiin', href: SRC.corporateRate },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten mille vuodelle hankinta kuuluu ja saako sen vähentää kerralla, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Maksoin tilauksen 30.12., mutta tavara tulee tammikuussa. Onko se tämän vuoden kulu?', a: 'Ei. Meno kuuluu vuodelle, jona tavara on vastaanotettu, ja käyttöomaisuus vuodelle, jona se on otettu käyttöön. Joulukuun maksu ei muuta vuotta.' },
        { q: 'Saako 1 100 euron kannettavan vähentää kerralla?', a: 'Kyllä, jos hinta ilman arvonlisäveroa on enintään 1 200 € ja verovuoden pienhankinnat ovat yhteensä enintään 3 600 €.' },
        { q: 'Saako vuonna 2027 tehdä 50 prosentin korotettuja poistoja?', a: 'Ei. Ne koskivat vain verovuosia 2020–2025. Vuonna 2027 koneiden ja kaluston poisto on enintään 25 % vuodessa.' },
      ],
    },
    en: {
      title: 'Is it worth buying equipment or other things before the year ends to reduce taxes?',
      description: 'December purchases and tax in Finland: you save only a share of the price, delivery decides the year, €1,200 items at once (max €3,600), others 25 % a year.',
      lead: 'Only if you need the thing anyway. A purchase reduces taxable profit, so a limited company saves at most 18 % of the price and a sole trader his or her marginal tax rate; the rest of the money is still spent. And it counts for 2027 only if it is received (equipment: also taken into use) by 31 December: ordering or paying in December is not enough.',
      body: [
        { t: 'h2', x: 'What a purchase really saves' },
        { t: 'p', x: 'An expense reduces profit, and tax is paid on profit. The corporate tax rate of an oy is 18 % for tax year 2027 (laki 1099/2026; still 20 % for 2026): a €1,000 laptop cuts the tax by €180, and the company pays the other €820 out of its own money. A toiminimi’s profit is taxed as the owner’s income at progressive rates and split into capital and earned income, so the saving equals the owner’s marginal rate. A VAT-registered business deducts the VAT anyway, so VAT is no reason to buy.' },
        { t: 'h2', x: 'Receipt decides the year, not the order or payment' },
        { t: 'p', x: 'Under the Business Income Tax Act (EVL 22 §), an expense belongs to the tax year in which the obligation to pay it arose, usually when the goods are received or the service is performed. The accounts follow the accrual principle too: costs count in their period whatever the payment date (KPL 3:3 §). For equipment, the start of use also matters: Vero states that ordering, delivery, invoicing, installation or a test run alone is not taking an asset into use. An order placed in December and delivered in January is next year’s expense. Goods bought for resale become an expense only when sold or used up (EVL 28 §), so stocking up does not cut the tax. If the financial year is not the calendar year, all this applies to its end.' },
        { t: 'h2', x: 'Small purchases: up to €1,200 at once, €3,600 a year in total' },
        { t: 'p', x: 'An asset costing at most €1,200 may, at the business’s request, be deducted in full in the year it is taken into use (EVL 33 §). Such small purchases may total at most €3,600 per tax year. Several items that form a fixed whole count as one purchase: a computer set is not split so that each part stays under €1,200. An asset with a probable economic useful life of no more than three years may also be deducted at once, whatever its price.' },
        { t: 'h2', x: 'More expensive equipment: at most 25 % a year' },
        { t: 'p', x: 'Machinery, equipment and furniture above these limits are deducted through depreciation, at most 25 % of the remaining balance a year (EVL 30 §). The month of first use does not matter in the first year: a machine taken into use in December gets the same depreciation as one bought in January. But that is only a quarter of the price, and depreciation can be claimed in taxation only if the same depreciation is booked in the accounts. The increased 50 % depreciation applied only to tax years 2020–2025; it does not apply in 2027.' },
        { t: 'h2', x: 'Prepaying next year’s costs' },
        { t: 'p', x: 'An annual licence or rent for 2028 paid in December is a 2028 expense: costs that accrue with time belong to the year they are paid for (EVL 23 §), and in the accounts they are carried forward as prepaid expenses. Minor items may be booked by payment date if their combined effect is not material. A sole trader deducts only the business share of a purchase: personal living expenses are not deductible.' },
        { t: 'h2', x: 'Example' },
        { t: 'p', x: 'An oy buys a laptop for €1,000 + VAT 25.5 % = €1,255. It is delivered and taken into use on 20 December 2027: €1,000 is deducted in 2027 as a small purchase, the tax falls by €180, and the €255 VAT is deducted in the December VAT return if it was invoiced in December (on the cash basis, in the month of payment). If the laptop arrives on 5 January 2028, the expense belongs to 2028. A €10,000 machine taken into use in December 2027 gives at most €2,500 depreciation in 2027 (tax €450 lower) and at most €1,875 in 2028.' },
        { t: 'links', items: [
          { label: 'Finlex: Business Income Tax Act 360/1968, sections 22, 23, 28, 30, 33 (in Finnish)', href: SRC.evl },
          { label: 'Finlex: Accounting Act 1336/1997, chapter 3, section 3 (in Finnish)', href: SRC.kpl },
          { label: 'Finlex: VAT Act 1501/1993, sections 141–143 (in Finnish)', href: SRC.avl },
          { label: 'Vero: Depreciation expenses (limited companies)', href: SRC.oyDepreciationEn },
          { label: 'Vero: Depreciation and full deductions for low-value assets (self-employed)', href: SRC.soleDepreciationEn },
          { label: 'Vero: Poistot elinkeinoverotuksessa (in Finnish)', href: SRC.depreciationGuide },
          { label: 'Vero: Corporate tax rate falls to 18 % (in Finnish)', href: SRC.corporateRate },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as which year a purchase belongs to and whether it can be deducted at once, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'I paid for an order on 30 December, but the goods arrive in January. Is it this year’s expense?', a: 'No. The expense belongs to the year the goods are received, and equipment to the year it is taken into use. Paying in December does not change the year.' },
        { q: 'Can I deduct a €1,100 laptop at once?', a: 'Yes, if the price without VAT is at most €1,200 and your small purchases for the tax year total no more than €3,600.' },
        { q: 'Is the 50 % increased depreciation available in 2027?', a: 'No. It applied only to tax years 2020–2025. In 2027 machinery and equipment can be depreciated at most 25 % a year.' },
      ],
    },
    et: {
      title: 'Kas enne aasta lõppu tasub osta seadmeid või muud, et makse vähendada?',
      description: 'Detsembri ostud ja maksud Soomes: säästad vaid osa hinnast, aasta otsustab kättesaamine, kuni 1 200 € ostud korraga (kokku 3 600 €), muu 25 % aastas.',
      lead: 'Ainult siis, kui vajad asja niikuinii. Ost vähendab maksustatavat kasumit, nii et osaühing (oy) säästab kõige rohkem 18 % hinnast ja FIE (toiminimi) oma piirmaksumäära jagu; ülejäänud raha on ikkagi kulutatud. Ja 2027. aasta kuluks läheb ost ainult siis, kui see on 31. detsembriks kätte saadud (põhivara ka kasutusele võetud) – detsembris tellimisest või maksmisest ei piisa.',
      body: [
        { t: 'h2', x: 'Kui palju ost tegelikult säästab' },
        { t: 'p', x: 'Kulu vähendab kasumit ja maks makstakse kasumilt. Oy tulumaksumäär on 2027. maksuaastal 18 % (laki 1099/2026; 2026. aasta eest veel 20 %): 1 000-eurone sülearvuti vähendab maksu 180 euro võrra ja ülejäänud 820 eurot maksab ettevõte oma rahast. Toiminimi kasumit maksustatakse omaniku tuluna astmeliselt ning see jagatakse kapitali- ja töötuluks, nii et sääst võrdub omaniku piirmaksumääraga. Käibemaksukohustuslane arvab käibemaksu maha niikuinii, seega pole see põhjus osta.' },
        { t: 'h2', x: 'Aasta otsustab kättesaamine, mitte tellimus ega makse' },
        { t: 'p', x: 'Soome ettevõtlustulu maksustamise seaduse (EVL 22 §) järgi on kulu selle maksuaasta kulu, mil tekkis kohustus see tasuda – tavaliselt siis, kui kaup on kätte saadud või teenus osutatud. Raamatupidamises kehtib samuti tekkepõhisus: kulud arvestatakse oma perioodi maksepäevast sõltumata (KPL 3:3 §). Põhivara puhul loeb ka kasutuselevõtt: Vero sõnul ei ole tellimine, tarnimine, arve esitamine, paigaldamine ega proovikasutus üksi kasutuselevõtt. Detsembris tellitud ja jaanuaris tarnitud ost on järgmise aasta kulu. Edasimüügiks ostetud kaup muutub kuluks alles siis, kui see on müüdud või ära kasutatud (EVL 28 §), nii et laovarude suurendamine maksu ei vähenda. Kui majandusaasta ei ole kalendriaasta, kehtib kõik selle lõpu kohta.' },
        { t: 'h2', x: 'Väikesed ostud: kuni 1 200 € korraga, kokku 3 600 € aastas' },
        { t: 'p', x: 'Kuni 1 200-eurose vara võib ettevõtte soovil täielikult maha arvata aastal, mil see võeti kasutusele (EVL 33 §). Selliseid väikeseid oste võib maksuaastas maha arvata kokku kõige rohkem 3 600 eurot. Mitu eset, mis moodustavad koos kindla terviku, on üks ost: arvutikomplekti ei jagata osadeks, et iga osa jääks alla 1 200 euro. Vara, mille tõenäoline majanduslik kasutusiga on kuni kolm aastat, võib samuti korraga maha arvata, olenemata hinnast.' },
        { t: 'h2', x: 'Kallimad seadmed: kõige rohkem 25 % aastas' },
        { t: 'p', x: 'Piirmäärast kallimad masinad, seadmed ja mööbel arvatakse maha kulumina – kõige rohkem 25 % jääkväärtusest aastas (EVL 30 §). Esimesel aastal ei ole kasutuselevõtu kuu oluline: detsembris kasutusele võetud masin annab sama kulumi kui jaanuaris ostetu. See on siiski vaid veerand hinnast ning maksustamisel võib kulumit arvestada ainult siis, kui sama kulum on kirjendatud ka raamatupidamises. Suurendatud 50 % kulum kehtis ainult maksuaastatel 2020–2025; 2027. aastal seda ei ole.' },
        { t: 'h2', x: 'Järgmise aasta kulude ettemaks' },
        { t: 'p', x: 'Detsembris makstud 2028. aasta litsents või üür on 2028. aasta kulu: aja möödumisega kujunev kulu kuulub aastasse, mille eest see makstakse (EVL 23 §), ja raamatupidamises kantakse see ettemakstud kuluna edasi. Väikesed summad võib kirjendada maksepäeva järgi, kui nende koosmõju ei ole oluline. Toiminimi arvab maha ainult ostu ärilise osa: isiklikud elamiskulud ei ole mahaarvatavad.' },
        { t: 'h2', x: 'Näide' },
        { t: 'p', x: 'Oy ostab sülearvuti: 1 000 € + käibemaks 25,5 % = 1 255 €. See tarnitakse ja võetakse kasutusele 20.12.2027: 1 000 € arvatakse 2027. aastal maha väikese ostuna, maks väheneb 180 euro võrra ja 255 € käibemaksu arvatakse maha detsembri deklaratsioonis, kui arve on esitatud detsembris (kassapõhiselt maksekuul). Kui sülearvuti saabub 5.1.2028, kuulub kulu 2028. aastasse. Detsembris 2027 kasutusele võetud 10 000-eurone masin annab 2027. aastal kõige rohkem 2 500 € kulumit (maks 450 € väiksem) ja 2028. aastal kõige rohkem 1 875 €.' },
        { t: 'links', items: [
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 22, 23, 28, 30 ja 33 §', href: SRC.evl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 3 luku 3 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 141–143 §', href: SRC.avl },
          { label: 'Vero: Depreciation expenses (limited companies)', href: SRC.oyDepreciationEn },
          { label: 'Vero: Depreciation and full deductions for low-value assets (self-employed)', href: SRC.soleDepreciationEn },
          { label: 'Vero: Poistot elinkeinoverotuksessa', href: SRC.depreciationGuide },
          { label: 'Vero: Yhteisöveroprosentti alenee 18 prosenttiin', href: SRC.corporateRate },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks millisesse aastasse ost kuulub ja kas selle saab korraga maha arvata, kuuluvad teenuse sisse lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Maksin tellimuse eest 30. detsembril, aga kaup saabub jaanuaris. Kas see on selle aasta kulu?', a: 'Ei. Kulu kuulub aastasse, mil kaup kätte saadi, ja seade aastasse, mil see kasutusele võeti. Detsembris maksmine aastat ei muuda.' },
        { q: 'Kas 1 100-eurose sülearvuti saab korraga maha arvata?', a: 'Jah, kui hind ilma käibemaksuta on kuni 1 200 € ja maksuaasta väikesed ostud kokku ei ületa 3 600 eurot.' },
        { q: 'Kas 2027. aastal saab teha 50 % suurendatud kulumit?', a: 'Ei. See kehtis ainult maksuaastatel 2020–2025. 2027. aastal on masinate ja seadmete kulum kõige rohkem 25 % aastas.' },
      ],
    },
    uk: {
      title: 'Чи варто купити техніку або щось інше до кінця року, щоб заплатити менше податків?',
      description: 'Покупка в грудні заради податків: економія — лише частка ціни, рік визначає отримання, дрібні покупки до 1 200 € одразу (до 3 600 €), решта — 25 % на рік.',
      lead: 'Лише якщо річ вам і так потрібна. Покупка зменшує оподатковуваний прибуток, тому oy економить не більше 18 % ціни, а власник toiminimi — свою граничну ставку податку; решта грошей усе одно витрачена. І до витрат 2027 року покупка потрапляє, тільки якщо її отримали до 31 грудня (обладнання — ще й почали використовувати), — замовлення чи оплати в грудні замало.',
      body: [
        { t: 'h2', x: 'Скільки покупка заощаджує насправді' },
        { t: 'p', x: 'Витрата зменшує прибуток, а податок сплачується з прибутку. Для oy ставка податку за 2027 податковий рік — 18 % (laki 1099/2026; за 2026 рік ще 20 %): ноутбук за 1 000 € зменшує податок на 180 €, а 820 € фірма витрачає з власних грошей. Прибуток toiminimi оподатковується як дохід власника за прогресивною шкалою з поділом на капітальний і трудовий дохід, тому економія дорівнює його граничній ставці. ALV фірма-платник відраховує в будь-якому разі, тож він не привід для покупки.' },
        { t: 'h2', x: 'Рік визначає отримання, а не замовлення чи оплата' },
        { t: 'p', x: 'За законом про оподаткування підприємницького доходу (EVL 22 §) витрата належить до року, коли виник обов’язок її сплатити, — зазвичай коли товар отримано або послугу надано. Бухгалтерія теж ведеться за принципом нарахування: витрати враховуються у своєму періоді незалежно від дати оплати (KPL 3:3 §). Для обладнання важливий ще й початок використання: Vero прямо зазначає, що замовлення, доставка, виставлення рахунку, монтаж чи пробний запуск самі по собі не є введенням в експлуатацію. Замовлення в грудні з доставкою в січні — витрата наступного року. Товар для перепродажу стає витратою лише тоді, коли його продано або використано (EVL 28 §), тож запаси «під Новий рік» податок не зменшують. Якщо фінансовий рік фірми не календарний, усе це стосується його кінця.' },
        { t: 'h2', x: 'Дрібні покупки: до 1 200 € одразу, але не більше 3 600 € на рік' },
        { t: 'p', x: 'Річ вартістю не більше 1 200 € можна за вибором фірми списати повністю в році, коли її почали використовувати (EVL 33 §). Таких дрібних покупок за податковий рік можна списати в сумі не більше 3 600 €. Кілька речей, що разом утворюють одне ціле, вважаються однією покупкою: комп’ютерний комплект не ділять на частини, щоб кожна вклалася в 1 200 €. Річ, імовірний економічний строк служби якої не більше трьох років, теж можна списати одразу, незалежно від ціни.' },
        { t: 'h2', x: 'Дороге обладнання: не більше 25 % на рік' },
        { t: 'p', x: 'Машини, обладнання й меблі дорожчі за ці пороги списуються амортизацією — не більше 25 % залишкової вартості на рік (EVL 30 §). У перший рік місяць введення не важливий: машина, введена в грудні, дає таку саму амортизацію, як куплена в січні. Але це лише чверть ціни, а амортизацію для податку можна зробити, тільки якщо таку саму враховано в бухгалтерії. Підвищена амортизація 50 % діяла лише у 2020–2025 роках; на 2027 рік її немає.' },
        { t: 'h2', x: 'Передоплата за наступний рік' },
        { t: 'p', x: 'Річна підписка чи оренда на 2028 рік, оплачена в грудні, — витрата 2028 року: такі витрати належать до періоду, за який платять (EVL 23 §), а в бухгалтерії їх переносять на наступний рік. Дрібні суми закон дозволяє враховувати за датою оплати, якщо разом вони несуттєві. У toiminimi відраховується лише ділова частка покупки: особисті витрати на життя не відраховуються.' },
        { t: 'h2', x: 'Приклад' },
        { t: 'p', x: 'Oy купує ноутбук за 1 000 € + ALV 25,5 % = 1 255 €. Його доставили й почали використовувати 20.12.2027: 1 000 € списуються у 2027 році як дрібна покупка, податок менший на 180 €, а 255 € ALV фірма відраховує в грудневій декларації, якщо рахунок виставлено в грудні (за касовим методом — у місяці оплати). Якщо ноутбук приїде 5.1.2028, витрата належить до 2028 року. Верстат за 10 000 €, введений у грудні 2027 року, дає у 2027 році не більше 2 500 € амортизації (податок менший на 450 €), у 2028 році — не більше 1 875 €.' },
        { t: 'links', items: [
          { label: 'Finlex: Elinkeinoverolaki 360/1968, 22, 23, 28, 30 ja 33 §', href: SRC.evl },
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 3 luku 3 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 141–143 §', href: SRC.avl },
          { label: 'Vero: Poistot elinkeinoverotuksessa', href: SRC.depreciationGuide },
          { label: 'Vero: Koneiden ja laitteiden korotetut poistot verovuosina 2020–2025', href: SRC.increased },
          { label: 'Vero: Yhteisöveroprosentti alenee 18 prosenttiin', href: SRC.corporateRate },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, до якого року належить покупка і чи можна списати її одразу — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Я оплатив замовлення 30 грудня, а товар прийде в січні. Це витрата цього року?', a: 'Ні. Витрата належить до року, коли товар отримано, а обладнання — коли його почали використовувати. Оплата в грудні рік не змінює.' },
        { q: 'Чи можна одразу списати ноутбук за 1 100 €?', a: 'Так, якщо ціна без ALV не більша за 1 200 € і загальна сума дрібних покупок за податковий рік не перевищує 3 600 €.' },
        { q: 'Чи є у 2027 році підвищена амортизація 50 %?', a: 'Ні. Вона застосовувалася лише у 2020–2025 роках. У 2027 році для машин і обладнання діє звичайний максимум — 25 % на рік.' },
      ],
    },
  },
};
