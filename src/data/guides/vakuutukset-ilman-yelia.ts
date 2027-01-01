import type { Guide } from './types';

// Updated for 2027 (verified 2026-12-24). New figures, verbatim:
// - Kela, https://www.kela.fi/tyomarkkinatuki: "Yleistuki on korvannut Kelan työmarkkinatuen ja peruspäivärahan
//   toukokuussa 2026" → yleistuki in the text. YEL 4 §: the 68-year limit covers only those born "vuonna 1957 tai
//   sitä ennen" (all past it by 2027) → limits 69 / 70 in the text.
// - YEL limits 9 758,84 € and 16 033 € (unemployment fund), contribution 24,40 %: Varma, "Sosiaalivakuutusmaksut ja rajamäärät
//   2027" (https://www.varma.fi/globalassets/tyonantaja/sosiaalivakuutusmaksut-ja-rajamaarat.pdf), Ilmarinen "YEL key figures"
//   and STM decree 1055/2026 — quotes in yel-vakuutus.ts.
// - Kela, Etuuksien euromääriä ja tulorajoja 1.1.2027
//   (https://www.kela.fi/documents/d/guest/etuuksien-euromaaria-ja-tulorajoja-1-1-2027-fi-pdf): "Vähimmäismääräinen
//   sairauspäiväraha 31,99 0,00" (unchanged); kela.fi/vuositulot still gives "noin 47 e/arkipäivä (ma-la)" for 20 000 € YEL.
// - Vero, Vapaaehtoinen eläkevakuutus (27.11.2026, SRC.pensionFi): "Et voi enää vähentää eläkevakuutuksen vakuutusmaksuja
//   verotuksessa. Vuonna 2026 maksamasi maksut voit vielä vähentää vuoden 2026 verotuksessa. Vuonna 2027 tai sen jälkeen
//   maksetuista vakuutusmaksuista kertyvästä eläkkeestä verotetaan pääomatulona vain tuotto."; "Vuoden 2027 muutos ei vaikuta
//   ennen vuotta 2027 maksetuista vakuutusmaksuista kertyneen eläkkeen verotukseen." PS contracts likewise: Vero, Verotuksen
//   muutoksia: "Vapaaehtoisten eläkevakuutusten ja PS-sopimusten maksujen vähennysoikeus poistuu vuonna 2027".
// The block below is the original 2026 verification; its 2026 amounts are superseded by the ones above.
//
// Q&A page: "If I don't pay YEL (my work income is below the YEL threshold or I'm not obliged), what insurance can I
// take for myself as the entrepreneur?" Facts verified 2026-12-10, verbatim:
// - Yrittäjän eläkelaki 1272/2006 (Finlex, ajantasainen) 113 §: "Yrittäjällä, jonka työtulo on pienempi kuin 5 504,14
//   euroa vuodessa, mutta joka muutoin täyttää tässä laissa tarkoitetut edellytykset, on oikeus saada hakemuksesta
//   sosiaali- ja terveysministeriön määräämin ehdoin tässä laissa tarkoitettu vakuutus."; "Työeläkelakien mukaisella
//   vanhuuseläkkeellä olevalla henkilöllä ... on oikeus saada hakemuksesta 1 momentissa tarkoitettu vakuutus.";
//   "Edellä 1 ja 2 momentissa tarkoitettua vakuutusta ei myönnetä takautuvasti." (5 504,14 € is the base-year
//   amount; 2026 level 9 423,09 € and age limits 18–68/69/70, oy ownership limits 30 % / 50 %, contribution
//   24,4 %, accrual 1,5 %, unemployment limit "vähintään 15 481 euroa vuoden 2026 tasossa", and TVL 96 § deduction
//   also for voluntary YEL taken because of "työtulon vähäisyyden": verified 2026-10-26 for yel-vakuutus.ts against
//   Finlex, ETK and suomi.fi; re-checked here: ETK "YEL-vakuutus 2026 – yrittäjän turvan ABC": "arvioitu työtulosi on
//   vähintään 9 423 euroa vuodessa (vuonna 2026)"; "Jos toimit yrittäjänä vanhuuseläkkeellä, YEL-vakuutus on sinulle
//   vapaaehtoinen"; "yrittäjän sosiaalietuudet, kuten vanhempain- ja sairauspäiväraha, määräytyvät
//   YEL-vakuutuksen mukaan. YEL vaikuttaa myös yrittäjän vapaaehtoisen työtapaturmavakuutuksen ja työttömyysturvan
//   tasoon."; "Eläkettä kertyy 1,5 prosenttia vuodessa"; "Jos työeläkkeesi määrä jää pieneksi tai sitä ei ole
//   kertynyt lainkaan, voit saada kansaneläkettä tai takuueläkettä."
// - Sairausvakuutuslaki 1224/2004 (Finlex, chapters 8 and 11; section numbers not relied on): "Yrittäjätulona huomioidaan yrittäjän eläkelain ja
//   maatalousyrittäjän eläkelain mukaan vahvistettu työtulo."; "Vakuutetulla on oikeus saada
//   sairauspäiväraha vähimmäismääräisen päivärahaetuuden suuruisena, jos hänellä ei ole oikeutta
//   sairauspäivärahaan vuositulojen perusteella taikka päiväraha jäisi vähimmäismääräistä päivärahaetuutta
//   pienemmäksi." (same for vanhempainpäiväraha); "Sairauspäivärahaa ... maksetaan työkyvyttömyyden ajalta
//   lukuun ottamatta työkyvyttömyyden alkamispäivää ja yhdeksää sitä lähinnä seuraavaa arkipäivää."; an
//   insured "jolla on työkyvyttömyyden alkaessa voimassa yrittäjän eläkelaissa tarkoitettua eläketurvaa koskeva
//   vakuutus" gets allowance for the waiting period "lukuun ottamatta työkyvyttömyyden alkamispäivää";
//   minimum "26,62 euroa arkipäivältä" (2010 index level, indexed by the kansaneläkeindeksi).
// - Kela (kela.fi was offline on 2026-12-10 — "Kelan verkkosivut pois käytöstä toistaiseksi"; facts taken from
//   kela.fi search-index text and from yel-vakuutus.ts verification of 2026-10-26): "Vuonna 2026 päivärahan
//   vähimmäismäärä on 31,99 e/arkipäivä (ma-la)"; Kela table 1.1.2026 "Vähimmäismääräinen sairauspäiväraha
//   31,99"; Kela, Vuositulot (26.9.2026): "vuosituloon lasketaan YEL- ja MYEL-työtulo vain siltä ajalta, kun
//   vakuutus on ollut voimassa"; "Jos YEL- tai MYEL-vakuutus ei ole ollut ... voimassa, yrittäjätoiminnasta ei
//   lasketa vuosituloon mitään tuloa"; "ei oteta huomioon ... palkkatuloa omasta yrityksestä eikä
//   elinkeinotoiminnan ansiotuloa"; example "YEL-työtulon määrä on 20 000 e/vuosi ... noin 47 e/arkipäivä".
// - Työtapaturma- ja ammattitautilaki 459/2015 (Finlex) 188 §: "Henkilöllä, jolla on yrittäjän eläkelain ...
//   mukainen eläkevakuutus, on oikeus saada itsensä vakuutetuksi yrittäjätyössä sattuvien vahinkotapahtumien
//   varalta."; "Vakuutus ei voi alkaa takautuvasti."; annual earnings = "yrittäjän eläkelain 112 §:n mukaisen,
//   vahinkopäivänä voimassa olleen työtulon suuruinen"; VI osa: "Päiväraha on 1/360 188–190 §:n mukaisesta yrittäjän
//   vuosityöansiosta."; general part: "Työntekijään rinnastetaan henkilö, joka tekee työtä vastiketta vastaan
//   osakeyhtiössä ... johtavassa asemassa" if he owns alone at most 30 % or with family at most 50 %.
//   suomi.fi, Yrittäjän vapaaehtoiset vakuutukset (12.10.2022): the law "ei velvoita sinua hankkimaan työtapaturma- ja
//   ammattitautivakuutusta itsellesi yrittäjänä"; "Tapaturmavakuutuksen hinta perustuu YEL-työtulosi määrään ja
//   työsi vaarallisuuteen."
// - Tuloverolaki 1535/1992 (Finlex) 54 d § 1 mom.: "Verovelvollisella on oikeus vähentää 34 a §:ssä tarkoitetun oman
//   eläkevakuutuksensa ja pitkäaikaissäästämissopimuksensa maksuja yhteensä 5 000 euroa vuodessa. Vähennyskelpoinen
//   enimmäismäärä on kuitenkin 2 500 euroa, jos verovelvollisen työnantaja on verovuonna maksanut verovelvolliselle
//   ottamansa vapaaehtoisen yksilöllisen eläkevakuutuksen maksuja."; "Kertamaksullisen eläkevakuutuksen maksut eivät
//   ole vähennyskelpoisia."; the employer rule applies also to an insurance "osakeyhtiö sellaiselle osakkaalleen,
//   jota ei työntekijän eläkelain 7 §:n mukaan pidetä ... työsuhteessa olevana".
//   Vero, Vähennykset pääomatuloista (updated 1.1.2026): "voi vähentää enintään 5 000 euroa vuodessa"; "Erityinen
//   alijäämähyvitys on 30 %." Vero, syventävä ohje PS-sopimuksen ja vapaaehtoisen yksilöllisen eläkevakuutuksen
//   verotus (VH/173/00.01.00/2021): deduction primarily from capital income, remainder as "erityisenä
//   alijäämähyvityksenä"; "PS-sopimuksen perusteella maksettavat suoritukset ovat saajan veronalaista pääomatuloa."
// - Vero, syventävä ohje Työnantajan ottamien vapaaehtoisten riskihenkilövakuutusten verotus (VH/7326/00.01.00/2025,
//   8.12.2025): a sole trader may deduct under EVL 8 § 1 mom. 4 a "tapaturmavakuutusmaksut" — the provision "koskee
//   nimenomaan vapaaehtoisen tapaturmavakuutuksen maksuja"; other own voluntary risk insurance premiums are not
//   deductible from business income; for an oy shareholder a voluntary risk insurance "voi olla saajalleen verovapaa
//   etu vastaavin perustein"; "Verovapauden edellytyksenä on aina, että vakuutettu osakkeenomistaja tai osakas
//   tosiasiallisesti työskentelee yhtiössä"; reasonable in relation to the work; taken in the shareholder's own
//   interest → generally peitelty osinko.
// - Worked example (own arithmetic): 24 working days (Mon–Sat) of incapacity; without YEL 24 − 10 = 14 × 31,99 =
//   447,86 €; with YEL 20 000 € (Kela example ≈ 47 €/day) 24 − 1 = 23 × 47 ≈ 1 081 €.
// - Minimum allowance waiting rule: the 55-day wait for the minimum allowance was abolished 1.1.2019 (StVM 31/2018;
//   Kela "Muutoksia Kelan etuuksiin vuonna 2019"); Kela's release of 14.10.2026 says the minimum stays the same in 2027.
// - Corrections 2026-12-10: "no income counted without YEL" is qualified to the YEL category (sole trader, or oy
//   shareholder in a managing position above 30 % alone / 50 % with family) — a smaller shareholder is under TyEL and
//   the salary counts; unemployment wording narrowed to the entrepreneur unemployment daily allowance (requires YEL
//   work income ≥ 15 481 € in 2026) — Kela's labour market subsidy does not depend on YEL; the 2 500 € PS limit
//   applies if the employer paid "verovuonna" (TVL 54 d §); the unsourced claim that PS/voluntary pension savings do
//   not affect Kela allowances was removed.
// Not used (not verified on an official source): the 2026 income limit for the minimum allowance, the minimum voluntary YEL work income,
// whether the starting-entrepreneur discount applies to voluntary YEL, the earliest payout age of PS/voluntary
// pension, any insurer, product or price. kela.fi answered HTTP 200 on 2026-12-10 but served a maintenance page.
const VERO = 'https://www.vero.fi';

const SRC = {
  yel: 'https://www.finlex.fi/fi/lainsaadanto/2006/1272',
  svl: 'https://www.finlex.fi/fi/lainsaadanto/2004/1224',
  tytal: 'https://www.finlex.fi/fi/lainsaadanto/2015/459',
  tvl: 'https://www.finlex.fi/fi/lainsaadanto/1992/1535',
  kelaSick: 'https://www.kela.fi/sairauspaivaraha',
  capitalFi: `${VERO}/henkiloasiakkaat/vahennykset/mita-voi-vahentaa/vahennykset-paaomatuloista/`,
  capitalEn: `${VERO}/en/individuals/deductions/what-can-I-deduct/deductions-from-capital-incom/`,
  pensionFi: `${VERO}/henkiloasiakkaat/verokortti-ja-veroilmoitus/verokortti/elaketulon_verokortt/vapaaehtoinen-el%C3%A4kevakuutus/`,
  pensionEn: `${VERO}/en/individuals/tax-cards-and-tax-returns/tax_card/pension/voluntary-pension-insurance-policy/`,
  riskInsurance: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/48521/tyonantajan-ottamien-vapaaehtoisten-riskihenkilovakuutusten-verotus/`,
  voluntaryFi: 'https://www.suomi.fi/yritykselle/yrityksen-perustaminen/yritystoiminnan-kaynnistaminen-suomessa/opas/yrittajan-vakuutukset/yrittajan-vapaaehtoiset-vakuutukset',
};

export const vakuutuksetIlmanYelia: Guide = {
  slug: 'vakuutukset-ilman-yelia',
  datePublished: '2026-12-14',
  dateModified: '2027-01-01',
  content: {
    ru: {
      title: 'Я не плачу YEL. Какую страховку я могу оформить себе как предприниматель?',
      description: 'Предприниматель без YEL: добровольный YEL при доходе ниже 9 758,84 €, минимальное пособие Kela 31,99 €, страховка от несчастных случаев и вычеты.',
      lead: 'Даже если YEL не обязателен, можно по заявлению оформить добровольный YEL с доходом ниже 9 758,84 € в год — только он копит трудовую пенсию и определяет пособия Kela по доходу предпринимателя. Без YEL — если вы в категории YEL (toiminimi или акционер Oy с долей больше 30 % / 50 %) — Kela не учитывает доход от бизнеса, а законную страховку предпринимателя от несчастных случаев оформить нельзя; остаются частные страховки и добровольные пенсионные накопления.',
      body: [
        { t: 'h2', x: 'Когда YEL не обязателен' },
        { t: 'p', x: 'YEL обязателен с 18 лет до 69 или 70 лет (по году рождения), если деятельность длится не меньше четырёх месяцев, а трудовой доход (työtulo) — не меньше 9 758,84 € в год (2027). На пенсии по старости YEL добровольный. Акционер Oy — YEL-предприниматель, только если он в руководстве и владеет один больше 30 % или с семьёй больше 50 % акций или голосов; при меньшей доле его страхуют с зарплаты по TyEL как работника. Подробнее — в нашем руководстве «YEL 2027: пенсионное страхование предпринимателя в Финляндии».' },
        { t: 'h2', x: 'Добровольный YEL при маленьком доходе' },
        { t: 'p', x: 'По закону (YEL 113 §) предприниматель с доходом ниже порога, который в остальном отвечает условиям, вправе получить YEL по заявлению; то же для того, кто продолжает бизнес на пенсии. Задним числом полис не выдают — подавайте заявление в пенсионную компанию заранее. Взнос — 24,4 % от утверждённого дохода, он вычитается из налогов так же, как обязательный YEL. Добровольный YEL копит пенсию (1,5 % дохода в год), и Kela считает пособия от этого дохода. Но для пособия по безработице предпринимателя доход YEL должен быть не меньше 16 033 € (2027).' },
        { t: 'h2', x: 'Что теряется без YEL' },
        { t: 'ul', items: [
          'Больничное и родительское пособие Kela: из доходов предпринимателя учитывается только доход YEL за время действия полиса. Если вы в категории YEL (toiminimi или акционер Oy с долей больше 30 % / 50 %), без YEL прибыль фирмы и зарплата из своей фирмы не считаются, и без других доходов вы получите лишь минимум — 31,99 € за рабочий день (пн–сб) в 2027 году. Акционер с меньшей долей застрахован по TyEL, и его зарплата учитывается.',
          'Срок ожидания: обычно больничное не платят за день начала болезни и 9 следующих рабочих дней; при действующем YEL — только за первый день.',
          'Дневное пособие по безработице для предпринимателя — без YEL его нет (нужен доход YEL не меньше 16 033 € в 2027 году); общее пособие Kela для безработных (yleistuki) от YEL не зависит.',
          'Трудовая пенсия, включая пенсию по нетрудоспособности и пенсию семье, за предпринимательскую работу не копится; остаются лишь народная и гарантированная пенсия.',
        ] },
        { t: 'h2', x: 'Пример' },
        { t: 'p', x: 'Предприниматель (toiminimi) болеет 24 рабочих дня. Без YEL и других доходов Kela платит минимум после дня начала болезни и 9 рабочих дней: 14 × 31,99 = 447,86 €. С YEL на 20 000 € пособие, по примеру Kela, около 47 € в день, а ожидание — один день: 23 × 47 ≈ 1 081 €.' },
        { t: 'h2', x: 'Несчастные случаи, частные страховки и налоги' },
        { t: 'p', x: 'Добровольную страховку предпринимателя от несчастных случаев на работе и профзаболеваний (TyTAL 188 §) может оформить только тот, у кого есть YEL; её дневное пособие — 1/360 дохода YEL. Без YEL остаются частные страховки: от несчастных случаев, медицинских расходов, жизни, потери дохода при болезни — условия и цены у них разные. В toiminimi взносы за собственную добровольную страховку от несчастных случаев вычитаются из дохода бизнеса, а за другие личные страховки (жизни, медрасходов) — нет. Oy может застраховать акционера, который реально работает в фирме: при разумной сумме это может быть необлагаемой льготой, как у работника; страховка в личных интересах акционера обычно скрытый дивиденд.' },
        { t: 'p', x: 'Добровольное пенсионное страхование или договор PS: взносы, уплаченные с 2027 года, из налогов больше не вычитаются. Взносы за 2026 год ещё можно вычесть в налогообложении за 2026 год: до 5 000 € из капитального дохода (TVL 54 d §), а если его нет — 30 % идёт особым кредитом из налога на трудовой доход. Лимит 2 500 €, если в 2026 году взносы платил работодатель, в том числе Oy за своего акционера. Со взносов, уплаченных с 2027 года, при выплате облагается как капитальный доход только прибыль; выплаты из более ранних взносов облагаются по прежним правилам.' },
        { t: 'links', items: [
          { label: 'Finlex: Yrittäjän eläkelaki 1272/2006, 113 §', href: SRC.yel },
          { label: 'Finlex: Sairausvakuutuslaki 1224/2004, 8 ja 11 luku', href: SRC.svl },
          { label: 'Finlex: Työtapaturma- ja ammattitautilaki 459/2015, 188 §', href: SRC.tytal },
          { label: 'Finlex: Tuloverolaki 1535/1992, 54 d §', href: SRC.tvl },
          { label: 'Kela: Sairauspäiväraha (на финском)', href: SRC.kelaSick },
          { label: 'Vero: Vähennykset pääomatuloista', href: SRC.capitalFi },
          { label: 'Vero: Vapaaehtoinen eläkevakuutus – muutokset vuonna 2027', href: SRC.pensionFi },
          { label: 'Vero: Työnantajan ottamien vapaaehtoisten riskihenkilövakuutusten verotus', href: SRC.riskInsurance },
          { label: 'Suomi.fi: Yrittäjän vapaaehtoiset vakuutukset', href: SRC.voluntaryFi },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, как вычесть взносы YEL и страховок и как они отражаются в отчётности — входят в обслуживание без доплаты, на русском или финском. Страховки мы не продаём; поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Можно ли оформить YEL, если доход ниже 9 758,84 €?', a: 'Да, по заявлению (YEL 113 §), но не задним числом. Взнос 24,4 % от утверждённого дохода вычитается из налогов, а пособия Kela считаются от этого дохода.' },
        { q: 'Сколько Kela платит предпринимателю без YEL при болезни?', a: 'Если других доходов нет — минимум 31,99 € за рабочий день в 2027 году, после дня начала болезни и 9 рабочих дней ожидания.' },
        { q: 'Можно ли без YEL застраховаться от несчастных случаев на работе?', a: 'Законную добровольную страховку предпринимателя (TyTAL 188 §) — нет, она требует YEL. Остаётся частная страховка от несчастных случаев.' },
      ],
    },
    fi: {
      title: 'En maksa YEL:iä – millaisen vakuutuksen voin ottaa itselleni yrittäjänä?',
      description: 'Yrittäjä ilman YEL:iä: vapaaehtoinen YEL alle 9 758,84 euron työtulolla, Kelan vähimmäispäiväraha 31,99 €, tapaturmavakuutus ja vähennykset.',
      lead: 'Vaikka YEL ei olisi pakollinen, voit hakea vapaaehtoisen YEL-vakuutuksen myös alle 9 758,84 euron vuosityötulolla – vain se kerryttää työeläkettä ja määrää Kelan päivärahat yrittäjätulosi perusteella. Jos kuulut YEL:n piiriin (toiminimi tai yli 30 % / 50 % omistava osakeyhtiön osakas), ilman YEL:iä Kela ei laske yritystoiminnasta mitään tuloa, eikä yrittäjän lakisääteistä tapaturmavakuutusta voi ottaa; jäljelle jäävät yksityiset henkilövakuutukset ja vapaaehtoinen eläkesäästäminen.',
      body: [
        { t: 'h2', x: 'Milloin YEL ei ole pakollinen' },
        { t: 'p', x: 'YEL on pakollinen 18 vuoden iästä 69 tai 70 vuoden ikään (syntymävuoden mukaan), kun yritystoiminta on jatkunut vähintään neljä kuukautta ja työtulo on vähintään 9 758,84 euroa vuodessa (2027). Vanhuuseläkkeellä YEL on vapaaehtoinen. Osakeyhtiön osakas on YEL-yrittäjä vain, jos hän on johtavassa asemassa ja omistaa yksin yli 30 % tai perheensä kanssa yli 50 % osakkeista tai äänistä; pienemmällä omistuksella hänet vakuutetaan palkastaan TyEL:n mukaan kuten työntekijä. Tarkemmin oppaassamme ”YEL-vakuutus 2027”.' },
        { t: 'h2', x: 'Vapaaehtoinen YEL pienelläkin työtulolla' },
        { t: 'p', x: 'YEL 113 §:n mukaan yrittäjällä, jonka työtulo jää alarajan alle mutta joka muuten täyttää edellytykset, on oikeus saada YEL-vakuutus hakemuksesta; sama koskee vanhuuseläkkeellä jatkavaa yrittäjää. Vakuutusta ei myönnetä takautuvasti, joten hae se työeläkeyhtiöstä, ennen kuin tarvitset sitä. Maksu on 24,4 % vahvistetusta työtulosta, ja sen voi vähentää verotuksessa kuten pakollisen YEL-maksun. Vapaaehtoinen YEL kerryttää eläkettä 1,5 % työtulosta vuodessa, ja Kela laskee päivärahat tästä työtulosta. Yrittäjän työttömyyspäivärahaan YEL-työtulon on kuitenkin oltava vähintään 16 033 euroa (2027).' },
        { t: 'h2', x: 'Mitä menetät ilman YEL:iä' },
        { t: 'ul', items: [
          'Kelan sairaus- ja vanhempainpäiväraha: yrittäjätulona huomioidaan vain YEL-työtulo ajalta, jona vakuutus on ollut voimassa. Jos kuulut YEL:n piiriin (toiminimi tai yli 30 % / 50 % omistava osakas), ilman YEL:iä yrityksen tulosta tai omasta yrityksestä nostetusta palkasta ei lasketa mitään, ja ilman muita tuloja saat vain vähimmäispäivärahan, 31,99 € arkipäivältä (ma–la) vuonna 2027. Pienempi osakas on TyEL:n piirissä, ja hänen palkkansa lasketaan.',
          'Omavastuuaika: sairauspäivärahaa ei yleensä makseta sairastumispäivältä eikä 9 seuraavalta arkipäivältä; kun YEL on voimassa, omavastuu on vain sairastumispäivä.',
          'Yrittäjän työttömyyspäiväraha – ilman YEL:iä sitä ei ole (YEL-työtulon on oltava vähintään 16 033 euroa vuonna 2027); Kelan yleistuki työttömälle ei riipu YEL:stä.',
          'Työeläke, myös työkyvyttömyyseläke ja perhe-eläke, ei kerry yrittäjätyöstä; jäljelle jää vain kansaneläke ja takuueläke.',
        ] },
        { t: 'h2', x: 'Esimerkki' },
        { t: 'p', x: 'Toiminimiyrittäjä on työkyvytön 24 arkipäivää. Ilman YEL:iä ja muita tuloja Kela maksaa vähimmäispäivärahaa sairastumispäivän ja 9 arkipäivän jälkeen: 14 × 31,99 = 447,86 €. Jos voimassa on YEL 20 000 euron työtulolla, päiväraha on Kelan esimerkin mukaan noin 47 € arkipäivältä ja omavastuuna vain sairastumispäivä: 23 × 47 ≈ 1 081 €.' },
        { t: 'h2', x: 'Tapaturmat, yksityiset vakuutukset ja verotus' },
        { t: 'p', x: 'Yrittäjän vapaaehtoisen työtapaturma- ja ammattitautivakuutuksen (TyTAL 188 §) voi ottaa vain se, jolla on YEL-vakuutus; sen päiväraha on 1/360 YEL-työtulosta. Ilman YEL:iä vaihtoehdot ovat yksityisiä: tapaturma-, sairauskulu-, henki- ja sairauspäivärahavakuutus, joiden ehdot ja hinnat vaihtelevat. Toiminimessä oman vapaaehtoisen tapaturmavakuutuksen maksut voi vähentää elinkeinotoiminnan tulosta, mutta muiden omien riskivakuutusten, kuten henki- tai sairauskuluvakuutuksen, maksut eivät ole vähennyskelpoisia. Osakeyhtiön ottama riskivakuutus voi olla yhtiössä tosiasiallisesti työskentelevälle osakkaalle verovapaa etu samoin perustein kuin työntekijälle, jos se on kohtuullinen; osakkaan omaksi hyödyksi otettu vakuutus on yleensä peiteltyä osinkoa.' },
        { t: 'p', x: 'Vapaaehtoinen eläkevakuutus tai PS-sopimus: vuodesta 2027 alkaen maksettuja maksuja ei voi enää vähentää verotuksessa. Vuonna 2026 maksetut maksut voi vielä vähentää vuoden 2026 verotuksessa: pääomatuloista enintään 5 000 euroa (TVL 54 d §), ja jos pääomatuloja ei ole, 30 % vähennetään erityisenä alijäämähyvityksenä ansiotulojen verosta. Raja on 2 500 euroa, jos työnantaja – myös osakeyhtiö osakkaalleen – on vuonna 2026 maksanut vapaaehtoisia eläkevakuutusmaksuja. Vuodesta 2027 alkaen maksetuista maksuista verotetaan aikanaan pääomatulona vain tuotto; aiemmista maksuista kertyneet suoritukset verotetaan entisten sääntöjen mukaan.' },
        { t: 'links', items: [
          { label: 'Finlex: Yrittäjän eläkelaki 1272/2006, 113 §', href: SRC.yel },
          { label: 'Finlex: Sairausvakuutuslaki 1224/2004, 8 ja 11 luku', href: SRC.svl },
          { label: 'Finlex: Työtapaturma- ja ammattitautilaki 459/2015, 188 §', href: SRC.tytal },
          { label: 'Finlex: Tuloverolaki 1535/1992, 54 d §', href: SRC.tvl },
          { label: 'Kela: Sairauspäiväraha', href: SRC.kelaSick },
          { label: 'Vero: Vähennykset pääomatuloista', href: SRC.capitalFi },
          { label: 'Vero: Vapaaehtoinen eläkevakuutus – muutokset vuonna 2027', href: SRC.pensionFi },
          { label: 'Vero: Työnantajan ottamien vapaaehtoisten riskihenkilövakuutusten verotus', href: SRC.riskInsurance },
          { label: 'Suomi.fi: Yrittäjän vapaaehtoiset vakuutukset', href: SRC.voluntaryFi },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten miten YEL- ja vakuutusmaksut vähennetään ja kirjataan, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Emme myy vakuutuksia; erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Voinko ottaa YEL-vakuutuksen, vaikka työtuloni on alle 9 758,84 euroa?', a: 'Voit, hakemuksesta (YEL 113 §), mutta ei takautuvasti. Maksu on 24,4 % vahvistetusta työtulosta ja vähennyskelpoinen, ja Kelan päivärahat lasketaan tästä työtulosta.' },
        { q: 'Paljonko Kela maksaa sairausajalta yrittäjälle, jolla ei ole YEL:iä?', a: 'Jos muita tuloja ei ole, vähimmäispäivärahaa 31,99 € arkipäivältä vuonna 2027, sairastumispäivän ja 9 arkipäivän omavastuuajan jälkeen.' },
        { q: 'Voinko vakuuttaa itseni työtapaturmien varalta ilman YEL:iä?', a: 'Yrittäjän lakisääteistä vapaaehtoista vakuutusta (TyTAL 188 §) et, koska se edellyttää YEL-vakuutusta. Jäljelle jää yksityinen tapaturmavakuutus.' },
      ],
    },
    en: {
      title: 'I don’t pay YEL — what insurance can I take out for myself as an entrepreneur?',
      description: 'Entrepreneur without YEL in Finland: voluntary YEL below €9,758.84 work income, Kela minimum allowance €31.99, accident insurance and tax deductions.',
      lead: 'Even if YEL is not compulsory, you can apply for voluntary YEL insurance with a work income below €9,758.84 a year — it is the only cover that builds an earnings-related pension and sets Kela’s daily allowances on your entrepreneur income. If you belong to the YEL category (a sole trader, or an Oy shareholder above 30% / 50%), without YEL Kela counts no income at all from your business, and you cannot take the statutory accident insurance for entrepreneurs; what remains is private personal insurance and voluntary pension saving.',
      body: [
        { t: 'h2', x: 'When YEL is not compulsory' },
        { t: 'p', x: 'YEL is compulsory from age 18 up to 69 or 70 (depending on year of birth) once the business has lasted at least four months and the work income is at least €9,758.84 a year (2027). On an old-age pension, YEL is voluntary. A shareholder of an Oy is a YEL entrepreneur only if they hold a managing position and own alone more than 30%, or with their family more than 50%, of the shares or votes; with a smaller stake they are insured on their salary under TyEL like an employee. More in our guide “YEL insurance 2027: the entrepreneur’s pension insurance in Finland”.' },
        { t: 'h2', x: 'Voluntary YEL even on a small work income' },
        { t: 'p', x: 'Under YEL section 113, an entrepreneur whose work income is below the threshold but who otherwise meets the conditions is entitled to YEL insurance on application; the same applies to someone continuing in business on an old-age pension. The insurance is not granted retroactively, so apply to a pension company before you need it. The contribution is 24.4% of the confirmed work income and is tax-deductible like compulsory YEL. Voluntary YEL builds a pension of 1.5% of the work income a year, and Kela calculates daily allowances from that income. For the entrepreneur’s unemployment daily allowance, however, the YEL work income must be at least €16,033 (2027).' },
        { t: 'h2', x: 'What you lose without YEL' },
        { t: 'ul', items: [
          'Kela sickness and parental allowance: the only entrepreneur income counted is YEL work income for the time the policy was in force. If you belong to the YEL category (a sole trader, or an Oy shareholder above 30% / 50%), without YEL neither the business profit nor salary from your own company counts, and with no other income you get only the minimum: €31.99 per working day (Mon–Sat) in 2027. A smaller shareholder is insured under TyEL, and their salary counts.',
          'Waiting period: sickness allowance is normally not paid for the day the illness starts and the next 9 working days; with YEL in force, only the first day is unpaid.',
          'No entrepreneur unemployment daily allowance without YEL (it requires YEL work income of at least €16,033 in 2027); Kela’s general support (yleistuki) for the unemployed does not depend on YEL.',
          'Earnings-related pension, including disability and survivors’ pension, does not accrue from your entrepreneur work; only the national pension and guarantee pension remain.',
        ] },
        { t: 'h2', x: 'Example' },
        { t: 'p', x: 'A sole trader is unable to work for 24 working days. Without YEL and with no other income, Kela pays the minimum after the first day and 9 working days: 14 × €31.99 = €447.86. With YEL at a work income of €20,000, Kela’s own example puts the allowance at about €47 per working day, and only the first day is unpaid: 23 × €47 ≈ €1,081.' },
        { t: 'h2', x: 'Accidents, private insurance and tax' },
        { t: 'p', x: 'The entrepreneur’s voluntary occupational accident and disease insurance (Employment Accidents Act section 188) is available only to someone with YEL insurance; its daily allowance is 1/360 of the YEL work income. Without YEL, the options are private: accident, medical expenses, life and sickness income insurance, with varying terms and prices. A sole trader can deduct premiums for their own voluntary accident insurance from business income, but not premiums for other personal risk insurance such as life or medical expenses cover. Risk insurance taken by an Oy can be a tax-free benefit for a shareholder who actually works in the company, on the same grounds as for an employee, if it is reasonable; insurance taken in the shareholder’s own interest is usually a hidden dividend.' },
        { t: 'p', x: 'Voluntary pension insurance or a long-term savings (PS) contract: contributions paid from 2027 onwards are no longer tax-deductible. Contributions paid in 2026 can still be deducted in the 2026 tax assessment: up to €5,000 from capital income (Income Tax Act section 54 d), and if there is no capital income, 30% is credited against the tax on earned income as a special deficit credit. The limit is €2,500 if an employer — including an Oy for its shareholder — paid voluntary pension insurance contributions in 2026. For contributions paid from 2027 onwards, only the return is taxed as capital income on payout; payouts from earlier contributions are taxed under the previous rules.' },
        { t: 'links', items: [
          { label: 'Finlex: Self-Employed Persons’ Pensions Act 1272/2006, section 113 (in Finnish)', href: SRC.yel },
          { label: 'Finlex: Health Insurance Act 1224/2004, chapters 8 and 11 (in Finnish)', href: SRC.svl },
          { label: 'Finlex: Employment Accidents and Occupational Diseases Act 459/2015, section 188 (in Finnish)', href: SRC.tytal },
          { label: 'Finlex: Income Tax Act 1535/1992, section 54 d (in Finnish)', href: SRC.tvl },
          { label: 'Kela: Sickness allowance (in Finnish)', href: SRC.kelaSick },
          { label: 'Vero: Deductions from capital income', href: SRC.capitalEn },
          { label: 'Vero: Voluntary pension insurance policy – changes in 2027', href: SRC.pensionEn },
          { label: 'Vero: Taxation of voluntary risk insurance taken by employers (in Finnish)', href: SRC.riskInsurance },
          { label: 'Suomi.fi: Entrepreneur’s voluntary insurance (in Finnish)', href: SRC.voluntaryFi },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as how YEL and insurance premiums are deducted and booked, are answered at no extra cost; we do not sell insurance, and assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'Can I take YEL insurance if my work income is below €9,758.84?', a: 'Yes, on application (YEL section 113), but not retroactively. The contribution is 24.4% of the confirmed work income and is deductible, and Kela allowances are calculated from that income.' },
        { q: 'How much does Kela pay a sick entrepreneur who has no YEL?', a: 'With no other income, the minimum of €31.99 per working day in 2027, after a waiting period of the first day and 9 working days.' },
        { q: 'Can I insure myself against work accidents without YEL?', a: 'Not with the statutory voluntary entrepreneur insurance (Employment Accidents Act section 188), which requires YEL. Private accident insurance remains an option.' },
      ],
    },
    et: {
      title: 'Ma ei maksa YEL-i – millise kindlustuse saan ettevõtjana endale võtta?',
      description: 'Ettevõtja Soomes ilma YEL-ita: vabatahtlik YEL alla 9 758,84 € töötulu korral, Kela miinimumhüvitis 31,99 €, õnnetusjuhtumikindlustus ja maksusoodustused.',
      lead: 'Isegi kui YEL ei ole kohustuslik, võid taotleda vabatahtlikku YEL-kindlustust ka alla 9 758,84 € aastase töötuluga – ainult see kogub tööpensioni ja määrab Kela päevarahad sinu ettevõtjatulu järgi. Kui kuulud YEL-i alla (FIE või üle 30% / 50% omav osaühingu osanik), ei arvesta Kela ilma YEL-ita ettevõtlusest mingit tulu ja ettevõtja seadusjärgset õnnetusjuhtumikindlustust võtta ei saa; alles jäävad erakindlustused ja vabatahtlik pensionisääst.',
      body: [
        { t: 'h2', x: 'Millal YEL ei ole kohustuslik' },
        { t: 'p', x: 'YEL on kohustuslik 18. eluaastast kuni 69 või 70 aastani (sünniaasta järgi), kui tegevus on kestnud vähemalt neli kuud ja töötulu (työtulo) on vähemalt 9 758,84 € aastas (2027). Vanaduspensionil on YEL vabatahtlik. Osaühingu (Oy) osanik on YEL-ettevõtja ainult siis, kui ta on juhtival kohal ja omab üksi üle 30% või koos perega üle 50% aktsiatest või häältest; väiksema osaluse korral kindlustatakse ta palgalt TyEL-i järgi nagu töötaja. Täpsemalt meie juhendis „YEL-kindlustus 2027: ettevõtja pensionikindlustus Soomes“.' },
        { t: 'h2', x: 'Vabatahtlik YEL ka väikese töötulu korral' },
        { t: 'p', x: 'YEL 113 § järgi on ettevõtjal, kelle töötulu jääb alla piiri, kuid kes muidu tingimustele vastab, õigus saada YEL-kindlustus taotluse alusel; sama kehtib pensionil tegevust jätkavale ettevõtjale. Tagasiulatuvalt kindlustust ei anta, seega taotle seda pensionifirmalt enne, kui seda vajad. Makse on 24,4% kinnitatud töötulust ja see on maksuarvestuses mahaarvatav nagu kohustuslik YEL. Vabatahtlik YEL kogub pensioni 1,5% töötulust aastas ja Kela arvutab päevarahad sellest töötulust. Ettevõtja töötuspäevarahaks peab YEL-töötulu aga olema vähemalt 16 033 € (2027).' },
        { t: 'h2', x: 'Mida kaotad ilma YEL-ita' },
        { t: 'ul', items: [
          'Kela haigus- ja vanemapäevaraha: ettevõtjatuluna arvestatakse ainult YEL-töötulu ajast, mil kindlustus kehtis. Kui kuulud YEL-i alla (FIE või üle 30% / 50% omav osanik), ei arvestata ilma YEL-ita ei ettevõtte kasumit ega oma ettevõttest saadud palka ning muude tuludeta saad ainult miinimumi – 31,99 € tööpäeva kohta (E–L) 2027. aastal. Väiksema osalusega osanik on TyEL-i all ja tema palka arvestatakse.',
          'Ooteaeg: haiguspäevaraha ei maksta tavaliselt haigestumise päeva ja 9 järgmise tööpäeva eest; kehtiva YEL-i korral jääb maksmata ainult esimene päev.',
          'Ettevõtja töötuspäevaraha – ilma YEL-ita seda ei ole (YEL-töötulu peab olema vähemalt 16 033 € aastal 2027); Kela üldtoetus töötutele (yleistuki) YEL-ist ei sõltu.',
          'Tööpension, sh töövõimetus- ja toitjakaotuspension, ettevõtjatööst ei kogune; alles jäävad vaid rahvapension ja garantiipension.',
        ] },
        { t: 'h2', x: 'Näide' },
        { t: 'p', x: 'FIE (toiminimi) on töövõimetu 24 tööpäeva. Ilma YEL-ita ja muude tuludeta maksab Kela miinimumi pärast haigestumise päeva ja 9 tööpäeva: 14 × 31,99 = 447,86 €. Kui kehtib YEL 20 000 € töötuluga, on päevaraha Kela näite järgi umbes 47 € tööpäevas ja ooteaeg ainult üks päev: 23 × 47 ≈ 1 081 €.' },
        { t: 'h2', x: 'Õnnetused, erakindlustused ja maksud' },
        { t: 'p', x: 'Ettevõtja vabatahtliku tööõnnetus- ja kutsehaiguskindlustuse (TyTAL 188 §) saab võtta ainult see, kellel on YEL-kindlustus; selle päevaraha on 1/360 YEL-töötulust. Ilma YEL-ita jäävad erakindlustused: õnnetusjuhtumi-, ravikulu-, elu- ja haigusaja sissetuleku kindlustus, mille tingimused ja hinnad erinevad. FIE saab oma vabatahtliku õnnetusjuhtumikindlustuse maksed ettevõtlustulust maha arvata, muude isiklike riskikindlustuste (nt elu- või ravikulukindlustus) makseid aga mitte. Osaühingu võetud riskikindlustus võib ettevõttes tegelikult töötavale osanikule olla maksuvaba hüve samadel alustel kui töötajale, kui see on mõistlik; osaniku enda huvides võetud kindlustus on tavaliselt varjatud dividend.' },
        { t: 'p', x: 'Vabatahtlik pensionikindlustus või PS-leping: alates 2027. aastast tasutud makseid enam maha arvata ei saa. 2026. aastal tasutud maksed saab veel maha arvata 2026. aasta maksustamisel: kuni 5 000 € kapitalitulust (TVL 54 d §), kapitalitulu puudumisel arvestatakse 30% erilise puudujäägikrediidina teenitud tulu maksust. Piir on 2 500 €, kui tööandja – ka osaühing oma osanikule – on 2026. aastal maksnud vabatahtlikke pensionikindlustusmakseid. Alates 2027. aastast tasutud maksete puhul maksustatakse väljamaksmisel kapitalituluna ainult tootlus; varasematest maksetest kogunenud väljamaksed maksustatakse seniste reeglite järgi.' },
        { t: 'links', items: [
          { label: 'Finlex: Yrittäjän eläkelaki 1272/2006, 113 § (soome keeles)', href: SRC.yel },
          { label: 'Finlex: Sairausvakuutuslaki 1224/2004, 8 ja 11 luku (soome keeles)', href: SRC.svl },
          { label: 'Finlex: Työtapaturma- ja ammattitautilaki 459/2015, 188 § (soome keeles)', href: SRC.tytal },
          { label: 'Finlex: Tuloverolaki 1535/1992, 54 d § (soome keeles)', href: SRC.tvl },
          { label: 'Kela: Sairauspäiväraha (soome keeles)', href: SRC.kelaSick },
          { label: 'Vero: Deductions from capital income', href: SRC.capitalEn },
          { label: 'Vero: Voluntary pension insurance policy – changes in 2027', href: SRC.pensionEn },
          { label: 'Vero: Työnantajan ottamien vapaaehtoisten riskihenkilövakuutusten verotus (soome keeles)', href: SRC.riskInsurance },
          { label: 'Suomi.fi: Yrittäjän vapaaehtoiset vakuutukset (soome keeles)', href: SRC.voluntaryFi },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks kuidas YEL- ja kindlustusmakseid maha arvata ja kirjendada, sisalduvad teenuses lisatasuta; kindlustusi me ei müü ja eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kas saan YEL-kindlustuse, kui mu töötulu on alla 9 758,84 €?', a: 'Saad, taotluse alusel (YEL 113 §), kuid mitte tagasiulatuvalt. Makse on 24,4% kinnitatud töötulust ja mahaarvatav ning Kela päevarahad arvutatakse sellest töötulust.' },
        { q: 'Kui palju maksab Kela haigeks jäänud ettevõtjale, kellel YEL-i pole?', a: 'Muude tulude puudumisel miinimumi 31,99 € tööpäeva kohta 2027. aastal, pärast haigestumise päeva ja 9 tööpäeva pikkust ooteaega.' },
        { q: 'Kas saan end ilma YEL-ita tööõnnetuste vastu kindlustada?', a: 'Ettevõtja seadusjärgset vabatahtlikku kindlustust (TyTAL 188 §) mitte, sest see eeldab YEL-i. Alles jääb eraõnnetusjuhtumikindlustus.' },
      ],
    },
    uk: {
      title: 'Я не плачу YEL. Яке страхування я можу оформити собі як підприємець?',
      description: 'Підприємець без YEL: добровільний YEL за доходу нижче 9 758,84 €, мінімальна допомога Kela 31,99 €, страхування від нещасних випадків і відрахування.',
      lead: 'Навіть якщо YEL не обов’язковий, можна за заявою оформити добровільний YEL із доходом нижче 9 758,84 € на рік — лише він накопичує трудову пенсію і визначає допомоги Kela за доходом підприємця. Без YEL — якщо ви в категорії YEL (toiminimi або акціонер Oy із часткою понад 30 % / 50 %) — Kela не враховує дохід від бізнесу, а законне страхування підприємця від нещасних випадків оформити не можна; залишаються приватні страховки та добровільні пенсійні заощадження.',
      body: [
        { t: 'h2', x: 'Коли YEL не обов’язковий' },
        { t: 'p', x: 'YEL обов’язковий з 18 років до 69 або 70 років (за роком народження), якщо діяльність триває щонайменше чотири місяці, а трудовий дохід (työtulo) — не менше 9 758,84 € на рік (2027). На пенсії за віком YEL добровільний. Акціонер Oy — YEL-підприємець, лише якщо він у керівництві й володіє сам понад 30 % або з родиною понад 50 % акцій чи голосів; за меншої частки його страхують із зарплати за TyEL як працівника. Докладніше — у нашому посібнику «YEL-vakuutus 2027».' },
        { t: 'h2', x: 'Добровільний YEL навіть за малого доходу' },
        { t: 'p', x: 'За законом (YEL 113 §) підприємець із доходом нижче порогу, який в іншому відповідає умовам, має право отримати YEL за заявою; те саме для того, хто продовжує бізнес на пенсії. Заднім числом поліс не видають — подавайте заяву до пенсійної компанії заздалегідь. Внесок — 24,4 % від затвердженого доходу, він відраховується з податків так само, як обов’язковий YEL. Добровільний YEL накопичує пенсію (1,5 % доходу на рік), і Kela рахує допомоги від цього доходу. Але для денної допомоги підприємцю з безробіття дохід YEL має бути не менше 16 033 € (2027).' },
        { t: 'h2', x: 'Що втрачається без YEL' },
        { t: 'ul', items: [
          'Лікарняна і батьківська допомога Kela: з доходів підприємця враховується лише дохід YEL за час дії поліса. Якщо ви в категорії YEL (toiminimi або акціонер Oy із часткою понад 30 % / 50 %), без YEL прибуток фірми й зарплата з власної фірми не рахуються, і без інших доходів ви отримаєте лише мінімум — 31,99 € за робочий день (пн–сб) у 2027 році. Акціонер із меншою часткою застрахований за TyEL, і його зарплата враховується.',
          'Період очікування: зазвичай лікарняну не платять за день початку хвороби та 9 наступних робочих днів; за чинного YEL — лише за перший день.',
          'Денна допомога підприємцю з безробіття — без YEL її немає (потрібен дохід YEL не менше 16 033 € у 2027 році); загальна допомога Kela для безробітних (yleistuki) від YEL не залежить.',
          'Трудова пенсія, зокрема пенсія через непрацездатність і пенсія родині, за підприємницьку роботу не накопичується; залишаються лише народна й гарантована пенсія.',
        ] },
        { t: 'h2', x: 'Приклад' },
        { t: 'p', x: 'Підприємець (toiminimi) хворіє 24 робочі дні. Без YEL та інших доходів Kela платить мінімум після дня початку хвороби та 9 робочих днів: 14 × 31,99 = 447,86 €. Із YEL на 20 000 € допомога, за прикладом Kela, близько 47 € на день, а очікування — один день: 23 × 47 ≈ 1 081 €.' },
        { t: 'h2', x: 'Нещасні випадки, приватні страховки й податки' },
        { t: 'p', x: 'Добровільне страхування підприємця від нещасних випадків на роботі та професійних захворювань (TyTAL 188 §) може оформити лише той, хто має YEL; його денна допомога — 1/360 доходу YEL. Без YEL залишаються приватні страховки: від нещасних випадків, медичних витрат, життя, втрати доходу через хворобу — умови й ціни в них різні. У toiminimi внески за власне добровільне страхування від нещасних випадків відраховуються з доходу бізнесу, а за інші особисті страховки (життя, медвитрат) — ні. Oy може застрахувати акціонера, який реально працює у фірмі: за розумної суми це може бути неоподатковуваною пільгою, як у працівника; страховка в особистих інтересах акціонера зазвичай прихований дивіденд.' },
        { t: 'p', x: 'Добровільне пенсійне страхування або договір PS: внески, сплачені з 2027 року, більше не відраховуються з податків. Внески за 2026 рік ще можна відрахувати в оподаткуванні за 2026 рік: до 5 000 € з доходу від капіталу (TVL 54 d §), а якщо його немає — 30 % ідуть особливим кредитом з податку на трудовий дохід. Ліміт 2 500 €, якщо у 2026 році внески сплачував роботодавець, зокрема Oy за свого акціонера. Із внесків, сплачених з 2027 року, під час виплати як дохід від капіталу оподатковується лише прибуток; виплати з раніших внесків оподатковуються за попередніми правилами.' },
        { t: 'links', items: [
          { label: 'Finlex: Yrittäjän eläkelaki 1272/2006, 113 § (фінською)', href: SRC.yel },
          { label: 'Finlex: Sairausvakuutuslaki 1224/2004, 8 і 11 luku (фінською)', href: SRC.svl },
          { label: 'Finlex: Työtapaturma- ja ammattitautilaki 459/2015, 188 § (фінською)', href: SRC.tytal },
          { label: 'Finlex: Tuloverolaki 1535/1992, 54 d § (фінською)', href: SRC.tvl },
          { label: 'Kela: Sairauspäiväraha (фінською)', href: SRC.kelaSick },
          { label: 'Vero: Deductions from capital income (англійською)', href: SRC.capitalEn },
          { label: 'Vero: Voluntary pension insurance policy – changes in 2027 (англійською)', href: SRC.pensionEn },
          { label: 'Vero: Työnantajan ottamien vapaaehtoisten riskihenkilövakuutusten verotus (фінською)', href: SRC.riskInsurance },
          { label: 'Suomi.fi: Yrittäjän vapaaehtoiset vakuutukset (фінською)', href: SRC.voluntaryFi },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, як відрахувати внески YEL і страховок та як їх відобразити в обліку — входять в обслуговування без доплати; страховок ми не продаємо, а доручення, що потребують окремого вивчення, оплачуються як додаткова робота. Бухгалтер спілкується фінською та російською.' },
      ],
      faq: [
        { q: 'Чи можна оформити YEL, якщо дохід нижче 9 758,84 €?', a: 'Так, за заявою (YEL 113 §), але не заднім числом. Внесок 24,4 % від затвердженого доходу відраховується з податків, а допомоги Kela рахуються від цього доходу.' },
        { q: 'Скільки Kela платить хворому підприємцю без YEL?', a: 'Якщо інших доходів немає — мінімум 31,99 € за робочий день у 2027 році, після дня початку хвороби та 9 робочих днів очікування.' },
        { q: 'Чи можна без YEL застрахуватися від нещасних випадків на роботі?', a: 'Законне добровільне страхування підприємця (TyTAL 188 §) — ні, воно вимагає YEL. Залишається приватне страхування від нещасних випадків.' },
      ],
    },
  },
};
