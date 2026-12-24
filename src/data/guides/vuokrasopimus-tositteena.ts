import type { Guide } from './types';

// Q&A page: "I rent premises on a one-year contract and pay monthly — do I need an invoice every month, or is the
// contract enough?" Facts verified 2026-11-30, verbatim:
// - Kirjanpitolaki 1336/1997 (Finlex) 2 luku 5 §: "Kirjauksen on perustuttava päivättyyn ja järjestelmällisesti
//   numeroituun tai vastaavalla tavalla yksilöityyn tositteeseen, joka todentaa liiketapahtuman. Liiketapahtuman,
//   tositteen ja kirjauksen välisen yhteyden tulee olla vaikeuksitta todettavissa."
// - Kirjanpitolaki 2 luku 10 § 2 mom.: "tilikauden tositteet, liiketapahtumia koskeva kirjeenvaihto sekä muu kuin
//   1 momentissa mainittu kirjanpitoaineisto on säilytettävä vähintään kuusi vuotta sen vuoden lopusta, jonka
//   aikana tilikausi on päättynyt".
// - Arvonlisäverolaki 1501/1993 (Finlex) 102 a § 1 mom.: "vähennysoikeuden edellytyksenä on, että
//   verovelvollisella on ostamastaan tavarasta tai palvelusta myyjän antama 209 e ja 209 f §:n mukainen lasku tai
//   muu laskuna toimiva tosite."
// - AVL 27 § 1 mom.: "Veroa ei suoriteta kiinteistön myynnistä eikä maanvuokraoikeuden, huoneenvuokraoikeuden,
//   rasiteoikeuden tai muun niihin verrattavan kiinteistöön kohdistuvan oikeuden luovuttamisesta."
//   AVL 30 § 1 mom.: "Kiinteistön käyttöoikeuden luovuttamisesta suoritetaan 27 §:ssä säädetystä poiketen veroa,
//   jos luovuttaja hakeutuu tästä toiminnasta verovelvolliseksi. Verovelvollisuus koskee vain hakemuksessa
//   mainittua kiinteistöä tai sen osaa."
// - Vero, syventävä ohje Laskutusvaatimukset arvonlisäverotuksessa (VH/3634/00.01.00/2023, 1.9.2023):
//   "Kiinteistön käyttöoikeuden arvonlisäverollisessa luovutuksessa laskun voi muodostaa vuokranantajan ja
//   vuokralaisen tekemä sopimus ja sitä täydentävät tilisiirtolomakkeet. Kaikki tiedot voivat olla myös
//   esimerkiksi vuokrasopimuksessa, ja maksutositteita ei lähetetä lainkaan."; "Laskuna pidettävässä tositteessa
//   ei tarvitse olla otsikkona ”Lasku”. Asiakirjan riittävä tietosisältö ja riittävät viittaukset muihin
//   asiakirjoihin muodostavat arvonlisäverotuksessa laskun."; "Laskuna pidetään myös niitä laskuja ja kaikkia
//   tositteita sekä ilmoituksia, jotka sisältävät muutoksen tai viittauksen alkuperäiseen laskuun."; 5.1
//   mandatory entries (AVL 209 e §): issue date, sequential identifier, seller's VAT number, names and addresses,
//   extent and type of the service, date of supply, tax base per rate and unit price, rate, amount of VAT.
// - Vero, syventävä ohje Arvonlisäverovelvollisen opas (VH/6955/00.01.00/2025, 1.1.2026): 6.2.2 "Kiinteistön
//   vuokrauksesta suoritetaan kuitenkin veroa, jos vuokranantaja rekisteröityy vapaaehtoisesti
//   arvonlisäverovelvolliseksi kiinteistön käyttöoikeuden luovuttamisesta."; "asuinkäyttöön tapahtuva
//   huoneistojen vuokraus on aina arvonlisäverotonta"; "vuokralainen ei voi vähentää vuokralaskuun merkittyä
//   arvonlisäveroa, jos vuokranantajaa ei ole rekisteröity arvonlisäverovelvolliseksi vuokraustoiminnasta (AVL
//   30 §). Vuokralaisen on tarkistettava myyjän arvonlisäverovelvolliseksi rekisteröinti."; 6.2.3 always taxable:
//   "kiinteistöön pysyvästi asennettujen koneiden ja laitteiden vuokraus"; "Arvonlisäveron yleinen verokanta on
//   25,5 prosenttia"; landlords "ei välttämättä laskuta joka kuukausi, vaan vuokralainen maksaa vuokran
//   kuukausittain vuokrasopimuksen perusteella."
// - Not used (could not be verified on an official source: kirjanpitolautakunta.fi returned 403): the wording of
//   the KILA general guideline on bookkeeping methods and materials (20.4.2021).
// - Worked example (own arithmetic): 1 255 / 1,255 = 1 000,00; VAT 255,00; 12 × 255 = 3 060 €.
// - Revision 2026-11-30: opt-in condition (AVL 30 §) phrased as "usually requires that the end user uses the space
//   continuously, at least partly, in VAT-deductible activity (or is the state, a university etc.)"; index increase:
//   for the VAT deduction the landlord's notice/annex showing the new VAT amount, for bookkeeping at least a dated
//   calculation of the new rent (KPL 2:5 § 4 mom.: a self-prepared, properly verified voucher is allowed when no
//   external voucher is available) — the FAQ answer is no longer a flat "No"; "unit price without VAT" added to the
//   209 e list; Arvonlisäverovelvollisen opas link added to en/et/uk; closing bureau text follows the site policy
//   (consultationIncluded: usual accounting and tax questions at no extra cost, separate research charged as extra
//   work) and no longer promises a free document review; ru/uk «Налоговая/Податкова» as a noun → «Налоговая
//   администрация (Vero)» / «Податкова адміністрація (Vero)».
// Updated for 2027 (2026-12-24): retention example moved one year (own arithmetic, KPL 2:10 §): financial year
//   2027 → vouchers until 31.12.2033.
const VERO = 'https://www.vero.fi';

const SRC = {
  kpl: 'https://www.finlex.fi/fi/lainsaadanto/1997/1336',
  avl: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
  invoicing: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/48090/laskutusvaatimukset-arvonlisaverotuksessa3/`,
  invoicingEn: `${VERO}/en/detailed-guidance/guidance/48090/vat-invoice-requirements/`,
  optIn: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/47957/hakeutuminen-arvonlisaverovelvolliseksi-kiinteiston-kayttooikeuden-luovuttamisesta4/`,
  vatGuide: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/335806/arvonlis%C3%A4verovelvollisen-opas/`,
};

export const vuokrasopimusTositteena: Guide = {
  slug: 'vuokrasopimus-tositteena',
  datePublished: '2026-12-07',
  dateModified: '2027-01-01',
  content: {
    ru: {
      title: 'Аренда по договору на год: нужен ли счёт каждый месяц или хватит договора?',
      description: 'Аренда помещения без ежемесячных счетов: договор и выписка банка как документ, вычет ALV только по договору с данными счёта, индексация и хранение 6 лет.',
      lead: 'Если арендодатель не присылает счета, ежемесячный счёт не нужен: документом для каждого платежа служат действующий договор аренды и выписка банка о переводе. Но вычесть ALV из аренды можно, только если в договоре есть все данные, обязательные для счёта, — иначе понадобится настоящий счёт.',
      body: [
        { t: 'h2', x: 'Что требует закон о бухгалтерском учёте' },
        { t: 'p', x: 'Каждая запись должна опираться на датированный и пронумерованный документ (tosite), который подтверждает хозяйственную операцию, а связь между операцией, документом и записью должна легко прослеживаться. Закон не требует, чтобы документом был именно счёт. Договор показывает, за что и сколько платится, выписка банка — что и когда заплачено. Каждый ежемесячный платёж получает в бухгалтерии свой номер документа и ссылку на договор.' },
        { t: 'h2', x: 'ALV: вычет только по счёту или документу, который его заменяет' },
        { t: 'p', x: 'Право на вычет ALV возникает, только если у покупателя есть счёт продавца или другой документ, служащий счётом (AVL 102 a §). Налоговая администрация (Vero) прямо указывает: при облагаемой ALV аренде помещений счёт может состоять из договора и платёжных форм, а все данные могут быть и в самом договоре, без отдельных платёжек. Документ не обязан называться «Lasku» — важно содержание. В договоре должны быть данные по AVL 209 e §: дата, уникальный номер, ALV-номер арендодателя, имена и адреса сторон, что и за какой период сдаётся, сумма без налога, цена единицы без налога, ставка и сумма ALV и т. д.' },
        { t: 'h2', x: 'Есть ли в аренде ALV вообще' },
        { t: 'p', x: 'Аренда помещений по умолчанию освобождена от ALV. Налог есть только тогда, когда арендодатель добровольно зарегистрировался плательщиком ALV именно по сдаче этого помещения (AVL 30 §); обычно для этого нужно, чтобы конечный пользователь постоянно использовал помещение хотя бы частично в деятельности с правом на вычет ALV (или был государством, университетом и т. п.). Аренда жилья всегда без ALV. Если в договоре написан ALV, а арендодатель не зарегистрирован по аренде, вычесть налог нельзя — проверять регистрацию обязан арендатор. Аренда оборудования — не аренда помещения: освобождение на неё не распространяется, а аренда машин и устройств, постоянно установленных в здании, облагается всегда.' },
        { t: 'h2', x: 'Когда сумма меняется' },
        { t: 'p', x: 'Если аренда выросла по индексу или по соглашению, старый договор новую сумму уже не показывает. Для бухгалтерии нужен как минимум датированный расчёт новой арендной платы: закон о бухгалтерском учёте (KPL 2:5 § 4 mom.) допускает документ, составленный самой фирмой, если он надлежаще проверен. Для вычета ALV нужен документ арендодателя — уведомление или приложение к договору с новой суммой ALV: документ, который изменяет первоначальный «счёт» или ссылается на него, тоже считается счётом, поэтому в нём должны быть новая сумма без налога и сумма ALV.' },
        { t: 'h2', x: 'Пример' },
        { t: 'p', x: 'Аренда офиса — 1 255 € в месяц, арендодатель зарегистрирован плательщиком ALV по этому помещению, ставка 25,5 %. В сумме 1 000 € без налога и 255 € ALV. Если договор содержит все данные счёта, фирма каждый месяц записывает 1 000 € в расходы и 255 € к вычету — за год 3 060 €. Если в договоре нет, например, ALV-номера арендодателя или суммы налога, все 1 255 € записываются на основании договора, но вычет делать нельзя, пока не будет счёта или дополнения с недостающими данными.' },
        { t: 'h2', x: 'Как хранить' },
        { t: 'p', x: 'Договор — документ для всех платежей по нему, поэтому храните его не меньше шести лет с конца года, в котором закончился последний финансовый год с такими платежами. Платежи 2027 года при календарном финансовом годе — до конца 2033 года. На практике договор загружают один раз и ссылаются на него в каждом ежемесячном документе либо прикладывают к каждому месяцу вместе с выпиской.' },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 2 luku 5 § ja 10 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 27, 30, 102 a, 209 e §', href: SRC.avl },
          { label: 'Vero: Laskutusvaatimukset arvonlisäverotuksessa', href: SRC.invoicing },
          { label: 'Vero: Hakeutuminen arvonlisäverovelvolliseksi kiinteistön käyttöoikeuden luovuttamisesta', href: SRC.optIn },
          { label: 'Vero: Arvonlisäverovelvollisen opas, 6.2', href: SRC.vatGuide },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, что приложить к платежу аренды и когда можно вычитать ALV — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Арендодатель не присылает счета. Что приложить к платежу?', a: 'Договор аренды и выписку банка о переводе. Договор можно загрузить один раз и ссылаться на него в каждом месяце.' },
        { q: 'Можно ли вычесть ALV из аренды без ежемесячного счёта?', a: 'Да, если в договоре есть все данные счёта по AVL 209 e §, включая ставку и сумму ALV, а арендодатель зарегистрирован плательщиком ALV по этому помещению.' },
        { q: 'Аренда выросла по индексу. Хватит старого договора?', a: 'Для бухгалтерии — вместе с датированным расчётом новой арендной платы. Для вычета ALV нужно уведомление арендодателя или приложение к договору с новой суммой ALV.' },
      ],
    },
    fi: {
      title: 'Vuokraan tilaa vuoden sopimuksella: tarvitaanko lasku joka kuukausi vai riittääkö sopimus?',
      description: 'Vuokra ilman kuukausilaskua: sopimus ja tiliote tositteena, alv-vähennys vain laskumerkinnät täyttävällä sopimuksella, korotukset ja säilytys 6 vuotta.',
      lead: 'Jos vuokranantaja ei lähetä laskuja, kuukausittaista laskua ei tarvita: kunkin maksun tositteena toimivat voimassa oleva vuokrasopimus ja tiliote maksusta. Vuokraan sisältyvän arvonlisäveron saa kuitenkin vähentää vain, jos sopimuksessa on kaikki laskulta vaadittavat tiedot – muuten tarvitaan varsinainen lasku.',
      body: [
        { t: 'h2', x: 'Mitä kirjanpitolaki vaatii' },
        { t: 'p', x: 'Jokaisen kirjauksen on perustuttava päivättyyn ja numeroituun tositteeseen, joka todentaa liiketapahtuman, ja liiketapahtuman, tositteen ja kirjauksen yhteyden on oltava vaikeuksitta todettavissa. Laki ei vaadi, että tosite on lasku. Sopimuksesta näkyy, mistä ja kuinka paljon maksetaan, tiliotteesta, mitä ja milloin maksettiin. Jokainen kuukausimaksu saa kirjanpidossa oman tositenumeron ja viittauksen sopimukseen.' },
        { t: 'h2', x: 'Alv: vähennys vain laskulla tai laskuna toimivalla tositteella' },
        { t: 'p', x: 'Vähennysoikeuden edellytyksenä on myyjän antama lasku tai muu laskuna toimiva tosite (AVL 102 a §). Verohallinnon mukaan kiinteistön käyttöoikeuden arvonlisäverollisessa luovutuksessa laskun voi muodostaa vuokrasopimus ja sitä täydentävät tilisiirtolomakkeet, ja kaikki tiedot voivat olla myös pelkässä vuokrasopimuksessa. Otsikkona ei tarvitse olla ”Lasku” – ratkaisevaa on sisältö. Sopimuksessa on oltava AVL 209 e §:n merkinnät: antamispäivä, juokseva tunniste, vuokranantajan alv-tunniste, osapuolten nimet ja osoitteet, vuokrattava tila ja ajanjakso, veroton hinta, veroton yksikköhinta, verokanta ja veron määrä ym.' },
        { t: 'h2', x: 'Sisältyykö vuokraan alv ollenkaan' },
        { t: 'p', x: 'Toimitilan vuokraus on lähtökohtaisesti arvonlisäverotonta. Veroa suoritetaan vain, jos vuokranantaja on hakeutunut arvonlisäverovelvolliseksi juuri tämän kiinteistön tai sen osan vuokrauksesta (AVL 30 §); se edellyttää yleensä, että tilan loppukäyttäjä käyttää sitä jatkuvasti ainakin osittain vähennykseen oikeuttavaan toimintaan (tai on esimerkiksi valtio tai yliopisto). Asuntojen vuokraus on aina verotonta. Jos sopimukseen on merkitty alv, mutta vuokranantajaa ei ole rekisteröity vuokraustoiminnasta, veroa ei saa vähentää – rekisteröinnin tarkistaminen on vuokralaisen vastuulla. Laitteiden vuokraus ei ole kiinteistön vuokrausta, eikä verottomuus koske sitä; kiinteistöön pysyvästi asennettujen koneiden ja laitteiden vuokraus on aina verollista.' },
        { t: 'h2', x: 'Kun vuokra muuttuu' },
        { t: 'p', x: 'Jos vuokra nousee indeksin tai sopimuksen perusteella, vanha sopimus ei enää näytä uutta summaa. Kirjanpitoon tarvitaan vähintään päivätty laskelma uudesta vuokrasta: KPL 2:5 §:n 4 momentti sallii kirjanpitovelvollisen itse laatiman, asianmukaisesti varmennetun tositteen. Alv-vähennykseen tarvitaan vuokranantajan ilmoitus tai sopimuksen liite, josta uusi veron määrä näkyy: myös alkuperäistä laskua muuttava tai siihen viittaava tosite on lasku, joten siinä on oltava uusi veroton hinta ja veron määrä.' },
        { t: 'h2', x: 'Esimerkki' },
        { t: 'p', x: 'Toimiston vuokra on 1 255 € kuukaudessa, ja vuokranantaja on hakeutunut verovelvolliseksi tilan vuokrauksesta, verokanta 25,5 %. Summassa on 1 000 € veroton vuokra ja 255 € arvonlisäveroa. Jos sopimuksessa on kaikki laskumerkinnät, yritys kirjaa kuukausittain 1 000 € kuluksi ja 255 € vähennettäväksi veroksi, vuodessa veroa yhteensä 3 060 €. Jos sopimuksesta puuttuu esimerkiksi vuokranantajan alv-tunniste tai veron määrä, 1 255 € kirjataan tositteen perusteella, mutta vähennystä ei voi tehdä ennen laskua tai täydennystä, josta puuttuvat tiedot käyvät ilmi.' },
        { t: 'h2', x: 'Säilytys' },
        { t: 'p', x: 'Sopimus on tosite kaikille sen perusteella tehdyille maksuille, joten säilytä se vähintään kuusi vuotta sen vuoden lopusta, jonka aikana viimeinen näitä maksuja sisältävä tilikausi päättyi. Kalenterivuoden tilikaudella vuoden 2027 maksujen tositteet säilytetään vuoden 2033 loppuun. Käytännössä sopimus tallennetaan kerran ja jokaisessa kuukausitositteessa viitataan siihen, tai se liitetään joka kuukauden tositteeseen tiliotteen kanssa.' },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 2 luku 5 § ja 10 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 27, 30, 102 a ja 209 e §', href: SRC.avl },
          { label: 'Vero: Laskutusvaatimukset arvonlisäverotuksessa', href: SRC.invoicing },
          { label: 'Vero: Hakeutuminen arvonlisäverovelvolliseksi kiinteistön käyttöoikeuden luovuttamisesta', href: SRC.optIn },
          { label: 'Vero: Arvonlisäverovelvollisen opas, luku 6.2', href: SRC.vatGuide },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten mitä vuokramaksun tositteeksi liitetään ja milloin arvonlisäveron saa vähentää, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Vuokranantaja ei lähetä laskuja. Mitä liitän maksuun?', a: 'Vuokrasopimuksen ja tiliotteen maksusta. Sopimuksen voi tallentaa kerran ja viitata siihen joka kuukausi.' },
        { q: 'Voiko vuokran arvonlisäveron vähentää ilman kuukausilaskua?', a: 'Voi, jos sopimuksessa on kaikki AVL 209 e §:n laskumerkinnät, myös verokanta ja veron määrä, ja vuokranantaja on hakeutunut verovelvolliseksi tämän tilan vuokrauksesta.' },
        { q: 'Vuokra nousi indeksin mukaan. Riittääkö vanha sopimus?', a: 'Kirjanpitoon riittää sopimus yhdessä päivätyn laskelman kanssa uudesta vuokrasta. Alv-vähennykseen tarvitaan vuokranantajan ilmoitus tai sopimuksen liite, jossa on uusi veron määrä.' },
      ],
    },
    en: {
      title: 'I rent premises on a one-year lease: do I need an invoice every month, or is the contract enough?',
      description: 'Rent with no monthly invoices in Finland: lease plus bank statement as the voucher, VAT deduction only if the lease has invoice details, rent increases.',
      lead: 'If the landlord sends no invoices, you do not need a monthly invoice: the valid lease and the bank statement showing the payment serve as the voucher for each payment. You can deduct the VAT in the rent only if the lease contains all the details required on an invoice — otherwise you need a proper invoice.',
      body: [
        { t: 'h2', x: 'What the Accounting Act requires' },
        { t: 'p', x: 'Every entry must be based on a dated and numbered voucher that verifies the business transaction, and the link between the transaction, the voucher and the entry must be easy to establish. The law does not say the voucher has to be an invoice. The lease shows what is paid for and how much; the bank statement shows what was paid and when. Each monthly payment gets its own voucher number in the books and a reference to the lease.' },
        { t: 'h2', x: 'VAT: deduction only with an invoice or a document that serves as one' },
        { t: 'p', x: 'The right to deduct VAT requires an invoice from the seller or another document serving as an invoice (VAT Act section 102 a). The Tax Administration states that for a VAT-liable lease of premises, the invoice may consist of the lease and the payment forms that supplement it, and all the details may also be in the lease alone. The document does not have to be titled “Invoice” — what counts is its content. The lease must contain the details required by VAT Act section 209 e: date, unique number, the landlord’s VAT number, names and addresses of the parties, the premises and period, the price without VAT, the unit price without VAT, the VAT rate and the amount of VAT, etc.' },
        { t: 'h2', x: 'Does the rent include VAT at all?' },
        { t: 'p', x: 'Renting out premises is VAT-exempt by default. VAT is charged only if the landlord has voluntarily registered for VAT for letting that particular property or part of it (VAT Act section 30), which usually requires that the end user uses the space continuously, at least partly, in VAT-deductible activity (or is, for example, the state or a university). Residential lettings are always exempt. If the lease shows VAT but the landlord is not registered for the letting, you cannot deduct it — checking the registration is the tenant’s responsibility. Renting equipment is not renting property and the exemption does not apply to it; renting machinery and equipment permanently installed in a building is always taxable.' },
        { t: 'h2', x: 'When the rent changes' },
        { t: 'p', x: 'If the rent rises under an index clause or by agreement, the old lease no longer shows the new amount. For bookkeeping you need at least a dated calculation of the new rent: the Accounting Act (chapter 2, section 5, subsection 4) allows a voucher the business prepares itself, if it is properly verified. For the VAT deduction you need the landlord’s notice or an annex to the lease showing the new VAT amount: a document that amends or refers to the original invoice is itself an invoice, so it must show the new price without VAT and the VAT amount.' },
        { t: 'h2', x: 'Example' },
        { t: 'p', x: 'Office rent is €1,255 a month; the landlord is registered for VAT for these premises and the rate is 25.5 %. That is €1,000 rent without VAT plus €255 VAT. If the lease contains all invoice details, the company books €1,000 as an expense and €255 as deductible VAT each month — €3,060 a year. If the lease lacks, for example, the landlord’s VAT number or the VAT amount, the full €1,255 is still booked on the voucher, but no deduction can be made until an invoice or an addendum supplies the missing details.' },
        { t: 'h2', x: 'How long to keep it' },
        { t: 'p', x: 'The lease is the voucher for every payment made under it, so keep it for at least six years from the end of the year in which the last financial period containing those payments ended. With a calendar-year financial period, vouchers for 2027 payments are kept until the end of 2033. In practice, upload the lease once and refer to it in every monthly voucher, or attach it to each month together with the bank statement.' },
        { t: 'links', items: [
          { label: 'Finlex: Accounting Act 1336/1997, chapter 2, sections 5 and 10 (in Finnish)', href: SRC.kpl },
          { label: 'Finlex: VAT Act 1501/1993, sections 27, 30, 102 a, 209 e (in Finnish)', href: SRC.avl },
          { label: 'Vero: VAT invoice requirements', href: SRC.invoicingEn },
          { label: 'Vero: Voluntary VAT registration for letting real estate (in Finnish)', href: SRC.optIn },
          { label: 'Vero: Arvonlisäverovelvollisen opas, 6.2 (in Finnish)', href: SRC.vatGuide },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as what to attach to a rent payment and when VAT can be deducted, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'My landlord sends no invoices. What do I attach to the payment?', a: 'The lease and the bank statement showing the payment. You can upload the lease once and refer to it every month.' },
        { q: 'Can I deduct VAT on rent without a monthly invoice?', a: 'Yes, if the lease contains all invoice details under VAT Act section 209 e, including the VAT rate and amount, and the landlord is registered for VAT for letting these premises.' },
        { q: 'The rent went up under the index clause. Is the old lease enough?', a: 'For bookkeeping, yes, together with a dated calculation of the new rent. For the VAT deduction you need the landlord’s notice or an annex to the lease showing the new VAT amount.' },
      ],
    },
    et: {
      title: 'Üürin ruume aastase lepinguga: kas iga kuu on vaja arvet või piisab lepingust?',
      description: 'Üür Soomes ilma kuuarveteta: leping ja pangaväljavõte kui dokument, käibemaksu mahaarvamine ainult arve andmetega lepingu alusel ja üüritõus.',
      lead: 'Kui üürileandja arveid ei saada, ei ole igakuist arvet vaja: iga makse alusdokumendiks on kehtiv üürileping ja pangaväljavõte makse kohta. Üüris sisalduva käibemaksu (ALV) saab aga maha arvata ainult siis, kui lepingus on kõik arvel nõutavad andmed – muidu on vaja päris arvet.',
      body: [
        { t: 'h2', x: 'Mida nõuab raamatupidamisseadus' },
        { t: 'p', x: 'Iga kanne peab põhinema dateeritud ja nummerdatud dokumendil (tosite), mis tõendab majandustehingut, ning tehingu, dokumendi ja kande seos peab olema kergesti tuvastatav. Seadus ei nõua, et dokument oleks arve. Lepingust näeb, mille eest ja kui palju makstakse, pangaväljavõttest – mida ja millal maksti. Iga kuumakse saab raamatupidamises oma dokumendinumbri ja viite lepingule.' },
        { t: 'h2', x: 'ALV: mahaarvamine ainult arve või arvena toimiva dokumendi alusel' },
        { t: 'p', x: 'Mahaarvamise õiguse eelduseks on müüja arve või muu arvena toimiv dokument (AVL 102 a §). Soome maksuamet (Vero) kirjutab, et käibemaksuga maksustatud ruumide üüri puhul võib arve moodustada üürileping koos makseblankettidega ning kõik andmed võivad olla ka üksnes üürilepingus. Pealkiri „Lasku“ ei ole vajalik – oluline on sisu. Lepingus peavad olema AVL 209 e § andmed: kuupäev, unikaalne number, üürileandja käibemaksukohustuslase number, poolte nimed ja aadressid, üüritav ruum ja periood, maksuta hind, maksuta ühikuhind, maksumäär ja maksusumma jne.' },
        { t: 'h2', x: 'Kas üür sisaldab üldse käibemaksu' },
        { t: 'p', x: 'Ruumide üürimine on vaikimisi käibemaksust vabastatud. Maks lisandub ainult siis, kui üürileandja on end vabatahtlikult registreerinud käibemaksukohustuslaseks just selle kinnisvara või selle osa üürimise osas (AVL 30 §); see eeldab tavaliselt, et ruumi lõppkasutaja kasutab seda pidevalt vähemalt osaliselt mahaarvamisõigusega tegevuses (või on näiteks riik või ülikool). Eluruumide üürimine on alati maksuvaba. Kui lepingusse on kirjutatud ALV, kuid üürileandja ei ole üürimise osas registreeritud, ei saa maksu maha arvata – registreeringut peab kontrollima üürnik. Seadmete rent ei ole kinnisvara üürimine ja vabastus seda ei puuduta; hoonesse püsivalt paigaldatud masinate ja seadmete rent on alati maksustatav.' },
        { t: 'h2', x: 'Kui üür muutub' },
        { t: 'p', x: 'Kui üür tõuseb indeksi või kokkuleppe alusel, ei näita vana leping enam uut summat. Raamatupidamiseks on vaja vähemalt dateeritud arvutust uue üüri kohta: Soome raamatupidamisseadus (KPL 2:5 § 4 mom.) lubab ettevõtte enda koostatud, nõuetekohaselt kinnitatud dokumenti. Käibemaksu mahaarvamiseks on vaja üürileandja teadet või lepingu lisa, millest nähtub uus maksusumma: ka algset arvet muutev või sellele viitav dokument on arve, seega peavad selles olema uus maksuta hind ja maksusumma.' },
        { t: 'h2', x: 'Näide' },
        { t: 'p', x: 'Kontori üür on 1 255 € kuus, üürileandja on selle ruumi üürimise osas käibemaksukohustuslane, maksumäär 25,5 %. Summas on 1 000 € maksuta üüri ja 255 € käibemaksu. Kui lepingus on kõik arve andmed, kirjendab ettevõte igal kuul 1 000 € kuluks ja 255 € mahaarvatava maksuna – aastas 3 060 €. Kui lepingust puudub näiteks üürileandja käibemaksukohustuslase number või maksusumma, kirjendatakse 1 255 € dokumendi alusel ikkagi, kuid mahaarvamist ei saa teha enne, kui on olemas arve või lisa puuduvate andmetega.' },
        { t: 'h2', x: 'Kuidas säilitada' },
        { t: 'p', x: 'Leping on dokument kõigile selle alusel tehtud maksetele, seega säilitage seda vähemalt kuus aastat selle aasta lõpust, mil lõppes viimane neid makseid sisaldav majandusaasta. Kalendriaastaga majandusaasta puhul säilitatakse 2027. aasta maksete dokumente 2033. aasta lõpuni. Praktikas laaditakse leping üles üks kord ja igas kuudokumendis viidatakse sellele või lisatakse see iga kuu juurde koos pangaväljavõttega.' },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 2 luku 5 § ja 10 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 27, 30, 102 a, 209 e §', href: SRC.avl },
          { label: 'Vero: VAT invoice requirements', href: SRC.invoicingEn },
          { label: 'Vero: Hakeutuminen arvonlisäverovelvolliseksi kiinteistön käyttöoikeuden luovuttamisesta', href: SRC.optIn },
          { label: 'Vero: Arvonlisäverovelvollisen opas, 6.2', href: SRC.vatGuide },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks mida üürimakse juurde lisada ja millal saab käibemaksu maha arvata, kuuluvad teenuse sisse lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Üürileandja arveid ei saada. Mida makse juurde lisada?', a: 'Üürilepingu ja pangaväljavõtte makse kohta. Lepingu võib üles laadida üks kord ja viidata sellele igal kuul.' },
        { q: 'Kas üüri käibemaksu saab maha arvata ilma kuuarveta?', a: 'Saab, kui lepingus on kõik AVL 209 e § arve andmed, sh maksumäär ja maksusumma, ning üürileandja on selle ruumi üürimise osas käibemaksukohustuslane.' },
        { q: 'Üür tõusis indeksi järgi. Kas vanast lepingust piisab?', a: 'Raamatupidamiseks piisab koos dateeritud arvutusega uue üüri kohta. Käibemaksu mahaarvamiseks on vaja üürileandja teadet või lepingu lisa uue maksusummaga.' },
      ],
    },
    uk: {
      title: 'Оренда за договором на рік: чи потрібен рахунок щомісяця, чи вистачить договору?',
      description: 'Оренда приміщення без щомісячних рахунків: договір і виписка банку як документ, відрахування ALV лише за договором з даними рахунку, індексація.',
      lead: 'Якщо орендодавець не надсилає рахунків, щомісячний рахунок не потрібен: документом для кожного платежу є чинний договір оренди та виписка банку про переказ. Але відрахувати ALV з оренди можна, лише якщо в договорі є всі дані, обов’язкові для рахунку, — інакше потрібен справжній рахунок.',
      body: [
        { t: 'h2', x: 'Що вимагає закон про бухгалтерський облік' },
        { t: 'p', x: 'Кожен запис має ґрунтуватися на датованому й пронумерованому документі (tosite), який підтверджує господарську операцію, а зв’язок між операцією, документом і записом має легко простежуватися. Закон не вимагає, щоб документом був саме рахунок. Договір показує, за що і скільки платять, виписка банку — що і коли сплачено. Кожен щомісячний платіж отримує в обліку свій номер документа й посилання на договір.' },
        { t: 'h2', x: 'ALV: відрахування лише за рахунком або документом, що його замінює' },
        { t: 'p', x: 'Право на відрахування ALV виникає, лише якщо в покупця є рахунок продавця або інший документ, що слугує рахунком (AVL 102 a §). Податкова адміністрація (Vero) прямо вказує: якщо оренда приміщень оподатковується ALV, рахунок може складатися з договору та платіжних форм, а всі дані можуть бути й у самому договорі, без окремих платіжок. Документ не мусить називатися «Lasku» — має значення зміст. У договорі мають бути дані за AVL 209 e §: дата, унікальний номер, ALV-номер орендодавця, імена й адреси сторін, що і за який період здається, сума без податку, ціна одиниці без податку, ставка й сума ALV тощо.' },
        { t: 'h2', x: 'Чи є в оренді ALV взагалі' },
        { t: 'p', x: 'Оренда приміщень за замовчуванням звільнена від ALV. Податок є лише тоді, коли орендодавець добровільно зареєструвався платником ALV саме щодо здачі цього приміщення (AVL 30 §); зазвичай для цього потрібно, щоб кінцевий користувач постійно використовував приміщення хоча б частково в діяльності з правом на відрахування ALV (або був державою, університетом тощо). Оренда житла завжди без ALV. Якщо в договорі вказано ALV, а орендодавець не зареєстрований щодо оренди, відрахувати податок не можна — перевіряти реєстрацію має орендар. Оренда обладнання — не оренда приміщення: звільнення на неї не поширюється, а оренда машин і пристроїв, постійно встановлених у будівлі, оподатковується завжди.' },
        { t: 'h2', x: 'Коли сума змінюється' },
        { t: 'p', x: 'Якщо орендна плата зросла за індексом або за домовленістю, старий договір нової суми вже не показує. Для обліку потрібен щонайменше датований розрахунок нової орендної плати: закон про бухгалтерський облік (KPL 2:5 § 4 mom.) допускає документ, складений самою фірмою, якщо його належно перевірено. Для відрахування ALV потрібен документ орендодавця — повідомлення або додаток до договору з новою сумою ALV: документ, що змінює початковий «рахунок» або посилається на нього, теж вважається рахунком, тож у ньому мають бути нова сума без податку і сума ALV.' },
        { t: 'h2', x: 'Приклад' },
        { t: 'p', x: 'Оренда офісу — 1 255 € на місяць, орендодавець зареєстрований платником ALV щодо цього приміщення, ставка 25,5 %. У сумі 1 000 € без податку і 255 € ALV. Якщо договір містить усі дані рахунку, фірма щомісяця записує 1 000 € у витрати і 255 € до відрахування — за рік 3 060 €. Якщо в договорі бракує, наприклад, ALV-номера орендодавця чи суми податку, усі 1 255 € усе одно проводяться за документом, але відрахування робити не можна, доки не буде рахунку або доповнення з відсутніми даними.' },
        { t: 'h2', x: 'Як зберігати' },
        { t: 'p', x: 'Договір — документ для всіх платежів за ним, тому зберігайте його щонайменше шість років від кінця року, у якому закінчився останній фінансовий рік із такими платежами. Якщо фінансовий рік збігається з календарним, документи щодо платежів 2027 року зберігають до кінця 2033 року. На практиці договір завантажують один раз і посилаються на нього в кожному щомісячному документі або додають до кожного місяця разом із випискою.' },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 2 luku 5 § ja 10 §', href: SRC.kpl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 27, 30, 102 a, 209 e §', href: SRC.avl },
          { label: 'Vero: Laskutusvaatimukset arvonlisäverotuksessa', href: SRC.invoicing },
          { label: 'Vero: Hakeutuminen arvonlisäverovelvolliseksi kiinteistön käyttöoikeuden luovuttamisesta', href: SRC.optIn },
          { label: 'Vero: Arvonlisäverovelvollisen opas, 6.2', href: SRC.vatGuide },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, що додати до платежу за оренду і коли можна відраховувати ALV — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Орендодавець не надсилає рахунків. Що додати до платежу?', a: 'Договір оренди та виписку банку про переказ. Договір можна завантажити один раз і посилатися на нього щомісяця.' },
        { q: 'Чи можна відрахувати ALV з оренди без щомісячного рахунку?', a: 'Так, якщо в договорі є всі дані рахунку за AVL 209 e §, зокрема ставка й сума ALV, а орендодавець зареєстрований платником ALV щодо цього приміщення.' },
        { q: 'Оренда зросла за індексом. Чи вистачить старого договору?', a: 'Для обліку — разом із датованим розрахунком нової орендної плати. Для відрахування ALV потрібне повідомлення орендодавця або додаток до договору з новою сумою ALV.' },
      ],
    },
  },
};
