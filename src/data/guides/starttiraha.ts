import type { Guide } from './types';

// Updated for 2027 (verified 2026-12-24):
// - Kela, Muutoksia Kelan etuuksiin vuonna 2027 (17.12.2026; https://www.kela.fi/ajankohtaista/muutoksia-kelan-etuuksiin-vuonna-2027):
//   "Yleistuen määrään ei tehdä korotusta vuonna 2027. Tuen määrä on sama kuin vuonna 2026, eli 37,21 e/pv."
// - Helsinki, Starttiraha (https://www.hel.fi/fi/yritykset-ja-tyo/perusta-yritys/starttiraha): "Vastaa määrältään Kelan yleistukea
//   eli noin 800 euroa kuukaudessa."; "Starttirahaa voidaan myöntää yhteensä enintään 12 kuukaudeksi."
// - "Peruspäiväraha" removed from the text: yleistuki replaced peruspäiväraha and työmarkkinatuki in May 2026.
//
// Facts verified June 2026 (Työmarkkinatori, työllisyysalueet, yrittäjäopas):
// starttiraha ≈ peruspäiväraha ~37 €/day ≈ ~800 €/month (2026), taxable; max 12
// months (6+6); discretionary, granted by your työllisyysalue / municipal
// employment services (TE-toimisto role moved to municipalities in the 2025 TE
// reform); apply via Työmarkkinatori BEFORE starting the business, with a
// business plan + profitability calculation.
export const starttiraha: Guide = {
  slug: 'starttiraha',
  datePublished: '2026-06-21',
  dateModified: '2027-01-01',
  content: {
    fi: {
      title: 'Starttiraha 2027: kuka saa, kuinka paljon ja miten haet',
      description:
        'Starttiraha 2027: noin 800 €/kk enintään 12 kuukautta uudelle yrittäjälle. Kuka voi saada, mitkä ovat ehdot ja miten haet – selkeä opas.',
      lead: 'Starttiraha turvaa toimeentulosi yrityksen alkuvaiheessa, kun ryhdyt päätoimiseksi yrittäjäksi. Käymme läpi summan, keston, ehdot ja hakemisen vuonna 2027.',
      body: [
        { t: 'h2', x: 'Mikä on starttiraha?' },
        { t: 'p', x: 'Starttiraha on harkinnanvarainen tuki, joka auttaa toimeentulossa, kun aloitat päätoimisen yritystoiminnan. Sen myöntää nykyisin oma työllisyysalueesi eli kunnan työllisyyspalvelut (TE-toimiston tehtävät siirtyivät kunnille vuoden 2025 TE-uudistuksessa).' },
        { t: 'h2', x: 'Kuinka paljon starttiraha on 2027?' },
        { t: 'p', x: 'Starttiraha on ansiopäivärahan perusosan suuruinen eli sama kuin Kelan yleistuki: noin 37 €/päivä eli noin 800 €/kk vuonna 2027. Se maksetaan viideltä päivältä viikossa ja on veronalaista tuloa, josta peritään ennakonpidätys.' },
        { t: 'h2', x: 'Kuinka kauan starttirahaa saa?' },
        { t: 'p', x: 'Starttirahaa myönnetään enintään 12 kuukaudeksi. Ensimmäinen jakso on enintään kuusi kuukautta, ja sen jälkeen voit hakea jatkoa toiselle kuuden kuukauden jaksolle, jos ehdot edelleen täyttyvät.' },
        { t: 'note', x: 'Summat ja käytännöt voivat muuttua, ja myöntäminen on harkinnanvaraista. Lähteet: Työmarkkinatori ja Kela (tarkistettu 12/2026). Varmista ajantasaiset tiedot omalta työllisyysalueeltasi.' },
        { t: 'h2', x: 'Kuka voi saada starttirahan?' },
        { t: 'ul', items: [
          'Ryhdyt päätoimiseksi yrittäjäksi (myös jos siirryt palkkatyöstä, opinnoista tai sivutoimisesta yrittäjyydestä).',
          'Sinulla on riittävät valmiudet yritystoimintaan.',
          'Yritystoiminta arvioidaan kannattavaksi.',
          'Et ole aloittanut päätoimista yritystoimintaa ennen starttirahan hakemista.',
          'Et saa samalle ajalle muuta tukea, kuten opintotukea, tai palkkaa.',
        ] },
        { t: 'h2', x: 'Miten starttirahaa haetaan?' },
        { t: 'ol', items: [
          'Tee liiketoimintasuunnitelma ja kannattavuuslaskelma.',
          'Hae starttirahaa Työmarkkinatorin kautta omalta työllisyysalueeltasi ENNEN yritystoiminnan aloittamista.',
          'Starttirahaa ei makseta takautuvasti jo aloitettuun toimintaan, joten jätä hakemus hyvissä ajoin ennen aloittamista.',
          'Myönteisen päätöksen jälkeen rekisteröi yritys ja aloita toiminta.',
        ] },
        { t: 'h2', x: 'Vinkki: hyvä liiketoimintasuunnitelma ratkaisee' },
        { t: 'p', x: 'Päätös tehdään liiketoimintasuunnitelman ja kannattavuuslaskelman perusteella. Huolellinen, realistinen suunnitelma parantaa mahdollisuuksiasi merkittävästi. Autamme suunnitelman ja laskelman laatimisessa.' },
        { t: 'h2', x: 'Apua starttirahan hakemiseen' },
        { t: 'p', x: 'Autamme liiketoimintasuunnitelmassa, kannattavuuslaskelmassa ja yrityksen rekisteröinnissä – suomeksi tai venäjäksi. Näin haet starttirahan oikein ja oikeaan aikaan.' },
      ],
      faq: [
        { q: 'Kuinka paljon starttiraha on?', a: 'Starttiraha on samansuuruinen kuin Kelan yleistuki, noin 37 €/päivä eli noin 800 €/kk vuonna 2027. Se on veronalaista tuloa.' },
        { q: 'Kuinka kauan starttirahaa saa?', a: 'Enintään 12 kuukautta: ensin enintään 6 kuukauden jakso ja sen jälkeen mahdollinen jatko toiselle 6 kuukauden jaksolle.' },
        { q: 'Voinko saada starttirahan, jos olen jo aloittanut?', a: 'Starttirahaa on haettava ennen päätoimisen yritystoiminnan aloittamista, eikä sitä makseta takautuvasti jo aloitettuun toimintaan. Hae siis hyvissä ajoin.' },
        { q: 'Kuka myöntää starttirahan?', a: 'Oma työllisyysalueesi eli kunnan työllisyyspalvelut. Hakemus tehdään Työmarkkinatorin kautta.' },
      ],
    },
    ru: {
      title: 'Starttiraha 2027: кому положено, сколько и как подать',
      description:
        'Starttiraha 2027: около 800 €/мес до 12 месяцев новому предпринимателю. Кто может получить, какие условия и как подать — понятный гид.',
      lead: 'Starttiraha (стартовое пособие) обеспечивает доход на старте, когда предпринимательство становится вашим основным занятием. Разбираем сумму, срок, условия и подачу в 2027 году.',
      body: [
        { t: 'h2', x: 'Что такое starttiraha?' },
        { t: 'p', x: 'Starttiraha — дискреционное пособие (выдаётся по усмотрению), которое помогает с доходом, когда вы начинаете предпринимательство на полную занятость. Его теперь выдаёт ваш työllisyysalue (служба занятости региона), то есть службы занятости муниципалитета (функции TE-toimisto перешли муниципалитетам в реформе TE 2025 года).' },
        { t: 'h2', x: 'Сколько составляет starttiraha в 2027 году?' },
        { t: 'p', x: 'Starttiraha равна общему пособию Kela (yleistuki) — около 37 €/день, то есть примерно 800 €/мес в 2027 году. Выплачивается за пять дней в неделю и является налогооблагаемым доходом, с которого удерживается налог авансом (ennakonpidätys).' },
        { t: 'h2', x: 'Как долго платят starttiraha?' },
        { t: 'p', x: 'Starttiraha назначается максимум на 12 месяцев. Первый период — до шести месяцев, после чего можно подать на продление на второй шестимесячный период, если условия по-прежнему выполняются.' },
        { t: 'note', x: 'Суммы и порядок могут меняться, а назначение — на усмотрение службы. Источники: Työmarkkinatori и Kela (проверено 12/2026). Уточняйте актуальные данные в своём työllisyysalue.' },
        { t: 'h2', x: 'Кто может получить starttiraha?' },
        { t: 'ul', items: [
          'Вы становитесь предпринимателем на полную занятость (в т. ч. переходя из наёмной работы, учёбы или подработки).',
          'У вас достаточно навыков для ведения бизнеса.',
          'Бизнес оценивается как жизнеспособный.',
          'Вы не начали предпринимательскую деятельность на полную занятость до подачи заявки на starttiraha.',
          'Вы не получаете на тот же период иную поддержку — учебное пособие или зарплату.',
        ] },
        { t: 'h2', x: 'Как подать на starttiraha?' },
        { t: 'ol', items: [
          'Составьте бизнес-план и расчёт рентабельности.',
          'Подайте заявку на starttiraha через Työmarkkinatori в свой työllisyysalue ДО начала деятельности.',
          'Starttiraha не выплачивается задним числом за уже начатую деятельность, поэтому подайте заявку заранее, до начала.',
          'После положительного решения зарегистрируйте бизнес и начните работу.',
        ] },
        { t: 'h2', x: 'Совет: хороший бизнес-план решает' },
        { t: 'p', x: 'Решение принимается на основе бизнес-плана и расчёта рентабельности. Тщательный, реалистичный план заметно повышает ваши шансы. Поможем составить план и расчёт.' },
        { t: 'h2', x: 'Помощь с подачей на starttiraha' },
        { t: 'p', x: 'Поможем с бизнес-планом, расчётом рентабельности и регистрацией компании — по-русски или по-фински. Так вы подадите на starttiraha правильно и вовремя.' },
      ],
      faq: [
        { q: 'Сколько составляет starttiraha?', a: 'Starttiraha равна общему пособию Kela (yleistuki) — около 37 €/день, то есть примерно 800 €/мес в 2027 году. Это налогооблагаемый доход.' },
        { q: 'Как долго платят starttiraha?', a: 'Максимум 12 месяцев: сначала период до 6 месяцев, затем возможное продление на второй 6-месячный период.' },
        { q: 'Можно ли получить starttiraha, если я уже начал?', a: 'На starttiraha нужно подать до начала основной деятельности; задним числом за уже начатый бизнес её не выплачивают. Поэтому подавайте заранее.' },
        { q: 'Кто выдаёт starttiraha?', a: 'Ваш työllisyysalue, то есть службы занятости муниципалитета. Заявка подаётся через Työmarkkinatori.' },
      ],
    },
    en: {
      title: 'Start-up grant (starttiraha) 2027: who gets it, how much and how to apply',
      description:
        'Starttiraha 2027: about €800/month for up to 12 months for a new entrepreneur. Who can get it, the conditions and how to apply — a clear guide.',
      lead: 'The startup grant (starttiraha) secures your income at the start when you become a full-time entrepreneur. We go through the amount, duration, conditions and how to apply in 2027.',
      body: [
        { t: 'h2', x: 'What is the startup grant?' },
        { t: 'p', x: 'Starttiraha is a discretionary benefit that helps with your income when you start full-time entrepreneurship. It is now granted by your employment region (työllisyysalue) — the municipal employment services — as the TE Office’s tasks moved to municipalities in the 2025 TE reform.' },
        { t: 'h2', x: 'How much is the startup grant in 2027?' },
        { t: 'p', x: 'The startup grant equals Kela’s general support (yleistuki) — about €37/day, i.e. roughly €800/month in 2027. It is paid for five days a week and is taxable income subject to advance tax withholding (ennakonpidätys).' },
        { t: 'h2', x: 'How long is the grant paid?' },
        { t: 'p', x: 'The startup grant is granted for up to 12 months. The first period is at most six months, after which you can apply for a continuation for a second six-month period if the conditions are still met.' },
        { t: 'note', x: 'Amounts and practices can change, and the grant is discretionary. Sources: Työmarkkinatori and Kela (checked 12/2026). Confirm the current details with your own employment region.' },
        { t: 'h2', x: 'Who can get the startup grant?' },
        { t: 'ul', items: [
          'You are becoming a full-time entrepreneur (including moving from employment, studies or part-time entrepreneurship).',
          'You have sufficient skills to run a business.',
          'The business is assessed to be viable.',
          'You have not started the full-time business before applying for the grant.',
          'You don’t receive other support for the same period, such as a study grant or salary.',
        ] },
        { t: 'h2', x: 'How do you apply for the startup grant?' },
        { t: 'ol', items: [
          'Prepare a business plan and a profitability calculation.',
          'Apply for the startup grant via Työmarkkinatori to your employment region BEFORE starting the business.',
          'The grant is not paid retroactively for activity already started, so submit your application in good time before you begin.',
          'After a positive decision, register the business and start operating.',
        ] },
        { t: 'h2', x: 'Tip: a good business plan is decisive' },
        { t: 'p', x: 'The decision is made on the basis of the business plan and the profitability calculation. A careful, realistic plan significantly improves your chances. We help prepare the plan and the calculation.' },
        { t: 'h2', x: 'Help with applying for the startup grant' },
        { t: 'p', x: 'We help with the business plan, the profitability calculation and registering the company — in Finnish or Russian. That way you apply for the startup grant correctly and at the right time.' },
      ],
      faq: [
        { q: 'How much is the startup grant?', a: 'The startup grant equals Kela’s general support (yleistuki) — about €37/day, i.e. roughly €800/month in 2027. It is taxable income.' },
        { q: 'How long is the startup grant paid?', a: 'Up to 12 months: first a period of up to 6 months, then a possible continuation for a second 6-month period.' },
        { q: 'Can I get the startup grant if I have already started?', a: 'You must apply before starting the full-time business; it is not paid retroactively for activity already started. So apply in good time.' },
        { q: 'Who grants the startup grant?', a: 'Your employment region — the municipal employment services. The application is made via Työmarkkinatori.' },
      ],
    },
    et: {
      title: 'Stardiraha (starttiraha) 2027: kes saab, kui palju ja kuidas taotleda',
      description:
        'Starttiraha 2027: umbes 800 € kuus kuni 12 kuud uuele ettevõtjale. Kes saab, millised on tingimused ja kuidas taotleda – selge juhend.',
      lead: 'Stardiraha (starttiraha) tagab sissetuleku alguses, kui hakkad täiskohaga ettevõtjaks. Vaatame läbi summa, kestuse, tingimused ja taotlemise 2027. aastal.',
      body: [
        { t: 'h2', x: 'Mis on stardiraha?' },
        { t: 'p', x: 'Starttiraha on kaalutlusõiguslik toetus, mis tagab sissetuleku, kui alustad täiskohaga ettevõtlust. Seda annab nüüd sinu tööhõivepiirkond (työllisyysalue) ehk omavalitsuse tööhõiveteenused (TE-büroo ülesanded läksid omavalitsustele 2025. aasta TE-reformis).' },
        { t: 'h2', x: 'Kui suur on stardiraha 2027?' },
        { t: 'p', x: 'Starttiraha võrdub Kela üldtoetusega (yleistuki) – umbes 37 €/päev ehk umbes 800 € kuus 2027. aastal. Seda makstakse viie päeva eest nädalas ja see on maksustatav tulu, millelt peetakse kinni tulumaksu ettemaks (ennakonpidätys).' },
        { t: 'h2', x: 'Kui kaua stardiraha makstakse?' },
        { t: 'p', x: 'Starttiraha antakse kuni 12 kuuks. Esimene periood on kuni kuus kuud, mille järel saad taotleda jätku teiseks kuuekuuliseks perioodiks, kui tingimused on endiselt täidetud.' },
        { t: 'note', x: 'Summad ja tavad võivad muutuda ning andmine on kaalutlusõiguslik. Allikad: Työmarkkinatori ja Kela (kontrollitud 12/2026). Kontrolli ajakohased andmed oma tööhõivepiirkonnast.' },
        { t: 'h2', x: 'Kes saab stardiraha?' },
        { t: 'ul', items: [
          'Hakkad täiskohaga ettevõtjaks (sh palgatöölt, õpingutelt või kõrvaltegevuselt siirdudes).',
          'Sul on piisavad oskused ettevõtte juhtimiseks.',
          'Ettevõtlus hinnatakse elujõuliseks.',
          'Sa pole täiskohaga ettevõtlust alustanud enne starttiraha taotlemist.',
          'Sa ei saa samal ajal muud toetust (nt õppetoetust) ega palka.',
        ] },
        { t: 'h2', x: 'Kuidas stardiraha taotleda?' },
        { t: 'ol', items: [
          'Koosta äriplaan ja tasuvusarvutus.',
          'Taotle starttiraha Työmarkkinatori kaudu oma tööhõivepiirkonnast ENNE tegevuse alustamist.',
          'Starttiraha ei maksta tagasiulatuvalt juba alustatud tegevuse eest, seega esita taotlus aegsasti enne alustamist.',
          'Pärast positiivset otsust registreeri ettevõte ja alusta tegevust.',
        ] },
        { t: 'h2', x: 'Nõuanne: hea äriplaan on otsustav' },
        { t: 'p', x: 'Otsus tehakse äriplaani ja tasuvusarvutuse alusel. Hoolikas, realistlik plaan parandab oluliselt sinu võimalusi. Aitame plaani ja arvutuse koostamisel.' },
        { t: 'h2', x: 'Abi stardiraha taotlemisel' },
        { t: 'p', x: 'Aitame äriplaani, tasuvusarvutuse ja ettevõtte registreerimisega – soome või vene keeles. Nii taotled starttiraha õigesti ja õigel ajal.' },
      ],
      faq: [
        { q: 'Kui suur on stardiraha?', a: 'Starttiraha võrdub Kela üldtoetusega (yleistuki) – umbes 37 €/päev ehk umbes 800 € kuus 2027. aastal. See on maksustatav tulu.' },
        { q: 'Kui kaua stardiraha makstakse?', a: 'Kuni 12 kuud: esmalt kuni 6-kuuline periood, seejärel võimalik jätk teiseks 6-kuuliseks perioodiks.' },
        { q: 'Kas saan stardiraha, kui olen juba alustanud?', a: 'Starttiraha tuleb taotleda enne täiskohaga ettevõtluse alustamist; seda ei maksta tagasiulatuvalt juba alustatud tegevuse eest. Seega taotle aegsasti.' },
        { q: 'Kes annab stardiraha?', a: 'Sinu tööhõivepiirkond ehk omavalitsuse tööhõiveteenused. Taotlus esitatakse Työmarkkinatori kaudu.' },
      ],
    },
    uk: {
      title: 'Starttiraha 2027: кому належить, скільки і як подати',
      description:
        'Starttiraha 2027: близько 800 €/міс до 12 місяців новому підприємцю. Хто може отримати, які умови і як подати — зрозумілий гід.',
      lead: 'Starttiraha (стартова допомога) забезпечує дохід на старті, коли ви стаєте підприємцем на повну зайнятість. Розбираємо суму, термін, умови та подання у 2027 році.',
      body: [
        { t: 'h2', x: 'Що таке starttiraha?' },
        { t: 'p', x: 'Starttiraha — дискреційна допомога (надається на розсуд), яка підтримує дохід, коли ви починаєте підприємництво на повну зайнятість. Її тепер видає ваш työllisyysalue (служба зайнятості регіону), тобто служби зайнятості муніципалітету (функції TE-toimisto перейшли муніципалітетам у реформі TE 2025 року).' },
        { t: 'h2', x: 'Скільки становить starttiraha у 2027 році?' },
        { t: 'p', x: 'Starttiraha дорівнює загальній допомозі Kela (yleistuki) — близько 37 €/день, тобто приблизно 800 €/міс у 2027 році. Виплачується за п’ять днів на тиждень і є оподатковуваним доходом, з якого утримується податок авансом (ennakonpidätys).' },
        { t: 'h2', x: 'Як довго платять starttiraha?' },
        { t: 'p', x: 'Starttiraha надається максимум на 12 місяців. Перший період — до шести місяців, після чого можна подати заявку на продовження на другий шестимісячний період, якщо умови досі виконуються.' },
        { t: 'note', x: 'Суми та практики можуть змінюватися, а надання — на розсуд служби. Джерела: Työmarkkinatori та Kela (перевірено 12/2026). Уточнюйте актуальні дані у своєму työllisyysalue.' },
        { t: 'h2', x: 'Хто може отримати starttiraha?' },
        { t: 'ul', items: [
          'Ви стаєте підприємцем на повну зайнятість (зокрема переходячи з найманої роботи, навчання чи підробітку).',
          'У вас достатньо навичок для ведення бізнесу.',
          'Бізнес оцінюється як життєздатний.',
          'Ви не почали підприємницьку діяльність на повну зайнятість до подання заявки на starttiraha.',
          'Ви не отримуєте на той самий період іншу підтримку — навчальну допомогу чи зарплату.',
        ] },
        { t: 'h2', x: 'Як подати заявку на starttiraha?' },
        { t: 'ol', items: [
          'Складіть бізнес-план і розрахунок рентабельності.',
          'Подайте заявку на starttiraha через Työmarkkinatori у свій työllisyysalue ДО початку діяльності.',
          'Starttiraha не виплачується заднім числом за вже почату діяльність, тож подайте заявку завчасно, до початку.',
          'Після позитивного рішення зареєструйте бізнес і почніть роботу.',
        ] },
        { t: 'h2', x: 'Порада: усе вирішує хороший бізнес-план' },
        { t: 'p', x: 'Рішення ухвалюється на основі бізнес-плану та розрахунку рентабельності. Ретельний, реалістичний план помітно підвищує ваші шанси. Допоможемо скласти план і розрахунок.' },
        { t: 'h2', x: 'Допомога з поданням на starttiraha' },
        { t: 'p', x: 'Допоможемо з бізнес-планом, розрахунком рентабельності та реєстрацією компанії — фінською або російською. Так ви подасте заявку на starttiraha правильно і вчасно.' },
      ],
      faq: [
        { q: 'Скільки становить starttiraha?', a: 'Starttiraha дорівнює загальній допомозі Kela (yleistuki) — близько 37 €/день, тобто приблизно 800 €/міс у 2027 році. Це оподатковуваний дохід.' },
        { q: 'Як довго платять starttiraha?', a: 'Максимум 12 місяців: спочатку період до 6 місяців, потім можливе продовження на другий 6-місячний період.' },
        { q: 'Чи можна отримати starttiraha, якщо я вже почав?', a: 'Заявку на starttiraha потрібно подати до початку основної діяльності; заднім числом за вже початий бізнес її не виплачують. Тож подавайте її завчасно.' },
        { q: 'Хто видає starttiraha?', a: 'Ваш työllisyysalue, тобто служби зайнятості муніципалітету. Заявка подається через Työmarkkinatori.' },
      ],
    },
  },
};
