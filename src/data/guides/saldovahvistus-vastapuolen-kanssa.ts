import type { Guide } from './types';

// Q&A page: "I need a reconciliation of invoices and payments with a specific counterparty (customer or supplier).
// How is it done?" Facts verified 2026-12-14, verbatim. Review fixes 2026-12-14: KPL 1:1 a § is stated for sole
// traders only (heading «Luonnollisen henkilön kirjanpitovelvollisuus»), 2:3 § for anyone on cash basis, others via
// the books + tase-erittelyt (3:13 §); audit note follows PRH 2019 (customers, sometimes suppliers, or payments
// received after year end); retention split: reconciliation + correspondence ≥ 6 years, tase-erittelyt 10 years.
// - Kirjanpitolaki 1336/1997 (Finlex) 1 luku 1 a § (heading "Luonnollisen henkilön kirjanpitovelvollisuus") 2 mom.: "Liiketapahtumista tulee tehdä merkinnät siten, että
//   kirjanpitovelvollinen voi jatkuvasti selvittää ostovelkojen ja myyntisaamisten määrän ja kirjanpidosta voidaan
//   saada tarvittavat tiedot verovelvollisuuden täyttämiseksi."
// - KPL 2 luku 3 §: "Jos menot ja tulot kirjataan maksuperusteen mukaan, on ostovelat ja myyntisaamiset voitava
//   jatkuvasti selvittää."
// - KPL 3 luku 13 § (Tase-erittelyt): "Tilinpäätöstä varmentamaan on laadittava tase-erittelyt."; "Tase-erittelyihin
//   sovelletaan 2 luvun 7 ja 9 §:ää ja 10 §:n 1 ja 3 momenttia." (10 § 1 mom.: "Tilinpäätös, toimintakertomus,
//   kirjanpidot, tililuettelo sekä luettelo kirjanpidoista ja aineistoista on säilytettävä vähintään 10 vuotta
//   tilikauden päättymisestä").
// - KPL 2 luku 10 § 2 mom.: "tilikauden tositteet, liiketapahtumia koskeva kirjeenvaihto sekä muu kuin 1 momentissa
//   mainittu kirjanpitoaineisto on säilytettävä vähintään kuusi vuotta sen vuoden lopusta, jonka aikana tilikausi on
//   päättynyt".
// - The Accounting Act prescribes no form or document for a counterparty reconciliation (read through KPL; no such
//   provision) — the page says so as "the law does not prescribe a separate form", not as a cited rule.
// - Vero, syventävä ohje Laskutusvaatimukset arvonlisäverotuksessa: "Laskuna pidetään myös niitä laskuja ja kaikkia
//   tositteita sekä ilmoituksia, jotka sisältävät muutoksen tai viittauksen alkuperäiseen laskuun."
// - PRH, Laaduntarkastuksen vuosiraportti 2019 (tilintarkastusvalvonta), Myyntisaamiset: "Olemassaolo varmennetaan
//   tyypillisesti ulkopuolisin vahvistuksin tai tarkastamalla tilinpäätöshetkellä avoinna olevien myyntisaamisten
//   suorituksia pankkitililtä."; finding: "Tilintarkastaja ei ole pyytänyt saldovahvistusta tai tarkastanut
//   tilikauden jälkeen myyntisaamisiin tulleita suorituksia."
// - Worked example (own arithmetic): supplier statement 620 + 1 240 + 310 = 2 170 €; own ledger 1 240 + 310 =
//   1 550 €; difference 2 170 − 1 550 = 620 € = invoice paid 31.12, credited to the supplier 2.1.
// - Not used (no official source on allowed domains): ISA 505 "External confirmations" wording; KILA guidance on
//   the content of tase-erittelyt for small companies (PMA 1753/2015 contains no tase-erittely list; KPA 1339/1997
//   applies to companies other than small and micro ones); any rule on set-off (kuittaus) form — the written
//   agreement is given as practical advice only.
const SRC = {
  kpl: 'https://www.finlex.fi/fi/lainsaadanto/1997/1336',
  invoicing: 'https://www.vero.fi/syventavat-vero-ohjeet/ohje-hakusivu/48090/laskutusvaatimukset-arvonlisaverotuksessa3/',
  invoicingEn: 'https://www.vero.fi/en/detailed-guidance/guidance/48090/vat-invoice-requirements/',
  prhAudit:
    'https://www.prh.fi/material/sites/prh/attachments/tilintarkastusvalvonta/julkaisut/XOkjRUSje/Laaduntarkastuksen_vuosiraportti_2019.pdf',
};

export const saldovahvistusVastapuolenKanssa: Guide = {
  slug: 'saldovahvistus-vastapuolen-kanssa',
  datePublished: '2026-12-17',
  dateModified: '2026-12-17',
  content: {
    ru: {
      title: 'Нужна сверка счетов и оплат с конкретным клиентом или поставщиком. Как это делается?',
      description: 'Акт сверки в Финляндии: сравнить свои открытые счета с выпиской контрагента, найти причины расхождений, исправить их и сохранить сверку.',
      lead: 'Берут список открытых счетов по этому контрагенту из своей бухгалтерии и его выписку на ту же дату и сравнивают построчно: номер счёта, дата, сумма, ссылочный номер оплаты. Каждое расхождение объясняют и, если нужно, исправляют кредит-нотой или письменной договорённостью. Обязательной формы «акта сверки» финский закон не устанавливает — это обычная деловая практика.',
      body: [
        { t: 'h2', x: 'Что это и обязательно ли' },
        { t: 'p', x: 'По-фински сверку называют saldovahvistus (подтверждение сальдо) или avoimien erien täsmäytys (сверка открытых позиций). Закон о бухгалтерском учёте не предписывает отдельного документа сверки. У частного предпринимателя (toiminimi) долги поставщикам и долги клиентов должно быть можно в любой момент установить по бухгалтерии (KPL 1:1 a § 2 mom.), а при кассовом методе это требование действует для любой фирмы (KPL 2:3 §). У остальных — например, у oy с учётом по методу начисления — открытые позиции видны в бухгалтерии и в расшифровках баланса (tase-erittelyt, KPL 3:13 §), которые составляют к годовой отчётности. Сверка с контрагентом — простой способ убедиться, что эти цифры верны.' },
        { t: 'h2', x: 'Как провести сверку' },
        { t: 'ol', items: [
          'Выберите дату сверки, например 31.12 или конец месяца.',
          'Возьмите из бухгалтерии открытые позиции по контрагенту на эту дату: myyntireskontra для клиента, ostoreskontra для поставщика; у маленькой фирмы — список неоплаченных счетов.',
          'Попросите у контрагента выписку открытых позиций (avoimet erät) или выписку по счёту (tiliote) на ту же дату.',
          'Сопоставьте строки по номеру счёта, дате, сумме и ссылочному номеру (viitenumero). Совпавшие отметьте.',
          'Для каждой оставшейся строки найдите причину и решите, кто и что исправляет.',
        ] },
        { t: 'h2', x: 'Типичные причины расхождений' },
        { t: 'ul', items: [
          'Оплата в пути: отправлена в последний день, зачислена уже в следующем месяце.',
          'Кредит-нота есть у одной стороны, а у другой не получена или не проведена.',
          'Оплата отнесена не к тому счёту — например, из-за неверного ссылочного номера.',
          'Банковские комиссии или скидка за досрочную оплату уменьшили сумму.',
          'Курсовая разница, если счёт был в иностранной валюте.',
          'Счёт не дошёл до покупателя или ещё не проведён у него.',
        ] },
        { t: 'h2', x: 'Пример' },
        { t: 'p', x: 'Выписка поставщика на 31.12 показывает три открытых счёта: № 2041 — 620 €, № 2057 — 1 240 €, № 2063 — 310 €, всего 2 170 €. В вашей ostoreskontra открыты только № 2057 и № 2063, всего 1 550 €. Разница 620 € — это счёт № 2041: вы оплатили его 31.12, а поставщику деньги пришли 2.1. Исправлять ничего не нужно, в сверке пишут «оплата в пути, 620 €, оплачено 31.12». Если бы причиной была неполученная кредит-нота, её копию запросили бы у поставщика и провели.' },
        { t: 'h2', x: 'После сверки' },
        { t: 'p', x: 'Ошибку в счёте исправляют кредит-нотой или новым документом со ссылкой на исходный счёт: по данным Налоговой администрации (Vero) такой документ тоже считается счётом. Переплату возвращают либо зачитывают против другого счёта (kuittaus) — зачёт лучше согласовать письменно, хотя бы по электронной почте. Подписанную сверку и переписку храните вместе с бухгалтерскими материалами не менее шести лет с конца года, в котором закончился финансовый год. Если сверка подтверждает расшифровку баланса, учтите: сами расшифровки баланса хранят не менее 10 лет.' },
        { t: 'note', x: 'Аудиторы при проверке отчётности часто запрашивают подтверждение сальдо напрямую у клиентов (иногда и у поставщиков); вместо этого они могут проверить оплаты, поступившие после конца года. Если такой запрос пришёл к вам, сверьте суммы описанным выше способом и ответьте аудитору.' },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a §, 2:3 §, 2:10 §, 3:13 §', href: SRC.kpl },
          { label: 'Vero: Laskutusvaatimukset arvonlisäverotuksessa', href: SRC.invoicing },
          { label: 'PRH: Laaduntarkastuksen vuosiraportti 2019 (myyntisaamiset)', href: SRC.prhAudit },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, как понять расхождение с выпиской поставщика — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Обязан ли я подписывать акт сверки, если контрагент его прислал?', a: 'Закон не обязывает. Но ответить стоит: расхождение, найденное сейчас, проще исправить, чем в конце года.' },
        { q: 'Как часто делать сверку?', a: 'Закон срока не задаёт. Обычно её делают при расхождениях, при закрытии года и с крупными контрагентами — например, раз в квартал.' },
        { q: 'Сальдо разное, а все счета совпадают. Что проверить?', a: 'Оплаты: не отнесена ли оплата к другому счёту, не удержана ли банковская комиссия и не отправлен ли платёж в последний день периода.' },
      ],
    },
    fi: {
      title: 'Tarvitsen laskujen ja maksujen täsmäytyksen tietyn asiakkaan tai toimittajan kanssa. Miten se tehdään?',
      description: 'Saldovahvistus käytännössä: omat avoimet erät vastapuolen tiliotetta vasten, erojen tavalliset syyt, korjaus hyvityslaskulla ja täsmäytyksen säilytys.',
      lead: 'Otetaan kirjanpidosta vastapuolen avoimet erät ja vastapuolen oma ote samalta päivältä ja verrataan ne rivi riviltä: laskun numero, päivämäärä, summa ja viitenumero. Jokainen ero selvitetään ja tarvittaessa korjataan hyvityslaskulla tai kirjallisella sopimuksella. Laki ei määrää täsmäytykselle omaa lomaketta – kyse on tavallisesta liiketavasta.',
      body: [
        { t: 'h2', x: 'Mikä se on ja onko se pakollinen' },
        { t: 'p', x: 'Täsmäytystä kutsutaan saldovahvistukseksi tai avoimien erien täsmäytykseksi. Kirjanpitolaki ei määrää erillistä täsmäytysasiakirjaa. Toiminimen kirjanpito on pidettävä niin, että ostovelkojen ja myyntisaamisten määrä voidaan jatkuvasti selvittää (KPL 1:1 a § 2 mom.), ja sama vaatimus koskee jokaista, joka kirjaa maksuperusteisesti (KPL 2:3 §). Muilla – esimerkiksi suoriteperusteisesti kirjaavalla osakeyhtiöllä – avoimet erät näkyvät kirjanpidossa ja tilinpäätöstä varmentavissa tase-erittelyissä (KPL 3:13 §). Täsmäytys vastapuolen kanssa on yksinkertainen tapa varmistua siitä, että luvut pitävät paikkansa.' },
        { t: 'h2', x: 'Näin täsmäytys tehdään' },
        { t: 'ol', items: [
          'Valitse täsmäytyspäivä, esimerkiksi 31.12. tai kuukauden viimeinen päivä.',
          'Ota kirjanpidosta vastapuolen avoimet erät tuolta päivältä: asiakkaasta myyntireskontra, toimittajasta ostoreskontra; pienessä yrityksessä lista maksamattomista laskuista.',
          'Pyydä vastapuolelta avoimien erien luettelo tai tiliote samalta päivältä.',
          'Yhdistä rivit laskun numeron, päivämäärän, summan ja viitenumeron perusteella ja merkitse täsmäävät.',
          'Selvitä jokaisen jäljelle jääneen rivin syy ja sovi, kuka korjaa ja mitä.',
        ] },
        { t: 'h2', x: 'Tavallisimmat erojen syyt' },
        { t: 'ul', items: [
          'Maksu matkalla: lähetetty viimeisenä päivänä, saapunut vasta seuraavalla kaudella.',
          'Hyvityslasku on toisella osapuolella, mutta toinen ei ole saanut tai kirjannut sitä.',
          'Maksu on kohdistettu väärälle laskulle, esimerkiksi väärän viitenumeron vuoksi.',
          'Pankkikulut tai käteisalennus ovat pienentäneet maksua.',
          'Kurssiero, jos lasku oli ulkomaan valuutassa.',
          'Lasku ei ole tullut perille ostajalle tai on vielä kirjaamatta.',
        ] },
        { t: 'h2', x: 'Esimerkki' },
        { t: 'p', x: 'Toimittajan ote 31.12. näyttää kolme avointa laskua: nro 2041 620 €, nro 2057 1 240 € ja nro 2063 310 €, yhteensä 2 170 €. Omassa ostoreskontrassa avoinna ovat vain nro 2057 ja nro 2063, yhteensä 1 550 €. Ero 620 € on lasku nro 2041: maksoit sen 31.12., ja raha tuli toimittajalle 2.1. Korjattavaa ei ole; täsmäytykseen merkitään ”maksu matkalla 620 €, maksettu 31.12.”. Jos syy olisi saamatta jäänyt hyvityslasku, siitä pyydettäisiin kopio toimittajalta ja se kirjattaisiin.' },
        { t: 'h2', x: 'Täsmäytyksen jälkeen' },
        { t: 'p', x: 'Virheellinen lasku korjataan hyvityslaskulla tai uudella tositteella, joka viittaa alkuperäiseen laskuun; Verohallinnon mukaan sellainenkin tosite on lasku. Liikaa maksettu palautetaan tai kuitataan toista laskua vastaan – kuittaus kannattaa sopia kirjallisesti, vaikka sähköpostilla. Säilytä täsmäytys ja siihen liittyvä kirjeenvaihto kirjanpitoaineiston mukana vähintään kuusi vuotta sen vuoden lopusta, jonka aikana tilikausi päättyi. Jos täsmäytys tukee tase-erittelyä, muista, että tase-erittelyt itse säilytetään vähintään 10 vuotta.' },
        { t: 'note', x: 'Tilintarkastaja pyytää tilinpäätöstä tarkastaessaan usein saldovahvistuksen suoraan asiakkailta (joskus myös toimittajilta); sen sijaan hän voi tarkastaa tilikauden jälkeen tulleet suoritukset. Jos sinulle tulee tällainen pyyntö, täsmäytä summat yllä kuvatulla tavalla ja vastaa tilintarkastajalle.' },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a §, 2:3 §, 2:10 § ja 3:13 §', href: SRC.kpl },
          { label: 'Vero: Laskutusvaatimukset arvonlisäverotuksessa', href: SRC.invoicing },
          { label: 'PRH: Laaduntarkastuksen vuosiraportti 2019 (myyntisaamiset)', href: SRC.prhAudit },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten mistä ero toimittajan otteeseen johtuu, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Onko minun pakko allekirjoittaa vastapuolen lähettämä saldovahvistus?', a: 'Laki ei velvoita. Vastaaminen kannattaa silti: nyt löytynyt ero on helpompi korjata kuin tilinpäätöksessä.' },
        { q: 'Kuinka usein täsmäytys tehdään?', a: 'Laki ei määrää väliä. Tavallisesti se tehdään erojen ilmetessä, tilinpäätöksessä ja suurten vastapuolten kanssa esimerkiksi neljännesvuosittain.' },
        { q: 'Saldo eroaa, vaikka kaikki laskut täsmäävät. Mitä tarkistan?', a: 'Maksut: onko maksu kohdistettu toiselle laskulle, onko pankki pidättänyt kuluja tai onko maksu lähetetty kauden viimeisenä päivänä.' },
      ],
    },
    en: {
      title: 'I need to reconcile invoices and payments with a specific customer or supplier. How is it done?',
      description: 'Balance confirmation in Finland: compare your open items with the counterparty’s statement, find the usual causes of differences, correct and file it.',
      lead: 'Take the counterparty’s open items from your books and the counterparty’s own statement for the same date, and compare them line by line: invoice number, date, amount and payment reference. Explain every difference and, where needed, correct it with a credit note or a written agreement. Finnish law prescribes no form for this — it is ordinary business practice.',
      body: [
        { t: 'h2', x: 'What it is and whether it is mandatory' },
        { t: 'p', x: 'In Finnish the reconciliation is called saldovahvistus (balance confirmation) or avoimien erien täsmäytys (open-item reconciliation). The Accounting Act prescribes no separate reconciliation document. For a sole trader (toiminimi) it requires that the amount of trade payables and receivables can be established at all times (KPL chapter 1, section 1 a, subsection 2), and the same applies to anyone keeping cash-basis books (KPL chapter 2, section 3). For others — for example a limited company on the accrual basis — open items show in the books and in the balance sheet itemisations (tase-erittelyt, KPL chapter 3, section 13) prepared to support the financial statements. Reconciling with the counterparty is a simple way to make sure those figures are right.' },
        { t: 'h2', x: 'How to do it' },
        { t: 'ol', items: [
          'Pick a reconciliation date, for example 31 December or a month-end.',
          'Take the counterparty’s open items for that date from your books: the sales ledger (myyntireskontra) for a customer, the purchase ledger (ostoreskontra) for a supplier; in a small business, the list of unpaid invoices.',
          'Ask the counterparty for its list of open items (avoimet erät) or account statement (tiliote) for the same date.',
          'Match the lines by invoice number, date, amount and payment reference (viitenumero), and tick off the ones that agree.',
          'For every remaining line, find the cause and agree who corrects what.',
        ] },
        { t: 'h2', x: 'Usual causes of differences' },
        { t: 'ul', items: [
          'Payment in transit: sent on the last day, received in the next period.',
          'A credit note that one party has and the other has not received or booked.',
          'A payment allocated to the wrong invoice, for example because of a wrong reference number.',
          'Bank charges or a cash discount that reduced the payment.',
          'An exchange difference if the invoice was in a foreign currency.',
          'An invoice that never reached the buyer or is not yet booked.',
        ] },
        { t: 'h2', x: 'Example' },
        { t: 'p', x: 'The supplier’s statement at 31 December shows three open invoices: no. 2041 €620, no. 2057 €1,240 and no. 2063 €310, total €2,170. Your purchase ledger shows only no. 2057 and no. 2063 open, total €1,550. The €620 difference is invoice no. 2041: you paid it on 31 December and the money reached the supplier on 2 January. Nothing needs correcting; the reconciliation notes “payment in transit €620, paid 31 Dec”. Had the cause been a credit note you never received, you would ask the supplier for a copy and book it.' },
        { t: 'h2', x: 'After the reconciliation' },
        { t: 'p', x: 'A wrong invoice is corrected with a credit note or a new document that refers to the original invoice; according to the Tax Administration, such a document is also an invoice. An overpayment is refunded or set off against another invoice (kuittaus) — agree a set-off in writing, even by e-mail. Keep the reconciliation and the related correspondence with your bookkeeping material for at least six years from the end of the year in which the financial period ended. If the reconciliation supports a balance sheet itemisation, note that the itemisations themselves are kept for at least 10 years.' },
        { t: 'note', x: 'When auditing the financial statements, auditors often request a balance confirmation directly from customers (sometimes also suppliers); instead, they may check payments received after year end. If you receive such a request, reconcile the amounts as described above and reply to the auditor.' },
        { t: 'links', items: [
          { label: 'Finlex: Accounting Act 1336/1997, 1:1 a, 2:3, 2:10 and 3:13 (in Finnish)', href: SRC.kpl },
          { label: 'Vero: VAT invoice requirements', href: SRC.invoicingEn },
          { label: 'PRH: Audit quality review annual report 2019, trade receivables (in Finnish)', href: SRC.prhAudit },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as where a difference with a supplier’s statement comes from, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'Do I have to sign a balance confirmation the counterparty sends me?', a: 'The law does not require it. It is still worth replying: a difference found now is easier to correct than at year end.' },
        { q: 'How often should I reconcile?', a: 'The law sets no interval. It is usually done when a difference appears, at year end, and with major counterparties, for example quarterly.' },
        { q: 'The balances differ although every invoice matches. What should I check?', a: 'The payments: whether one was allocated to another invoice, whether the bank deducted a charge, or whether it was sent on the last day of the period.' },
      ],
    },
    et: {
      title: 'Mul on vaja konkreetse kliendi või tarnijaga arveid ja makseid võrrelda. Kuidas seda tehakse?',
      description: 'Saldo kinnitus Soomes: võrrelge oma avatud kirjeid vastaspoole väljavõttega, leidke erinevuste põhjused, parandage need ja säilitage võrdlus.',
      lead: 'Võetakse raamatupidamisest vastaspoole avatud kirjed ja vastaspoole enda väljavõte samaks kuupäevaks ning võrreldakse neid rida-realt: arve number, kuupäev, summa ja viitenumber. Iga erinevus selgitatakse ja vajaduse korral parandatakse kreeditarve või kirjaliku kokkuleppega. Soome seadus ei näe võrdlusele ette kohustuslikku vormi – see on tavaline äritava.',
      body: [
        { t: 'h2', x: 'Mis see on ja kas see on kohustuslik' },
        { t: 'p', x: 'Soome keeles nimetatakse võrdlust saldovahvistus (saldo kinnitus) või avoimien erien täsmäytys (avatud kirjete võrdlus). Soome raamatupidamisseadus ei nõua eraldi võrdlusdokumenti. Füüsilisest isikust ettevõtja (toiminimi) puhul peavad võlad tarnijatele ja nõuded ostjate vastu olema igal ajal kindlaks tehtavad (KPL 1:1 a § 2. lõige) ning sama nõue kehtib igaühele, kes peab kassapõhist arvestust (KPL 2:3 §). Teistel – näiteks tekkepõhiselt arvestaval osaühingul – on avatud kirjed näha raamatupidamises ja aastaaruande kinnitamiseks koostatavates bilansi lahtikirjutustes (tase-erittelyt, KPL 3:13 §). Võrdlus vastaspoolega on lihtne viis veenduda, et need numbrid on õiged.' },
        { t: 'h2', x: 'Kuidas võrdlust teha' },
        { t: 'ol', items: [
          'Valige võrdluse kuupäev, näiteks 31.12 või kuu viimane päev.',
          'Võtke raamatupidamisest vastaspoole avatud kirjed sellel kuupäeval: kliendi puhul müügireskontro (myyntireskontra), tarnija puhul ostureskontro (ostoreskontra); väikeses ettevõttes tasumata arvete nimekiri.',
          'Paluge vastaspoolelt avatud kirjete nimekiri (avoimet erät) või konto väljavõte (tiliote) samaks kuupäevaks.',
          'Siduge read arve numbri, kuupäeva, summa ja viitenumbri järgi ning märkige ühtivad.',
          'Leidke iga ülejäänud rea põhjus ja leppige kokku, kes mida parandab.',
        ] },
        { t: 'h2', x: 'Erinevuste tavalised põhjused' },
        { t: 'ul', items: [
          'Makse teel: saadetud viimasel päeval, laekunud alles järgmisel perioodil.',
          'Kreeditarve on ühel poolel olemas, teine pole seda saanud või kirjendanud.',
          'Makse on seotud vale arvega, näiteks vale viitenumbri tõttu.',
          'Pangatasud või kassaallahindlus on makset vähendanud.',
          'Kursivahe, kui arve oli välisvaluutas.',
          'Arve ei jõudnud ostjani või on tal veel kirjendamata.',
        ] },
        { t: 'h2', x: 'Näide' },
        { t: 'p', x: 'Tarnija väljavõte seisuga 31.12 näitab kolme avatud arvet: nr 2041 620 €, nr 2057 1 240 € ja nr 2063 310 €, kokku 2 170 €. Teie ostureskontros on avatud ainult nr 2057 ja nr 2063, kokku 1 550 €. Vahe 620 € on arve nr 2041: tasusite selle 31.12 ja raha jõudis tarnijani 2.1. Midagi parandada ei ole vaja; võrdlusesse märgitakse „makse teel 620 €, tasutud 31.12“. Kui põhjus oleks saamata jäänud kreeditarve, küsitaks tarnijalt selle koopia ja kirjendataks see.' },
        { t: 'h2', x: 'Pärast võrdlust' },
        { t: 'p', x: 'Vigane arve parandatakse kreeditarve või uue dokumendiga, mis viitab algsele arvele; Soome maksuameti (Vero) järgi on ka selline dokument arve. Enammakse tagastatakse või tasaarvestatakse teise arvega (kuittaus) – tasaarvestus tasub kokku leppida kirjalikult, kas või e-kirjaga. Säilitage võrdlus ja sellega seotud kirjavahetus koos raamatupidamise materjalidega vähemalt kuus aastat selle aasta lõpust, mil majandusaasta lõppes. Kui võrdlus toetab bilansi lahtikirjutust, pidage meeles, et lahtikirjutusi endid säilitatakse vähemalt 10 aastat.' },
        { t: 'note', x: 'Audiitor küsib aastaaruande auditeerimisel sageli saldo kinnitust otse klientidelt (mõnikord ka tarnijatelt); selle asemel võib ta kontrollida pärast aasta lõppu laekunud makseid. Kui teile tuleb selline päring, võrrelge summad ülaltoodud viisil ja vastake audiitorile.' },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a §, 2:3 §, 2:10 § ja 3:13 §', href: SRC.kpl },
          { label: 'Vero: VAT invoice requirements', href: SRC.invoicingEn },
          { label: 'PRH: Laaduntarkastuksen vuosiraportti 2019 (myyntisaamiset)', href: SRC.prhAudit },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks millest tuleneb erinevus tarnija väljavõttega, kuuluvad teenuse sisse lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kas pean vastaspoole saadetud saldo kinnituse allkirjastama?', a: 'Seadus seda ei nõua. Vastata tasub siiski: praegu leitud erinevust on lihtsam parandada kui aasta lõpus.' },
        { q: 'Kui tihti võrdlust teha?', a: 'Seadus intervalli ei määra. Tavaliselt tehakse seda erinevuse ilmnemisel, aasta lõpus ja suurte vastaspooltega näiteks kord kvartalis.' },
        { q: 'Saldo erineb, kuigi kõik arved ühtivad. Mida kontrollida?', a: 'Makseid: kas mõni makse on seotud teise arvega, kas pank on tasu kinni pidanud või kas makse saadeti perioodi viimasel päeval.' },
      ],
    },
    uk: {
      title: 'Потрібна звірка рахунків і оплат із конкретним клієнтом чи постачальником. Як це робиться?',
      description: 'Акт звірки у Фінляндії: порівняти свої відкриті рахунки з випискою контрагента, знайти причини розбіжностей, виправити їх і зберегти звірку.',
      lead: 'Беруть зі своєї бухгалтерії список відкритих рахунків цього контрагента і його виписку на ту саму дату та порівнюють порядково: номер рахунку, дата, сума, посилальний номер оплати. Кожну розбіжність пояснюють і, якщо треба, виправляють кредит-нотою або письмовою домовленістю. Обов’язкової форми «акта звірки» у Фінляндії немає — це звичайна ділова практика.',
      body: [
        { t: 'h2', x: 'Що це і чи це обов’язково' },
        { t: 'p', x: 'Фінською звірку називають saldovahvistus (підтвердження сальдо) або avoimien erien täsmäytys (звірка відкритих позицій). Закон про бухгалтерський облік не приписує окремого документа звірки. У приватного підприємця (toiminimi) борги постачальникам і борги клієнтів має бути можливо будь-коли встановити за обліком (KPL 1:1 a § 2 mom.), а за касового методу ця вимога діє для будь-якої фірми (KPL 2:3 §). В інших — наприклад, в oy з обліком за методом нарахування — відкриті позиції видно в обліку та в розшифровках балансу (tase-erittelyt, KPL 3:13 §), які складають до річної звітності. Звірка з контрагентом — простий спосіб переконатися, що ці цифри правильні.' },
        { t: 'h2', x: 'Як провести звірку' },
        { t: 'ol', items: [
          'Оберіть дату звірки, наприклад 31.12 або кінець місяця.',
          'Візьміть з обліку відкриті позиції контрагента на цю дату: myyntireskontra для клієнта, ostoreskontra для постачальника; у маленької фірми — список неоплачених рахунків.',
          'Попросіть у контрагента перелік відкритих позицій (avoimet erät) або виписку за рахунком (tiliote) на ту саму дату.',
          'Зіставте рядки за номером рахунку, датою, сумою і посилальним номером (viitenumero). Ті, що збіглися, позначте.',
          'Для кожного рядка, що залишився, знайдіть причину і домовтеся, хто й що виправляє.',
        ] },
        { t: 'h2', x: 'Типові причини розбіжностей' },
        { t: 'ul', items: [
          'Оплата в дорозі: надіслана в останній день, зарахована вже наступного періоду.',
          'Кредит-нота є в однієї сторони, а інша її не отримала чи не провела.',
          'Оплату віднесено не до того рахунку — наприклад, через неправильний посилальний номер.',
          'Банківські комісії або знижка за дострокову оплату зменшили суму.',
          'Курсова різниця, якщо рахунок був в іноземній валюті.',
          'Рахунок не дійшов до покупця або ще не проведений у нього.',
        ] },
        { t: 'h2', x: 'Приклад' },
        { t: 'p', x: 'Виписка постачальника на 31.12 показує три відкриті рахунки: № 2041 — 620 €, № 2057 — 1 240 €, № 2063 — 310 €, разом 2 170 €. У вашій ostoreskontra відкриті лише № 2057 і № 2063, разом 1 550 €. Різниця 620 € — це рахунок № 2041: ви оплатили його 31.12, а постачальнику гроші надійшли 2.1. Нічого виправляти не треба, у звірці пишуть «оплата в дорозі, 620 €, сплачено 31.12». Якби причиною була неотримана кредит-нота, її копію попросили б у постачальника і провели.' },
        { t: 'h2', x: 'Після звірки' },
        { t: 'p', x: 'Помилку в рахунку виправляють кредит-нотою або новим документом із посиланням на початковий рахунок: за даними Податкової адміністрації (Vero) такий документ теж вважається рахунком. Переплату повертають або зараховують проти іншого рахунку (kuittaus) — залік краще погодити письмово, хоча б електронною поштою. Звірку та листування зберігайте разом з обліковими матеріалами щонайменше шість років від кінця року, у якому закінчився фінансовий рік. Якщо звірка підтверджує розшифровку балансу, врахуйте: самі розшифровки балансу зберігають щонайменше 10 років.' },
        { t: 'note', x: 'Аудитори під час перевірки звітності часто запитують підтвердження сальдо безпосередньо в клієнтів (іноді й у постачальників); натомість вони можуть перевірити оплати, що надійшли після кінця року. Якщо такий запит надійшов вам, звірте суми описаним вище способом і дайте відповідь аудитору.' },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a §, 2:3 §, 2:10 §, 3:13 §', href: SRC.kpl },
          { label: 'Vero: Laskutusvaatimukset arvonlisäverotuksessa', href: SRC.invoicing },
          { label: 'PRH: Laaduntarkastuksen vuosiraportti 2019 (myyntisaamiset)', href: SRC.prhAudit },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, звідки розбіжність із випискою постачальника — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Чи мушу я підписувати акт звірки, який надіслав контрагент?', a: 'Закон не зобов’язує. Але відповісти варто: розбіжність, знайдену зараз, легше виправити, ніж наприкінці року.' },
        { q: 'Як часто робити звірку?', a: 'Закон строку не встановлює. Зазвичай її роблять у разі розбіжностей, під час закриття року і з великими контрагентами — наприклад, раз на квартал.' },
        { q: 'Сальдо різне, хоча всі рахунки збігаються. Що перевірити?', a: 'Оплати: чи не віднесено оплату до іншого рахунку, чи не утримав банк комісію і чи не надіслано платіж в останній день періоду.' },
      ],
    },
  },
};
