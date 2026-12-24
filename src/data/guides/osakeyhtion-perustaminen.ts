import type { Guide } from './types';

// Facts verified June 2026 directly from prh.fi: PRH handling fees rose 1.1.2026
// — guided electronic Oy founding (ohjattu perustaminen YTJ) 300 €, regular
// foundation notification 400 €, toiminimi 75 €. Share capital 0 € since 2019.
// Y-tunnus usually within a few business days. Audit not mandatory for a small company
// (must exceed at most one of: turnover 200 000 €, balance 100 000 €, avg 3
// employees, in two consecutive years).
// Updated for 2027 (verified 2026-12-24): PRH, "Muutoksia PRH:n maksuihin 1.1.2027 alkaen" (8.12.2026,
//   prh.fi/fi/tietoa_prhsta/uutislistaus/tiedotteet/2026/muutoksia-hintoihin-2027-8.12.2026.html): "Alla on luettelo maksuista, joihin
//   esitetään muutoksia" — in Kaupparekisteriasiat only two new services (ennakkotarkastus 5 000 €, palauttaminen 510 €), so 300 € / 400 € are
//   not proposed to change. The decree itself was not in Finlex on 2026-12-24; "Uudet hinnastot julkaistaan ... 1.1.2027".
export const osakeyhtionPerustaminen: Guide = {
  slug: 'osakeyhtion-perustaminen',
  datePublished: '2026-06-21',
  dateModified: '2027-01-01',
  content: {
    fi: {
      title: 'Osakeyhtiön perustaminen vaihe vaiheelta (2027)',
      description:
        'Näin perustat osakeyhtiön Suomessa 2027: vaiheet, kustannukset (PRH 300 € vuonna 2026), rekisterit, tilintarkastus ja mitä tehdä perustamisen jälkeen.',
      lead: 'Osakeyhtiön perustaminen on nykyään nopeaa ja edullista. Käymme läpi vaiheet, kustannukset ja rekisterit sekä sen, mitä kannattaa tehdä heti perustamisen jälkeen.',
      body: [
        { t: 'h2', x: 'Ennen perustamista: mitä päätät?' },
        { t: 'ul', items: [
          'Yhtiön nimi (toiminimi) ja mahdolliset aputoiminimet.',
          'Toimiala ja kotipaikka.',
          'Osakkaat ja osakkeiden jakautuminen.',
          'Osakepääoma — voi olla 0 € (vähimmäispääomaa ei ole vuodesta 2019).',
          'Hallitus ja mahdollinen toimitusjohtaja.',
        ] },
        { t: 'h2', x: 'Vaihe vaiheelta' },
        { t: 'ol', items: [
          'Valmistele asiakirjat: perustamissopimus ja yhtiöjärjestys (vakiomuotoinen yhtiöjärjestys riittää ohjattuun pakettiin).',
          'Kirjaudu YTJ-palveluun pankkitunnuksilla ja valitse osakeyhtiön ohjattu perustaminen.',
          'Täytä yhtiön tiedot ja ilmoittaudu tarvittaviin verorekistereihin: ennakkoperintärekisteri, ALV-rekisteri (jos liikevaihto yli 20 000 €) ja työnantajarekisteri (jos palkkaat).',
          'Maksa käsittelymaksu ja lähetä — sama ilmoitus menee PRH:lle ja Verohallinnolle.',
          'Saat Y-tunnuksen yleensä muutaman arkipäivän kuluessa; kaupparekisterimerkintä voi kestää hieman kauemmin.',
        ] },
        { t: 'h2', x: 'Mitä osakeyhtiön perustaminen maksaa?' },
        { t: 'ul', items: [
          'Ohjattu sähköinen perustaminen YTJ-palvelussa: 300 € (2026).',
          'Tavallinen sähköinen perustamisilmoitus: 400 € (2026).',
          'Osakepääoma: 0 €.',
          'Kirjanpito: kuukausimaksu (alkaen muutamia kymmeniä euroja).',
          'Mahdollinen tilintarkastus (ei pakollinen pienelle yhtiölle).',
        ] },
        { t: 'note', x: 'PRH:n käsittelymaksut ovat vuoden 2026 maksuja; PRH ei ole esittänyt niihin muutoksia vuodelle 2027. Ohjattu paketti edellyttää 0 €:n osakepääomaa, vakiomuotoista yhtiöjärjestystä ja että kaikilla osakkailla on suomalainen henkilötunnus. Varmista ajantasaiset maksut PRH:lta. Lähde: prh.fi (12/2026).' },
        { t: 'h2', x: 'Tarvitseeko osakeyhtiö tilintarkastajan?' },
        { t: 'p', x: 'Pieni osakeyhtiö ei tarvitse tilintarkastajaa, jos enintään yksi seuraavista raja-arvoista ylittyy kahtena peräkkäisenä tilikautena: liikevaihto 200 000 €, taseen loppusumma 100 000 € tai keskimäärin kolme työntekijää. Useimmat aloittavat yhtiöt jäävät rajojen alle.' },
        { t: 'h2', x: 'Perustamisen jälkeen' },
        { t: 'ul', items: [
          'Avaa yritykselle oma pankkitili äläkä sekoita henkilökohtaisia varoja yrityksen varoihin.',
          'Järjestä kahdenkertainen kirjanpito — se on osakeyhtiölle pakollinen.',
          'Sovi, miten nostat rahaa: palkkana ja/tai osinkona.',
          'Huolehdi ALV- ja veroilmoituksista ajallaan.',
        ] },
        { t: 'h2', x: 'Apua perustamiseen' },
        { t: 'p', x: 'Hoidamme osakeyhtiön perustamisen ja kirjanpidon kokonaisuutena — suomeksi tai venäjäksi. Näet taloutesi Vaavo-asiakasportaalissa.' },
      ],
      faq: [
        { q: 'Paljonko osakeyhtiön perustaminen maksaa?', a: 'Ohjattu sähköinen perustaminen YTJ-palvelussa maksaa 300 € ja tavallinen perustamisilmoitus 400 € (2026). Osakepääomaa ei vaadita (0 €).' },
        { q: 'Kuinka kauan perustaminen kestää?', a: 'Y-tunnuksen saat yleensä muutaman arkipäivän kuluessa. Kaupparekisterimerkintä voi kestää hieman kauemmin, mutta voit aloittaa toiminnan Y-tunnuksella.' },
        { q: 'Voinko perustaa osakeyhtiön yksin?', a: 'Kyllä. Yksikin henkilö voi perustaa osakeyhtiön ja omistaa sen kokonaan.' },
        { q: 'Tarvitseeko pieni osakeyhtiö tilintarkastajan?', a: 'Ei, jos se jää raja-arvojen alle (liikevaihto 200 000 €, tase 100 000 €, 3 työntekijää — enintään yksi näistä saa ylittyä kahtena peräkkäisenä vuotena).' },
      ],
    },
    ru: {
      title: 'Открытие osakeyhtiö (Oy) пошагово в Финляндии (2027)',
      description:
        'Как открыть osakeyhtiö в Финляндии в 2027 году: этапы, расходы (PRH 300 € в 2026), реестры, аудит и что делать после регистрации — понятный гид.',
      lead: 'Открыть osakeyhtiö сегодня быстро и недорого. Разбираем этапы, расходы и реестры, а также то, что стоит сделать сразу после регистрации.',
      body: [
        { t: 'h2', x: 'До регистрации: что вы решаете' },
        { t: 'ul', items: [
          'Название компании и возможные вспомогательные названия.',
          'Сфера деятельности и место регистрации.',
          'Участники и распределение акций.',
          'Уставный капитал — может быть 0 € (минимума нет с 2019 года).',
          'Правление и, при необходимости, директор.',
        ] },
        { t: 'h2', x: 'Пошагово' },
        { t: 'ol', items: [
          'Подготовьте документы: учредительный договор и устав (для пакета подходит стандартный устав).',
          'Войдите в сервис YTJ через банковские коды и выберите управляемую регистрацию osakeyhtiö.',
          'Заполните данные компании и зарегистрируйтесь в нужных налоговых реестрах: реестр предоплаты, реестр НДС (ALV) (если оборот выше 20 000 €) и реестр работодателя (если нанимаете).',
          'Оплатите сбор и отправьте — одно заявление идёт в PRH и налоговую.',
          'Y-tunnus вы обычно получаете в течение нескольких рабочих дней; запись в торговый реестр может занять чуть дольше.',
        ] },
        { t: 'h2', x: 'Сколько стоит открыть osakeyhtiö?' },
        { t: 'ul', items: [
          'Управляемая электронная регистрация в YTJ: 300 € (2026).',
          'Обычное электронное заявление о регистрации: 400 € (2026).',
          'Уставный капитал: 0 €.',
          'Бухгалтерия: месячная плата (от нескольких десятков евро).',
          'Возможный аудит (не обязателен для небольшой компании).',
        ] },
        { t: 'note', x: 'Сборы PRH указаны за 2026 год; на 2027 год PRH их изменений не предложило. Управляемый пакет требует капитала 0 €, стандартного устава и наличия финского henkilötunnus у всех участников. Уточняйте актуальные сборы в PRH. Источник: prh.fi (12/2026).' },
        { t: 'h2', x: 'Нужен ли osakeyhtiö аудитор?' },
        { t: 'p', x: 'Небольшой osakeyhtiö не нуждается в аудиторе, если за два отчётных года подряд превышено не более одного из порогов: оборот 200 000 €, баланс 100 000 € или в среднем три работника. Большинство начинающих компаний остаются ниже порогов.' },
        { t: 'h2', x: 'После регистрации' },
        { t: 'ul', items: [
          'Откройте отдельный банковский счёт компании и не смешивайте личные средства со средствами фирмы.',
          'Организуйте двойной учёт — он обязателен для osakeyhtiö.',
          'Договоритесь, как выводить деньги: зарплатой и/или дивидендами.',
          'Своевременно подавайте декларации ALV и налоговые.',
        ] },
        { t: 'h2', x: 'Помощь с регистрацией' },
        { t: 'p', x: 'Открываем osakeyhtiö «под ключ» и ведём бухгалтерию — по-русски или по-фински. Свои финансы вы видите в личном кабинете Vaavo.' },
      ],
      faq: [
        { q: 'Сколько стоит открыть osakeyhtiö?', a: 'Управляемая электронная регистрация в YTJ — 300 €, обычное заявление — 400 € (2026). Уставный капитал не требуется (0 €).' },
        { q: 'Сколько времени занимает регистрация?', a: 'Y-tunnus обычно выдают в течение нескольких рабочих дней. Запись в торговый реестр может занять дольше, но начать работу можно с Y-tunnus.' },
        { q: 'Можно ли открыть osakeyhtiö одному?', a: 'Да. Один человек может открыть osakeyhtiö и владеть им полностью.' },
        { q: 'Нужен ли небольшому osakeyhtiö аудитор?', a: 'Нет, если он остаётся ниже порогов (оборот 200 000 €, баланс 100 000 €, 3 работника — не более одного может быть превышено за два года подряд).' },
      ],
    },
    en: {
      title: 'How to set up a limited company (Oy) in Finland, step by step (2027)',
      description:
        'How to set up an Oy in Finland in 2027: the steps, costs (PRH €300 in 2026), registers, audit and what to do after founding — a clear guide.',
      lead: 'Setting up a limited company is now fast and cheap. We go through the steps, the costs and the registers, plus what you should do right after founding.',
      body: [
        { t: 'h2', x: 'Before founding: what you decide' },
        { t: 'ul', items: [
          'The company name and any auxiliary names.',
          'The industry and registered home municipality.',
          'The shareholders and how the shares are split.',
          'The share capital — it can be €0 (no minimum since 2019).',
          'The board and, if needed, a managing director.',
        ] },
        { t: 'h2', x: 'Step by step' },
        { t: 'ol', items: [
          'Prepare the documents: the deed of foundation and the articles of association (standard articles are enough for the guided package).',
          'Log in to the YTJ service with bank credentials and choose the guided founding of a limited company.',
          'Fill in the company details and register for the necessary tax registers: the prepayment register, the VAT register (if turnover exceeds €20,000) and the employer register (if you hire).',
          'Pay the handling fee and submit — the same notification goes to both PRH and the Tax Administration.',
          'You usually get a Business ID (Y-tunnus) within a few business days; the Trade Register entry can take a little longer.',
        ] },
        { t: 'h2', x: 'What does founding an Oy cost?' },
        { t: 'ul', items: [
          'Guided electronic founding in YTJ: €300 (2026).',
          'Regular electronic start-up notification: €400 (2026).',
          'Share capital: €0.',
          'Bookkeeping: a monthly fee (from a few dozen euros).',
          'A possible audit (not mandatory for a small company).',
        ] },
        { t: 'note', x: 'The PRH handling fees are those for 2026; PRH has not proposed any change to them for 2027. The guided package requires €0 share capital, standard articles of association and that all shareholders have a Finnish personal ID. Confirm the current fees with PRH. Source: prh.fi (12/2026).' },
        { t: 'h2', x: 'Does an Oy need an auditor?' },
        { t: 'p', x: 'A small limited company does not need an auditor if at most one of these limits is exceeded in two consecutive financial years: turnover €200,000, balance-sheet total €100,000, or an average of three employees. Most new companies stay below the limits.' },
        { t: 'h2', x: 'After founding' },
        { t: 'ul', items: [
          'Open a separate company bank account and never mix personal funds with the company’s funds.',
          'Set up double-entry bookkeeping — it is mandatory for a limited company.',
          'Decide how you take money out: as salary and/or dividends.',
          'File VAT and tax returns on time.',
        ] },
        { t: 'h2', x: 'Help with founding' },
        { t: 'p', x: 'We handle the entire company formation and the bookkeeping — in Finnish or Russian. You can track your finances in the Vaavo client portal.' },
      ],
      faq: [
        { q: 'How much does it cost to set up an Oy?', a: 'Guided electronic founding in YTJ costs €300 and the regular start-up notification €400 (2026). No share capital is required (€0).' },
        { q: 'How long does founding take?', a: 'You usually get a Business ID within a few business days. The Trade Register entry can take longer, but you can start operating with the Business ID.' },
        { q: 'Can I found a limited company alone?', a: 'Yes. A single person can found a limited company and own it entirely.' },
        { q: 'Does a small Oy need an auditor?', a: 'No, if it stays below the limits (turnover €200,000, balance-sheet total €100,000, 3 employees — at most one may be exceeded in two consecutive years).' },
      ],
    },
    et: {
      title: 'Osaühingu (Oy) asutamine Soomes samm-sammult (2027)',
      description:
        'Kuidas asutada Oy Soomes 2027: sammud, kulud (PRH 300 € 2026. aastal), registrid, audit ja mida teha pärast asutamist — selge juhend.',
      lead: 'Osaühingu asutamine on nüüd kiire ja odav. Vaatame läbi sammud, kulud ja registrid ning selle, mida tasub teha kohe pärast asutamist.',
      body: [
        { t: 'h2', x: 'Enne asutamist: mida otsustad' },
        { t: 'ul', items: [
          'Ettevõtte nimi ja võimalikud lisanimed.',
          'Tegevusala ja asukoht.',
          'Osanikud ja osade jaotus.',
          'Osakapital — võib olla 0 € (miinimumi pole alates 2019).',
          'Juhatus ja vajadusel tegevjuht.',
        ] },
        { t: 'h2', x: 'Samm-sammult' },
        { t: 'ol', items: [
          'Valmista dokumendid: asutamisleping ja põhikiri (juhitud paketi jaoks piisab standardpõhikirjast).',
          'Logi YTJ-teenusesse pangakoodidega ja vali osaühingu juhitud asutamine.',
          'Täida ettevõtte andmed ja registreeru vajalikesse maksuregistritesse: ettemaksuregister, käibemaksu (ALV) register (kui käive ületab 20 000 €) ja tööandjaregister (kui palkad).',
          'Maksa menetlustasu ja saada teade ära — sama teade läheb PRH-le ja maksuametile.',
          'Y-tunnuse saad tavaliselt mõne tööpäeva jooksul; äriregistri kanne võib võtta veidi kauem.',
        ] },
        { t: 'h2', x: 'Mis maksab osaühingu asutamine?' },
        { t: 'ul', items: [
          'Juhitud elektrooniline asutamine YTJ-s: 300 € (2026).',
          'Tavaline elektrooniline asutamisteade: 400 € (2026).',
          'Osakapital: 0 €.',
          'Raamatupidamine: kuutasu (alates mõnekümnest eurost).',
          'Võimalik audit (väikesele ettevõttele pole kohustuslik).',
        ] },
        { t: 'note', x: 'PRH menetlustasud on 2026. aasta tasud; PRH ei ole neile 2027. aastaks muudatusi esitanud. Juhitud pakett eeldab 0 € osakapitali, standardpõhikirja ja seda, et kõigil osanikel on Soome isikukood. Kontrolli ajakohased tasud PRH-st. Allikas: prh.fi (12/2026).' },
        { t: 'h2', x: 'Kas osaühing vajab audiitorit?' },
        { t: 'p', x: 'Väike osaühing ei vaja audiitorit, kui kahel järjestikusel majandusaastal ületatakse kõige rohkem üks järgmistest: käive 200 000 €, bilansimaht 100 000 € või keskmiselt kolm töötajat. Enamik alustavaid ettevõtteid jääb piiridest allapoole.' },
        { t: 'h2', x: 'Pärast asutamist' },
        { t: 'ul', items: [
          'Ava ettevõttele eraldi pangakonto ja ära sega isiklikke vahendeid ettevõtte omadega.',
          'Korralda kahekordne raamatupidamine — see on osaühingule kohustuslik.',
          'Lepi kokku, kuidas raha välja võtad: palga ja/või dividendina.',
          'Esita ALV- ja maksudeklaratsioonid õigeaegselt.',
        ] },
        { t: 'h2', x: 'Abi asutamisel' },
        { t: 'p', x: 'Asutame osaühingu tervikuna ja korraldame raamatupidamise — soome või vene keeles. Oma rahaasju näed Vaavo kliendiportaalis.' },
      ],
      faq: [
        { q: 'Kui palju maksab osaühingu asutamine?', a: 'Juhitud elektrooniline asutamine YTJ-s maksab 300 € ja tavaline asutamisteade 400 € (2026). Osakapitali ei nõuta (0 €).' },
        { q: 'Kui kaua asutamine kestab?', a: 'Y-tunnuse saad tavaliselt mõne tööpäeva jooksul. Äriregistri kanne võib kesta kauem, kuid tegevust saab alustada Y-tunnusega.' },
        { q: 'Kas saan osaühingu asutada üksi?', a: 'Jah. Üks inimene saab osaühingu asutada ja seda täielikult omada.' },
        { q: 'Kas väike osaühing vajab audiitorit?', a: 'Ei, kui jääb piiridest allapoole (käive 200 000 €, bilanss 100 000 €, 3 töötajat — kõige rohkem üks võib ületuda kahel järjestikusel aastal).' },
      ],
    },
    uk: {
      title: 'Як відкрити osakeyhtiö (Oy) у Фінляндії крок за кроком (2027)',
      description:
        'Як відкрити Oy у Фінляндії 2027: етапи, витрати (PRH 300 € у 2026), реєстри, аудит і що робити після реєстрації — зрозумілий гід.',
      lead: 'Відкрити osakeyhtiö сьогодні швидко й недорого. Розбираємо етапи, витрати та реєстри, а також те, що варто зробити одразу після реєстрації.',
      body: [
        { t: 'h2', x: 'До реєстрації: що ви вирішуєте' },
        { t: 'ul', items: [
          'Назва компанії та можливі допоміжні назви.',
          'Сфера діяльності та місце реєстрації.',
          'Учасники та розподіл акцій.',
          'Статутний капітал — може бути 0 € (мінімуму немає з 2019).',
          'Правління і, за потреби, директор.',
        ] },
        { t: 'h2', x: 'Крок за кроком' },
        { t: 'ol', items: [
          'Підготуйте документи: установчий договір і статут (для пакета підходить стандартний статут).',
          'Увійдіть у сервіс YTJ через банківські коди й оберіть кероване відкриття osakeyhtiö.',
          'Заповніть дані компанії та зареєструйтеся в потрібних податкових реєстрах: реєстр авансового стягнення податку (ennakkoperintärekisteri), реєстр ПДВ (ALV) (якщо оборот понад 20 000 €) і реєстр роботодавця (якщо наймаєте).',
          'Сплатіть збір і надішліть — одна заява йде в PRH і податкову.',
          'Y-tunnus ви зазвичай отримуєте протягом кількох робочих днів; внесення до торгового реєстру може тривати трохи довше.',
        ] },
        { t: 'h2', x: 'Скільки коштує відкрити osakeyhtiö?' },
        { t: 'ul', items: [
          'Кероване електронне відкриття в YTJ: 300 € (2026).',
          'Звичайна електронна заява про реєстрацію: 400 € (2026).',
          'Статутний капітал: 0 €.',
          'Бухгалтерія: місячна плата (від кількох десятків євро).',
          'Можливий аудит (не обовʼязковий для невеликої компанії).',
        ] },
        { t: 'note', x: 'Збори PRH наведено за 2026 рік; на 2027 рік PRH їх змін не запропонувало. Керований пакет вимагає капіталу 0 €, стандартного статуту і наявності фінського henkilötunnus у всіх учасників. Уточнюйте актуальні збори в PRH. Джерело: prh.fi (12/2026).' },
        { t: 'h2', x: 'Чи потрібен osakeyhtiö аудитор?' },
        { t: 'p', x: 'Невеликий osakeyhtiö не потребує аудитора, якщо за два звітні роки поспіль перевищено не більше одного з порогів: оборот 200 000 €, баланс 100 000 € або в середньому три працівники. Більшість компаній-початківців залишаються нижче порогів.' },
        { t: 'h2', x: 'Після реєстрації' },
        { t: 'ul', items: [
          'Відкрийте окремий банківський рахунок компанії й не змішуйте особисті кошти з коштами фірми.',
          'Організуйте подвійний облік — він обовʼязковий для osakeyhtiö.',
          'Домовтеся, як виводити гроші: зарплатою та/або дивідендами.',
          'Вчасно подавайте декларації ALV і податкові.',
        ] },
        { t: 'h2', x: 'Допомога з реєстрацією' },
        { t: 'p', x: 'Відкриваємо osakeyhtiö «під ключ» і ведемо бухгалтерію — фінською або російською. Свої фінанси ви бачите в особистому кабінеті Vaavo.' },
      ],
      faq: [
        { q: 'Скільки коштує відкрити osakeyhtiö?', a: 'Кероване електронне відкриття в YTJ коштує 300 €, а звичайна заява — 400 € (2026). Статутний капітал не потрібен (0 €).' },
        { q: 'Скільки триває реєстрація?', a: 'Y-tunnus зазвичай видають протягом кількох робочих днів. Внесення до торгового реєстру може тривати довше, але почати роботу можна з Y-tunnus.' },
        { q: 'Чи можна відкрити osakeyhtiö одному?', a: 'Так. Одна особа може відкрити osakeyhtiö і володіти ним повністю.' },
        { q: 'Чи потрібен невеликому osakeyhtiö аудитор?', a: 'Ні, якщо він залишається нижче порогів (оборот 200 000 €, баланс 100 000 €, 3 працівники — не більше одного може бути перевищено за два роки поспіль).' },
      ],
    },
  },
};
