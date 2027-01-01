import type { Guide } from './types';

// Q&A page: "How long must I keep receipts and invoices, and is a photo enough — can I throw away the paper
// receipt?" Facts verified 2026-12-14, verbatim:
// - Kirjanpitolaki 1336/1997 (Finlex) 2 luku 10 § 1 mom.: "Tilinpäätös, toimintakertomus, kirjanpidot, tililuettelo
//   sekä luettelo kirjanpidoista ja aineistoista on säilytettävä vähintään 10 vuotta tilikauden päättymisestä siten,
//   että 6, 7 ja 9 §:n vaatimukset täyttyvät." 2 mom.: "Jollei muualla laissa ole säädetty pitempää määräaikaa
//   säilyttämiselle, tilikauden tositteet, liiketapahtumia koskeva kirjeenvaihto sekä muu kuin 1 momentissa mainittu
//   kirjanpitoaineisto on säilytettävä vähintään kuusi vuotta sen vuoden lopusta, jonka aikana tilikausi on
//   päättynyt siten, että 6, 7 ja 9 §:n vaatimukset täyttyvät."
// - KPL 2 luku 7 § 1 mom.: "Tositteita, kirjanpitoja sekä muuta kirjanpitoaineistoa tulee käsitellä ja säilyttää
//   niin, että niiden sisältöä voi vaikeuksitta tarkastella ja tarvittaessa tulostaa selväkielisessä muodossa."
//   2 mom.: "Tositteen, kirjanpidon tai muun kirjanpitoaineiston sisältöä ei saa muuttaa tai poistaa tilinpäätöksen
//   laatimisen jälkeen." 3 mom.: "Tositteen, kirjanpidon ja muun kirjanpitoaineiston muotoa saa muuttaa, jos se on
//   tarpeen käsittelyn, siirron tai säilytyksen vuoksi. Tällöin on varmistettava sisällön ja kirjausketjun
//   säilyminen."
// - KPL 2 luku 9 §: "Tilinpäätös, kirjanpidot, tositteet ja muu kirjanpitoaineisto on säilytettävä huolellisesti
//   7 §:n vaatimukset täyttävällä tavalla siten, että niiden tarkastelu Suomesta käsin on mahdollista viranomaiselle
//   ja tilintarkastajalle ilman aiheetonta viivettä."
// - KPL 2 luku 5 §: "Kirjauksen on perustuttava päivättyyn ja järjestelmällisesti numeroituun tai vastaavalla
//   tavalla yksilöityyn tositteeseen, joka todentaa liiketapahtuman."; "Milloin kirjauksen perusteeksi ei saada
//   ulkopuolisen antamaa tositetta, kirjaus tulee todentaa kirjanpitovelvollisen itsensä laatiman ja
//   asianmukaisesti varmennetun tositteen avulla."
// - Arvonlisäverolaki 1501/1993 (Finlex) 209 n § 2 mom.: "Laskut on säilytettävä vähintään kuusi vuotta sitä
//   kalenterivuotta seuraavan vuoden alusta, johon kuuluvalle kalenterikuukaudelle 13 luvun säännösten mukaisesti
//   kohdistettavaa myyntiä, ostoa, oikaisuerää tai ennakkomaksua laskut koskevat." (non-calendar financial year with
//   monthly VAT periods: "sen tilikauden päättymistä seuraavan vuoden alusta").
// - AVL 209 o §: "Edellä 209 n §:ssä tarkoitetut laskut on säilytettävä huolellisesti siten, että niiden tarkastelu
//   Suomessa on veroviranomaiselle mahdollista ilman aiheetonta viivettä ja ulkomailla sähköisesti säilytettäviin
//   laskuihin on lisäksi saatava täydellinen tosiaikainen tietokoneyhteys."
// - AVL 209 g §: "Elinkeinonharjoittajan on varmistettava antamiensa ja vastaanottamiensa 209 b §:ssä tarkoitettujen
//   laskujen alkuperän aitous sekä laskuissa mainittujen 209 e §:n 1 momentissa tarkoitettujen tietojen
//   muuttumattomuus ja luettavuus laskun antamishetkestä laskun säilytysajan loppuun saakka."
// - AVL 102 a § 1 mom. (verified 2026-11-30 for vuokrasopimus-tositteena): "vähennysoikeuden edellytyksenä on, että
//   verovelvollisella on ostamastaan tavarasta tai palvelusta myyjän antama 209 e ja 209 f §:n mukainen lasku tai
//   muu laskuna toimiva tosite."
// - Vero, Kirjanpito, tilikausi, verokausi (updated 16.5.2025): "Tilikauden tositteet, liiketapahtumia koskeva
//   kirjeenvaihto sekä muukin mahdollinen liiketapahtumia varmentava kirjanpitoaineisto on säilytettävä vähintään
//   6 vuotta sen vuoden lopusta lukien, jonka aikana tilikausi on päättynyt."
// - Vero, syventävä ohje Laskutusvaatimukset arvonlisäverotuksessa, 7 Laskujen säilyttäminen: "Verovelvollisen on
//   itse huolehdittava laskujen säilytyksestä riippumatta siitä, kuka laskut on laatinut."; "Laskut on säilytettävä
//   vähintään kuusi vuotta."
// - Worked example (own arithmetic): financial year 1.1.–31.12.2026 → vouchers 6 years from the end of 2026 =
//   31.12.2032 (AVL: 6 years from 1.1.2027 = the same day); financial statements 10 years from 31.12.2026 =
//   31.12.2036. Financial year 1.7.2025–30.6.2026 ends in 2026 → vouchers also until 31.12.2032.
// - Not used (could not be verified on an official source: kirjanpitolautakunta.fi returned 403): the wording of
//   the KILA general guideline on bookkeeping methods and materials (20.4.2021). The answer on destroying the paper
//   receipt rests on KPL 2:7 § 1 and 3 mom. only. Thermal-paper fading is given as a practical tip, not as a rule.
// - Review fixes 2026-12-14: (1) caution note after the photo section — keep the paper original when a copy cannot
//   show everything (e.g. a signed or stamped original that is itself proof); destroying material so that a correct
//   picture of the business cannot be obtained can be a bookkeeping offence (rikoslaki 39/1889, 30 luku 9–10 §,
//   kirjanpitorikos / törkeä kirjanpitorikos) — given as "can be", paraphrased, not quoted; (2) ru/uk KPL 2:9 §
//   "viranomaiselle" rendered as "authorities (incl. tax)" instead of "tax authorities"; (3) et lead
//   "Alusdokumendid (tšekid, ostuarved)" — vouchers, not only expense documents.
// Updated for 2027 (2026-12-24): worked example moved one year (own arithmetic, KPL 2:10 §): financial year
//   1.1.–31.12.2027 → vouchers until 31.12.2033, financial statements until 31.12.2037.
const VERO = 'https://www.vero.fi';

const SRC = {
  kpl: 'https://www.finlex.fi/fi/lainsaadanto/1997/1336',
  avl: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
  bookkeeping: `${VERO}/yritykset-ja-yhteisot/yritystoiminta/uusi-yritys/kirjanpito-tilikausi-verokausi/`,
  bookkeepingEn: `${VERO}/en/businesses-and-corporations/business-operations/setting-up-a-business/accounting-financial-year-tax-period/`,
  invoicing: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/48090/laskutusvaatimukset-arvonlisaverotuksessa3/`,
  invoicingEn: `${VERO}/en/detailed-guidance/guidance/48090/vat-invoice-requirements/`,
};

export const kuittienSailyttaminen: Guide = {
  slug: 'kuittien-sailyttaminen',
  datePublished: '2026-12-17',
  dateModified: '2027-01-01',
  content: {
    ru: {
      title: 'Сколько хранить чеки и счета и хватит ли фотографии — можно ли выбросить бумажный чек?',
      description: 'Чеки и счета хранят 6 лет, tilinpäätös — 10 лет. Чёткая электронная копия заменяет бумагу, если остаётся читаемой и неизменной весь срок.',
      lead: 'Документы (чеки, счета поставщиков) хранят не меньше шести лет с конца года, в котором закончился финансовый год, а tilinpäätös и бухгалтерские книги — не меньше десяти лет. Хранить документы в электронном виде закон разрешает, поэтому чёткая фотография или скан может заменить бумажный чек — если на ней читается всё содержание, она не меняется и находится по проводке весь срок хранения.',
      body: [
        { t: 'h2', x: 'Сколько лет хранить' },
        { t: 'p', x: 'По закону о бухгалтерском учёте (KPL 2:10 §) tilinpäätös, отчёт о деятельности, бухгалтерские книги, план счетов и перечень книг и материалов хранят не меньше 10 лет с конца финансового года. Документы финансового года, переписку о хозяйственных операциях и прочие материалы учёта — не меньше шести лет с конца того года, в котором закончился финансовый год. Закон об ALV (AVL 209 n §) требует того же для счетов поставщиков и копий своих счетов: не меньше шести лет с начала года, следующего за календарным годом, к которому относится продажа или покупка.' },
        { t: 'p', x: 'Пример: финансовый год совпадает с календарным. Чек 2027 года хранится до 31.12.2033, а tilinpäätös за 2027 год — до 31.12.2037.' },
        { t: 'h2', x: 'Хватит ли фотографии или скана' },
        { t: 'p', x: 'Бумага законом не требуется. Документы и прочие материалы учёта нужно обрабатывать и хранить так, чтобы их содержание можно было без труда просмотреть и при необходимости распечатать в понятном виде (KPL 2:7 §). Форму материала можно менять, если это нужно для обработки, передачи или хранения, — при условии, что содержание и связь документа с проводкой сохраняются. Поэтому бумажный чек можно заменить фотографией или сканом и выбросить оригинал после проверки копии: виден весь чек, читается каждая строка, изображение привязано к нужной проводке и больше не меняется. После составления tilinpäätös содержание документа менять или удалять нельзя. Для счетов с ALV закон отдельно требует обеспечить подлинность происхождения, неизменность и читаемость данных до конца срока хранения (AVL 209 g §).' },
        { t: 'note', x: 'Бумажный оригинал сохраните, если копия не может передать всего, — например, подписанный или проштампованный оригинал, который сам служит доказательством. Уничтожение материалов, из-за которого нельзя получить верное представление о деятельности фирмы, может быть преступлением в учёте (rikoslaki 30 luku 9–10 §, kirjanpitorikos), поэтому проверяйте копию до того, как выбросить бумагу.' },
        { t: 'h2', x: 'Где и как хранить' },
        { t: 'p', x: 'Материалы хранят так, чтобы органы власти (в т. ч. налоговая) и аудитор могли просмотреть их из Финляндии без неоправданной задержки (KPL 2:9 §). Для счетов то же сказано в AVL 209 o §: если счета хранятся в электронном виде за границей, к ним нужен полный доступ в реальном времени. Облачный сервис подходит, если доступ к материалам сохраняется весь срок — в том числе при смене программы или бухгалтерской фирмы. Электронные счета (verkkolasku) и PDF-счета хранят как исходные файлы, распечатывать их не нужно.' },
        { t: 'h2', x: 'Если чек потерялся' },
        { t: 'p', x: 'Каждая проводка должна опираться на документ, подтверждающий операцию (KPL 2:5 §). Если документ от внешней стороны получить нельзя, проводку подтверждают документом, составленным самой фирмой и надлежаще заверенным: что куплено, у кого, когда, для чего и за сколько, плюс данные об оплате, например выписка банка. Вычесть ALV без счёта продавца или документа, который служит счётом, нельзя (AVL 102 a §), поэтому вся уплаченная сумма идёт в расходы без вычета налога. Сначала попросите у продавца копию — её часто можно получить из кассовой системы или в личном кабинете интернет-магазина.' },
        { t: 'h2', x: 'Практические советы' },
        { t: 'ul', items: [
          'Фотографируйте чек в день покупки: весь чек от края до края, прямо сверху, при хорошем свете.',
          'Чек на термобумаге может выцвести задолго до конца срока хранения — не держите бумагу единственным экземпляром.',
          'Прежде чем выбросить бумагу, проверьте по снимку дату, продавца, сумму и ALV.',
          'Электронные счета и PDF из почты храните исходными файлами.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 2 luku 5, 7, 9 ja 10 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 102 a, 209 g, 209 n ja 209 o §', href: SRC.avl },
          { label: 'Vero: Kirjanpito, tilikausi, verokausi', href: SRC.bookkeeping },
          { label: 'Vero: Laskutusvaatimukset arvonlisäverotuksessa, 7 Laskujen säilyttäminen', href: SRC.invoicing },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, сколько хранить документ и подойдёт ли фотография вместо чека — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'До какого числа хранить чеки 2027 года?', a: 'Если финансовый год совпадает с календарным — как минимум до 31.12.2033. Tilinpäätös и книги за 2027 год — до 31.12.2037.' },
        { q: 'Можно ли выбросить бумажный чек после того, как я его сфотографировал?', a: 'Да, если на снимке чётко виден весь чек, он привязан к проводке и остаётся неизменным и читаемым весь срок хранения. Если снимок неразборчив, сохраните бумагу.' },
        { q: 'Чек потерялся. Можно ли всё равно провести расход?', a: 'Сначала попросите копию у продавца. Если её не получить, составьте датированное пояснение о покупке и приложите данные об оплате. Вычесть ALV без счёта нельзя.' },
      ],
    },
    fi: {
      title: 'Kuinka kauan kuitit ja laskut pitää säilyttää, ja riittääkö valokuva – voiko paperikuitin heittää pois?',
      description: 'Kuitit ja ostolaskut säilytetään 6 vuotta, tilinpäätös 10 vuotta. Selkeä sähköinen kopio korvaa paperin, kun se pysyy luettavana ja muuttumattomana.',
      lead: 'Tositteet, kuten kuitit ja ostolaskut, säilytetään vähintään kuusi vuotta sen vuoden lopusta, jonka aikana tilikausi päättyi, ja tilinpäätös sekä kirjanpidot vähintään kymmenen vuotta. Laki sallii säilyttää tositteet sähköisesti, joten selkeä valokuva tai skannaus voi korvata paperikuitin – kunhan koko sisältö on luettavissa, se pysyy muuttumattomana ja löytyy kirjauksen kautta koko säilytysajan.',
      body: [
        { t: 'h2', x: 'Kuinka monta vuotta' },
        { t: 'p', x: 'Kirjanpitolain (KPL 2:10 §) mukaan tilinpäätös, toimintakertomus, kirjanpidot, tililuettelo sekä luettelo kirjanpidoista ja aineistoista säilytetään vähintään 10 vuotta tilikauden päättymisestä. Tilikauden tositteet, liiketapahtumia koskeva kirjeenvaihto ja muu kirjanpitoaineisto säilytetään vähintään kuusi vuotta sen vuoden lopusta, jonka aikana tilikausi on päättynyt. Arvonlisäverolaki (AVL 209 n §) vaatii samaa ostolaskuilta ja myyntilaskujen jäljennöksiltä: vähintään kuusi vuotta sitä kalenterivuotta seuraavan vuoden alusta, jolle myynti tai osto kohdistuu.' },
        { t: 'p', x: 'Esimerkki: tilikausi on kalenterivuosi. Vuoden 2027 kuitti säilytetään 31.12.2033 asti ja vuoden 2027 tilinpäätös 31.12.2037 asti.' },
        { t: 'h2', x: 'Riittääkö valokuva tai skannaus' },
        { t: 'p', x: 'Laki ei vaadi paperia. Tositteet ja muu kirjanpitoaineisto on käsiteltävä ja säilytettävä niin, että niiden sisältöä voi vaikeuksitta tarkastella ja tarvittaessa tulostaa selväkielisessä muodossa (KPL 2:7 §). Aineiston muotoa saa muuttaa, jos se on tarpeen käsittelyn, siirron tai säilytyksen vuoksi, kunhan sisällön ja kirjausketjun säilyminen varmistetaan. Paperikuitin voi siis korvata kuvalla tai skannauksella ja hävittää alkuperäisen, kun kopio on tarkistettu: koko kuitti näkyy, jokainen rivi on luettavissa, kuva on liitetty oikeaan kirjaukseen eikä sitä enää muuteta. Tilinpäätöksen laatimisen jälkeen tositteen sisältöä ei saa muuttaa eikä poistaa. Alv-laskuilta laki vaatii lisäksi, että alkuperän aitous sekä tietojen muuttumattomuus ja luettavuus varmistetaan säilytysajan loppuun asti (AVL 209 g §).' },
        { t: 'note', x: 'Säilytä paperinen alkuperäinen, jos kopio ei voi näyttää kaikkea – esimerkiksi allekirjoitettu tai leimattu alkuperäinen, joka itse toimii todisteena. Aineiston hävittäminen niin, ettei liiketoiminnasta saa oikeaa kuvaa, voi olla kirjanpitorikos (rikoslaki 30 luku 9–10 §), joten tarkista kopio ennen paperin hävittämistä.' },
        { t: 'h2', x: 'Missä ja miten säilytetään' },
        { t: 'p', x: 'Aineisto säilytetään niin, että viranomainen ja tilintarkastaja voivat tarkastella sitä Suomesta käsin ilman aiheetonta viivettä (KPL 2:9 §). Laskuista sama sanotaan AVL 209 o §:ssä: jos laskuja säilytetään sähköisesti ulkomailla, niihin on oltava täydellinen tosiaikainen tietokoneyhteys. Pilvipalvelu kelpaa, kun pääsy aineistoon säilyy koko säilytysajan – myös ohjelman tai tilitoimiston vaihtuessa. Verkkolaskut ja pdf-laskut säilytetään alkuperäisinä tiedostoina; niitä ei tarvitse tulostaa.' },
        { t: 'h2', x: 'Jos kuitti puuttuu' },
        { t: 'p', x: 'Kirjauksen on perustuttava tositteeseen, joka todentaa liiketapahtuman (KPL 2:5 §). Jos ulkopuolisen antamaa tositetta ei saada, kirjaus todennetaan itse laaditulla ja asianmukaisesti varmennetulla tositteella: mitä ostettiin, keneltä, milloin, mihin tarkoitukseen ja paljonko, sekä maksutieto, esimerkiksi tiliote. Arvonlisäveroa ei voi vähentää ilman myyjän laskua tai muuta laskuna toimivaa tositetta (AVL 102 a §), joten koko maksettu summa kirjataan kuluksi ilman alv-vähennystä. Pyydä ensin myyjältä kopio – sen saa usein kassajärjestelmästä tai verkkokaupan asiakastililtä.' },
        { t: 'h2', x: 'Käytännön vinkit' },
        { t: 'ul', items: [
          'Kuvaa kuitti ostopäivänä: koko kuitti reunasta reunaan, suoraan ylhäältä, hyvässä valossa.',
          'Lämpöpaperikuitti voi haalistua lukukelvottomaksi kauan ennen säilytysajan loppua – älä säilytä paperia ainoana kappaleena.',
          'Tarkista kuvasta ennen paperin hävittämistä, että päivämäärä, myyjä, summa ja alv näkyvät.',
          'Säilytä verkkolaskut ja sähköpostilla tulleet pdf-laskut alkuperäisinä tiedostoina.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 2 luku 5, 7, 9 ja 10 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 102 a, 209 g, 209 n ja 209 o §', href: SRC.avl },
          { label: 'Vero: Kirjanpito, tilikausi, verokausi', href: SRC.bookkeeping },
          { label: 'Vero: Laskutusvaatimukset arvonlisäverotuksessa, 7 Laskujen säilyttäminen', href: SRC.invoicing },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten kuinka kauan tosite säilytetään ja kelpaako valokuva tositteeksi, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Mihin asti vuoden 2027 kuitit pitää säilyttää?', a: 'Kun tilikausi on kalenterivuosi, vähintään 31.12.2033 asti. Vuoden 2027 tilinpäätös ja kirjanpidot säilytetään 31.12.2037 asti.' },
        { q: 'Voinko heittää paperikuitin pois, kun olen kuvannut sen?', a: 'Voit, kun kuvasta näkyy koko kuitti selvästi, kuva on liitetty kirjaukseen ja se säilyy muuttumattomana ja luettavana koko säilytysajan. Jos kuvasta ei saa selvää, säilytä paperi.' },
        { q: 'Kuitti katosi. Voinko silti kirjata kulun?', a: 'Pyydä ensin kopio myyjältä. Jos sitä ei saa, laadi päivätty selvitys ostosta ja liitä mukaan maksutieto. Alv-vähennystä ei voi tehdä ilman laskua.' },
      ],
    },
    en: {
      title: 'How long must I keep receipts and invoices, and is a photo enough — can I throw away the paper receipt?',
      description: 'Finland: keep receipts and invoices for 6 years, financial statements for 10. A clear digital copy can replace paper if it stays legible and unchanged.',
      lead: 'Vouchers such as receipts and supplier invoices must be kept for at least six years from the end of the year in which the financial year ended; the financial statements and the books for at least ten years. The law allows vouchers to be kept electronically, so a clear photo or scan can replace the paper receipt — as long as the whole content is legible, stays unchanged and can be found through the entry for the entire retention period.',
      body: [
        { t: 'h2', x: 'How many years' },
        { t: 'p', x: 'Under the Accounting Act (KPL 2:10 §), the financial statements, the annual report, the books, the chart of accounts and the list of books and materials must be kept for at least 10 years from the end of the financial year. The vouchers of the financial year, correspondence on business transactions and other bookkeeping material must be kept for at least six years from the end of the year in which the financial year ended. The VAT Act (section 209 n) requires the same for purchase invoices and copies of sales invoices: at least six years from the start of the year following the calendar year to which the sale or purchase is allocated.' },
        { t: 'p', x: 'Example: the financial year is the calendar year. A 2027 receipt must be kept until 31 December 2033, and the 2027 financial statements until 31 December 2037.' },
        { t: 'h2', x: 'Is a photo or a scan enough?' },
        { t: 'p', x: 'The law does not require paper. Vouchers and other bookkeeping material must be handled and kept so that their content can be viewed without difficulty and, if needed, printed in a clear form (KPL 2:7 §). The form of the material may be changed when this is needed for processing, transfer or storage, provided that the content and the audit trail are preserved. So you can replace a paper receipt with a photo or scan and throw away the original once you have checked the copy: the whole receipt is visible, every line is legible, the image is attached to the right entry and is no longer changed. After the financial statements have been prepared, the content of a voucher may not be changed or deleted. For VAT invoices the law also requires that the authenticity of origin and the integrity and legibility of the data are ensured until the end of the retention period (VAT Act section 209 g).' },
        { t: 'note', x: 'Keep the paper original if the copy cannot show everything — for example a signed or stamped original that itself serves as proof. Destroying material so that a correct picture of the business cannot be obtained can be a bookkeeping offence (Criminal Code, chapter 30, sections 9–10, kirjanpitorikos), so check the copy before you discard the paper.' },
        { t: 'h2', x: 'Where and how to keep them' },
        { t: 'p', x: 'The material must be kept so that the authorities and the auditor can examine it from Finland without undue delay (KPL 2:9 §). The VAT Act says the same about invoices in section 209 o: if invoices are stored electronically abroad, there must also be full real-time online access to them. A cloud service is fine as long as access to the material lasts for the entire retention period — also when you change software or accounting firm. E-invoices and PDF invoices are kept as the original files; you do not need to print them.' },
        { t: 'h2', x: 'If a receipt is missing' },
        { t: 'p', x: 'Every entry must be based on a voucher that verifies the transaction (KPL 2:5 §). If no voucher from an outside party can be obtained, the entry is verified with a voucher the business prepares itself and duly verifies: what was bought, from whom, when, for what purpose and for how much, together with the payment details, such as a bank statement. VAT cannot be deducted without the seller’s invoice or another document serving as an invoice (VAT Act section 102 a), so the whole amount paid is booked as an expense with no VAT deduction. First ask the seller for a copy — it can often be printed from the till system or found in your web shop account.' },
        { t: 'h2', x: 'Practical tips' },
        { t: 'ul', items: [
          'Photograph the receipt on the day of purchase: the whole receipt edge to edge, straight from above, in good light.',
          'A thermal-paper receipt can fade until illegible long before the retention period ends — do not keep the paper as the only copy.',
          'Before throwing the paper away, check on the photo that the date, the seller, the amount and the VAT are visible.',
          'Keep e-invoices and PDF invoices received by email as the original files.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Accounting Act 1336/1997, chapter 2, sections 5, 7, 9 and 10 (in Finnish)', href: SRC.kpl },
          { label: 'Finlex: VAT Act 1501/1993, sections 102 a, 209 g, 209 n and 209 o (in Finnish)', href: SRC.avl },
          { label: 'Vero: Accounting, financial year and tax period', href: SRC.bookkeepingEn },
          { label: 'Vero: VAT invoice requirements', href: SRC.invoicingEn },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'For Debit Credit clients, usual accounting and tax questions — such as how long to keep a voucher and whether a photo will do as one — are included in the service at no extra cost, in Finnish or Russian. Assignments that require separate research are charged as extra work.' },
      ],
      faq: [
        { q: 'Until when must I keep my 2027 receipts?', a: 'If the financial year is the calendar year, at least until 31 December 2033. The 2027 financial statements and books are kept until 31 December 2037.' },
        { q: 'Can I throw away the paper receipt once I have photographed it?', a: 'Yes, if the photo clearly shows the whole receipt, is attached to the entry and stays unchanged and legible for the entire retention period. If the photo is hard to read, keep the paper.' },
        { q: 'I lost a receipt. Can I still book the expense?', a: 'First ask the seller for a copy. If you cannot get one, write a dated explanation of the purchase and attach the payment details. VAT cannot be deducted without an invoice.' },
      ],
    },
    et: {
      title: 'Kui kaua tuleb tšekke ja arveid säilitada ning kas fotost piisab – kas paberist tšeki võib ära visata?',
      description: 'Soomes säilitatakse tšekke ja arveid 6 aastat, majandusaasta aruannet 10 aastat. Selge e-koopia asendab paberi, kui see jääb loetavaks ja muutmata.',
      lead: 'Alusdokumendid (tšekid, ostuarved) tuleb säilitada vähemalt kuus aastat selle aasta lõpust, mil majandusaasta lõppes, ning majandusaasta aruanne (tilinpäätös) ja raamatupidamisregistrid vähemalt kümme aastat. Seadus lubab dokumente säilitada elektrooniliselt, nii et selge foto või skaneering võib paberist tšeki asendada – kui kogu sisu on loetav, ei muutu ja on kande kaudu leitav kogu säilitusaja jooksul.',
      body: [
        { t: 'h2', x: 'Mitu aastat' },
        { t: 'p', x: 'Soome raamatupidamisseaduse (KPL 2:10 §) järgi säilitatakse majandusaasta aruanne, tegevusaruanne, raamatupidamisregistrid, kontoplaan ning registrite ja materjalide loetelu vähemalt 10 aastat majandusaasta lõpust. Majandusaasta alusdokumente, äritehinguid puudutavat kirjavahetust ja muud raamatupidamismaterjali säilitatakse vähemalt kuus aastat selle aasta lõpust, mil majandusaasta lõppes. Käibemaksuseadus (AVL 209 n §) nõuab sama ostuarvetelt ja müügiarvete koopiatelt: vähemalt kuus aastat selle kalendriaasta lõpust, millesse müük või ost kuulub.' },
        { t: 'p', x: 'Näide: majandusaasta on kalendriaasta. 2027. aasta tšekki säilitatakse kuni 31.12.2033 ja 2027. aasta aruannet kuni 31.12.2037.' },
        { t: 'h2', x: 'Kas fotost või skaneeringust piisab' },
        { t: 'p', x: 'Seadus paberit ei nõua. Alusdokumente ja muud raamatupidamismaterjali tuleb töödelda ja säilitada nii, et nende sisu saab vaevata vaadata ja vajaduse korral selgel kujul välja printida (KPL 2:7 §). Materjali vormi võib muuta, kui see on vajalik töötlemiseks, edastamiseks või säilitamiseks, tingimusel et sisu ja seos kandega säilivad. Seega võib paberist tšeki asendada foto või skaneeringuga ja originaali ära visata, kui koopia on üle kontrollitud: kogu tšekk on näha, iga rida on loetav, pilt on lisatud õige kande juurde ja seda enam ei muudeta. Pärast majandusaasta aruande koostamist ei tohi dokumendi sisu muuta ega kustutada. Käibemaksuga arvete puhul nõuab seadus lisaks, et päritolu ehtsus ning andmete muutumatus ja loetavus oleks tagatud säilitusaja lõpuni (AVL 209 g §).' },
        { t: 'note', x: 'Hoia paberist originaal alles, kui koopia ei suuda kõike edasi anda – näiteks allkirjastatud või templiga originaal, mis ise on tõendiks. Materjali hävitamine nii, et ettevõtte tegevusest ei ole võimalik saada õiget pilti, võib olla raamatupidamiskuritegu (Soome karistusseadustik, rikoslaki 30. peatükk 9–10 §, kirjanpitorikos), seega kontrolli koopia enne paberi äraviskamist üle.' },
        { t: 'h2', x: 'Kus ja kuidas säilitada' },
        { t: 'p', x: 'Materjali tuleb säilitada nii, et ametiasutused ja audiitor saaksid seda Soomest põhjendamatu viivituseta vaadata (KPL 2:9 §). Arvete kohta ütleb sama AVL 209 o §: kui arveid säilitatakse elektrooniliselt välismaal, peab nendele olema täielik reaalajas juurdepääs. Pilveteenus sobib, kui juurdepääs materjalile püsib kogu säilitusaja – ka siis, kui vahetad tarkvara või raamatupidamisbürood. E-arveid ja PDF-arveid säilitatakse algsete failidena, neid ei ole vaja välja printida.' },
        { t: 'h2', x: 'Kui tšekk puudub' },
        { t: 'p', x: 'Iga kanne peab põhinema dokumendil, mis tõendab äritehingut (KPL 2:5 §). Kui välise osapoole dokumenti ei ole võimalik saada, tõendatakse kanne ettevõtte enda koostatud ja nõuetekohaselt kinnitatud dokumendiga: mida osteti, kellelt, millal, mis eesmärgil ja kui palju, koos makseandmetega, näiteks pangaväljavõttega. Käibemaksu ei saa maha arvata ilma müüja arve või arvena toimiva dokumendita (AVL 102 a §), nii et kogu makstud summa kirjendatakse kuluks ilma käibemaksu mahaarvamiseta. Küsi esmalt müüjalt koopiat – selle saab sageli kassasüsteemist või e-poe kliendikontolt.' },
        { t: 'h2', x: 'Praktilised nõuanded' },
        { t: 'ul', items: [
          'Pildista tšekk ostupäeval: kogu tšekk servast servani, otse ülevalt, heas valguses.',
          'Termopaberil tšekk võib tuhmuda loetamatuks ammu enne säilitusaja lõppu – ära hoia paberit ainsa eksemplarina.',
          'Enne paberi äraviskamist kontrolli fotolt, et kuupäev, müüja, summa ja käibemaks on näha.',
          'Säilita e-arved ja e-postiga saadud PDF-arved algsete failidena.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 2 luku 5, 7, 9 ja 10 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 102 a, 209 g, 209 n ja 209 o §', href: SRC.avl },
          { label: 'Vero: Accounting, financial year and tax period', href: SRC.bookkeepingEn },
          { label: 'Vero: VAT invoice requirements', href: SRC.invoicingEn },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks kui kaua dokumenti säilitada ja kas foto sobib alusdokumendiks, sisalduvad teenuses lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kui kaua tuleb 2027. aasta tšekke säilitada?', a: 'Kui majandusaasta on kalendriaasta, vähemalt kuni 31.12.2033. 2027. aasta aruanne ja registrid säilitatakse kuni 31.12.2037.' },
        { q: 'Kas võin paberist tšeki ära visata, kui olen selle pildistanud?', a: 'Võid, kui fotol on kogu tšekk selgelt näha, foto on lisatud kande juurde ning jääb kogu säilitusaja muutmata ja loetavaks. Kui fotost ei saa aru, hoia paber alles.' },
        { q: 'Tšekk kadus. Kas kulu saab ikkagi kirjendada?', a: 'Küsi esmalt müüjalt koopiat. Kui seda ei saa, koosta ostu kohta dateeritud selgitus ja lisa makseandmed. Ilma arveta käibemaksu maha arvata ei saa.' },
      ],
    },
    uk: {
      title: 'Скільки зберігати чеки й рахунки і чи вистачить фото — чи можна викинути паперовий чек?',
      description: 'Чеки й рахунки зберігають 6 років, tilinpäätös — 10 років. Чітка електронна копія замінює папір, якщо лишається читабельною й незмінною.',
      lead: 'Документи (чеки, рахунки постачальників) зберігають щонайменше шість років від кінця року, в якому закінчився фінансовий рік, а tilinpäätös і бухгалтерські книги — щонайменше десять років. Закон дозволяє зберігати документи в електронному вигляді, тож чітке фото чи скан може замінити паперовий чек — якщо на ньому читається весь зміст, він не змінюється і знаходиться за проводкою весь строк зберігання.',
      body: [
        { t: 'h2', x: 'Скільки років зберігати' },
        { t: 'p', x: 'За законом про бухгалтерський облік (KPL 2:10 §) tilinpäätös, звіт про діяльність, бухгалтерські книги, план рахунків і перелік книг та матеріалів зберігають щонайменше 10 років від кінця фінансового року. Документи фінансового року, листування щодо господарських операцій та інші матеріали обліку — щонайменше шість років від кінця того року, в якому закінчився фінансовий рік. Закон про ALV (AVL 209 n §) вимагає того самого для рахунків постачальників і копій власних рахунків: щонайменше шість років від початку року, що настає за календарним роком, до якого належить продаж чи купівля.' },
        { t: 'p', x: 'Приклад: фінансовий рік збігається з календарним. Чек 2027 року зберігається до 31.12.2033, а tilinpäätös за 2027 рік — до 31.12.2037.' },
        { t: 'h2', x: 'Чи вистачить фото або скану' },
        { t: 'p', x: 'Папір закон не вимагає. Документи та інші матеріали обліку треба обробляти й зберігати так, щоб їхній зміст можна було без труднощів переглянути і за потреби роздрукувати у зрозумілому вигляді (KPL 2:7 §). Форму матеріалу можна змінювати, якщо це потрібно для обробки, передачі чи зберігання, — за умови, що зміст і зв’язок документа з проводкою зберігаються. Тож паперовий чек можна замінити фото або сканом і викинути оригінал після перевірки копії: видно весь чек, читається кожен рядок, зображення прив’язане до потрібної проводки і більше не змінюється. Після складання tilinpäätös зміст документа змінювати чи видаляти не можна. Для рахунків з ALV закон окремо вимагає забезпечити справжність походження, незмінність і читабельність даних до кінця строку зберігання (AVL 209 g §).' },
        { t: 'note', x: 'Паперовий оригінал збережіть, якщо копія не може передати всього, — наприклад, підписаний або проштампований оригінал, який сам є доказом. Знищення матеріалів, через яке неможливо отримати правильне уявлення про діяльність фірми, може бути злочином у сфері обліку (rikoslaki 30 luku 9–10 §, kirjanpitorikos), тому перевіряйте копію, перш ніж викинути папір.' },
        { t: 'h2', x: 'Де і як зберігати' },
        { t: 'p', x: 'Матеріали зберігають так, щоб органи влади (зокрема податкова) та аудитор могли переглянути їх із Фінляндії без невиправданої затримки (KPL 2:9 §). Щодо рахунків те саме сказано в AVL 209 o §: якщо рахунки зберігаються в електронному вигляді за кордоном, до них потрібен повний доступ у реальному часі. Хмарний сервіс підходить, якщо доступ до матеріалів зберігається весь строк — зокрема у разі зміни програми чи бухгалтерської фірми. Електронні рахунки (verkkolasku) і PDF-рахунки зберігають як вихідні файли, роздруковувати їх не потрібно.' },
        { t: 'h2', x: 'Якщо чек загубився' },
        { t: 'p', x: 'Кожна проводка має ґрунтуватися на документі, що підтверджує операцію (KPL 2:5 §). Якщо документ від зовнішньої сторони отримати неможливо, проводку підтверджують документом, який фірма склала сама і належно засвідчила: що куплено, у кого, коли, для чого і за скільки, плюс дані про оплату, наприклад виписка банку. Відрахувати ALV без рахунку продавця або документа, що його замінює, не можна (AVL 102 a §), тому вся сплачена сума йде у витрати без відрахування податку. Спершу попросіть у продавця копію — її часто можна отримати з касової системи або в кабінеті інтернет-магазину.' },
        { t: 'h2', x: 'Практичні поради' },
        { t: 'ul', items: [
          'Фотографуйте чек у день покупки: весь чек від краю до краю, прямо згори, при доброму світлі.',
          'Чек на термопапері може вицвісти задовго до кінця строку зберігання — не тримайте папір єдиним примірником.',
          'Перш ніж викинути папір, перевірте на знімку дату, продавця, суму та ALV.',
          'Електронні рахунки та PDF з пошти зберігайте вихідними файлами.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 2 luku 5, 7, 9 ja 10 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 102 a, 209 g, 209 n ja 209 o §', href: SRC.avl },
          { label: 'Vero: Kirjanpito, tilikausi, verokausi', href: SRC.bookkeeping },
          { label: 'Vero: VAT invoice requirements', href: SRC.invoicingEn },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, скільки зберігати документ і чи підійде фото замість чека — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'До якого числа зберігати чеки 2027 року?', a: 'Якщо фінансовий рік збігається з календарним — щонайменше до 31.12.2033. Tilinpäätös і книги за 2027 рік — до 31.12.2037.' },
        { q: 'Чи можна викинути паперовий чек, якщо я його сфотографував?', a: 'Так, якщо на знімку чітко видно весь чек, він прив’язаний до проводки й лишається незмінним і читабельним весь строк зберігання. Якщо знімок нерозбірливий, збережіть папір.' },
        { q: 'Чек загубився. Чи можна все одно провести витрату?', a: 'Спершу попросіть копію в продавця. Якщо її не отримати, складіть датоване пояснення щодо покупки й додайте дані про оплату. Відрахувати ALV без рахунку не можна.' },
      ],
    },
  },
};
