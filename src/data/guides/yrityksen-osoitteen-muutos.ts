import type { Guide } from './types';

// Q&A page: "My company's address has changed. Where and how do I report it?" Facts verified 2026-12-10, verbatim:
// - PRH, Osoite- ja yhteystiedot (päivitetty 17.08.2026): "Sinun täytyy ilmoittaa yrityksestäsi joko posti- tai
//   käyntiosoite kaupparekisteriin."; "Ilmoitus on maksuton."; "Tee ilmoitus YTJ-palvelussa."; "YTJ-palvelussa
//   tekemäsi osoitteenmuutos rekisteröidään automaattisesti."; "PRH ei lähetä osoitteenmuutoksesta
//   rekisteriotetta."; "kaikki ilmoittamasi tiedot ovat julkisia ja näkyvät YTJ:n yritys- ja yhteisöhaussa";
//   "osoitteenmuutos ei välity kaupparekisteristä Postiin tai päinvastoin."; "Tee erillinen ilmoitus Postiin."
// - PRH tiedote "Yritys: Päivitä osoite- ja yhteystiedot YTJ-palvelussa" (22.05.2026): log in with a Finnish
//   personal identity code and Suomi.fi identification; choose "Aloita osoite- ja yhteystietomuutos" (not "Aloita
//   muutosilmoitus"); the change is in force in YTJ immediately and in the trade register within an hour; a later
//   start date can be chosen; «Aloita muutosilmoitus» is the general change notice (described as such, not as
//   "charged" — the fee depends on what is changed); PRH sends trade register letters to the YTJ address and other authorities use it.
// - Suomi.fi, palvelukuvaus Yritys- ja yhteisötietojärjestelmä (YTJ): YTJ is maintained jointly by PRH and the Tax
//   Administration; a company's details can be reported with one notification to both authorities.
// - Vero, Muutokset yrityksen toiminnassa (päivitetty 11.9.2024; URL moved to
//   /yritykset-ja-yhteisot/yritystoiminta/muutokset-toiminnassa/, HTTP 200 checked 2026-12-10): "Voit ilmoittaa osoitetietoihin ja muihin
//   yhteystietoihin sekä asiointikieleen liittyvät muutokset" via YTJ "yritysmuotokohtaisella muutosilmoituksella".
// - PRH, Osakeyhtiön muutosilmoitus (päivitetty 02.06.2026): "Ilmoittaminen paperilomakkeilla ei ole mahdollista
//   1.1.2026 alkaen."; "Osoitteenmuutos, edunsaajailmoitus ja ajoissa ilmoitettu tilinpäätös ovat maksuttomia."
// - PRH, Yksityinen elinkeinonharjoittaja, paperilomakkeet (päivitetty 01.01.2026): "Yksityinen
//   elinkeinonharjoittaja tai hänen valtuuttamansa henkilö allekirjoittaa Y6-lomakkeen."; "Osoite- ja
//   yhteystietojen ilmoittaminen on maksutonta."; online filing is processed faster than paper.
// - PRH käsittelymaksut, Muutokset ja lopettamiset (päivitetty 09.03.2026, 1.1.2026 alkaen): osakeyhtiö
//   yhtiöjärjestyksen muutos 300 € (includes kotipaikan, toimialan and edustamistavan muutos); yksityinen
//   elinkeinonharjoittaja: "Muu muutos (esim. kotipaikan tai toimialan muutos…) 55,00"; osoite- ja
//   yhteystietomuutos maksuton. A toiminimi whose business moves to another municipality reports the kotipaikka
//   change in YTJ (55 €).
// - PRH, Yhtiöjärjestys (päivitetty 02.06.2026): "Yhtiökokous päättää yhtiöjärjestyksen muutoksesta.";
//   "Yhtiökokouksen pöytäkirjasta kopio tai ote yhden henkilön oikeaksi todistamana."; "Tee ilmoitus viivytyksettä."
// - Osakeyhtiölaki 624/2006 (Finlex) 2 luku 3 §: "Yhtiöjärjestyksessä on aina mainittava yhtiön: ... toiminimi;
//   kotipaikkana oleva Suomen kunta; sekä ..."
// - Arvonlisäverolaki 1501/1993 (Finlex) 209 e § 1 mom.: an invoice must show "myyjän ja ostajan nimi ja osoite".
// - YTJ (research only, not linked), Allekirjoittaminen YTJ-palvelussa (15.05.2026): signers are a board member or
//   chair, the managing director (change notices), the private trader, or a person authorised in the YTJ service;
//   holders of procuration cannot sign a trade register notification. Valtuutukset (17.08.2026): the authorisation
//   is given in the YTJ service, "You cannot grant the authorisations in the Suomi.fi e-Authorizations service."
// - Not claimed (not verified): when the registered address starts to appear in other authorities' systems, and the
//   exact registration date of a kotipaikka change.
// Updated for 2027 (verified 2026-12-24): PRH, "Muutoksia PRH:n maksuihin 1.1.2027 alkaen" (8.12.2026,
//   prh.fi/fi/tietoa_prhsta/uutislistaus/tiedotteet/2026/muutoksia-hintoihin-2027-8.12.2026.html): "Alla on luettelo maksuista, joihin
//   esitetään muutoksia" — in Kaupparekisteriasiat only two new services (ennakkotarkastus 5 000 €, palauttaminen 510 €), so 300 € / 55 € are
//   not proposed to change. The decree itself was not in Finlex on 2026-12-24; "Uudet hinnastot julkaistaan ... 1.1.2027".
const PRH = 'https://www.prh.fi';

const SRC = {
  contact: `${PRH}/fi/yrityksetjayhteisot/useinkysytyt/yhteystiedot.html`,
  bulletin: `${PRH}/fi/tietoa_prhsta/uutislistaus/tiedotteet/2026/yritys-osoite-ytj-palvelu-22.5.2026.html`,
  oyChanges: `${PRH}/fi/yrityksetjayhteisot/yrityksenmuutokset/osakeyhtion-muutosilmoitus_1.html`,
  articles: `${PRH}/fi/yrityksetjayhteisot/yrityksenmuutokset/osakeyhtion-muutosilmoitus_1/yhtiojarjestys.html`,
  traderPaper: `${PRH}/fi/yrityksetjayhteisot/yrityksenmuutokset/yksityisen-elinkeinonharjoittajan-muutosilmoitus/paperilomakkeet.html`,
  fees: `${PRH}/fi/hinnastot/kaupparekisterin-hinnastot/kaupparekisterin-kasittelymaksut/muutokset-ja-lopettamiset.html`,
  veroChanges: 'https://www.vero.fi/yritykset-ja-yhteisot/yritystoiminta/muutokset-toiminnassa/',
  oyl: 'https://www.finlex.fi/fi/lainsaadanto/2006/624',
  avl: 'https://www.finlex.fi/fi/lainsaadanto/1993/1501',
};

export const yrityksenOsoitteenMuutos: Guide = {
  slug: 'yrityksen-osoitteen-muutos',
  datePublished: '2026-12-14',
  dateModified: '2027-01-01',
  content: {
    ru: {
      title: 'У фирмы сменился адрес. Куда и как об этом сообщить?',
      description: 'Новый адрес фирмы: одно бесплатное уведомление в YTJ идёт и в PRH, и в Vero. Кто подписывает, бумага только для toiminimi, отдельно — Posti и банк.',
      lead: 'Новый почтовый или фактический адрес фирмы сообщают одним уведомлением в электронном сервисе YTJ — он общий у PRH (торговый реестр) и Налоговой администрации (Vero). Это бесплатно, изменение вступает в силу сразу, а в торговом реестре появляется в течение часа. Платным будет только перенос kotipaikka — муниципалитета, указанного в уставе.',
      body: [
        { t: 'h2', x: 'Одно уведомление — в PRH и Vero сразу' },
        { t: 'p', x: 'YTJ (Yritys- ja yhteisötietojärjestelmä) ведут вместе PRH и Vero, поэтому отдельно сообщать в налоговую не нужно. Войдите в YTJ с финским личным кодом через Suomi.fi (банковские коды или мобильный сертификат), введите Y-tunnus и выберите «Aloita osoite- ja yhteystietomuutos» — не «Aloita muutosilmoitus», это общее уведомление об изменениях. Проверьте по очереди почтовый адрес, фактический адрес и прочие контакты; то, что не меняется, отметьте «Ei muutosta». Затем подпишите и отправьте. Сервис работает только на финском и шведском.' },
        { t: 'p', x: 'Почтовый или фактический адрес обязателен, телефон, e-mail и сайт — по желанию. Все указанные данные публичны и видны в поиске YTJ. Изменение регистрируется автоматически; можно указать и более позднюю дату начала, например день переезда. Выписку из реестра PRH не присылает; если в YTJ указан e-mail фирмы, придёт письмо.' },
        { t: 'h2', x: 'Кто может подать' },
        { t: 'ul', items: [
          'Toiminimi: сам предприниматель или лицо, которое он уполномочил.',
          'Oy: член или председатель правления; уведомления об изменениях может подписать и генеральный директор (toimitusjohtaja).',
          'Бухгалтер или другой человек — только с полномочием, выданным в самом сервисе YTJ. Через Suomi.fi-valtuudet такое полномочие не выдаётся, а прокурист подписать уведомление в торговый реестр не может.',
        ] },
        { t: 'h2', x: 'Электронно или на бумаге' },
        { t: 'p', x: 'Для oy с 1.1.2026 бумажные формы больше не принимаются — только YTJ. Toiminimi ещё может подать бумажную форму Y6 (подписывает предприниматель или его уполномоченный), но электронное уведомление обрабатывается быстрее.' },
        { t: 'h2', x: 'Адрес — бесплатно, kotipaikka — нет' },
        { t: 'p', x: 'Смена адреса и контактов бесплатна для всех форм фирмы. Kotipaikka — другое: это муниципалитет Финляндии, который по закону (OYL 2:3 §) указан в уставе oy. Переезд в другой город kotipaikka сам по себе не меняет. Чтобы её сменить, общее собрание акционеров изменяет устав, а в YTJ подают изменение устава с копией или выпиской из протокола общего собрания, заверенной одним лицом; сбор PRH — 300 € (2026). Если деятельность toiminimi переносится в другой муниципалитет, предприниматель сообщает о смене kotipaikka в YTJ; сбор — 55 € (2026). На 2027 год PRH изменений этих сборов не предложило.' },
        { t: 'h2', x: 'Что обновить самому' },
        { t: 'ul', items: [
          'Шаблон счёта: в счёте должен быть адрес продавца (AVL 209 e §), поэтому со дня переезда выставляйте счета с новым адресом.',
          'Банк, оператор электронных счетов, договоры, сайт, бланки и подписи в почте.',
          'Posti: PRH прямо предупреждает, что адрес из торгового реестра в Posti не передаётся и наоборот — уведомление в Posti подаётся отдельно.',
        ] },
        { t: 'links', items: [
          { label: 'PRH: Osoite- ja yhteystiedot', href: SRC.contact },
          { label: 'PRH: Päivitä osoite- ja yhteystiedot YTJ-palvelussa (22.5.2026)', href: SRC.bulletin },
          { label: 'PRH: Osakeyhtiön muutosilmoitus', href: SRC.oyChanges },
          { label: 'PRH: Yhtiöjärjestyksen muutos', href: SRC.articles },
          { label: 'PRH: Yksityisen elinkeinonharjoittajan paperilomakkeet', href: SRC.traderPaper },
          { label: 'PRH: Käsittelymaksut, muutokset ja lopettamiset', href: SRC.fees },
          { label: 'Vero: Muutokset yrityksen toiminnassa', href: SRC.veroChanges },
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 2 luku 3 §', href: SRC.oyl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 209 e §', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, что и где сообщить при переезде фирмы — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Нужно ли отдельно сообщать новый адрес в Vero?', a: 'Нет. Уведомление в YTJ одно для PRH и Vero; выберите в YTJ «Aloita osoite- ja yhteystietomuutos».' },
        { q: 'Сколько стоит смена адреса фирмы?', a: 'Нисколько: смена адреса и контактов в торговом реестре бесплатна. Платная — смена kotipaikka: для oy это изменение устава за 300 €, для toiminimi — 55 € (сборы 2026 года).' },
        { q: 'Мы переехали в другой город. Меняется ли kotipaikka автоматически?', a: 'Нет. Kotipaikka oy записана в уставе; её меняют решением общего собрания и платным уведомлением об изменении устава. Новый адрес можно сообщить и без этого. Toiminimi, чья деятельность перенесена в другой муниципалитет, сообщает о смене kotipaikka в YTJ (55 € в 2026 году).' },
      ],
    },
    fi: {
      title: 'Yrityksen osoite muuttui. Mihin ja miten ilmoitan sen?',
      description: 'Yrityksen uusi osoite: yksi maksuton ilmoitus YTJ:ssä menee sekä PRH:lle että Verolle. Kuka allekirjoittaa, paperilomake vain toiminimelle, Posti erikseen.',
      lead: 'Yrityksen uusi posti- tai käyntiosoite ilmoitetaan yhdellä ilmoituksella YTJ-palvelussa, joka on PRH:n (kaupparekisteri) ja Verohallinnon yhteinen. Ilmoitus on maksuton, muutos on voimassa heti ja näkyy kaupparekisterissä tunnin kuluessa. Maksullinen on vain kotipaikan eli yhtiöjärjestykseen merkityn kunnan muutos.',
      body: [
        { t: 'h2', x: 'Yksi ilmoitus – PRH:lle ja Verolle kerralla' },
        { t: 'p', x: 'YTJ:tä (Yritys- ja yhteisötietojärjestelmä) ylläpitävät PRH ja Verohallinto yhdessä, joten Verolle ei tarvitse ilmoittaa erikseen. Kirjaudu YTJ-palveluun suomalaisella henkilötunnuksella ja Suomi.fi-tunnistuksella (pankkitunnukset tai mobiilivarmenne), anna Y-tunnus ja valitse «Aloita osoite- ja yhteystietomuutos» – ei «Aloita muutosilmoitus», joka on yleinen muutosilmoitus. Käy läpi postiosoite, käyntiosoite ja muut yhteystiedot; ne, jotka eivät muutu, merkitse «Ei muutosta». Hyväksy, allekirjoita ja lähetä.' },
        { t: 'p', x: 'Posti- tai käyntiosoite on pakollinen; puhelin, sähköposti ja verkkosivut ovat vapaaehtoisia. Kaikki tiedot ovat julkisia ja näkyvät YTJ:n yritys- ja yhteisöhaussa. Muutos rekisteröidään automaattisesti, ja voit valita myös myöhemmän alkupäivän, esimerkiksi muuttopäivän. PRH ei lähetä rekisteriotetta; jos YTJ:ssä on yrityksen sähköposti, saat viestin.' },
        { t: 'h2', x: 'Kuka voi ilmoittaa' },
        { t: 'ul', items: [
          'Toiminimi: yrittäjä itse tai hänen valtuuttamansa henkilö.',
          'Osakeyhtiö: hallituksen jäsen tai puheenjohtaja; muutosilmoituksen voi allekirjoittaa myös toimitusjohtaja.',
          'Kirjanpitäjä tai muu henkilö vain YTJ-palvelussa annetulla valtuutuksella. Suomi.fi-valtuuksilla sitä ei voi antaa, eikä prokuristi voi allekirjoittaa kaupparekisteri-ilmoitusta.',
        ] },
        { t: 'h2', x: 'Sähköisesti vai paperilla' },
        { t: 'p', x: 'Osakeyhtiö ei voi 1.1.2026 alkaen ilmoittaa paperilomakkeilla, vaan vain YTJ-palvelussa. Toiminimi voi vielä käyttää paperista Y6-lomaketta (allekirjoittaa yrittäjä tai hänen valtuuttamansa), mutta sähköinen ilmoitus käsitellään nopeammin.' },
        { t: 'h2', x: 'Osoite on maksuton, kotipaikka ei' },
        { t: 'p', x: 'Osoite- ja yhteystietojen muutos on maksuton kaikissa yritysmuodoissa. Kotipaikka on eri asia: se on Suomen kunta, joka osakeyhtiölain (2:3 §) mukaan on mainittava yhtiöjärjestyksessä. Muutto toiselle paikkakunnalle ei itsessään muuta kotipaikkaa. Sen muuttamiseksi yhtiökokous muuttaa yhtiöjärjestystä, ja YTJ:ssä tehdään yhtiöjärjestyksen muutos, liitteenä yhtiökokouksen pöytäkirjan kopio tai ote yhden henkilön oikeaksi todistamana; PRH:n käsittelymaksu on 300 € (2026). Jos toiminimen toiminta siirtyy toiseen kuntaan, yrittäjä ilmoittaa kotipaikan muutoksen YTJ:ssä; maksu on 55 € (2026). PRH ei ole esittänyt näihin maksuihin muutoksia vuodelle 2027.' },
        { t: 'h2', x: 'Päivitä itse myös nämä' },
        { t: 'ul', items: [
          'Laskupohja: laskussa on oltava myyjän osoite (AVL 209 e §), joten käytä muuttopäivästä alkaen laskuissa uutta osoitetta.',
          'Pankki, verkkolaskuoperaattori, sopimukset, verkkosivut, lomakkeet ja sähköpostin allekirjoitukset.',
          'Posti: PRH:n mukaan osoitteenmuutos ei välity kaupparekisteristä Postiin tai päinvastoin – Postiin tehdään erillinen ilmoitus.',
        ] },
        { t: 'links', items: [
          { label: 'PRH: Osoite- ja yhteystiedot', href: SRC.contact },
          { label: 'PRH: Päivitä osoite- ja yhteystiedot YTJ-palvelussa (22.5.2026)', href: SRC.bulletin },
          { label: 'PRH: Osakeyhtiön muutosilmoitus', href: SRC.oyChanges },
          { label: 'PRH: Yhtiöjärjestyksen muutos', href: SRC.articles },
          { label: 'PRH: Yksityisen elinkeinonharjoittajan paperilomakkeet', href: SRC.traderPaper },
          { label: 'PRH: Käsittelymaksut, muutokset ja lopettamiset', href: SRC.fees },
          { label: 'Vero: Muutokset yrityksen toiminnassa', href: SRC.veroChanges },
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 2 luku 3 §', href: SRC.oyl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 209 e §', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten mitä ja minne yrityksen muuton yhteydessä ilmoitetaan, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Pitääkö uusi osoite ilmoittaa Verolle erikseen?', a: 'Ei. YTJ-ilmoitus on yhteinen PRH:lle ja Verolle; valitse YTJ:ssä «Aloita osoite- ja yhteystietomuutos».' },
        { q: 'Paljonko yrityksen osoitteenmuutos maksaa?', a: 'Ei mitään: osoite- ja yhteystietojen muutos kaupparekisteriin on maksuton. Maksullinen on kotipaikan muutos – osakeyhtiöllä yhtiöjärjestyksen muutoksena 300 €, toiminimellä 55 € (vuoden 2026 maksut).' },
        { q: 'Muutimme toiselle paikkakunnalle. Muuttuuko kotipaikka itsestään?', a: 'Ei. Osakeyhtiön kotipaikka on yhtiöjärjestyksessä, ja se muutetaan yhtiökokouksen päätöksellä ja maksullisella yhtiöjärjestyksen muutosilmoituksella. Uuden osoitteen voi ilmoittaa ilman sitäkin. Toiminimi, jonka toiminta siirtyy toiseen kuntaan, ilmoittaa kotipaikan muutoksen YTJ:ssä (55 € vuonna 2026).' },
      ],
    },
    en: {
      title: 'My company’s address has changed. Where and how do I report it?',
      description: 'New company address in Finland: one free notice in YTJ reaches both PRH and Vero. Who signs, paper form only for sole traders, notify Posti separately.',
      lead: 'You report a company’s new postal or visiting address with a single notice in the YTJ online service, which the Finnish Patent and Registration Office (PRH, the trade register) and the Tax Administration (Vero) run together. It is free, takes effect at once and shows in the trade register within an hour. Only a change of registered domicile (kotipaikka), the municipality in the articles, is charged.',
      body: [
        { t: 'h2', x: 'One notice reaches PRH and Vero' },
        { t: 'p', x: 'YTJ (Yritys- ja yhteisötietojärjestelmä) is maintained jointly by PRH and Vero, so you do not notify the tax office separately. Log in to YTJ with a Finnish personal identity code and Suomi.fi identification (online banking codes or a mobile certificate), enter the Business ID and choose «Aloita osoite- ja yhteystietomuutos» — not «Aloita muutosilmoitus», which is the general change notice. Go through the postal address, visiting address and other contact details, marking unchanged items «Ei muutosta», then accept, sign and send. The service is in Finnish and Swedish only.' },
        { t: 'p', x: 'A postal or visiting address is mandatory; phone, email and website are optional. Everything you give is public in the YTJ company search. The change is registered automatically, and you can set a later start date, such as the moving day. PRH sends no register extract; if the company’s email is in YTJ, you get a message.' },
        { t: 'h2', x: 'Who can file' },
        { t: 'ul', items: [
          'Sole trader (toiminimi): the entrepreneur or a person they have authorised.',
          'Limited company (Oy): a board member or the chair; the managing director can also sign change notices.',
          'An accountant or anyone else only with an authorisation granted in the YTJ service itself. Suomi.fi e-Authorizations cannot be used for this, and a holder of procuration cannot sign a trade register notice.',
        ] },
        { t: 'h2', x: 'Online or on paper' },
        { t: 'p', x: 'Since 1 January 2026 a limited company can no longer file on paper — only in YTJ. A sole trader can still use paper form Y6 (signed by the entrepreneur or their authorised person), but an online notice is processed faster.' },
        { t: 'h2', x: 'The address is free, the domicile is not' },
        { t: 'p', x: 'Changing the address and contact details is free for every company form. The registered domicile is different: it is the Finnish municipality that the Limited Liability Companies Act (2:3 §) requires in the articles of association. Moving to another town does not change it by itself. To change it, the general meeting amends the articles and you file an articles amendment in YTJ with a copy or extract of the general meeting minutes certified by one person; the PRH fee is €300 (2026). A sole trader whose business moves to another municipality reports the change of domicile in YTJ; the fee is €55 (2026). PRH has not proposed any change to these fees for 2027.' },
        { t: 'h2', x: 'What to update yourself' },
        { t: 'ul', items: [
          'Invoice template: an invoice must show the seller’s address (VAT Act 209 e §), so use the new address on invoices from the moving date.',
          'Your bank, e-invoicing operator, contracts, website, forms and email signatures.',
          'Posti: PRH warns that an address change does not pass from the trade register to Posti or the other way round — file a separate notice with Posti.',
        ] },
        { t: 'links', items: [
          { label: 'PRH: Osoite- ja yhteystiedot', href: SRC.contact },
          { label: 'PRH: Päivitä osoite- ja yhteystiedot YTJ-palvelussa (22.5.2026)', href: SRC.bulletin },
          { label: 'PRH: Osakeyhtiön muutosilmoitus', href: SRC.oyChanges },
          { label: 'PRH: Yhtiöjärjestyksen muutos', href: SRC.articles },
          { label: 'PRH: Yksityisen elinkeinonharjoittajan paperilomakkeet', href: SRC.traderPaper },
          { label: 'PRH: Käsittelymaksut, muutokset ja lopettamiset', href: SRC.fees },
          { label: 'Vero: Muutokset yrityksen toiminnassa', href: SRC.veroChanges },
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 2 luku 3 §', href: SRC.oyl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 209 e §', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as what to report and where when the company moves, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'Do I have to report the new address to Vero separately?', a: 'No. The YTJ notice is shared by PRH and Vero; in YTJ choose «Aloita osoite- ja yhteystietomuutos».' },
        { q: 'How much does a company address change cost?', a: 'Nothing: changing the address and contact details in the trade register is free. A change of domicile is charged — €300 as an articles amendment for a limited company, €55 for a sole trader (2026 fees).' },
        { q: 'We moved to another town. Does our domicile change automatically?', a: 'No. A limited company’s domicile is in its articles and is changed by a general meeting decision and a charged articles amendment. You can report the new address without it. A sole trader whose business moves to another municipality reports the domicile change in YTJ (€55 in 2026).' },
      ],
    },
    et: {
      title: 'Ettevõtte aadress muutus. Kuhu ja kuidas sellest teatada?',
      description: 'Ettevõtte uus aadress Soomes: üks tasuta teade YTJ-s jõuab nii PRH-le kui ka Verole. Kes allkirjastab, paberivorm vaid FIE-le, Postile teatatakse eraldi.',
      lead: 'Ettevõtte uuest posti- või külastusaadressist teatatakse ühe teatega YTJ e-teenuses, mis on Soome patendi- ja registriameti (PRH, kaubandusregister) ja maksuameti (Vero) ühine. Teade on tasuta, muudatus kehtib kohe ja on kaubandusregistris nähtav tunni jooksul. Tasuline on ainult asukoha (kotipaikka) ehk põhikirjas märgitud omavalitsuse muutmine.',
      body: [
        { t: 'h2', x: 'Üks teade – PRH-le ja Verole korraga' },
        { t: 'p', x: 'YTJ-d (Yritys- ja yhteisötietojärjestelmä) peavad PRH ja Vero ühiselt, seega maksuametile eraldi teatama ei pea. Logi YTJ-sse sisse Soome isikukoodiga ja Suomi.fi tuvastusega (pangakoodid või mobiil-ID), sisesta Y-tunnus ja vali «Aloita osoite- ja yhteystietomuutos» – mitte «Aloita muutosilmoitus», mis on üldine muudatusteade. Käi läbi postiaadress, külastusaadress ja muud kontaktid; muutumata andmete juures vali «Ei muutosta». Seejärel kinnita, allkirjasta ja saada. Teenus on ainult soome ja rootsi keeles.' },
        { t: 'p', x: 'Posti- või külastusaadress on kohustuslik, telefon, e-post ja veebileht vabatahtlikud. Kõik andmed on avalikud ja nähtavad YTJ ettevõtete otsingus. Muudatus registreeritakse automaatselt; võid valida ka hilisema alguskuupäeva, näiteks kolimispäeva. Registriväljavõtet PRH ei saada; kui YTJ-s on ettevõtte e-post, tuleb teade.' },
        { t: 'h2', x: 'Kes võib teatada' },
        { t: 'ul', items: [
          'Füüsilisest isikust ettevõtja (toiminimi): ettevõtja ise või tema volitatud isik.',
          'Osaühing (Oy): juhatuse liige või esimees; muudatusteate võib allkirjastada ka tegevjuht (toimitusjohtaja).',
          'Raamatupidaja või muu isik ainult YTJ teenuses antud volitusega. Suomi.fi volituste kaudu seda anda ei saa ning prokurist ei saa kaubandusregistri teadet allkirjastada.',
        ] },
        { t: 'h2', x: 'Elektrooniliselt või paberil' },
        { t: 'p', x: 'Osaühing ei saa alates 1.1.2026 enam paberil teatada – ainult YTJ-s. FIE võib veel kasutada paberist vormi Y6 (allkirjastab ettevõtja või tema volitatud isik), kuid e-teade menetletakse kiiremini.' },
        { t: 'h2', x: 'Aadress on tasuta, asukoht mitte' },
        { t: 'p', x: 'Aadressi ja kontaktandmete muutmine on tasuta kõigil ettevõtlusvormidel. Asukoht on midagi muud: see on Soome omavalitsus, mis osaühinguseaduse (2:3 §) järgi on märgitud põhikirja. Kolimine teise linna seda iseenesest ei muuda. Muutmiseks muudab üldkoosolek põhikirja ja YTJ-s esitatakse põhikirja muudatus koos üldkoosoleku protokolli koopia või väljavõttega, mille õigsust on tõendanud üks isik; PRH menetlustasu on 300 € (2026). Kui FIE tegevus kolib teise omavalitsusse, teatab ettevõtja asukoha muutusest YTJ-s; tasu on 55 € (2026). PRH ei ole neile tasudele 2027. aastaks muudatusi esitanud.' },
        { t: 'h2', x: 'Mida ise uuendada' },
        { t: 'ul', items: [
          'Arve nõuded: arvel peab olema müüja aadress (käibemaksuseaduse AVL 209 e §), seega kasuta kolimispäevast alates arvetel uut aadressi.',
          'Pank, e-arvete operaator, lepingud, veebileht, blanketid ja e-kirja allkirjad.',
          'Posti: PRH hoiatab, et aadressimuudatus ei liigu kaubandusregistrist Postile ega vastupidi – Postile tuleb teha eraldi teade.',
        ] },
        { t: 'links', items: [
          { label: 'PRH: Osoite- ja yhteystiedot', href: SRC.contact },
          { label: 'PRH: Päivitä osoite- ja yhteystiedot YTJ-palvelussa (22.5.2026)', href: SRC.bulletin },
          { label: 'PRH: Osakeyhtiön muutosilmoitus', href: SRC.oyChanges },
          { label: 'PRH: Yhtiöjärjestyksen muutos', href: SRC.articles },
          { label: 'PRH: Yksityisen elinkeinonharjoittajan paperilomakkeet', href: SRC.traderPaper },
          { label: 'PRH: Käsittelymaksut, muutokset ja lopettamiset', href: SRC.fees },
          { label: 'Vero: Muutokset yrityksen toiminnassa', href: SRC.veroChanges },
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 2 luku 3 §', href: SRC.oyl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 209 e §', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks mida ja kuhu ettevõtte kolimisel teatada, kuuluvad teenuse sisse lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kas uuest aadressist tuleb Verole eraldi teatada?', a: 'Ei. YTJ teade on PRH-le ja Verole ühine; vali YTJ-s «Aloita osoite- ja yhteystietomuutos».' },
        { q: 'Kui palju maksab ettevõtte aadressi muutmine?', a: 'Mitte midagi: aadressi ja kontaktandmete muutmine kaubandusregistris on tasuta. Tasuline on asukoha muutmine – osaühingul põhikirja muudatusena 300 €, FIE-l 55 € (2026. aasta tasud).' },
        { q: 'Kolisime teise linna. Kas asukoht muutub ise?', a: 'Ei. Osaühingu asukoht on põhikirjas ja seda muudetakse üldkoosoleku otsuse ja tasulise põhikirja muudatuse teatega. Uue aadressi võib teatada ka ilma selleta. FIE, kelle tegevus kolib teise omavalitsusse, teatab asukoha muutusest YTJ-s (55 € 2026. aastal).' },
      ],
    },
    uk: {
      title: 'У фірми змінилася адреса. Куди і як про це повідомити?',
      description: 'Нова адреса фірми: одне безкоштовне повідомлення в YTJ іде і до PRH, і до Vero. Хто підписує, папір лише для toiminimi, окремо — Posti та банк.',
      lead: 'Нову поштову або фактичну адресу фірми повідомляють одним повідомленням в електронному сервісі YTJ — він спільний для PRH (торговий реєстр) і Податкової адміністрації (Vero). Це безкоштовно, зміна діє одразу, а в торговому реєстрі з’являється протягом години. Платною буде лише зміна kotipaikka — муніципалітету, вказаного в статуті.',
      body: [
        { t: 'h2', x: 'Одне повідомлення — до PRH і Vero одразу' },
        { t: 'p', x: 'YTJ (Yritys- ja yhteisötietojärjestelmä) ведуть разом PRH і Vero, тому окремо повідомляти податкову не потрібно. Увійдіть у YTJ з фінським особистим кодом через Suomi.fi (банківські коди або мобільний сертифікат), введіть Y-tunnus і виберіть «Aloita osoite- ja yhteystietomuutos» — не «Aloita muutosilmoitus», це загальне повідомлення про зміни. Перевірте по черзі поштову адресу, фактичну адресу та інші контакти; те, що не змінюється, позначте «Ei muutosta». Потім підпишіть і надішліть. Сервіс працює лише фінською та шведською.' },
        { t: 'p', x: 'Поштова або фактична адреса обов’язкова, телефон, e-mail і сайт — за бажанням. Усі вказані дані публічні й видні в пошуку YTJ. Зміна реєструється автоматично; можна вказати й пізнішу дату початку, наприклад день переїзду. Виписку з реєстру PRH не надсилає; якщо в YTJ вказано e-mail фірми, прийде лист.' },
        { t: 'h2', x: 'Хто може подати' },
        { t: 'ul', items: [
          'Toiminimi: сам підприємець або особа, яку він уповноважив.',
          'Oy: член або голова правління; повідомлення про зміни може підписати й генеральний директор (toimitusjohtaja).',
          'Бухгалтер чи інша людина — лише з повноваженням, наданим у самому сервісі YTJ. Через Suomi.fi-valtuudet таке повноваження не надається, а прокурист підписати повідомлення до торгового реєстру не може.',
        ] },
        { t: 'h2', x: 'Електронно чи на папері' },
        { t: 'p', x: 'Для oy з 1.1.2026 паперові форми більше не приймаються — лише YTJ. Toiminimi ще може подати паперову форму Y6 (підписує підприємець або його уповноважений), але електронне повідомлення обробляється швидше.' },
        { t: 'h2', x: 'Адреса — безкоштовно, kotipaikka — ні' },
        { t: 'p', x: 'Зміна адреси й контактів безкоштовна для всіх форм фірми. Kotipaikka — інше: це муніципалітет Фінляндії, який за законом (OYL 2:3 §) зазначено в статуті oy. Переїзд до іншого міста сам по собі kotipaikka не змінює. Щоб її змінити, загальні збори акціонерів змінюють статут, а в YTJ подають зміну статуту з копією або витягом із протоколу загальних зборів, засвідченими однією особою; збір PRH — 300 € (2026). Якщо справа toiminimi переїжджає до іншого муніципалітету, підприємець повідомляє про зміну kotipaikka в YTJ; збір — 55 € (2026). На 2027 рік PRH змін цих зборів не запропонувало.' },
        { t: 'h2', x: 'Що оновити самому' },
        { t: 'ul', items: [
          'Шаблон рахунку: у рахунку має бути адреса продавця (AVL 209 e §), тож від дня переїзду виставляйте рахунки з новою адресою.',
          'Банк, оператор електронних рахунків, договори, сайт, бланки й підписи в пошті.',
          'Posti: PRH прямо попереджає, що адреса з торгового реєстру до Posti не передається і навпаки — повідомлення до Posti подається окремо.',
        ] },
        { t: 'links', items: [
          { label: 'PRH: Osoite- ja yhteystiedot', href: SRC.contact },
          { label: 'PRH: Päivitä osoite- ja yhteystiedot YTJ-palvelussa (22.5.2026)', href: SRC.bulletin },
          { label: 'PRH: Osakeyhtiön muutosilmoitus', href: SRC.oyChanges },
          { label: 'PRH: Yhtiöjärjestyksen muutos', href: SRC.articles },
          { label: 'PRH: Yksityisen elinkeinonharjoittajan paperilomakkeet', href: SRC.traderPaper },
          { label: 'PRH: Käsittelymaksut, muutokset ja lopettamiset', href: SRC.fees },
          { label: 'Vero: Muutokset yrityksen toiminnassa', href: SRC.veroChanges },
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 2 luku 3 §', href: SRC.oyl },
          { label: 'Finlex: Arvonlisäverolaki 1501/1993, 209 e §', href: SRC.avl },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, що і куди повідомити під час переїзду фірми — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Чи треба окремо повідомляти нову адресу до Vero?', a: 'Ні. Повідомлення в YTJ одне для PRH і Vero; виберіть у YTJ «Aloita osoite- ja yhteystietomuutos».' },
        { q: 'Скільки коштує зміна адреси фірми?', a: 'Нічого: зміна адреси й контактів у торговому реєстрі безкоштовна. Платна — зміна kotipaikka: для oy це зміна статуту за 300 €, для toiminimi — 55 € (збори 2026 року).' },
        { q: 'Ми переїхали до іншого міста. Чи змінюється kotipaikka автоматично?', a: 'Ні. Kotipaikka oy записана в статуті; її змінюють рішенням загальних зборів і платним повідомленням про зміну статуту. Нову адресу можна повідомити й без цього. Toiminimi, чия справа переїхала до іншого муніципалітету, повідомляє про зміну kotipaikka в YTJ (55 € у 2026 році).' },
      ],
    },
  },
};
