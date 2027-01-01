import type { Guide } from './types';

// Facts verified June 2026 (vero.fi, procountor): tax-free kilometre allowance
// ~0.55 €/km (2026), per-diem €25 (6–10 h) / €54 (>10 h); home-office deduction
// still available for sole traders (actual costs or formulaic). Allowance amounts
// are confirmed yearly by the Tax Administration — article hedges with a note.
// Updated for 2027 (verified 2026-12-24):
// - Verohallinto decision VH/5639/00.01.00/2026 (vero.fi/syventavat-vero-ohjeet/paatokset/47405/...vuonna-2027/): "58 senttiä
//   kilometriltä"; "yli 6 tuntia (osapäiväraha) 25", "yli 10 tuntia (kokopäiväraha) 55"; "Tätä päätöstä sovelletaan
//   työmatkaan tai sen osaan, joka tehdään vuonna 2027."
export const yrittajanVahennykset: Guide = {
  slug: 'yrittajan-vahennykset',
  datePublished: '2026-06-21',
  dateModified: '2027-01-01',
  content: {
    fi: {
      title: 'Yrittäjän verovähennykset: mitä kuluja voit vähentää? (2027)',
      description:
        'Mitä yrittäjä voi vähentää verotuksessa? Toimitila, työvälineet, matkat, työhuone, vakuutukset ja YEL – selkeä lista vähennyksistä toiminimelle ja Oy:lle.',
      lead: 'Verovähennykset pienentävät verotettavaa tulosta – siksi kannattaa vähentää kaikki liiketoimintaan liittyvät kulut, kun ne täyttävät vähennyksen ehdot. Käymme läpi, mitä yrittäjä voi vähentää.',
      body: [
        { t: 'h2', x: 'Vähennysten perusperiaate' },
        { t: 'p', x: 'Voit vähentää menot, jotka ovat syntyneet liiketoiminnan tulojen hankkimisesta. Säilytä kuitit ja tositteet – ilman niitä vähennystä ei saa. Yksityismenot eivät ole vähennyskelpoisia.' },
        { t: 'h2', x: 'Yleisimmät vähennykset' },
        { t: 'ul', items: [
          'Toimitilan vuokra ja kulut.',
          'Työvälineet, kalusto ja ohjelmistot (suuremmat hankinnat poistoina).',
          'Materiaalit ja tarvikkeet.',
          'Puhelin ja internet työkäytön osalta.',
          'Markkinointi ja verkkosivut.',
          'Ammattikirjallisuus ja koulutus.',
          'Vakuutukset ja YEL-maksut.',
          'Kirjanpito- ja asiantuntijapalvelut.',
        ] },
        { t: 'h2', x: 'Matkakulut: kilometrit ja päivärahat' },
        { t: 'p', x: 'Työajot omalla autolla ja työmatkat voi vähentää. Verovapaan kilometrikorvauksen määrä on vuonna 2027 0,58 €/km (vuonna 2026: 0,55 €/km), ja päivärahat ovat osapäiväraha 25 € (matka 6–10 h) ja kokopäiväraha 55 € (yli 10 h; vuonna 2026: 54 €). Toiminimiyrittäjä ei maksa itselleen korvauksia, vaan tekee vähennyksen verotuksessa.' },
        { t: 'note', x: 'Verohallinto vahvistaa korvausten määrät vuosittain – tarkista aina sen vuoden luvut, jona matka tehtiin. Osa kuluista (esim. edustusmenot) on vain osittain vähennyskelpoisia. Lähde: vero.fi, joulukuu 2026.' },
        { t: 'h2', x: 'Työhuonevähennys' },
        { t: 'p', x: 'Jos teet työtä kotona, voit vähentää työhuoneen kulut joko todellisten kulujen mukaan tai kaavamaisesti. Toiminimiyrittäjä voi tehdä työhuonevähennyksen omassa verotuksessaan.' },
        { t: 'h2', x: 'Älä jätä vähennyksiä käyttämättä' },
        { t: 'p', x: 'Hyvä kirjanpitäjä varmistaa, että saat kaikki vähennykset, joihin olet oikeutettu, etkä maksa veroa enempää kuin on tarpeen. Me käymme kulusi läpi ja varmistamme, että vähennät kaiken sallitun – suomeksi tai venäjäksi.' },
      ],
      faq: [
        { q: 'Mitä yrittäjä voi vähentää?', a: 'Liiketoimintaan liittyvät menot: toimitila, työvälineet, materiaalit, matkat, puhelin, työhuone, vakuutukset, YEL, koulutus sekä kirjanpito- ja asiantuntijapalvelut.' },
        { q: 'Voinko vähentää auton kulut?', a: 'Työajot voi vähentää kilometrikorvauksen mukaan tai todellisina kuluina. Yksityisajoja ei voi vähentää – pidä ajopäiväkirjaa.' },
        { q: 'Voinko vähentää kotitoimiston?', a: 'Kyllä, työhuonevähennyksenä joko todellisten kulujen mukaan tai kaavamaisesti.' },
        { q: 'Tarvitsenko kuitit?', a: 'Kyllä. Säilytä kaikki tositteet ja kuitit – ilman niitä vähennystä ei myönnetä.' },
      ],
    },
    ru: {
      title: 'Налоговые вычеты предпринимателя: что можно вычесть? (2027)',
      description:
        'Что предприниматель может вычесть из налогов? Помещение, инструменты, поездки, рабочий кабинет, страховки и YEL — понятный список вычетов для toiminimi и Oy.',
      lead: 'Вычеты уменьшают налогооблагаемую прибыль — поэтому стоит вычитать все расходы, связанные с бизнесом, если они отвечают условиям вычета. Разбираем, что предприниматель может вычесть.',
      body: [
        { t: 'h2', x: 'Базовый принцип вычетов' },
        { t: 'p', x: 'Вы можете вычесть расходы, понесённые для получения дохода от бизнеса. Храните чеки и документы — без них вычет не получить. Личные расходы не вычитаются.' },
        { t: 'h2', x: 'Самые частые вычеты' },
        { t: 'ul', items: [
          'Аренда помещения и связанные расходы.',
          'Инструменты, оборудование и ПО (крупные покупки — через амортизацию).',
          'Материалы и расходники.',
          'Телефон и интернет в части рабочего использования.',
          'Маркетинг и сайт.',
          'Профессиональная литература и обучение.',
          'Страховки и взносы YEL.',
          'Бухгалтерские и консультационные услуги.',
        ] },
        { t: 'h2', x: 'Командировочные: километры и суточные' },
        { t: 'p', x: 'Рабочие поездки на своём авто и командировки можно вычесть. Необлагаемая компенсация за километр в 2027 году — 0,58 €/км (в 2026 году — 0,55 €/км), суточные: неполные 25 € (поездка 6–10 ч) и полные 55 € (свыше 10 ч; в 2026 году — 54 €). Предприниматель-toiminimi не платит себе компенсации, а делает вычет в налогообложении.' },
        { t: 'note', x: 'Налоговая ежегодно подтверждает суммы компенсаций — всегда смотрите цифры того года, когда была поездка. Часть расходов (напр. представительские) вычитается лишь частично. Источник: vero.fi, декабрь 2026.' },
        { t: 'h2', x: 'Вычет за рабочий кабинет' },
        { t: 'p', x: 'Если вы работаете дома, можно вычесть расходы на рабочий кабинет либо по фактическим затратам, либо по формуле. Предприниматель-toiminimi делает этот вычет в своём налогообложении.' },
        { t: 'h2', x: 'Не оставляйте вычеты неиспользованными' },
        { t: 'p', x: 'Хороший бухгалтер проследит, чтобы вы получили все вычеты, на которые имеете право, и не переплатили налог. Мы разберём ваши расходы и проверим, что вы вычли всё разрешённое — по-русски или по-фински.' },
      ],
      faq: [
        { q: 'Что предприниматель может вычесть?', a: 'Расходы, связанные с бизнесом: помещение, инструменты, материалы, поездки, телефон, рабочий кабинет, страховки, YEL, обучение, а также бухгалтерские и консультационные услуги.' },
        { q: 'Можно ли вычесть расходы на авто?', a: 'Рабочие поездки можно вычесть по компенсации за километр или по фактическим расходам. Личные поездки — нет; ведите путевой журнал.' },
        { q: 'Можно ли вычесть домашний офис?', a: 'Да, как вычет за рабочий кабинет — по фактическим затратам или по формуле.' },
        { q: 'Нужны ли чеки?', a: 'Да. Храните все документы и чеки — без них вычет не предоставят.' },
      ],
    },
    en: {
      title: 'Entrepreneur’s tax deductions: what expenses can you deduct? (2027)',
      description:
        'What can an entrepreneur deduct? Premises, tools, travel, home office, insurance and YEL — a clear list of deductions for a toiminimi and an Oy.',
      lead: 'Deductions reduce your taxable profit — so it pays to deduct every business-related expense that meets the conditions for a deduction. We go through what an entrepreneur can deduct.',
      body: [
        { t: 'h2', x: 'The basic principle of deductions' },
        { t: 'p', x: 'You can deduct expenses incurred to earn business income. Keep your receipts and vouchers — without them no deduction is granted. Private expenses are not deductible.' },
        { t: 'h2', x: 'The most common deductions' },
        { t: 'ul', items: [
          'Rent and costs of business premises.',
          'Tools, equipment and software (larger purchases via depreciation).',
          'Materials and supplies.',
          'Phone and internet (the work-use share).',
          'Marketing and website.',
          'Professional literature and training.',
          'Insurance and YEL contributions.',
          'Bookkeeping and expert services.',
        ] },
        { t: 'h2', x: 'Travel costs: kilometres and daily allowances' },
        { t: 'p', x: 'Work driving with your own car and business trips can be deducted. The tax-free kilometre allowance in 2027 is €0.58/km (2026: €0.55/km), and daily allowances are €25 (a trip of 6–10 hours) and €55 (over 10 hours; 2026: €54). A sole trader doesn’t pay themselves allowances but makes the deduction in their taxation.' },
        { t: 'note', x: 'The Tax Administration confirms the allowance amounts every year — always check the figures for the year in which the trip was made. Some expenses (e.g. entertainment) are only partly deductible. Source: vero.fi, December 2026.' },
        { t: 'h2', x: 'Home-office deduction' },
        { t: 'p', x: 'If you work at home, you can deduct the workroom costs either by actual costs or by a formula. A sole trader makes the home-office deduction in their own taxation.' },
        { t: 'h2', x: 'Don’t leave deductions unused' },
        { t: 'p', x: 'A good accountant makes sure you claim every deduction you’re entitled to and don’t pay more tax than necessary. We review your expenses and make sure you deduct everything allowed — in Finnish or Russian.' },
      ],
      faq: [
        { q: 'What can an entrepreneur deduct?', a: 'Business-related expenses: premises, tools, materials, travel, phone, a home office, insurance, YEL, training, and bookkeeping and expert services.' },
        { q: 'Can I deduct car costs?', a: 'Work driving can be deducted by the kilometre allowance or by actual costs. Private driving cannot — keep a driving log.' },
        { q: 'Can I deduct a home office?', a: 'Yes, as a home-office deduction, either by actual costs or by a formula.' },
        { q: 'Do I need receipts?', a: 'Yes. Keep all vouchers and receipts — without them a deduction is not granted.' },
      ],
    },
    et: {
      title: 'Ettevõtja mahaarvamised: milliseid kulusid saad maha arvata? (2027)',
      description:
        'Mida saab ettevõtja maha arvata? Ruumid, töövahendid, reisid, kodukontor, kindlustused ja YEL – selge nimekiri mahaarvamistest toiminimele ja Oy-le.',
      lead: 'Mahaarvamised vähendavad maksustatavat kasumit – seega tasub maha arvata kõik äriga seotud kulud, kui need vastavad mahaarvamise tingimustele. Vaatame, mida ettevõtja saab maha arvata.',
      body: [
        { t: 'h2', x: 'Mahaarvamiste põhiprintsiip' },
        { t: 'p', x: 'Saad maha arvata kulud, mis on tekkinud äritulu teenimiseks. Säilita kviitungid ja dokumendid – ilma nendeta mahaarvamist ei tehta. Isiklikud kulud ei ole mahaarvatavad.' },
        { t: 'h2', x: 'Levinumad mahaarvamised' },
        { t: 'ul', items: [
          'Äriruumi üür ja kulud.',
          'Töövahendid, sisustus ja tarkvara (suuremad ostud amortisatsioonina).',
          'Materjalid ja tarvikud.',
          'Telefon ja internet töökasutuse osas.',
          'Turundus ja veebileht.',
          'Erialakirjandus ja koolitus.',
          'Kindlustused ja YEL-maksed.',
          'Raamatupidamis- ja eksperditeenused.',
        ] },
        { t: 'h2', x: 'Reisikulud: kilomeetrid ja päevarahad' },
        { t: 'p', x: 'Tööreise oma autoga ja töölähetusi saab maha arvata. Maksuvaba kilomeetrihüvitis on 2027. aastal 0,58 €/km (2026. aastal 0,55 €/km) ja päevarahad on osapäevaraha 25 € (reis 6–10 h) ja täispäevaraha 55 € (üle 10 h; 2026. aastal 54 €). Toiminimi-ettevõtja ei maksa endale hüvitisi, vaid teeb mahaarvamise maksustamises.' },
        { t: 'note', x: 'Maksuamet kinnitab hüvitiste summad igal aastal – kontrolli alati selle aasta numbreid, mil reis tehti. Osa kuludest (nt esinduskulud) on vaid osaliselt mahaarvatavad. Allikas: vero.fi, detsember 2026.' },
        { t: 'h2', x: 'Kodukontori mahaarvamine' },
        { t: 'p', x: 'Kui töötad kodus, saad tööruumi kulud maha arvata kas tegelike kulude alusel või valemiga. Toiminimi-ettevõtja teeb kodukontori vähenduse oma maksustamises.' },
        { t: 'h2', x: 'Ära jäta vähendusi kasutamata' },
        { t: 'p', x: 'Hea raamatupidaja tagab, et saad kõik vähendused, millele sul on õigus, ega maksa rohkem maksu kui vaja. Vaatame su kulud üle ja tagame, et arvad maha kõik lubatu – soome või vene keeles.' },
      ],
      faq: [
        { q: 'Mida saab ettevõtja maha arvata?', a: 'Äriga seotud kulud: ruumid, töövahendid, materjalid, reisid, telefon, tööruum, kindlustused, YEL, koolitus ning raamatupidamis- ja eksperditeenused.' },
        { q: 'Kas saan auto kulud maha arvata?', a: 'Tööreise saab maha arvata kilomeetrihüvitise või tegelike kulude alusel. Isiklikke sõite ei saa – pea sõidupäevikut.' },
        { q: 'Kas saan kodukontori maha arvata?', a: 'Jah, kodukontori vähendusena, kas tegelike kulude alusel või valemiga.' },
        { q: 'Kas vajan kviitungeid?', a: 'Jah. Säilita kõik dokumendid ja kviitungid – ilma nendeta mahaarvamist ei tehta.' },
      ],
    },
    uk: {
      title: 'Податкові вирахування підприємця: що можна вирахувати? (2027)',
      description:
        'Що підприємець може вирахувати з податків? Приміщення, інструменти, поїздки, домашній офіс, страховки і YEL — зрозумілий список вирахувань для toiminimi та Oy.',
      lead: 'Вирахування зменшують оподатковуваний прибуток — тож варто вираховувати всі витрати, пов’язані з бізнесом, якщо вони відповідають умовам вирахування. Розбираємо, що підприємець може вирахувати.',
      body: [
        { t: 'h2', x: 'Базовий принцип вирахувань' },
        { t: 'p', x: 'Ви можете вирахувати витрати, понесені для отримання доходу від бізнесу. Зберігайте чеки й документи — без них вирахування не отримати. Особисті витрати не вираховуються.' },
        { t: 'h2', x: 'Найчастіші вирахування' },
        { t: 'ul', items: [
          'Оренда приміщення та пов’язані витрати.',
          'Інструменти, обладнання та ПЗ (великі покупки — через амортизацію).',
          'Матеріали та витратні матеріали.',
          'Телефон та інтернет у частині робочого використання.',
          'Маркетинг і сайт.',
          'Професійна література та навчання.',
          'Страховки та внески YEL.',
          'Бухгалтерські та консультаційні послуги.',
        ] },
        { t: 'h2', x: 'Витрати на поїздки: кілометри й добові' },
        { t: 'p', x: 'Робочі поїздки на власному авто та відрядження можна вирахувати. Неоподатковувана компенсація за кілометр у 2027 році — 0,58 €/км (у 2026 році — 0,55 €/км), добові: неповні 25 € (поїздка 6–10 год) і повні 55 € (понад 10 год; у 2026 році — 54 €). Підприємець-toiminimi не платить собі компенсації, а робить вирахування в оподаткуванні.' },
        { t: 'note', x: 'Податкова щороку підтверджує суми компенсацій — завжди дивіться цифри того року, коли була поїздка. Частина витрат (напр. представницькі) вираховується лише частково. Джерело: vero.fi, грудень 2026.' },
        { t: 'h2', x: 'Вирахування за робочий кабінет' },
        { t: 'p', x: 'Якщо ви працюєте вдома, можна вирахувати витрати на робочий кабінет або за фактичними витратами, або за формулою. Підприємець-toiminimi робить це вирахування у своєму оподаткуванні.' },
        { t: 'h2', x: 'Не залишайте вирахування невикористаними' },
        { t: 'p', x: 'Хороший бухгалтер простежить, щоб ви отримали всі вирахування, на які маєте право, і не переплатили податок. Ми розберемо ваші витрати та перевіримо, що ви вирахували все дозволене — фінською або російською.' },
      ],
      faq: [
        { q: 'Що підприємець може вирахувати?', a: 'Витрати, пов’язані з бізнесом: приміщення, інструменти, матеріали, поїздки, телефон, робочий кабінет, страховки, YEL, навчання, а також бухгалтерські та консультаційні послуги.' },
        { q: 'Чи можна вирахувати витрати на авто?', a: 'Робочі поїздки можна вирахувати за компенсацією за кілометр або за фактичними витратами. Особисті поїздки — ні; ведіть журнал поїздок.' },
        { q: 'Чи можна вирахувати домашній офіс?', a: 'Так, як вирахування за робочий кабінет — за фактичними витратами або за формулою.' },
        { q: 'Чи потрібні чеки?', a: 'Так. Зберігайте всі документи й чеки — без них вирахування не нададуть.' },
      ],
    },
  },
};
