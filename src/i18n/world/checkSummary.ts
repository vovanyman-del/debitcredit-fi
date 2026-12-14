import type { Locale } from '../locale';
import type { Forms } from '../format';

type Labels = {
  questions: Forms;
  clear: string;
  missing: string;
  moreData: string;
  detail: string;
  all: string;
  back: string;
  newTab: string;
  help: string;
  difference: string;
};

export const checkSummary = {
  ru: {
    questions: { one: 'вопрос к бухгалтеру', few: 'вопроса к бухгалтеру', many: 'вопросов к бухгалтеру' },
    clear: 'В проверенных разделах замечаний нет',
    missing: 'Недостаточно данных для проверки',
    moreData: 'Выберите вместе главную книгу, баланс и отчёт о прибылях и убытках за один период.',
    detail: 'К подробностям', all: 'Все вопросы', back: 'К сводке',
    newTab: 'Откроется в новой вкладке', help: 'Файлы и результаты проверки останутся в этой вкладке. В заявку на бесплатную консультацию они не попадут.',
    difference: 'Разница',
  },
  fi: {
    questions: { one: 'kysymys kirjanpitäjälle', few: 'kysymystä kirjanpitäjälle', many: 'kysymystä kirjanpitäjälle' },
    clear: 'Tarkistetuissa osioissa ei havaittu huomautettavaa',
    missing: 'Tiedot eivät riitä tarkistukseen',
    moreData: 'Valitse saman kauden pääkirja, tase ja tuloslaskelma yhdessä.',
    detail: 'Katso tiedot', all: 'Kaikki kysymykset', back: 'Yhteenvetoon',
    newTab: 'Avautuu uuteen välilehteen', help: 'Tiedostot ja tulokset jäävät tähän välilehteen. Niitä ei liitetä maksuttomaan neuvontapyyntöön.',
    difference: 'Erotus',
  },
  en: {
    questions: { one: 'question for your accountant', few: 'questions for your accountant', many: 'questions for your accountant' },
    clear: 'No issues found in the sections checked',
    missing: 'More data needed to run the check',
    moreData: 'Select the general ledger, balance sheet and income statement for the same period together.',
    detail: 'View details', all: 'All questions', back: 'Back to summary',
    newTab: 'Opens in a new tab', help: 'Your files and results stay in this tab. They are not attached to a free consultation request.',
    difference: 'Difference',
  },
  et: {
    questions: { one: 'küsimus raamatupidajale', few: 'küsimust raamatupidajale', many: 'küsimust raamatupidajale' },
    clear: 'Kontrollitud osades ei leitud puudusi',
    missing: 'Kontrolliks pole piisavalt andmeid',
    moreData: 'Vali korraga sama perioodi pearaamat, bilanss ja kasumiaruanne.',
    detail: 'Vaata lähemalt', all: 'Kõik küsimused', back: 'Tagasi kokkuvõtte juurde',
    newTab: 'Avaneb uuel vahelehel', help: 'Failid ja tulemused jäävad sellele vahelehele. Neid ei lisata tasuta konsultatsiooni taotlusele.',
    difference: 'Vahe',
  },
  uk: {
    questions: { one: 'запитання до бухгалтера', few: 'запитання до бухгалтера', many: 'запитань до бухгалтера' },
    clear: 'У перевірених розділах зауважень немає',
    missing: 'Недостатньо даних для перевірки',
    moreData: 'Виберіть разом головну книгу, баланс і звіт про прибутки та збитки за той самий період.',
    detail: 'До подробиць', all: 'Усі запитання', back: 'До зведення',
    newTab: 'Відкриється в новій вкладці', help: 'Файли та результати залишаться на цій вкладці. Вони не додаються до запиту на безкоштовну консультацію.',
    difference: 'Різниця',
  },
} satisfies Record<Locale, Labels>;

export const findingLabels = {
  clearing: { fi: 'Selvittelytilin saldo', ru: 'Невыясненный остаток', en: 'Uncleared balance', et: 'Selgitamata saldo', uk: 'Нез’ясований залишок' },
  openingMismatch: { fi: 'Ero alkusaldossa', ru: 'Разница на начало периода', en: 'Opening balance difference', et: 'Algsaldode erinevus', uk: 'Різниця на початок періоду' },
  negativeEquity: { fi: 'Negatiivinen oma pääoma', ru: 'Отрицательный капитал', en: 'Negative equity', et: 'Negatiivne omakapital', uk: 'Від’ємний капітал' },
  balanceSheetTotals: { fi: 'Ero taseen loppusummissa', ru: 'Расхождение итогов баланса', en: 'Balance sheet difference', et: 'Bilansi poolte erinevus', uk: 'Різниця в підсумках балансу' },
  comparison: { fi: 'Ero raporttiin', ru: 'Расхождение с отчётом', en: 'Difference from report', et: 'Erinevus aruandega', uk: 'Розбіжність зі звітом' },
  unbalanced: { fi: 'Debetin ja kreditin erotus', ru: 'Разница между дебетом и кредитом', en: 'Debit and credit difference', et: 'Deebeti ja kreediti vahe', uk: 'Різниця між дебетом і кредитом' },
  negativeCash: { fi: 'Negatiivinen kassasaldo', ru: 'Минус в кассе', en: 'Negative cash balance', et: 'Negatiivne kassajääk', uk: 'Від’ємний залишок у касі' },
  negativeBank: { fi: 'Negatiivinen pankkisaldo', ru: 'Минус на банковском счёте', en: 'Negative bank balance', et: 'Negatiivne pangasaldo', uk: 'Від’ємний залишок на рахунку' },
  bankBalanceMismatch: { fi: 'Ero tiliotteen saldossa', ru: 'Разница с остатком по выписке', en: 'Bank balance difference', et: 'Pangasaldode erinevus', uk: 'Різниця із залишком у виписці' },
} satisfies Record<string, Record<Locale, string>>;


// Short prompts for a conversation, separate from the evidence in each file.
export const questionsForReview = {
  duplicate: {
    fi: 'Koskevatko tositteet samaa tapahtumaa vai kahta eri tapahtumaa?',
    ru: 'Это две разные операции или одну записали дважды?',
    en: 'Do the documents refer to two transactions or was one recorded twice?',
    et: 'Kas need on kaks eri tehingut või on üks tehing kirjendatud kaks korda?',
    uk: 'Це дві різні операції чи одну операцію записано двічі?',
  },
  openingMismatch: {
    fi: 'Mikä selittää kausien välisen eron?',
    ru: 'Почему остаток на начало периода отличается от суммы на конец прошлого года?',
    en: 'Why does the opening balance differ from last year’s closing balance?',
    et: 'Miks erineb algsaldo eelmise aasta lõppsaldost?',
    uk: 'Чому початковий залишок відрізняється від суми на кінець минулого року?',
  },
  negativeEquity: {
    fi: 'Mitkä erät selittävät oman pääoman muutoksen?',
    ru: 'Из чего сложилась эта сумма?',
    en: 'Which items make up this balance?',
    et: 'Millest see summa koosneb?',
    uk: 'З чого складається ця сума?',
  },
  clearing: {
    fi: 'Mihin tapahtumiin saldo liittyy ja mitä tositteita vielä tarvitaan?',
    ru: 'К каким операциям относится эта сумма и нужны ли ещё документы?',
    en: 'Which transactions make up this balance and what documents are still needed?',
    et: 'Millistest tehingutest saldo koosneb ja milliseid dokumente on veel vaja?',
    uk: 'Яких операцій стосується ця сума та яких документів бракує?',
  },
} satisfies Record<string, Record<Locale, string>>;
