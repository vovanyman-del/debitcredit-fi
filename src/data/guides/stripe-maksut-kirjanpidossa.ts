import type { Guide } from './types';

// Q&A page: "My customer paid my invoice through Stripe; the payout is smaller than the invoice and there is a
// Stripe fee. How is this booked?" Facts verified 2026-11-30, verbatim:
// - Vero, syventävä ohje Arvonlisäverovelvollisen opas (VH/6955/00.01.00/2025, antopäivä 1.1.2026):
//   9.1 "Myynnistä suoritettavan veron peruste on näin ollen myyjän perimä vastike ilman veron osuutta." and
//   "Veron perusteeseen luettavia hinnanlisiä ovat esimerkiksi laskutuslisät, ... pankkikortin käyttämisestä
//   perityt palkkiot". Ajallinen kohdistaminen: "Arvonlisävero kohdistetaan ja suoritetaan pääsääntöisesti sille
//   verokaudelle, jolloin tavara on toimitettu tai palvelu on suoritettu. Tällöin puhutaan suoriteperusteen
//   mukaisesta ajallisesta kohdistamisesta." / "Merkitystä ei ole sillä, että ostaja on maksanut siivoustyön
//   vasta lokakuussa." 2.4.1: "Ostajan käännettyyn verovelvollisuuteen ei sovelleta verovelvollisuuden
//   alarajaa." 2.4.5: "Ulkomainen myyjä voi veloittaa ostajaa ilman arvonlisäveroa, koska ostaja suorittaa veron
//   Suomeen käännetyn verovelvollisuuden perusteella."; Esimerkki 16: purchase in "Palveluostot muista EU-maista",
//   tax in "Vero palveluostoista muista EU-maista"; "suomalainen yritys voi ilmoittaa näistä ostoista
//   suoritettavaa veroa vastaavat summat vähennettävissä veroissa. Käytännössä ostoista maksettavaa
//   arvonlisäveroa ei tällöin muodostu."; "hänen on rekisteröidyttävä palveluostosta arvonlisäverovelvolliseksi
//   ... roolilla "ostoista tai omasta käytöstä". Tässä tilanteessa palveluostosta suoritetusta verosta ei ole
//   vastaavaa arvonlisäveron vähennysoikeutta."
// - Vero, Näin ilmoitat arvonlisäveron (page updated 27.11.2026): "yleissäännön mukaisista palveluostoista
//   maksettava vero – ilmoita vero kohdassa "Vero palveluostoista muista EU-maista" ja tällaisten palveluostojen
//   määrä lisäksi kohdassa "Palveluostot muista EU-maista"."; example 10 000 € × 25,5 % = 2 550 €, "Veron saa
//   vähentää samoin perustein kuin veron, joka sisältyy Suomesta ostettuihin palveluihin." EN page (updated
//   1/1/2026): "Tax on services purchased from other EU Members States" / "Purchases of services from other EU
//   Member States".
// - Vero, syventävä ohje Rahoituspalvelut arvonlisäverotuksessa (VH/2893/00.01.00/2023, 22.8.2024), luku 3:
//   "Arvonlisäveroa ei suoriteta maksuliikkeenä pidettävän palvelun luovuttamisesta."; the service must transfer
//   funds "siten, että palvelun suorittamisella siirretään varojen omistus tai hallinta yhdeltä taholta toiselle";
//   KHO 2017:18 (card acquiring bought from a foreign company): "Pankin ei ollut suoritettava arvonlisäveroa
//   A:lta ostamistaan palveluista arvonlisäverolain 9 §:ssä säädetyn käännetyn verovelvollisuuden nojalla.";
//   EUT C-607/14 Bookit: card-processing service not exempt; "Asiaa on arvioitava tapauskohtaisesti ja
//   kokonaisuus huomioon ottaen." KVL:2015/20: card payment service exempt (AVL 42 § 1 mom 4 k), terminal rental
//   and administrative services taxable.
// - Stripe support, Global taxation of Stripe fees: "For European account holders, Stripe supplies payment
//   processing and other services (such as Billing, Radar, and Tax) from our establishment in Ireland and does
//   not charge VAT on Stripe fees" (exceptions: Ireland, Norway, Switzerland/Liechtenstein, UAE); "If you think
//   you may need to self-account ("reverse charge") for local VAT in your jurisdiction, we recommend contacting a
//   tax advisor or accountant"; tax invoices "are available in the Documents section of your Stripe Dashboard"
//   and "are issued by the 10th of the following month".
// - Stripe docs, Payout reconciliation report: "helps you match the payouts you receive in your bank account
//   with the batches of payments and other transactions that they relate to"; Itemized CSV lists "every payment,
//   refund, dispute, fee, and other balance transaction included in the payout".
// - Worked example (own arithmetic; the 20,00 € fee is hypothetical, not Stripe's price list): 1 000,00 × 25,5 %
//   = 255,00 → invoice 1 255,00; payout 1 255,00 − 20,00 = 1 235,00; 20,00 × 25,5 % = 5,10.
// - Not stated (could not verify on an official source): which of Stripe's fees are exempt payment services and
//   which taxable in Finland; currency conversion rules for non-EUR payouts.
const VERO = 'https://www.vero.fi';

const SRC = {
  vatGuide: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/335806/arvonlis%C3%A4verovelvollisen-opas/`,
  vatReturn: `${VERO}/yritykset-ja-yhteisot/verot-ja-maksut/arvonlisaverotus/ilmoitus-ja-maksuohjeet/`,
  vatReturnEn: `${VERO}/en/businesses-and-corporations/taxes-and-charges/vat/when-to-file-and-pay/`,
  financial: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/333399/rahoituspalvelut-arvonlisaverotuksessa/`,
  avl: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
};

export const stripeMaksutKirjanpidossa: Guide = {
  slug: 'stripe-maksut-kirjanpidossa',
  datePublished: '2026-12-03',
  dateModified: '2026-12-03',
  content: {
    ru: {
      title: 'Клиент оплатил счёт через Stripe: на счёт пришло меньше, чем в счёте. Как это провести?',
      description: 'Оплата через Stripe: продажа и ALV — на полную сумму счёта, комиссия Stripe — отдельный расход. Пример в евро, отчёт о выплатах и обратное начисление ALV.',
      lead: 'Продажа проводится на полную сумму счёта, и ALV начисляется с полной цены, а не с суммы, которую перечислил Stripe. Комиссия Stripe — отдельный расход фирмы, а разницу между счётом и выплатой закрывает отчёт Stripe о выплатах.',
      body: [
        { t: 'h2', x: 'Продажа — на полную сумму счёта' },
        { t: 'p', x: 'Stripe — способ оплаты, а не покупатель. Налоговая база ALV — цена, которую продавец берёт с покупателя, без налога. Комиссия, которую платёжный сервис удерживает у вас, эту цену не уменьшает: это ваш расход. По инструкции Vero даже плата за использование банковской карты, взятая с покупателя, входит в налоговую базу продажи.' },
        { t: 'p', x: 'ALV по общему правилу (suoriteperuste) относится к месяцу, когда товар передан или услуга оказана, а не к месяцу, когда пришли деньги. Если фирма применяет laskutusperuste, — к месяцу счёта.' },
        { t: 'h2', x: 'Пример в евро' },
        { t: 'p', x: 'Счёт 1 255,00 €: 1 000,00 € + ALV 25,5 % 255,00 €. Stripe удержал, например, 20,00 € комиссии (сумма условная, это не прейскурант Stripe), на банковский счёт пришло 1 235,00 €. Удобно вести отдельный промежуточный счёт «Stripe»:' },
        { t: 'ol', items: [
          'Счёт клиенту: дебет — дебиторская задолженность 1 255,00; кредит — продажи 1 000,00 и ALV к уплате 255,00.',
          'Клиент заплатил через Stripe: дебет — счёт «Stripe» 1 255,00; кредит — дебиторская задолженность 1 255,00.',
          'Комиссия: дебет — расходы на платёжные услуги 20,00; кредит — счёт «Stripe» 20,00.',
          'Выплата в банк: дебет — банк 1 235,00; кредит — счёт «Stripe» 1 235,00. Остаток на счёте «Stripe» — ноль.',
        ] },
        { t: 'h2', x: 'Есть ли ALV в комиссии Stripe?' },
        { t: 'p', x: 'Европейским клиентам Stripe оказывает услуги из Ирландии и не добавляет ALV к комиссиям, а вопрос о самостоятельном начислении (reverse charge) оставляет клиенту и его бухгалтеру. В Финляндии ответ зависит от того, за что именно комиссия. Платёжная услуга, которая действительно переводит деньги от одной стороны к другой, освобождена от ALV (AVL 42 §). Высший административный суд (KHO 2017:18) решил, что с купленной за рубежом услуги приёма карточных платежей обратное начисление не делается. А чисто технические услуги облагаются: аренда терминала, администрирование. Vero подчёркивает, что каждый случай оценивается отдельно.' },
        { t: 'p', x: 'Если часть комиссии — облагаемая услуга, фирма в реестре плательщиков ALV сама начисляет налог: при 20,00 € это 20,00 × 25,5 % = 5,10 €. В декларации: 5,10 € в поле «Vero palveluostoista muista EU-maista», 20,00 € в поле «Palveluostot muista EU-maista», и 5,10 € к вычету, если покупка для облагаемой деятельности. К уплате выходит ноль, но показать покупку обязательно.' },
        { t: 'h2', x: 'Одна выплата — много платежей' },
        { t: 'p', x: 'Stripe обычно перечисляет не каждый платёж, а сумму за несколько дней за вычетом комиссий и возвратов. Поэтому документ для проводки — отчёт Stripe о выплатах (Payout reconciliation): в его подробной выгрузке видно каждый платёж, возврат и комиссию в составе выплаты. Ежемесячный налоговый счёт Stripe по комиссиям лежит в разделе Documents к 10-му числу следующего месяца. Бюро работает в Vaavo, которое принимает месяц Stripe одним документом.' },
        { t: 'links', items: [
          { label: 'Vero: Arvonlisäverovelvollisen opas (2026) – veron peruste, käännetty verovelvollisuus', href: SRC.vatGuide },
          { label: 'Vero: Näin ilmoitat arvonlisäveron – palveluostot muista EU-maista', href: SRC.vatReturn },
          { label: 'Vero: Rahoituspalvelut arvonlisäverotuksessa – maksuliikepalvelut', href: SRC.financial },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Вопросы о Stripe — без доплаты' },
        { t: 'p', x: 'Клиентам Debit Credit бухгалтер отвечает на такие вопросы без доплаты, на русском или финском: как провести выплату Stripe, какая часть комиссии облагается и что показать в декларации ALV.' },
      ],
      faq: [
        { q: 'Можно провести продажу на сумму, которая пришла в банк?', a: 'Нет. ALV считается с цены, которую заплатил клиент, — 1 255,00 € в примере. Комиссия Stripe проводится отдельно, как расход.' },
        { q: 'Нужно ли платить ALV с комиссии Stripe?', a: 'Зависит от услуги. Платёжная услуга, переводящая деньги, освобождена; с облагаемой части фирма начисляет налог сама и вычитает его, так что к уплате обычно ноль.' },
        { q: 'Фирма не в реестре ALV. Это меня касается?', a: 'Если вы покупаете облагаемую услугу из другой страны ЕС с обратным начислением, нужно зарегистрироваться в роли «ostoista tai omasta käytöstä» — порога нет. Вычета в этом случае нет.' },
      ],
    },
    fi: {
      title: 'Asiakas maksoi laskun Stripen kautta ja tilille tuli vähemmän. Miten tämä kirjataan?',
      description: 'Stripe-maksu kirjanpidossa: myynti ja ALV laskun koko summasta, Stripen palkkio erillisenä kuluna. Euroesimerkki, tilitysraportti ja käännetty verovelvollisuus.',
      lead: 'Myynti kirjataan laskun koko summalla, ja arvonlisävero lasketaan koko hinnasta, ei Stripen tilittämästä summasta. Stripen palkkio on yrityksen erillinen kulu, ja laskun ja tilityksen eron selvittää Stripen tilitysraportti.',
      body: [
        { t: 'h2', x: 'Myynti laskun koko summalla' },
        { t: 'p', x: 'Stripe on maksutapa, ei ostaja. Myynnin veron peruste on myyjän ostajalta perimä vastike ilman veron osuutta. Maksupalvelun sinulta pidättämä palkkio ei pienennä tätä hintaa, vaan se on sinun kulusi. Verohallinnon ohjeen mukaan jopa ostajalta peritty pankkikortin käyttöpalkkio luetaan myynnin veron perusteeseen.' },
        { t: 'p', x: 'Suoriteperusteella arvonlisävero kohdistetaan kuukaudelle, jolloin tavara on toimitettu tai palvelu suoritettu, ei kuukaudelle, jolloin raha tuli. Jos yritys soveltaa laskutusperustetta, vero kohdistetaan laskun kuukaudelle.' },
        { t: 'h2', x: 'Esimerkki euroina' },
        { t: 'p', x: 'Lasku 1 255,00 €: 1 000,00 € + ALV 25,5 % 255,00 €. Stripe pidätti palkkiona esimerkiksi 20,00 € (kuviteltu summa, ei Stripen hinnasto), ja pankkitilille tuli 1 235,00 €. Selkeintä on käyttää erillistä Stripe-selvittelytiliä:' },
        { t: 'ol', items: [
          'Myyntilasku: debet myyntisaamiset 1 255,00; kredit myynti 1 000,00 ja arvonlisäverovelka 255,00.',
          'Asiakas maksaa Stripen kautta: debet Stripe-selvittelytili 1 255,00; kredit myyntisaamiset 1 255,00.',
          'Palkkio: debet maksuliikenteen kulut 20,00; kredit Stripe-selvittelytili 20,00.',
          'Tilitys pankkiin: debet pankkitili 1 235,00; kredit Stripe-selvittelytili 1 235,00. Selvittelytilin saldo on nolla.',
        ] },
        { t: 'h2', x: 'Onko Stripen palkkiossa arvonlisäveroa?' },
        { t: 'p', x: 'Stripe myy eurooppalaisille asiakkailleen palvelunsa Irlannista eikä veloita palkkioista arvonlisäveroa. Käännetyn verovelvollisuuden arvioinnin se jättää asiakkaalle ja tämän kirjanpitäjälle. Suomessa vastaus riippuu siitä, mistä palkkio maksetaan. Maksuliikepalvelu, jossa varojen omistus tai hallinta todella siirtyy taholta toiselle, on arvonlisäveroton (AVL 42 §). KHO 2017:18 katsoi, ettei ulkomailta ostetusta korttimaksujen kauppiashankintapalvelusta suoriteta veroa käännetyn verovelvollisuuden perusteella. Pelkät tekniset palvelut, kuten maksupäätteen vuokra ja hallinnointi, ovat verollisia. Verohallinnon mukaan asia arvioidaan tapauskohtaisesti.' },
        { t: 'p', x: 'Jos palkkio on verollinen palvelu, alv-rekisteröity yritys laskee veron itse: 20,00 € palkkiosta 20,00 × 25,5 % = 5,10 €. Ilmoituksella 5,10 € kohtaan «Vero palveluostoista muista EU-maista», 20,00 € kohtaan «Palveluostot muista EU-maista» ja 5,10 € vähennettäviin veroihin, kun osto on verollista toimintaa varten. Maksettavaa ei jää, mutta osto on silti ilmoitettava.' },
        { t: 'h2', x: 'Yksi tilitys, monta maksua' },
        { t: 'p', x: 'Stripe tilittää yleensä usean päivän maksut kerralla palkkioilla ja palautuksilla vähennettynä. Siksi tositteena käytetään Stripen tilitysraporttia (Payout reconciliation), jonka eritelty versio näyttää jokaisen tilitykseen kuuluvan maksun, palautuksen ja palkkion. Stripen kuukausittainen verolasku palkkioista on Documents-osiossa seuraavan kuun 10. päivään mennessä. Toimisto käyttää Vaavoa, joka tuo Stripen kuukauden yhtenä tositteena.' },
        { t: 'links', items: [
          { label: 'Vero: Arvonlisäverovelvollisen opas (2026) – veron peruste, käännetty verovelvollisuus', href: SRC.vatGuide },
          { label: 'Vero: Näin ilmoitat arvonlisäveron – palveluostot muista EU-maista', href: SRC.vatReturn },
          { label: 'Vero: Rahoituspalvelut arvonlisäverotuksessa – maksuliikepalvelut', href: SRC.financial },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaat saavat vastaukset tällaisiin kysymyksiin ilman lisämaksua suomeksi tai venäjäksi: miten Stripe-tilitys kirjataan, mikä osa palkkiosta on verollista ja mitä alv-ilmoitukselle merkitään.' },
      ],
      faq: [
        { q: 'Voiko myynnin kirjata pankkiin tulleella summalla?', a: 'Ei. Arvonlisävero lasketaan asiakkaan maksamasta hinnasta, esimerkissä 1 255,00 eurosta. Stripen palkkio kirjataan erikseen kuluksi.' },
        { q: 'Pitääkö Stripen palkkiosta maksaa arvonlisäveroa?', a: 'Riippuu palvelusta. Varoja siirtävä maksuliikepalvelu on veroton. Verollisesta osasta yritys laskee veron itse ja vähentää sen, joten maksettavaa ei yleensä jää.' },
        { q: 'Yritykseni ei ole alv-rekisterissä. Koskeeko tämä minua?', a: 'Jos ostat toisesta EU-maasta verollisen palvelun käännetyllä verovelvollisuudella, sinun on rekisteröidyttävä roolilla «ostoista tai omasta käytöstä» – alarajaa ei ole. Silloin veroa ei saa vähentää.' },
      ],
    },
    en: {
      title: 'My customer paid through Stripe and less arrived in my account. How do I book it?',
      description: 'Stripe payments in Finnish bookkeeping: sale and VAT on the full invoice, the Stripe fee as a separate expense. Euro example, payout report, reverse charge.',
      lead: 'The sale is booked at the full invoice amount, and VAT is calculated on the full price, not on what Stripe paid out. The Stripe fee is a separate business expense, and Stripe’s payout report explains the gap between the invoice and the payout.',
      body: [
        { t: 'h2', x: 'The sale at the full invoice amount' },
        { t: 'p', x: 'Stripe is a way of paying, not the buyer. The VAT base of a sale is the consideration the seller charges the buyer, excluding VAT. A fee the payment service withholds from you does not reduce that price; it is your own cost. Vero’s guidance even counts a card fee charged to the buyer as part of the VAT base of the sale.' },
        { t: 'p', x: 'Under the accrual rule (suoriteperuste), VAT belongs to the month in which the goods were delivered or the service was completed, not the month the money arrived. A business using the invoicing basis (laskutusperuste) reports it for the invoice month.' },
        { t: 'h2', x: 'Worked example' },
        { t: 'p', x: 'Invoice €1,255.00: €1,000.00 + VAT 25.5 % €255.00. Stripe withheld a fee of, say, €20.00 (a hypothetical figure, not Stripe’s price list), and €1,235.00 reached the bank account. A separate Stripe clearing account keeps it clear:' },
        { t: 'ol', items: [
          'Sales invoice: debit trade receivables 1,255.00; credit sales 1,000.00 and VAT payable 255.00.',
          'Customer pays via Stripe: debit Stripe clearing 1,255.00; credit trade receivables 1,255.00.',
          'Fee: debit payment service costs 20.00; credit Stripe clearing 20.00.',
          'Payout: debit bank 1,235.00; credit Stripe clearing 1,235.00. The clearing account is back to zero.',
        ] },
        { t: 'h2', x: 'Is there VAT on the Stripe fee?' },
        { t: 'p', x: 'Stripe supplies European account holders from Ireland and does not charge VAT on its fees; whether to self-account (reverse charge) it leaves to the customer and their accountant. In Finland the answer depends on what the fee pays for. A payment service that actually transfers ownership or control of funds is VAT-exempt (VAT Act section 42). In KHO 2017:18 the Supreme Administrative Court held that no reverse-charge VAT was due on card acquiring bought from a foreign company. Purely technical services, such as terminal rental and administration, are taxable. Vero stresses that each case is assessed on its own facts.' },
        { t: 'p', x: 'If the fee is for a taxable service, a VAT-registered business calculates the VAT itself: on €20.00 that is 20.00 × 25.5 % = €5.10. On the return: €5.10 under “Tax on services purchased from other EU Member States”, €20.00 under “Purchases of services from other EU Member States”, and €5.10 as deductible tax when the purchase serves taxable business. Nothing is left to pay, but the purchase must still be reported.' },
        { t: 'h2', x: 'One payout, many payments' },
        { t: 'p', x: 'Stripe usually pays out several days of payments at once, net of fees and refunds. The voucher is therefore Stripe’s Payout reconciliation report; its itemized version lists every payment, refund and fee included in each payout. Stripe’s monthly tax invoice for its fees appears under Documents by the 10th of the following month. Our firm works in Vaavo, which imports a Stripe month as one voucher.' },
        { t: 'links', items: [
          { label: 'Vero: Instructions for filing VAT – purchases of services from other EU Member States', href: SRC.vatReturnEn },
          { label: 'Vero: Arvonlisäverovelvollisen opas (2026) – VAT base, reverse charge', href: SRC.vatGuide },
          { label: 'Vero: Rahoituspalvelut arvonlisäverotuksessa – payment services', href: SRC.financial },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993', href: SRC.avl },
        ] },
        { t: 'p', x: 'Debit Credit clients get answers to questions like this at no extra cost; our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'Can I book the sale at the amount that reached the bank?', a: 'No. VAT is calculated on the price the customer paid, €1,255.00 in the example. The Stripe fee is booked separately as an expense.' },
        { q: 'Do I have to pay VAT on the Stripe fee?', a: 'It depends on the service. A payment service that transfers funds is exempt. On a taxable part the business calculates the VAT itself and deducts it, so usually nothing is left to pay.' },
        { q: 'My business is not VAT-registered. Does this apply to me?', a: 'If you buy a taxable service from another EU country under the reverse charge, you must register in the role “ostoista tai omasta käytöstä” (purchases or own use); there is no threshold. You then cannot deduct the VAT.' },
      ],
    },
    et: {
      title: 'Klient maksis arve Stripe’i kaudu ja kontole tuli vähem. Kuidas seda kirjendada?',
      description: 'Stripe’i makse Soome raamatupidamises: müük ja käibemaks arve täissummalt, Stripe’i tasu eraldi kuluna. Näide eurodes, väljamakseraport ja pöördmaksustamine.',
      lead: 'Müük kirjendatakse arve täissummas ja käibemaks arvutatakse kogu hinnalt, mitte summalt, mille Stripe välja maksis. Stripe’i tasu on ettevõtte eraldi kulu ning arve ja väljamakse vahe selgitab Stripe’i väljamakseraport.',
      body: [
        { t: 'h2', x: 'Müük arve täissummas' },
        { t: 'p', x: 'Stripe on makseviis, mitte ostja. Müügi maksustatav väärtus on tasu, mille müüja ostjalt võtab, ilma käibemaksuta. Tasu, mille makseteenus sinult kinni peab, seda hinda ei vähenda – see on sinu kulu. Soome maksuameti (Vero) juhise järgi kuulub müügi maksustatavasse väärtusse isegi ostjalt võetud kaardimakse tasu.' },
        { t: 'p', x: 'Tekkepõhiselt (suoriteperuste) kuulub käibemaks kuusse, mil kaup üle anti või teenus osutati, mitte kuusse, mil raha laekus. Kui ettevõte kasutab arvepõhist meetodit (laskutusperuste), kuulub maks arve kuusse.' },
        { t: 'h2', x: 'Näide eurodes' },
        { t: 'p', x: 'Arve 1 255,00 €: 1 000,00 € + käibemaks 25,5 % 255,00 €. Stripe pidas tasuks kinni näiteks 20,00 € (väljamõeldud summa, mitte Stripe’i hinnakiri) ja pangakontole laekus 1 235,00 €. Kõige selgem on kasutada eraldi Stripe’i vahekontot:' },
        { t: 'ol', items: [
          'Müügiarve: deebet nõuded ostjate vastu 1 255,00; kreedit müük 1 000,00 ja käibemaksuvõlg 255,00.',
          'Klient maksab Stripe’i kaudu: deebet Stripe’i vahekonto 1 255,00; kreedit nõuded ostjate vastu 1 255,00.',
          'Tasu: deebet makseteenuste kulu 20,00; kreedit Stripe’i vahekonto 20,00.',
          'Väljamakse panka: deebet pangakonto 1 235,00; kreedit Stripe’i vahekonto 1 235,00. Vahekonto saldo on null.',
        ] },
        { t: 'h2', x: 'Kas Stripe’i tasus on käibemaksu?' },
        { t: 'p', x: 'Stripe osutab Euroopa klientidele teenust Iirimaalt ega lisa tasudele käibemaksu; pöördmaksustamise otsuse jätab ta kliendile ja tema raamatupidajale. Soomes sõltub vastus sellest, mille eest tasu makstakse. Makseteenus, mis tõesti kannab raha omandi või valduse ühelt poolelt teisele, on käibemaksuvaba (AVL 42 §). Soome kõrgeim halduskohus (KHO 2017:18) leidis, et välismaalt ostetud kaardimaksete vastuvõtuteenuselt pöördmaksu ei tasuta. Puhtalt tehnilised teenused, näiteks makseterminali rent ja haldus, on maksustatavad. Vero rõhutab, et iga juhtumit hinnatakse eraldi.' },
        { t: 'p', x: 'Kui tasu on maksustatava teenuse eest, arvutab Soome käibemaksukohustuslane maksu ise: 20,00 € tasult 20,00 × 25,5 % = 5,10 €. Deklaratsioonil: 5,10 € lahtrisse „Vero palveluostoista muista EU-maista“, 20,00 € lahtrisse „Palveluostot muista EU-maista“ ja 5,10 € mahaarvatava maksu hulka, kui ost on maksustatava tegevuse jaoks. Tasuda ei jää midagi, kuid ost tuleb siiski deklareerida.' },
        { t: 'h2', x: 'Üks väljamakse, palju makseid' },
        { t: 'p', x: 'Stripe maksab tavaliselt mitme päeva maksed välja korraga, tasude ja tagastuste võrra vähendatuna. Seepärast on kirjendamise alusdokument Stripe’i väljamakseraport (Payout reconciliation), mille detailne versioon näitab iga väljamaksesse kuuluvat makset, tagastust ja tasu. Stripe’i igakuine maksuarve tasude kohta on Documents-osas järgmise kuu 10. kuupäevaks. Büroo kasutab Vaavot, mis toob Stripe’i kuu sisse ühe dokumendina.' },
        { t: 'links', items: [
          { label: 'Vero: Arvonlisäverovelvollisen opas (2026) – maksustatav väärtus, pöördmaksustamine', href: SRC.vatGuide },
          { label: 'Vero: Näin ilmoitat arvonlisäveron – palveluostot muista EU-maista', href: SRC.vatReturn },
          { label: 'Vero: Rahoituspalvelut arvonlisäverotuksessa – makseteenused', href: SRC.financial },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993', href: SRC.avl },
        ] },
        { t: 'p', x: 'Debit Crediti kliendid saavad sellistele küsimustele vastuse ilma lisatasuta; raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kas müügi võib kirjendada panka laekunud summas?', a: 'Ei. Käibemaks arvutatakse hinnalt, mille klient maksis, näites 1 255,00 eurolt. Stripe’i tasu kirjendatakse eraldi kuluna.' },
        { q: 'Kas Stripe’i tasult tuleb käibemaksu maksta?', a: 'Oleneb teenusest. Raha üle kandev makseteenus on maksuvaba. Maksustatavalt osalt arvutab ettevõte maksu ise ja arvab selle maha, nii et tavaliselt tasuda ei jää midagi.' },
        { q: 'Mu ettevõte ei ole Soomes käibemaksukohustuslane. Kas see puudutab mind?', a: 'Kui ostad teisest ELi riigist maksustatava teenuse pöördmaksustamisega, tuleb registreeruda rolliga „ostoista tai omasta käytöstä“ – alampiiri ei ole. Sel juhul maksu maha arvata ei saa.' },
      ],
    },
    uk: {
      title: 'Клієнт оплатив рахунок через Stripe, а на рахунок надійшло менше. Як це провести?',
      description: 'Оплата через Stripe: продаж і ALV — на повну суму рахунку, комісія Stripe — окремі витрати. Приклад у євро, звіт про виплати та зворотне нарахування ALV.',
      lead: 'Продаж проводять на повну суму рахунку, і ALV нараховують із повної ціни, а не із суми, яку перерахував Stripe. Комісія Stripe — окремі витрати фірми, а різницю між рахунком і виплатою пояснює звіт Stripe про виплати.',
      body: [
        { t: 'h2', x: 'Продаж — на повну суму рахунку' },
        { t: 'p', x: 'Stripe — спосіб оплати, а не покупець. Податкова база ALV — ціна, яку продавець бере з покупця, без податку. Комісія, яку платіжний сервіс утримує з вас, цю ціну не зменшує: це ваші витрати. За інструкцією Vero навіть плата за використання банківської картки, взята з покупця, входить до податкової бази продажу.' },
        { t: 'p', x: 'За загальним правилом (suoriteperuste) ALV належить до місяця, коли товар передано або послугу надано, а не до місяця, коли надійшли гроші. Якщо фірма застосовує laskutusperuste, — до місяця рахунку.' },
        { t: 'h2', x: 'Приклад у євро' },
        { t: 'p', x: 'Рахунок 1 255,00 €: 1 000,00 € + ALV 25,5 % 255,00 €. Stripe утримав, наприклад, 20,00 € комісії (сума умовна, це не прейскурант Stripe), на банківський рахунок надійшло 1 235,00 €. Зручно вести окремий проміжний рахунок «Stripe»:' },
        { t: 'ol', items: [
          'Рахунок клієнту: дебет — дебіторська заборгованість 1 255,00; кредит — продажі 1 000,00 і ALV до сплати 255,00.',
          'Клієнт заплатив через Stripe: дебет — рахунок «Stripe» 1 255,00; кредит — дебіторська заборгованість 1 255,00.',
          'Комісія: дебет — витрати на платіжні послуги 20,00; кредит — рахунок «Stripe» 20,00.',
          'Виплата в банк: дебет — банк 1 235,00; кредит — рахунок «Stripe» 1 235,00. Залишок на рахунку «Stripe» — нуль.',
        ] },
        { t: 'h2', x: 'Чи є ALV у комісії Stripe?' },
        { t: 'p', x: 'Європейським клієнтам Stripe надає послуги з Ірландії й не додає ALV до комісій, а питання самостійного нарахування (reverse charge) залишає клієнту та його бухгалтеру. У Фінляндії відповідь залежить від того, за що саме комісія. Платіжна послуга, яка справді переводить гроші від однієї сторони до іншої, звільнена від ALV (AVL 42 §). Вищий адміністративний суд (KHO 2017:18) вирішив, що з купленої за кордоном послуги приймання карткових платежів зворотне нарахування не робиться. Суто технічні послуги оподатковуються: оренда терміналу, адміністрування. Vero наголошує, що кожен випадок оцінюють окремо.' },
        { t: 'p', x: 'Якщо частина комісії — оподатковувана послуга, фірма в реєстрі платників ALV сама нараховує податок: із 20,00 € це 20,00 × 25,5 % = 5,10 €. У декларації: 5,10 € у полі «Vero palveluostoista muista EU-maista», 20,00 € у полі «Palveluostot muista EU-maista» і 5,10 € до вирахування, якщо купівля для оподатковуваної діяльності. До сплати — нуль, але покупку показати обов’язково.' },
        { t: 'h2', x: 'Одна виплата — багато платежів' },
        { t: 'p', x: 'Stripe зазвичай перераховує не кожен платіж окремо, а суму за кілька днів за вирахуванням комісій і повернень. Тому документ для проведення — звіт Stripe про виплати (Payout reconciliation): у його детальному вивантаженні видно кожен платіж, повернення й комісію у складі виплати. Щомісячний податковий рахунок Stripe за комісіями з’являється в розділі Documents до 10-го числа наступного місяця. Бюро працює у Vaavo, яке приймає місяць Stripe одним документом.' },
        { t: 'links', items: [
          { label: 'Vero: Arvonlisäverovelvollisen opas (2026) – veron peruste, käännetty verovelvollisuus', href: SRC.vatGuide },
          { label: 'Vero: Näin ilmoitat arvonlisäveron – palveluostot muista EU-maista', href: SRC.vatReturn },
          { label: 'Vero: Rahoituspalvelut arvonlisäverotuksessa – maksuliikepalvelut', href: SRC.financial },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993', href: SRC.avl },
        ] },
        { t: 'p', x: 'Клієнтам Debit Credit бухгалтер відповідає на такі питання без доплати, фінською або російською.' },
      ],
      faq: [
        { q: 'Чи можна провести продаж на суму, що надійшла в банк?', a: 'Ні. ALV рахують із ціни, яку заплатив клієнт, — 1 255,00 € у прикладі. Комісію Stripe проводять окремо як витрати.' },
        { q: 'Чи треба платити ALV із комісії Stripe?', a: 'Залежить від послуги. Платіжна послуга, що переводить гроші, звільнена; з оподатковуваної частини фірма нараховує податок сама й вираховує його, тож до сплати зазвичай нуль.' },
        { q: 'Фірма не в реєстрі ALV. Мене це стосується?', a: 'Якщо ви купуєте оподатковувану послугу з іншої країни ЄС із зворотним нарахуванням, потрібно зареєструватися в ролі «ostoista tai omasta käytöstä» — порогу немає. Вирахування в такому разі немає.' },
      ],
    },
  },
};
