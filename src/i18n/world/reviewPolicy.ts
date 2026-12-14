import type { Locale } from '../locale';
import { fill, money } from '../format';
import { checkPriceCents } from '../../data/checkOrder';
import { checkPageCopy } from './check';

type ReviewPolicy = {
  title: string; draft: string; scope: string; limit: string; delivery: string;
  priceQuestion: string; credit: string; once: string; gift: string;
  invoice: string; audit: string; responsibility: string;
};

export const reviewPolicy: Record<Locale, ReviewPolicy> = {
  ru: {
    title: 'Разовый заказ проверки бухгалтером', draft: 'Условия заказа',
    scope: 'Нужно обязательно: главная книга (pääkirja), баланс (tase) и отчёт о прибылях и убытках (tuloslaskelma) за один и тот же период — выгрузка из вашей бухгалтерской программы. Желательно, чтобы сверить точнее: выписки банка за тот же период, выписка налогового счёта из OmaVero, списки неоплаченных счетов клиентов и поставщиков и прошлый годовой отчёт (tilinpäätös). Если есть зарплаты — сводка из Tulorekisteri. Чеки и счета по одному присылать не нужно.',
    limit: 'Одна компания, один финансовый год до 12 месяцев и до 500 проводок. Чеки не проверяем. Стоимость исправлений согласуем отдельно.',
    delivery: 'В течение трёх рабочих дней после получения материалов пришлём сводку на одной странице. Бухгалтер укажет своё имя, объяснит, что сходится, что исправить и сколько времени это займёт. В цену входит звонок на 15 минут на русском или финском.',
    priceQuestion: 'Сколько стоит проверка бухгалтером и как получить зачёт?',
    credit: 'Заключите договор на обслуживание в течение 30 дней со дня отправки сводки, и мы вычтем полную стоимость проверки из первого платного счёта.',
    once: 'Один зачёт на компанию. Его нельзя получить деньгами или использовать для почасовой работы.',
    gift: 'Если первый месяц бесплатный, зачтём проверку в следующем платном счёте.',
    invoice: 'После отправки сводки выставим обычный счёт. Срок оплаты — 7 дней, в том числе для компаний без финского Y-tunnus.',
    audit: 'Проверка не является аудитом (tilintarkastus).',
    responsibility: 'Мы отвечаем за содержание сводки в пределах предоставленных материалов.',
  },
  fi: {
    title: 'Kertatilaus: kirjanpitäjän tarkistus', draft: 'Tilausehdot',
    scope: 'Välttämättä tarvitaan saman jakson pääkirja, tase ja tuloslaskelma kirjanpito-ohjelmasta. Tarkempaa täsmäytystä varten kannattaa liittää myös saman jakson tiliotteet, OmaVeron verotilin tapahtumat, avoimet myynti- ja ostolaskut sekä edellinen tilinpäätös. Jos maksat palkkoja, liitä myös Tulorekisterin yhteenveto. Yksittäisiä kuitteja ja laskuja ei tarvitse lähettää.',
    limit: 'Yksi yritys, yksi enintään 12 kuukauden tilikausi ja enintään 500 vientiä. Kuitteja ei tarkasteta. Korjauksista ja niiden hinnasta sovitaan erikseen.',
    delivery: 'Saat kolmen arkipäivän kuluessa aineiston vastaanottamisesta yhden sivun yhteenvedon, jossa on kirjanpitäjän nimi. Hän kertoo, mikä täsmää, mitä kannattaa korjata ja paljonko siihen kuluisi aikaa. Hintaan sisältyy 15 minuutin puhelu suomeksi tai venäjäksi.',
    priceQuestion: 'Mitä kirjanpitäjän tarkistus maksaa ja miten hinta hyvitetään?',
    credit: 'Jos teet kanssamme kirjanpitosopimuksen 30 päivän kuluessa yhteenvedon lähettämisestä, vähennämme tarkistuksen koko hinnan ensimmäisestä maksullisesta laskusta.',
    once: 'Yksi hyvitys yritystä kohti. Hyvitystä ei makseta rahana eikä käytetä tuntitöihin.',
    gift: 'Jos ensimmäinen kuukausi on maksuton, saat hyvityksen seuraavalla maksullisella laskulla.',
    invoice: 'Lähetämme laskun yhteenvedon jälkeen. Maksuaika on 7 päivää myös ilman suomalaista Y-tunnusta.',
    audit: 'Kyseessä ei ole tilintarkastus.',
    responsibility: 'Vastaamme ainoastaan toimittamasi aineiston perusteella laaditusta yhteenvedosta.',
  },
  en: {
    title: 'One-off accountant review', draft: 'Order terms',
    scope: 'Required: the general ledger (pääkirja), balance sheet (tase) and income statement (tuloslaskelma) for the same period, exported from your bookkeeping software. Recommended for a closer reconciliation: bank statements for the same period, your OmaVero tax account statement, lists of unpaid sales and purchase invoices, and last year’s financial statements (tilinpäätös). If you pay salaries, add the Incomes Register (Tulorekisteri) summary. You do not need to send individual receipts or invoices.',
    limit: 'One company, one financial year of up to 12 months and up to 500 entries. We exclude receipts. Any corrections and fees for them are agreed separately.',
    delivery: 'Within three working days of receiving your records, we send a one-page summary bearing the accountant’s name. It explains what matches, what to correct and how long that could take. A 15-minute call in Finnish or Russian is included.',
    priceQuestion: 'How much does an accountant review cost and how is the fee credited?',
    credit: 'Sign a bookkeeping agreement with us within 30 days of the date we send the summary and we’ll deduct the full review fee from your first paid invoice.',
    once: 'One credit per company. It cannot be exchanged for cash or applied to hourly work.',
    gift: 'If your first month is free, the credit applies to the next payable invoice.',
    invoice: 'We invoice you after sending the summary. Payment is due in 7 days, including for businesses without a Finnish Business ID.',
    audit: 'This review is not an audit (tilintarkastus).',
    responsibility: 'Our responsibility is limited to the summary based on the records you provide.',
  },
  et: {
    title: 'Ühekordne raamatupidaja kontroll', draft: 'Tellimuse tingimused',
    scope: 'Kohustuslik: sama perioodi pearaamat (pääkirja), bilanss (tase) ja kasumiaruanne (tuloslaskelma) sinu raamatupidamisprogrammist. Täpsemaks võrdluseks soovitame lisada sama perioodi pangaväljavõtted, OmaVero maksukonto väljavõtte, tasumata müügi- ja ostuarvete nimekirjad ning eelmise aasta aruande (tilinpäätös). Kui maksad palka, lisa ka Tulorekisteri kokkuvõte. Üksikuid tšekke ja arveid saata ei ole vaja.',
    limit: 'Üks ettevõte, üks kuni 12-kuuline majandusaasta ja kuni 500 kannet. Tšekke ei kontrollita. Parandused ja nende hind lepime kokku eraldi.',
    delivery: 'Kolme tööpäeva jooksul alates materjalide saamisest saad üheleheküljelise kokkuvõtte koos raamatupidaja nimega. Ta selgitab, mis klapib, mida parandada ja kui kaua see võtaks. Hinna sees on 15-minutiline kõne soome või vene keeles.',
    priceQuestion: 'Kui palju maksab raamatupidaja kontroll ja kuidas tasu arvel arvestatakse?',
    credit: 'Kui sõlmid meiega raamatupidamislepingu 30 päeva jooksul kokkuvõtte saatmisest, arvame kogu kontrollitasu esimesest tasulisest arvest maha.',
    once: 'Üks mahaarvamine ettevõtte kohta. Seda ei maksta rahas ega rakendata tunnitööle.',
    gift: 'Kui esimene kuu on tasuta, arvame kontrollitasu maha järgmisest tasulisest arvest.',
    invoice: 'Arve saadame pärast kokkuvõtet. Maksetähtaeg on 7 päeva ka ilma Soome registrikoodita (Y-tunnus).',
    audit: 'Kontroll ei ole audit (tilintarkastus).',
    responsibility: 'Vastutame üksnes esitatud materjalide alusel koostatud kokkuvõtte eest.',
  },
  uk: {
    title: 'Разове замовлення перевірки бухгалтером', draft: 'Умови замовлення',
    scope: 'Обов’язково: головна книга (pääkirja), баланс (tase) і звіт про прибутки та збитки (tuloslaskelma) за один і той самий період — вивантаження з вашої бухгалтерської програми. Бажано, щоб звірити точніше: банківські виписки за той самий період, виписка податкового рахунку з OmaVero, списки неоплачених рахунків клієнтів і постачальників та торішній річний звіт (tilinpäätös). Якщо є зарплати — зведення з Tulorekisteri. Чеки й рахунки поодинці надсилати не потрібно.',
    limit: 'Одна компанія, один фінансовий рік до 12 місяців і до 500 проводок. Чеки не перевіряємо. Виправлення та їхню вартість узгоджуємо окремо.',
    delivery: 'Упродовж трьох робочих днів після отримання матеріалів надішлемо односторінкове зведення. Бухгалтер зазначить своє ім’я й пояснить, що збігається, що виправити та скільки часу це займе. У вартість входить 15-хвилинна розмова фінською або російською.',
    priceQuestion: 'Скільки коштує перевірка бухгалтером і як зарахувати її вартість?',
    credit: 'Укладіть із нами договір на обслуговування протягом 30 днів із дати надсилання зведення, і ми віднімемо всю вартість перевірки з першого платного рахунку.',
    once: 'Одне зарахування на компанію. Його не можна отримати грошима чи використати для погодинної роботи.',
    gift: 'Якщо перший місяць безкоштовний, суму зарахуємо в наступному платному рахунку.',
    invoice: 'Після надсилання зведення виставимо рахунок. Строк оплати — 7 днів, зокрема для компаній без фінського Y-tunnus.',
    audit: 'Це не аудит (tilintarkastus).',
    responsibility: 'Ми відповідаємо лише за зведення, складене на основі наданих матеріалів.',
  },
};

export function reviewPrice(locale: Locale) {
  return fill(checkPageCopy[locale].price, {
    tmi: money(checkPriceCents('tmi'), locale), oy: money(checkPriceCents('oy'), locale),
  });
}
