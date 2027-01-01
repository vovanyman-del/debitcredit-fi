import type { Guide } from './types';

// Facts verified June 2026 (sources: vero.fi, PRH/YTJ, valtioneuvosto.fi): Oy
// minimum share capital 0 € (since 7/2019); corporate tax 20 % in 2026 (proposed
// cut to 18 % from 2027); PRH guided e-registration ~300 €; toiminimi profit taxed
// as personal income (capital-income part 20 % of net-asset return, taxed 30/34 %).
// Updated for 2027 (verified 2026-12-24):
// - Corporate rate: Laki 1099/2026 (finlex.fi/fi/lainsaadanto/saadoskokoelma/2026/1099), TVL 124 § 2 mom.: "Yhteisön
//   tuloveroprosentti on 18."; "Lain 124 §:n 2 momenttia sovelletaan ensimmäisen kerran verovuodelta 2027
//   toimitettavassa verotuksessa." Same 18 repeated in Laki 1299/2026. Tax year (VML 3 §): "kalenterivuosi tai, jos ...
//   tilikautena ei ole kalenterivuosi, se tai ne tilikaudet, jotka ovat kalenterivuoden aikana päättyneet" → a
//   financial year ending in 2027 is taxed at 18 % as a whole, one ending in 2026 at 20 %.
// PRH fees for 2027 confirmed 2027-01-01 (prh.fi/fi/tietoa_prhsta/uutislistaus/tiedotteet/2027/muuttuneet-hinnat-1.1.2027.html):
//   "Työ- ja elinkeinoministeriö on antanut Patentti- ja rekisterihallituksen (PRH) maksullisia suoritteita koskevan asetuksen
//   (1515/2026) ajalle 1.1.2027-31.12.2027"; under Kaupparekisteriasiat the list of changed prices has only ennakkotarkastus 5 000 € and
//   poistetun yhtiön palauttaminen 510 €, so 300 € / 400 € are unchanged in 2027 too.
export const toiminimiVaiOy: Guide = {
  slug: 'toiminimi-vai-oy',
  datePublished: '2026-06-21',
  dateModified: '2027-01-01',
  content: {
    fi: {
      title: 'Toiminimi vai osakeyhtiö? Näin valitset oikean yritysmuodon',
      description:
        'Toiminimi vai Oy? Vertailemme vastuun, verotuksen, kustannukset ja kirjanpidon – ja kerromme, millaiselle yrittäjälle kumpikin sopii.',
      lead: 'Yrityksen perustaminen alkaa yhdestä kysymyksestä: toiminimi vai osakeyhtiö? Valinta vaikuttaa verotukseesi, vastuuseesi ja hallinnollisen työn määrään. Käydään erot läpi selkeästi.',
      body: [
        { t: 'h2', x: 'Mikä on toiminimi?' },
        { t: 'p', x: 'Toiminimi (yksityinen elinkeinonharjoittaja) on yksinkertaisin yritysmuoto. Yritys ja yrittäjä ovat sama oikeushenkilö: yrityksen tulot ovat sinun tulojasi ja velat sinun velkojasi. Perustaminen on nopeaa ja edullista, eikä alkupääomaa vaadita.' },
        { t: 'p', x: 'Vastaat yrityksen veloista koko henkilökohtaisella omaisuudellasi. Pieni riski ja selkeä toiminta tekevät toiminimestä hyvän valinnan aloittavalle yrittäjälle, freelancerille tai sivutoimiselle.' },
        { t: 'h2', x: 'Mikä on osakeyhtiö (Oy)?' },
        { t: 'p', x: 'Osakeyhtiö on yrittäjästä erillinen oikeushenkilö. Vastaat yrityksen veloista lähtökohtaisesti vain sijoittamallasi pääomalla – henkilökohtainen omaisuutesi on suojattu. Vähimmäisosakepääomaa ei ole vaadittu vuodesta 2019 (aiemmin 2 500 €).' },
        { t: 'p', x: 'Oy tuo uskottavuutta asiakkaiden ja rahoittajien silmissä ja sopii kasvuun, työntekijöiden palkkaamiseen ja useammalle omistajalle. Vastineeksi hallinnollista työtä on enemmän.' },
        { t: 'h2', x: 'Tärkeimmät erot' },
        { t: 'ul', items: [
          'Vastuu: toiminimellä henkilökohtainen ja rajoittamaton, Oy:llä lähtökohtaisesti rajoitettu.',
          'Alkupääoma: toiminimi 0 €, Oy 0 € (vähimmäispääoma poistui 2019).',
          'Kirjanpito: pienelle toiminimelle voi riittää yhdenkertainen, Oy vaatii aina kahdenkertaisen kirjanpidon ja tilinpäätöksen.',
          'Rahan nosto: toiminimessä yksityisottoina, Oy:ssä palkkana ja/tai osinkona.',
          'Hallinto: toiminimi kevyt, Oy raskaampi (hallitus, yhtiökokous, rekisteröinnit).',
        ] },
        { t: 'h2', x: 'Verotus – miten ne eroavat?' },
        { t: 'p', x: 'Toiminimen tulos verotetaan yrittäjän henkilökohtaisena tulona. Osa verotetaan pääomatulona (oletuksena 20 %:n tuotto nettovarallisuudelle, verokanta 30/34 %) ja loppu ansiotulona progressiivisen veroasteikon mukaan. Et maksa itsellesi palkkaa vaan nostat varoja yksityisottoina.' },
        { t: 'p', x: 'Osakeyhtiö maksaa voitostaan 18 % yhteisöveroa verovuodesta 2027 alkaen (verovuonna 2026: 20 %). Tämän jälkeen nostat rahat itsellesi palkkana (verotetaan ansiotulona) ja/tai osinkona. Listaamattomasta yhtiöstä osinkoa voi tiettyyn rajaan asti nostaa kevyemmällä verotuksella, mikä tekee Oy:stä usein verotuksellisesti edullisen, kun voitto on riittävän suuri.' },
        { t: 'note', x: 'Verokannat ja rajat muuttuvat vuosittain. Käytä näitä suuntaa-antavina ja varmista oma tilanteesi kirjanpitäjältä. Yhteisövero laski 20 prosentista 18 prosenttiin verovuodesta 2027 alkaen; verovuosi 2027 tarkoittaa vuonna 2027 päättyvää tilikautta. Lähde: vero.fi ja finlex.fi (12/2026), prh.fi (1.1.2027).' },
        { t: 'h2', x: 'Kumpi kannattaa valita?' },
        { t: 'p', x: 'Toiminimi sopii, kun aloitat, tulot ovat pienet tai vaihtelevat, riski on matala ja haluat yksinkertaisuutta. Se on usein paras valinta ensimmäiseen vuoteen tai sivutoimiseen yrittäjyyteen.' },
        { t: 'p', x: 'Osakeyhtiö kannattaa, kun voitto on vakaasti suurempi ja kokonaistilanteesi tukee sitä, haluat rajata vastuusi, aiot kasvaa, palkata tai ottaa sijoittajia, tai tarvitset uskottavuutta isompien asiakkaiden kanssa.' },
        { t: 'h3', x: 'Voiko muodon vaihtaa myöhemmin?' },
        { t: 'p', x: 'Kyllä. Monet aloittavat toiminimellä ja muuttavat sen osakeyhtiöksi liiketoiminnan kasvaessa. Muutos voidaan tietyin edellytyksin tehdä verotuksellisesti neutraalisti (jatkuvuusperiaate). Suunnittele muutos kirjanpitäjän kanssa.' },
      ],
      faq: [
        { q: 'Paljonko osakeyhtiön perustaminen maksaa?', a: 'Vähimmäisosakepääomaa ei tarvita (0 € vuodesta 2019). PRH:n maksu on 300 € ohjatussa sähköisessä perustamisessa ja 400 € tavallisella ilmoituksella (vuoden 2027 maksut). Kirjanpitäjän avustamana perustaminen sujuu kerralla oikein.' },
        { q: 'Onko toiminimellä rajoitettu vastuu?', a: 'Ei. Toiminimiyrittäjä vastaa yrityksen veloista koko henkilökohtaisella omaisuudellaan. Rajoitettua vastuuta varten valitaan osakeyhtiö.' },
        { q: 'Voinko muuttaa toiminimen osakeyhtiöksi?', a: 'Kyllä, ja se on yleistä liiketoiminnan kasvaessa. Muutos voidaan tehdä tietyin edellytyksin verotuksellisesti neutraalisti. Hoidamme muutoksen puolestasi.' },
        { q: 'Tarvitsenko kirjanpitäjän kummassakin?', a: 'Osakeyhtiö vaatii aina kahdenkertaisen kirjanpidon ja tilinpäätöksen. Toiminimellä kirjanpito on kevyempi, mutta kirjanpitäjä auttaa hyödyntämään vähennykset oikein ja sääntöjen mukaisesti sekä välttämään virheet.' },
      ],
    },
    ru: {
      title: 'Toiminimi или Oy? Как выбрать правильную форму бизнеса',
      description:
        'ИП (toiminimi) или ООО (Oy)? Сравниваем ответственность, налоги, расходы и бухгалтерию — и объясняем, кому какая форма подходит.',
      lead: 'Открытие бизнеса начинается с одного вопроса: toiminimi или osakeyhtiö (Oy)? Выбор влияет на ваши налоги, ответственность и объём административной работы. Разберём отличия по порядку.',
      body: [
        { t: 'h2', x: 'Что такое toiminimi?' },
        { t: 'p', x: 'Toiminimi (частный предприниматель, аналог ИП) — самая простая форма. Бизнес и предприниматель — это одно лицо: доходы фирмы являются вашими доходами, а долги — вашими долгами. Регистрация быстрая и недорогая, стартовый капитал не нужен.' },
        { t: 'p', x: 'По долгам фирмы вы отвечаете всем личным имуществом. Низкий риск и простая деятельность делают toiminimi хорошим выбором для начинающего предпринимателя, фрилансера или подработки.' },
        { t: 'h2', x: 'Что такое osakeyhtiö (Oy)?' },
        { t: 'p', x: 'Osakeyhtiö (аналог ООО) — отдельное от предпринимателя юридическое лицо. По долгам фирмы вы отвечаете, как правило, только вложенным капиталом — личное имущество защищено. Минимальный уставный капитал не требуется с 2019 года (раньше 2 500 €).' },
        { t: 'p', x: 'Oy повышает доверие со стороны клиентов и кредиторов, подходит для роста, найма сотрудников и нескольких владельцев. В обмен — больше административной работы.' },
        { t: 'h2', x: 'Ключевые отличия' },
        { t: 'ul', items: [
          'Ответственность: у toiminimi — личная и неограниченная, у Oy — по общему правилу ограниченная.',
          'Стартовый капитал: toiminimi 0 €, Oy 0 € (минимальный капитал отменён в 2019 году).',
          'Бухгалтерия: для небольшого toiminimi возможен упрощённый учёт, Oy всегда требует двойного учёта и финансовой отчётности.',
          'Вывод денег: в toiminimi — частными изъятиями, в Oy — зарплатой и/или дивидендами.',
          'Администрирование: toiminimi — лёгкое, Oy — тяжелее (правление, собрание, регистрации).',
        ] },
        { t: 'h2', x: 'Налоги — в чём разница?' },
        { t: 'p', x: 'Прибыль toiminimi облагается как личный доход предпринимателя. Часть относится к капитальному доходу (по умолчанию расчётная доходность 20 % от чистых активов, ставка 30/34 %), остальное — к заработанному доходу по прогрессивной шкале. Вы не платите себе зарплату, а берёте средства частными изъятиями.' },
        { t: 'p', x: 'Osakeyhtiö платит с прибыли корпоративный налог 18 % начиная с налогового 2027 года (за 2026 год — 20 %). После этого вы выводите деньги зарплатой (облагается как заработанный доход) и/или дивидендами. Из непубличной компании дивиденды до определённого предела можно вывести с пониженным налогом, поэтому Oy часто выгоднее по налогам при достаточно большой прибыли.' },
        { t: 'note', x: 'Ставки и пороги меняются ежегодно. Используйте их как ориентир и уточняйте свою ситуацию у бухгалтера. Корпоративный налог снижен с 20 % до 18 % начиная с налогового 2027 года; это финансовый год, который заканчивается в 2027 году. Источник: vero.fi и finlex.fi (12/2026), prh.fi (1.1.2027).' },
        { t: 'h2', x: 'Что же выбрать?' },
        { t: 'p', x: 'Toiminimi подходит, когда вы начинаете, доходы небольшие или нестабильные, риск низкий и нужна простота. Часто это лучший выбор на первый год или для подработки.' },
        { t: 'p', x: 'Osakeyhtiö стоит выбирать, когда прибыль стабильно выше и это оправдано вашей общей налоговой ситуацией, вы хотите ограничить ответственность, планируете рост, найм или инвесторов, либо нужна солидность в работе с крупными клиентами.' },
        { t: 'h3', x: 'Можно ли сменить форму позже?' },
        { t: 'p', x: 'Да. Многие начинают с toiminimi и преобразуют его в osakeyhtiö по мере роста бизнеса. При определённых условиях преобразование можно провести налогово-нейтрально (принцип непрерывности). Планируйте изменение вместе с бухгалтером.' },
      ],
      faq: [
        { q: 'Сколько стоит открыть osakeyhtiö?', a: 'Минимальный уставный капитал не нужен (0 € с 2019 года). Сбор PRH — 300 € при управляемой электронной регистрации и 400 € при обычном заявлении (тарифы 2027 года). С помощью бухгалтера регистрация проходит сразу правильно.' },
        { q: 'У toiminimi ограниченная ответственность?', a: 'Нет. Предприниматель-toiminimi отвечает по долгам фирмы всем личным имуществом. Для ограниченной ответственности выбирают osakeyhtiö.' },
        { q: 'Можно ли преобразовать toiminimi в osakeyhtiö?', a: 'Да, это распространено при росте бизнеса. При определённых условиях преобразование делается налогово-нейтрально. Мы оформим всё за вас.' },
        { q: 'Нужен ли бухгалтер в обоих случаях?', a: 'Osakeyhtiö всегда требует двойного учёта и финансовой отчётности. У toiminimi учёт проще, но бухгалтер поможет правильно и в рамках правил использовать вычеты и избежать ошибок.' },
      ],
    },
    en: {
      title: 'Sole trader or limited company? Choosing the right business form in Finland',
      description:
        'Toiminimi or Oy? We compare liability, taxation, costs and bookkeeping — and explain which form suits which entrepreneur.',
      lead: 'Starting a business begins with one question: a sole trader (toiminimi) or a limited company (Oy)? The choice affects your taxes, your liability and how much admin you take on. Let’s go through the differences clearly.',
      body: [
        { t: 'h2', x: 'What is a sole trader (toiminimi)?' },
        { t: 'p', x: 'A toiminimi (sole trader) is the simplest business form. The business and the entrepreneur are the same legal person: the firm’s income is your income and its debts are your debts. Setup is fast and cheap, and no starting capital is required.' },
        { t: 'p', x: 'You are liable for the business’s debts with all of your personal assets. Low risk and simple operations make a toiminimi a good choice for a new entrepreneur, a freelancer or a side business.' },
        { t: 'h2', x: 'What is a limited company (Oy)?' },
        { t: 'p', x: 'A limited company (osakeyhtiö, Oy) is a separate legal person from the entrepreneur. You are generally liable only up to the capital you invest — your personal assets are protected. No minimum share capital has been required since 2019 (previously €2,500).' },
        { t: 'p', x: 'An Oy adds credibility with clients and financiers and suits growth, hiring and multiple owners. In return, there is more administrative work.' },
        { t: 'h2', x: 'The key differences' },
        { t: 'ul', items: [
          'Liability: toiminimi is personal and unlimited; Oy is generally limited.',
          'Starting capital: toiminimi €0, Oy €0 (minimum capital abolished in 2019).',
          'Bookkeeping: a small toiminimi may use single-entry; an Oy always requires double-entry bookkeeping and financial statements.',
          'Taking money out: toiminimi via private withdrawals; Oy via salary and/or dividends.',
          'Administration: toiminimi is light; Oy is heavier (board, shareholders’ meeting, registrations).',
        ] },
        { t: 'h2', x: 'Taxation — how do they differ?' },
        { t: 'p', x: 'A toiminimi’s profit is taxed as the entrepreneur’s personal income. Part is treated as capital income (by default a 20% annual return on net assets, taxed at 30/34%) and the rest as earned income on the progressive scale. You don’t pay yourself a salary — you take money out as private withdrawals.' },
        { t: 'p', x: 'A limited company pays 18% corporate tax on its profit from tax year 2027 (20% for tax year 2026). After that, you take money out as salary (taxed as earned income) and/or dividends. From a non-listed company, dividends up to a certain limit can be taken at a lighter tax rate, which often makes an Oy tax-efficient once profit is high enough.' },
        { t: 'note', x: 'Tax rates and thresholds change every year. Use these as a guide and confirm your own situation with an accountant. Corporate tax fell from 20% to 18% from tax year 2027, which means a financial year ending in 2027. Sources: vero.fi and finlex.fi (12/2026), prh.fi (1 January 2027).' },
        { t: 'h2', x: 'Which one should you choose?' },
        { t: 'p', x: 'A toiminimi suits you when you are starting out, income is small or variable, risk is low and you want simplicity. It is often the best choice for the first year or for a side business.' },
        { t: 'p', x: 'An Oy is worth it when profit is steadily higher and your overall tax situation supports it, you want to limit your liability, you plan to grow, hire or take investors, or you need credibility with larger clients.' },
        { t: 'h3', x: 'Can you change the form later?' },
        { t: 'p', x: 'Yes. Many start as a toiminimi and convert to an Oy as the business grows. Under certain conditions the conversion can be done in a tax-neutral way (continuity principle). Plan the change with an accountant.' },
      ],
      faq: [
        { q: 'How much does it cost to set up an Oy?', a: 'No minimum share capital is required (€0 since 2019). The PRH fee is €300 for the guided online set-up and €400 for the regular notification (2027 fees). With an accountant’s help, the setup is done right the first time.' },
        { q: 'Does a toiminimi have limited liability?', a: 'No. A sole trader is liable for the business’s debts with all of their personal assets. For limited liability you choose a limited company (Oy).' },
        { q: 'Can I convert a toiminimi into an Oy?', a: 'Yes, and it is common as a business grows. Under certain conditions the conversion is tax-neutral. We will handle it for you.' },
        { q: 'Do I need an accountant for both?', a: 'An Oy always requires double-entry bookkeeping and financial statements. A toiminimi’s bookkeeping is lighter, but an accountant helps you claim deductions correctly and within the rules and avoid mistakes.' },
      ],
    },
    et: {
      title: 'FIE (toiminimi) või osaühing (Oy)? Kuidas valida õige ettevõtlusvorm Soomes',
      description:
        'Toiminimi või Oy? Võrdleme vastutust, maksustamist, kulusid ja raamatupidamist – ning selgitame, kellele kumb vorm sobib.',
      lead: 'Ettevõtte loomine algab ühest küsimusest: toiminimi (FIE) või osaühing (Oy)? Valik mõjutab makse, vastutust ja halduskoormust. Vaatame erinevused selgelt läbi.',
      body: [
        { t: 'h2', x: 'Mis on toiminimi?' },
        { t: 'p', x: 'Toiminimi (füüsilisest isikust ettevõtja) on lihtsaim vorm. Ettevõte ja ettevõtja on õiguslikult üks ja sama isik: firma tulu on sinu tulu ja võlad on sinu võlad. Asutamine on kiire ja odav ning algkapitali ei nõuta.' },
        { t: 'p', x: 'Vastutad ettevõtte võlgade eest kogu isikliku varaga. Madal risk ja lihtne tegevus teevad toiminimi heaks valikuks algajale ettevõtjale, vabakutselisele või kõrvaltegevusele.' },
        { t: 'h2', x: 'Mis on osaühing (Oy)?' },
        { t: 'p', x: 'Osaühing (osakeyhtiö, Oy) on ettevõtjast eraldiseisev juriidiline isik. Vastutad ettevõtte võlgade eest üldjuhul vaid investeeritud kapitali ulatuses – isiklik vara on kaitstud. Miinimumkapitali ei ole nõutud alates 2019. aastast (varem 2 500 €).' },
        { t: 'p', x: 'Oy lisab usaldusväärsust klientide ja rahastajate silmis ning sobib kasvuks, töötajate palkamiseks ja mitmele omanikule. Vastutasuks on rohkem halduskoormust.' },
        { t: 'h2', x: 'Peamised erinevused' },
        { t: 'ul', items: [
          'Vastutus: toiminimi puhul isiklik ja piiramatu, Oy puhul üldjuhul piiratud.',
          'Algkapital: toiminimi 0 €, Oy 0 € (miinimumkapital kaotati 2019).',
          'Raamatupidamine: väikesel toiminimel võib piisata ühekordsest, Oy nõuab alati kahekordset raamatupidamist ja aruandlust.',
          'Raha väljavõtmine: toiminimi puhul isiklike väljavõtetena, Oy puhul palga ja/või dividendina.',
          'Haldus: toiminimi kerge, Oy raskem (juhatus, koosolek, registreeringud).',
        ] },
        { t: 'h2', x: 'Maksustamine – mille poolest erinevad?' },
        { t: 'p', x: 'Toiminimi kasum maksustatakse ettevõtja isikliku tuluna. Osa loetakse kapitalituluks (vaikimisi 20% aastane tootlus netovaralt, määr 30/34%) ja ülejäänu teenitud tuluks progresseeruva skaala järgi. Sa ei maksa endale palka, vaid võtad raha isiklike väljavõtetena.' },
        { t: 'p', x: 'Osaühing maksab kasumilt alates maksuaastast 2027 ettevõtte tulumaksu 18% (2026. aasta eest 20%). Seejärel võtad raha palgana (maksustatakse teenitud tuluna) ja/või dividendina. Noteerimata ühingust saab dividendi teatud piirini võtta soodsama maksuga, mistõttu Oy on piisavalt suure kasumi korral sageli maksusoodne.' },
        { t: 'note', x: 'Maksumäärad ja piirid muutuvad igal aastal. Kasuta neid orientiirina ja kontrolli oma olukorda raamatupidajaga. Ettevõtte tulumaks langes alates maksuaastast 2027 20 protsendilt 18 protsendile; maksuaasta 2027 on majandusaasta, mis lõpeb 2027. aastal. Allikas: vero.fi ja finlex.fi (12/2026), prh.fi (1.1.2027).' },
        { t: 'h2', x: 'Kumb valida?' },
        { t: 'p', x: 'Toiminimi sobib, kui alustad, tulu on väike või kõikuv, risk madal ja soovid lihtsust. Sageli on see parim valik esimeseks aastaks või kõrvaltegevuseks.' },
        { t: 'p', x: 'Osaühing tasub valida, kui kasum on stabiilselt suurem ja sinu üldine maksuolukord seda toetab, soovid vastutust piirata, plaanid kasvada, palgata või kaasata investoreid, või vajad usaldusväärsust suuremate klientide silmis.' },
        { t: 'h3', x: 'Kas vormi saab hiljem muuta?' },
        { t: 'p', x: 'Jah. Paljud alustavad toiminimiga ja muudavad selle osaühinguks äri kasvades. Teatud tingimustel saab muutuse teha maksuneutraalselt (järjepidevuse põhimõte). Planeeri muutus raamatupidajaga.' },
      ],
      faq: [
        { q: 'Kui palju maksab osaühingu asutamine?', a: 'Miinimumkapitali ei nõuta (0 € alates 2019). PRH tasu on 300 € juhitud elektroonilisel asutamisel ja 400 € tavalise asutamisteatega (2027. aasta tasud). Raamatupidaja abiga saab asutamise kohe õigesti tehtud.' },
        { q: 'Kas toiminimel on piiratud vastutus?', a: 'Ei. Toiminimi-ettevõtja vastutab ettevõtte võlgade eest kogu isikliku varaga. Piiratud vastutuse jaoks valitakse osaühing.' },
        { q: 'Kas saan toiminimi osaühinguks muuta?', a: 'Jah, see on äri kasvades tavaline. Teatud tingimustel tehakse muutus maksuneutraalselt. Vormistame selle sinu eest.' },
        { q: 'Kas raamatupidajat on vaja mõlemal juhul?', a: 'Osaühing nõuab alati kahekordset raamatupidamist ja aruandlust. Toiminimi raamatupidamine on lihtsam, kuid raamatupidaja aitab mahaarvamisi õigesti ja reeglite kohaselt kasutada ning vigu vältida.' },
      ],
    },
    uk: {
      title: 'Toiminimi чи Oy? Як обрати правильну форму бізнесу у Фінляндії',
      description:
        'ФОП (toiminimi) чи ТОВ (Oy)? Порівнюємо відповідальність, податки, витрати й бухгалтерію — і пояснюємо, кому яка форма підходить.',
      lead: 'Відкриття бізнесу починається з одного питання: toiminimi чи osakeyhtiö (Oy)? Вибір впливає на ваші податки, відповідальність та обсяг адміністративної роботи. Розберемо відмінності по порядку.',
      body: [
        { t: 'h2', x: 'Що таке toiminimi?' },
        { t: 'p', x: 'Toiminimi (приватний підприємець, аналог ФОП) — найпростіша форма. Бізнес і підприємець — одна особа: доходи фірми є вашими доходами, а борги — вашими боргами. Реєстрація швидка й недорога, стартовий капітал не потрібен.' },
        { t: 'p', x: 'За боргами фірми ви відповідаєте всім особистим майном. Низький ризик і проста діяльність роблять toiminimi гарним вибором для початківця, фрилансера або підробітку.' },
        { t: 'h2', x: 'Що таке osakeyhtiö (Oy)?' },
        { t: 'p', x: 'Osakeyhtiö (аналог ТОВ) — окрема від підприємця юридична особа. За боргами фірми ви відповідаєте, як правило, лише вкладеним капіталом — особисте майно захищене. Мінімальний статутний капітал не потрібен з 2019 року (раніше 2 500 €).' },
        { t: 'p', x: 'Oy підвищує довіру з боку клієнтів і кредиторів, підходить для зростання, найму працівників і кількох власників. Натомість — більше адміністративної роботи.' },
        { t: 'h2', x: 'Ключові відмінності' },
        { t: 'ul', items: [
          'Відповідальність: у toiminimi — особиста й необмежена, у Oy — за загальним правилом обмежена.',
          'Стартовий капітал: toiminimi 0 €, Oy 0 € (мінімальний капітал скасовано у 2019 році).',
          'Бухгалтерія: для невеликого toiminimi можливий спрощений облік, Oy завжди потребує подвійного обліку та звітності.',
          'Виведення грошей: у toiminimi — особистими вилученнями, у Oy — зарплатою та/або дивідендами.',
          'Адміністрування: toiminimi — легке, Oy — важче (правління, збори, реєстрації).',
        ] },
        { t: 'h2', x: 'Податки — у чому різниця?' },
        { t: 'p', x: 'Прибуток toiminimi оподатковується як особистий дохід підприємця. Частина належить до капітального доходу (за замовчуванням розрахункова дохідність 20 % від чистих активів, ставка 30/34 %), решта — до заробленого доходу за прогресивною шкалою. Ви не платите собі зарплату, а берете кошти особистими вилученнями.' },
        { t: 'p', x: 'Osakeyhtiö платить з прибутку корпоративний податок 18 % починаючи з податкового 2027 року (за 2026 рік — 20 %). Після цього ви виводите гроші зарплатою (оподатковується як зароблений дохід) та/або дивідендами. З непублічної компанії дивіденди до певної межі можна вивести з нижчим податком, тому за достатньо великого прибутку Oy часто вигідніше з погляду податків.' },
        { t: 'note', x: 'Ставки та пороги змінюються щороку. Використовуйте їх як орієнтир і уточнюйте свою ситуацію в бухгалтера. Корпоративний податок знижено з 20 % до 18 % починаючи з податкового 2027 року; це фінансовий рік, який закінчується у 2027 році. Джерело: vero.fi і finlex.fi (12/2026), prh.fi (1.1.2027).' },
        { t: 'h2', x: 'Що ж обрати?' },
        { t: 'p', x: 'Toiminimi підходить, коли ви починаєте, доходи невеликі або нестабільні, ризик низький і потрібна простота. Часто це найкращий вибір на перший рік або для підробітку.' },
        { t: 'p', x: 'Osakeyhtiö варто обирати, коли прибуток стабільно вищий і це виправдано вашою загальною податковою ситуацією, ви хочете обмежити відповідальність, плануєте зростання, найм або інвесторів, або потрібна солідність у роботі з великими клієнтами.' },
        { t: 'h3', x: 'Чи можна змінити форму пізніше?' },
        { t: 'p', x: 'Так. Багато хто починає з toiminimi і перетворює його на osakeyhtiö у міру зростання бізнесу. За певних умов перетворення можна провести податково нейтрально (принцип безперервності). Плануйте зміну разом із бухгалтером.' },
      ],
      faq: [
        { q: 'Скільки коштує відкрити osakeyhtiö?', a: 'Мінімальний статутний капітал не потрібен (0 € з 2019 року). Збір PRH — 300 € за керованої електронної реєстрації та 400 € за звичайної заяви (тарифи 2027 року). З допомогою бухгалтера реєстрація проходить одразу правильно.' },
        { q: 'Чи має toiminimi обмежену відповідальність?', a: 'Ні. Підприємець-toiminimi відповідає за боргами фірми всім особистим майном. Для обмеженої відповідальності обирають osakeyhtiö.' },
        { q: 'Чи можна перетворити toiminimi на osakeyhtiö?', a: 'Так, так часто роблять, коли бізнес зростає. За певних умов перетворення робиться податково нейтрально. Ми оформимо все за вас.' },
        { q: 'Чи потрібен бухгалтер в обох випадках?', a: 'Osakeyhtiö завжди потребує подвійного обліку та звітності. У toiminimi облік простіший, але бухгалтер допоможе правильно й у межах правил скористатися відрахуваннями та уникнути помилок.' },
      ],
    },
  },
};
