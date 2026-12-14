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
    title: 'Разовый заказ проверки бухгалтером', draft: 'Проект условий · на подтверждение основателю',
    scope: 'Проверяем главную книгу (pääkirja), баланс (tase) и отчёт о прибылях и убытках (tuloslaskelma) за один период. Можно приложить выписку банка.',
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
    title: 'Kertatilaus: kirjanpitäjän tarkistus', draft: 'Luonnos · odottaa perustajan hyväksyntää',
    scope: 'Käymme läpi saman tilikauden pääkirjan, taseen ja tuloslaskelman. Voit liittää mukaan myös tiliotteen.',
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
    title: 'One-off accountant review', draft: 'Draft · awaiting founder approval',
    scope: 'We review the general ledger (pääkirja), balance sheet (tase) and income statement (tuloslaskelma) for the same period. You can include a bank statement.',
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
    title: 'Ühekordne raamatupidaja kontroll', draft: 'Kavand · ootab asutaja kinnitust',
    scope: 'Vaatame üle sama perioodi pearaamatu (pääkirja), bilansi (tase) ja kasumiaruande (tuloslaskelma). Võid lisada pangaväljavõtte.',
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
    title: 'Разове замовлення перевірки бухгалтером', draft: 'Проєкт умов · очікує підтвердження засновника',
    scope: 'Перевіряємо головну книгу (pääkirja), баланс (tase) і звіт про прибутки та збитки (tuloslaskelma) за один період. Можна додати банківську виписку.',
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
