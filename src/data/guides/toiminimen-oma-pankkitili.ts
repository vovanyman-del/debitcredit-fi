import type { Guide } from './types';

// Q&A page: "Does a sole trader (toiminimi) need a separate bank account, or can I use my personal account?"
// Facts verified 2026-12-24, verbatim:
// - Kirjanpitolaki 1336/1997 (Finlex) 1 luku 1 a § 1 mom.: "Luonnollinen henkilö, maatilatalouden ja kalastuksen
//   harjoittajaa lukuunottamatta, on kirjanpitovelvollinen harjoittamastaan liike- ja ammattitoiminnasta."
//   1 a § 2 mom.: "Liiketapahtumista tulee tehdä merkinnät siten, että kirjanpitovelvollinen voi jatkuvasti selvittää
//   ostovelkojen ja myyntisaamisten määrän ja kirjanpidosta voidaan saada tarvittavat tiedot verovelvollisuuden
//   täyttämiseksi. Sen estämättä, mitä tämän luvun 2 §:ssä säädetään, ammatin- ja liikkeenharjoittaja ei ole
//   velvollinen pitämään kahdenkertaista kirjanpitoa, mikäli ..." (size limits; not detailed on the page).
//   2 luku 1 § 1 mom.: "Kirjanpitovelvollisen on merkittävä kirjanpitoonsa liiketapahtumina menot, tulot,
//   rahoitustapahtumat sekä niiden oikaisu- ja siirtoerät."
//   2 luku 5 §: "Kirjauksen on perustuttava päivättyyn ja järjestelmällisesti numeroituun tai vastaavalla tavalla
//   yksilöityyn tositteeseen, joka todentaa liiketapahtuman. Liiketapahtuman, tositteen ja kirjauksen välisen
//   yhteyden tulee olla vaikeuksitta todettavissa."
//   No provision of the Act requires a separate bank account (searched the full text on Finlex).
// - Suomi.fi, Pankkitilin avaaminen yritykselle: "Yksityisenä elinkeinonharjoittajana pystyt käyttämään yrityksesi
//   rahoja melko vapaasti. Sinun kannattaa kuitenkin avata toiminimellesi oma, henkilökohtaisesta tilistäsi erillinen
//   pankkitili. Näin sinun on helpompi hahmottaa, mitkä maksut kuuluvat yksityiselämääsi ja mitkä yrityksesi
//   kirjanpitoon."; "Voit yleensä avata toiminimellesi joko tavallisen käyttötilin tai monipuolisemman yritystilin.";
//   "Pankeilla ei ole velvollisuutta avata yritykselle tiliä."; documents usually required: "korkeintaan kolme kuukautta
//   vanha kaupparekisteriote", "selvitys yrityksesi toiminnan laadusta", "arvio siitä, kuinka paljon ja kuinka suuria
//   maksuja yritykselläsi tulee olemaan", "henkilöllisyystodistuksesi".
// - Vero, syventävä ohje Tulolähdesiirrot, yksityiskäyttöönotot ja yksityissijoitukset luonnollisten henkilöiden ja
//   henkilöyhtiöiden verotuksessa (A83/200/2018, 25.11.2019 – toistaiseksi): 3.2.2 "Elinkeinonharjoittajan
//   yksityisliike (toiminimi) ei ole omistajastaan erillinen oikeushenkilö. Elinkeinonharjoittaja ei voi maksaa
//   itselleen palkkaa tai luontaisetuja, tehdä kauppoja tai solmia muita sopimuksia yrityksensä kanssa."; 3.2.1
//   "Elinkeinonharjoittaja voi sijoittaa elinkeinotoimintaansa yksityistalouteensa kuuluvia varoja."
// - Vero, Rahan nostot ja sijoitukset rahana (updated 6.8.2025): "Jos nostat rahaa yrityksesi tililtä, nosto on
//   yksityisotto. Älä merkitse sitä kirjanpitoon yrityksen kuluksi."
// - Vero, Veroilmoituksen täyttöohje – liikkeen- ja ammatinharjoittaja (updated 16.11.2026): with double-entry
//   bookkeeping report "Yksityisnostot tai -sijoitukset tilikauden aikana. Merkitse nostojen ja sijoitusten
//   erotus." and "kuinka paljon rahaa olet nostanut yrityksen tililtä omaan käyttöösi kalenterivuoden aikana" /
//   "kuinka paljon olet sijoittanut yrityksen tilille yhteensä"; "Jos oma pääoma on yksityisottojen vuoksi
//   negatiivinen ja yksityisottoja on jouduttu rahoittamaan vieraalla pääomalla, ... Tällaisesta lainasta
//   aiheutuneita korkoja ei voi vähentää elinkeinotoiminnan kuluna."
// - Osakeyhtiölaki 624/2006 (Finlex) 1 luku 2 §: "Osakeyhtiö on osakkeenomistajistaan erillinen oikeushenkilö, joka
//   syntyy rekisteröimisellä." "Osakkeenomistajat eivät vastaa henkilökohtaisesti yhtiön velvoitteista."
//   13 luku 1 §: "Yhtiön varoja voidaan jakaa osakkeenomistajille vain sen mukaan kuin tässä laissa säädetään";
//   "Muu liiketapahtuma, joka vähentää yhtiön varoja tai lisää sen velkoja ilman liiketaloudellista perustetta, on
//   laitonta varojenjakoa."
// - OYL 13:1 lists the forms of distribution (voitonjako etc.); salary and a loan are NOT distribution forms but
//   ordinary transactions, so the page no longer lists them as "the ways the law allows". OYL does not require an Oy
//   to have a bank account; "an Oy needs its own account" is our practical conclusion, worded as such.
// - Not used: bank terms on business use of a personal account (no source; removed 2026-12-24); any claim about how
//   Verohallinto audits treat mixed accounts. The KPL does not literally require business and private items to be
//   "separated"; the lead now says only what 2:1 § and 2:5 § require.
// - Worked example (own arithmetic): 125,50 € incl. VAT 25,5 % = 100,00 € + 25,50 € VAT.
const VERO = 'https://www.vero.fi';

const SRC = {
  kpl: 'https://www.finlex.fi/fi/lainsaadanto/1997/1336',
  oyl: 'https://www.finlex.fi/fi/lainsaadanto/2006/624',
  privateGuide: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/80791/tulol%C3%A4hdesiirrot-yksityisk%C3%A4ytt%C3%B6%C3%B6notot-ja-yksityissijoitukset-luonnollisten-henkil%C3%B6iden-ja-henkil%C3%B6yhti%C3%B6iden-verotuksessa/`,
  withdrawals: `${VERO}/yritykset-ja-yhteisot/verot-ja-maksut/liikkeen-tai-ammatinharjoittaja/veroilmoituksen-t%C3%A4ytt%C3%B6ohje/rahan-nostot-ja-sijoitukset-rahana/`,
  returnGuide: `${VERO}/yritykset-ja-yhteisot/verot-ja-maksut/liikkeen-tai-ammatinharjoittaja/veroilmoituksen-t%C3%A4ytt%C3%B6ohje/`,
  suomiAccount: 'https://www.suomi.fi/yritykselle/yrityksen-perustaminen/yritystoiminnan-kaynnistaminen-suomessa/opas/yrityksen-pankkitili/pankkitilin-avaaminen-yritykselle',
};

export const toiminimenOmaPankkitili: Guide = {
  slug: 'toiminimen-oma-pankkitili',
  datePublished: '2026-12-28',
  dateModified: '2026-12-28',
  content: {
    ru: {
      title: 'Нужен ли toiminimi отдельный банковский счёт, или можно пользоваться личным?',
      description: 'Отдельный счёт для toiminimi: что требует закон о бухучёте, как записать личные снятия и вложения (yksityisotto, yksityissijoitus) и чем отличается Oy.',
      lead: 'Закон не требует от toiminimi отдельного банковского счёта: закон о бухгалтерском учёте требует записывать расходы, доходы и финансовые операции бизнеса по датированным документам. Но Suomi.fi прямо советует открыть отдельный счёт — так проще понять, какие платежи относятся к бизнесу, а какие к личной жизни.',
      body: [
        { t: 'h2', x: 'Что требует закон — и чего не требует' },
        { t: 'p', x: 'Физическое лицо (кроме занятых сельским хозяйством и рыболовством) обязано вести бухгалтерию по своей предпринимательской и профессиональной деятельности (KPL 1:1 a §). В бухгалтерию записывают расходы, доходы и финансовые операции (KPL 2:1 §), каждая запись опирается на датированный и пронумерованный документ (tosite), а связь между операцией, документом и записью должна легко прослеживаться (KPL 2:5 §). Небольшой предприниматель в пределах установленных размеров может не вести двойную запись, но и тогда записи должны позволять в любой момент выяснить долги поставщикам и долги клиентов и дать данные для налогов. Требования об отдельном банковском счёте в законе о бухгалтерском учёте нет.' },
        { t: 'h2', x: 'Как записывают личные снятия и вложения' },
        { t: 'p', x: 'Toiminimi — не отдельное юридическое лицо: владелец не может платить себе зарплату или заключать договоры со своей фирмой. Поэтому деньги между бизнесом и личным хозяйством не «расход» и не «доход», а изменение собственного капитала:' },
        { t: 'ul', items: [
          'взяли деньги со счёта бизнеса себе — это личное снятие (yksityisotto), его не записывают в расходы фирмы;',
          'оплатили покупку для бизнеса со своего личного счёта или карты — это личное вложение (yksityissijoitus): расход фирмы записывают по чеку, а противоположной стороной служит вложение в собственный капитал;',
          'клиент заплатил по счёту фирмы на ваш личный счёт — это продажа фирмы, и её записывают так же, как если бы деньги пришли на счёт бизнеса, а сами деньги — как личное снятие.',
        ] },
        { t: 'p', x: 'Пример: краска для работы стоила 125,50 € с ALV 25,5 % и оплачена личной картой. Если фирма — плательщик ALV, в расходы идёт 100,00 €, к вычету 25,50 €, а на всю сумму — личное вложение. При двойной записи в налоговой декларации указывают разницу между снятиями и вложениями за финансовый год и отдельно — сколько денег снято со счёта бизнеса и вложено на него за календарный год.' },
        { t: 'h2', x: 'Почему отдельный счёт всё же стоит открыть' },
        { t: 'ul', items: [
          'Ясность: выписка по счёту бизнеса — это почти готовый список операций, а не смесь продуктов, аренды квартиры и счетов клиентов.',
          'Меньше работы бухгалтеру: каждую личную строку на общем счёте приходится разбирать отдельно, и это время.',
          'Проверка и запросы налоговой администрации (Vero): деловые поступления и расходы на отдельном счёте проще показать и объяснить.',
          'Открытие счёта: по Suomi.fi, для toiminimi обычно можно открыть обычный расчётный счёт или более функциональный счёт для бизнеса; банк обычно просит выписку из торгового реестра не старше трёх месяцев, описание деятельности, оценку объёма платежей и удостоверение личности. Обязанности открыть счёт фирме у банка нет, поэтому лучше начать заранее.',
        ] },
        { t: 'h2', x: 'Osakeyhtiö: деньги фирмы — не деньги владельца' },
        { t: 'p', x: 'Osakeyhtiö — отдельное от акционеров юридическое лицо (OYL 1:2 §). Распределять средства компании акционерам можно только способами, предусмотренными законом об акционерных обществах (например, дивиденды), а иная операция, которая уменьшает средства компании без делового основания, — незаконное распределение средств (OYL 13:1 §). Зарплата за работу или заём по договору — обычные сделки, и у них должно быть деловое основание. Поэтому на практике у Oy свой счёт, а «просто взять деньги себе», как в toiminimi, нельзя.' },
        { t: 'h2', x: 'Частые ошибки' },
        { t: 'ul', items: [
          'Записывать личные снятия в расходы фирмы — они не уменьшают прибыль.',
          'Оплачивать покупки для бизнеса с личной карты и не сохранять чек — без документа расход не записать.',
          'Не замечать, что деньги клиента пришли на личный счёт, — продажа и ALV пропадают из учёта.',
          'Переносить привычку toiminimi в Oy и снимать деньги компании без решения или договора.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1 luku 1 a §, 2 luku 1 ja 5 §', href: SRC.kpl },
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 1 luku 2 § ja 13 luku 1 §', href: SRC.oyl },
          { label: 'Vero: Rahan nostot ja sijoitukset rahana', href: SRC.withdrawals },
          { label: 'Vero: Veroilmoituksen täyttöohje – liikkeen- ja ammatinharjoittaja', href: SRC.returnGuide },
          { label: 'Vero: Tulolähdesiirrot, yksityiskäyttöönotot ja yksityissijoitukset', href: SRC.privateGuide },
          { label: 'Suomi.fi: Pankkitilin avaaminen yritykselle', href: SRC.suomiAccount },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, как записать покупку с личной карты или деньги клиента на личном счёте — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Обязан ли toiminimi иметь отдельный банковский счёт?', a: 'Нет, закон о бухгалтерском учёте этого не требует. Он требует записывать все деловые операции по документам. Suomi.fi советует всё же открыть отдельный счёт.' },
        { q: 'Я перевёл себе деньги со счёта фирмы. Это расход?', a: 'Нет. Это личное снятие (yksityisotto): оно не уменьшает прибыль, налог считается с прибыли бизнеса. Но проценты по займу, которым из-за снятий пришлось покрыть отрицательный собственный капитал, не вычитаются.' },
        { q: 'Можно ли у Oy пользоваться личным счётом владельца?', a: 'Не стоит: Oy — отдельное юридическое лицо, его деньги не принадлежат владельцу. Владелец получает их только как распределение по закону (например, дивиденды) или по сделке с деловым основанием, например зарплату за работу.' },
      ],
    },
    fi: {
      title: 'Pitääkö toiminimellä olla oma pankkitili, vai voinko käyttää henkilökohtaista tiliä?',
      description: 'Toiminimen oma pankkitili: mitä kirjanpitolaki vaatii, miten yksityisotot ja -sijoitukset kirjataan ja miksi osakeyhtiössä tilanne on toinen.',
      lead: 'Laki ei vaadi toiminimeltä erillistä pankkitiliä: kirjanpitolaki vaatii, että liiketoiminnan menot, tulot ja rahoitustapahtumat kirjataan päivättyjen tositteiden perusteella. Suomi.fi kuitenkin neuvoo avaamaan oman tilin, koska silloin on helpompi hahmottaa, mitkä maksut kuuluvat yritykselle ja mitkä yksityiselämään.',
      body: [
        { t: 'h2', x: 'Mitä laki vaatii – ja mitä ei' },
        { t: 'p', x: 'Luonnollinen henkilö on kirjanpitovelvollinen harjoittamastaan liike- ja ammattitoiminnasta (KPL 1:1 a §). Kirjanpitoon merkitään menot, tulot ja rahoitustapahtumat (KPL 2:1 §), jokaisen kirjauksen on perustuttava päivättyyn ja numeroituun tositteeseen, ja liiketapahtuman, tositteen ja kirjauksen yhteyden on oltava vaikeuksitta todettavissa (KPL 2:5 §). Pieni ammatin- tai liikkeenharjoittaja voi kokorajojen puitteissa jättää kahdenkertaisen kirjanpidon pitämättä, mutta silloinkin merkinnöistä on voitava jatkuvasti selvittää ostovelat ja myyntisaamiset ja saada verotukseen tarvittavat tiedot. Erillistä pankkitiliä kirjanpitolaki ei vaadi.' },
        { t: 'h2', x: 'Yksityisotot ja yksityissijoitukset kirjanpidossa' },
        { t: 'p', x: 'Toiminimi ei ole omistajastaan erillinen oikeushenkilö: yrittäjä ei voi maksaa itselleen palkkaa eikä tehdä sopimuksia yrityksensä kanssa. Rahan siirto yrityksen ja yksityistalouden välillä ei siksi ole kulu eikä tulo, vaan oman pääoman muutos:' },
        { t: 'ul', items: [
          'nostat rahaa yrityksen tililtä omaan käyttöön – kyse on yksityisotosta, jota ei merkitä yrityksen kuluksi;',
          'maksat yrityksen hankinnan omalta tililtä tai kortilta – kyse on yksityissijoituksesta: kulu kirjataan kuitin perusteella ja vastapuolena on sijoitus omaan pääomaan;',
          'asiakas maksaa yrityksen laskun henkilökohtaiselle tilillesi – myynti kirjataan kuten tilille tullut suoritus, ja itse raha yksityisottona.',
        ] },
        { t: 'p', x: 'Esimerkki: työssä käytetty maali maksoi 125,50 € (alv 25,5 %), ja se maksettiin omalla kortilla. Jos yritys on arvonlisäverovelvollinen, kuluksi kirjataan 100,00 €, vähennettäväksi veroksi 25,50 € ja koko summa yksityissijoitukseksi. Kahdenkertaisessa kirjanpidossa veroilmoitukseen merkitään tilikauden yksityisnostojen ja -sijoitusten erotus sekä erikseen kalenterivuoden aikana yrityksen tililtä nostettu ja sille sijoitettu raha.' },
        { t: 'h2', x: 'Miksi oma tili silti kannattaa' },
        { t: 'ul', items: [
          'Selkeys: yritystilin tiliote on lähes valmis luettelo liiketapahtumista, ei sekoitus ruokaostoksia, asunnon vuokraa ja asiakkaiden suorituksia.',
          'Vähemmän työtä kirjanpitäjälle: jokainen yhteisen tilin yksityinen rivi on käytävä läpi erikseen, ja se vie aikaa.',
          'Verohallinnon tarkastukset ja selvityspyynnöt: omalla tilillä olevat yrityksen tulot ja menot on helpompi osoittaa ja selittää.',
          'Tilin avaaminen: Suomi.fi:n mukaan toiminimelle voi yleensä avata tavallisen käyttötilin tai monipuolisemman yritystilin, ja pankki pyytää yleensä enintään kolme kuukautta vanhan kaupparekisteriotteen, selvityksen toiminnasta, arvion maksuliikenteestä ja henkilöllisyystodistuksen. Pankilla ei ole velvollisuutta avata yritykselle tiliä, joten tili kannattaa hakea ajoissa.',
        ] },
        { t: 'h2', x: 'Osakeyhtiö: yhtiön rahat eivät ole omistajan' },
        { t: 'p', x: 'Osakeyhtiö on osakkeenomistajistaan erillinen oikeushenkilö (OYL 1:2 §). Yhtiön varoja voidaan jakaa osakkeenomistajille vain osakeyhtiölain mukaan, ja muu liiketapahtuma, joka vähentää yhtiön varoja ilman liiketaloudellista perustetta, on laitonta varojenjakoa (OYL 13:1 §). Varojenjakoa on esimerkiksi osinko; palkka tehdystä työstä tai sopimukseen perustuva laina ovat tavallisia liiketapahtumia, joilla on oltava liiketaloudellinen peruste. Siksi osakeyhtiöllä on käytännössä oma tili, eikä rahaa voi ”vain nostaa” kuten toiminimessä.' },
        { t: 'h2', x: 'Yleiset virheet' },
        { t: 'ul', items: [
          'Yksityisotot kirjataan yrityksen kuluiksi – ne eivät pienennä tulosta.',
          'Yrityksen hankinta maksetaan omalla kortilla eikä kuittia säilytetä – ilman tositetta kulua ei voi kirjata.',
          'Henkilökohtaiselle tilille tullut asiakkaan maksu jää huomaamatta – myynti ja arvonlisävero puuttuvat kirjanpidosta.',
          'Toiminimen tapa siirretään osakeyhtiöön ja yhtiön rahaa nostetaan ilman päätöstä tai sopimusta.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1 luku 1 a §, 2 luku 1 ja 5 §', href: SRC.kpl },
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 1 luku 2 § ja 13 luku 1 §', href: SRC.oyl },
          { label: 'Vero: Rahan nostot ja sijoitukset rahana', href: SRC.withdrawals },
          { label: 'Vero: Veroilmoituksen täyttöohje – liikkeen- ja ammatinharjoittaja', href: SRC.returnGuide },
          { label: 'Vero: Tulolähdesiirrot, yksityiskäyttöönotot ja yksityissijoitukset', href: SRC.privateGuide },
          { label: 'Suomi.fi: Pankkitilin avaaminen yritykselle', href: SRC.suomiAccount },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten miten omalla kortilla maksettu hankinta tai henkilökohtaiselle tilille tullut asiakkaan maksu kirjataan, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Onko toiminimellä pakko olla oma pankkitili?', a: 'Ei. Kirjanpitolaki ei vaadi erillistä tiliä, vaan että kaikki liiketapahtumat kirjataan tositteiden perusteella. Suomi.fi kuitenkin suosittelee omaa tiliä.' },
        { q: 'Siirsin rahaa yrityksen tililtä itselleni. Onko se kulu?', a: 'Ei. Se on yksityisotto: se ei pienennä tulosta, vaan vero lasketaan yrityksen tuloksesta. Jos yksityisotot tekevät omasta pääomasta negatiivisen ja niitä rahoitetaan lainalla, sen korkoja ei voi vähentää.' },
        { q: 'Voiko osakeyhtiö käyttää omistajan henkilökohtaista tiliä?', a: 'Ei kannata: osakeyhtiö on erillinen oikeushenkilö, eivätkä sen rahat ole omistajan. Omistaja saa niitä vain lain mukaisena varojenjakona, kuten osinkona, tai liiketapahtumana, jolla on liiketaloudellinen peruste, kuten palkkana työstä.' },
      ],
    },
    en: {
      title: 'Does a sole trader (toiminimi) need a separate bank account, or can I use my personal one?',
      description: 'Separate bank account for a Finnish sole trader: what the Accounting Act requires, how private withdrawals and deposits are booked, and how an Oy differs.',
      lead: 'The law does not require a sole trader to have a separate bank account: the Accounting Act requires the business’s expenses, income and financing transactions to be recorded on the basis of dated vouchers. Suomi.fi nevertheless advises opening a separate account, because it makes it easier to see which payments belong to the business and which to your private life.',
      body: [
        { t: 'h2', x: 'What the law requires – and what it does not' },
        { t: 'p', x: 'A natural person must keep accounts of their business and professional activity (KPL 1:1 a §). Expenses, income and financing transactions are recorded (KPL 2:1 §), each entry must be based on a dated and numbered voucher, and the link between the transaction, the voucher and the entry must be easy to trace (KPL 2:5 §). A small trader within the size limits may skip double-entry bookkeeping, but the records must still show trade payables and receivables at any time and give the information needed for taxation. The Accounting Act does not require a separate bank account.' },
        { t: 'h2', x: 'How private withdrawals and deposits are booked' },
        { t: 'p', x: 'A toiminimi is not a legal person separate from its owner: you cannot pay yourself a salary or make contracts with your own business. Money moving between the business and your household is therefore neither an expense nor income, but a change in equity:' },
        { t: 'ul', items: [
          'you take money from the business account for yourself – a private withdrawal (yksityisotto), not a business expense;',
          'you pay a business purchase from your personal account or card – a private deposit (yksityissijoitus): the expense is booked from the receipt and the other side is a deposit into equity;',
          'a customer pays a business invoice into your personal account – the sale is booked as if the payment had reached the business account, and the money itself as a private withdrawal.',
        ] },
        { t: 'p', x: 'Example: paint used for a job cost €125.50 including 25.5 % VAT and was paid with your own card. If the business is VAT-registered, €100.00 is booked as an expense, €25.50 as deductible VAT and the full amount as a private deposit. With double-entry bookkeeping, the tax return shows the difference between private withdrawals and deposits for the financial year, and separately how much money was taken from and put into the business account during the calendar year.' },
        { t: 'h2', x: 'Why a separate account is still worth it' },
        { t: 'ul', items: [
          'Clarity: the business account statement is almost a ready list of business transactions, not a mix of groceries, home rent and customer payments.',
          'Less work for your accountant: every private line on a shared account has to be sorted out separately, and that takes time.',
          'Tax audits and requests from the Finnish Tax Administration (Vero): business income and expenses on their own account are easier to show and explain.',
          'Opening the account: according to Suomi.fi, a toiminimi can usually open either an ordinary current account or a fuller business account, and the bank usually asks for a trade register extract no older than three months, a description of the business, an estimate of its payments and your ID. A bank is not obliged to open an account for a business, so apply in good time.',
        ] },
        { t: 'h2', x: 'Limited company (Oy): company money is not the owner\'s' },
        { t: 'p', x: 'A limited company is a legal person separate from its shareholders (OYL 1:2 §). Company funds may be distributed to shareholders only as the Limited Liability Companies Act provides, and any other transaction that reduces the company\'s assets without a business reason is an unlawful distribution of funds (OYL 13:1 §). A dividend is one such distribution; pay for work done or a loan under an agreement are ordinary transactions that need a business reason. In practice an Oy therefore has its own account, and you cannot simply withdraw money as in a toiminimi.' },
        { t: 'h2', x: 'Common mistakes' },
        { t: 'ul', items: [
          'Booking private withdrawals as business expenses – they do not reduce the profit.',
          'Paying business purchases with a personal card and not keeping the receipt – without a voucher the expense cannot be booked.',
          'Missing a customer payment that landed in your personal account – the sale and the VAT go missing from the books.',
          'Carrying the toiminimi habit into an Oy and taking company money without a decision or agreement.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Accounting Act 1336/1997, chapter 1 section 1 a, chapter 2 sections 1 and 5 (Finnish)', href: SRC.kpl },
          { label: 'Finlex: Limited Liability Companies Act 624/2006, 1:2 and 13:1 (Finnish)', href: SRC.oyl },
          { label: 'Vero: Rahan nostot ja sijoitukset rahana (Finnish)', href: SRC.withdrawals },
          { label: 'Vero: Veroilmoituksen täyttöohje – liikkeen- ja ammatinharjoittaja (Finnish)', href: SRC.returnGuide },
          { label: 'Vero: Tulolähdesiirrot, yksityiskäyttöönotot ja yksityissijoitukset (Finnish)', href: SRC.privateGuide },
          { label: 'Suomi.fi: Pankkitilin avaaminen yritykselle (Finnish)', href: SRC.suomiAccount },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'For Debit Credit clients, usual accounting and tax questions – such as how to book a purchase paid with a personal card or a customer payment received on a personal account – are included in the service at no extra cost; our accountant works in Finnish and Russian. Assignments that need separate research are charged as extra work.' },
      ],
      faq: [
        { q: 'Must a sole trader have a separate bank account?', a: 'No. The Accounting Act does not require one; it requires every business transaction to be recorded on the basis of a voucher. Suomi.fi still recommends a separate account.' },
        { q: 'I moved money from the business account to myself. Is it an expense?', a: 'No. It is a private withdrawal (yksityisotto): it does not reduce the profit, and tax is calculated on the business profit. But if withdrawals make equity negative and are financed with a loan, that loan’s interest is not deductible.' },
        { q: 'Can a limited company use the owner\'s personal account?', a: 'It should not: an Oy is a separate legal person and its money does not belong to the owner. The owner receives it only as a lawful distribution, such as a dividend, or through a transaction with a business reason, such as pay for work.' },
      ],
    },
    et: {
      title: 'Kas toiminimil peab olema eraldi pangakonto või võin kasutada isiklikku kontot?',
      description: 'Eraldi pangakonto Soome FIE-le (toiminimi): mida nõuab raamatupidamisseadus, kuidas kirjendada eraväljavõtted ja -sissemaksed ning miks osaühingus on teisiti.',
      lead: 'Seadus ei nõua toiminimilt eraldi pangakontot: raamatupidamisseadus nõuab, et ettevõtte kulud, tulud ja finantstehingud kirjendataks dateeritud dokumentide alusel. Suomi.fi soovitab siiski avada eraldi konto, sest siis on lihtsam aru saada, millised maksed kuuluvad ettevõttele ja millised eraellu.',
      body: [
        { t: 'h2', x: 'Mida seadus nõuab – ja mida mitte' },
        { t: 'p', x: 'Füüsiline isik on raamatupidamiskohustuslane oma äri- ja kutsetegevuse osas (KPL 1:1 a §). Raamatupidamisse kantakse kulud, tulud ja finantstehingud (KPL 2:1 §), iga kirje peab põhinema dateeritud ja nummerdatud dokumendil ning tehingu, dokumendi ja kirje seos peab olema hõlpsasti tuvastatav (KPL 2:5 §). Väike ettevõtja võib suuruspiiride piires jätta kahekordse raamatupidamise pidamata, kuid ka siis peab kirjetest saama igal ajal teada võlad tarnijatele ja nõuded klientidele ning maksustamiseks vajalikud andmed. Eraldi pangakontot raamatupidamisseadus ei nõua.' },
        { t: 'h2', x: 'Kuidas kirjendada eraväljavõtted ja -sissemaksed' },
        { t: 'p', x: 'Toiminimi ei ole omanikust eraldi juriidiline isik: endale palka maksta ega oma ettevõttega lepinguid sõlmida ei saa. Raha liikumine ettevõtte ja eraelu vahel ei ole seega kulu ega tulu, vaid omakapitali muutus:' },
        { t: 'ul', items: [
          'võtad ettevõtte kontolt raha endale – see on eraväljavõte (yksityisotto), mitte ettevõtte kulu;',
          'maksad ettevõtte ostu isiklikult kontolt või kaardilt – see on erasissemakse (yksityissijoitus): kulu kirjendatakse tšeki alusel ja vastaspooleks on sissemakse omakapitali;',
          'klient maksab ettevõtte arve sinu isiklikule kontole – müük kirjendatakse nii, nagu raha oleks tulnud ettevõtte kontole, ja raha ise eraväljavõttena.',
        ] },
        { t: 'p', x: 'Näide: töös kasutatud värv maksis 125,50 € koos käibemaksuga 25,5 % ja see maksti oma kaardiga. Kui ettevõte on käibemaksukohustuslane, kirjendatakse kuluks 100,00 €, mahaarvatavaks käibemaksuks 25,50 € ja kogu summa erasissemakseks. Kahekordse raamatupidamise korral märgitakse tuludeklaratsioonile majandusaasta eraväljavõtete ja -sissemaksete vahe ning eraldi kalendriaasta jooksul ettevõtte kontolt võetud ja sinna pandud raha.' },
        { t: 'h2', x: 'Miks eraldi konto siiski tasub' },
        { t: 'ul', items: [
          'Selgus: ettevõtte konto väljavõte on peaaegu valmis äritehingute nimekiri, mitte segu toidupoest, korteri üürist ja klientide maksetest.',
          'Vähem tööd raamatupidajale: ühise konto iga isiklik rida tuleb eraldi läbi vaadata ja see võtab aega.',
          'Soome maksuameti (Vero) kontrollid ja päringud: eraldi kontol olevaid ettevõtte tulusid ja kulusid on lihtsam näidata ja selgitada.',
          'Konto avamine: Suomi.fi järgi saab toiminimile tavaliselt avada kas tavalise arvelduskonto või mitmekülgsema ettevõttekonto ning pank küsib tavaliselt kuni kolm kuud vana äriregistri väljavõtet, tegevuse kirjeldust, maksete mahu hinnangut ja isikut tõendavat dokumenti. Pangal ei ole kohustust ettevõttele kontot avada, nii et taotle seda aegsasti.',
        ] },
        { t: 'h2', x: 'Osaühing (Oy): ettevõtte raha ei ole omaniku raha' },
        { t: 'p', x: 'Osaühing on aktsionäridest eraldi juriidiline isik (OYL 1:2 §). Ühingu vara võib aktsionäridele jaotada ainult osaühinguseaduse kohaselt ning muu tehing, mis vähendab ühingu vara ilma ärilise põhjuseta, on ebaseaduslik vara jaotamine (OYL 13:1 §). Vara jaotamine on näiteks dividend; töötasu tehtud töö eest või lepingu alusel laen on tavalised tehingud, millel peab olema äriline põhjus. Seetõttu on Oy-l praktikas oma konto ning raha ei saa lihtsalt välja võtta nagu toiminimis.' },
        { t: 'h2', x: 'Sagedased vead' },
        { t: 'ul', items: [
          'Eraväljavõtete kirjendamine ettevõtte kuludeks – need ei vähenda kasumit.',
          'Ettevõtte ostude maksmine isikliku kaardiga ilma tšekki säilitamata – dokumendita ei saa kulu kirjendada.',
          'Isiklikule kontole laekunud kliendimakse jääb märkamata – müük ja käibemaks puuduvad raamatupidamisest.',
          'Toiminimi harjumuse viimine osaühingusse ja ühingu raha võtmine ilma otsuse või lepinguta.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1 luku 1 a §, 2 luku 1 ja 5 §', href: SRC.kpl },
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 1 luku 2 § ja 13 luku 1 §', href: SRC.oyl },
          { label: 'Vero: Rahan nostot ja sijoitukset rahana', href: SRC.withdrawals },
          { label: 'Vero: Veroilmoituksen täyttöohje – liikkeen- ja ammatinharjoittaja', href: SRC.returnGuide },
          { label: 'Vero: Tulolähdesiirrot, yksityiskäyttöönotot ja yksityissijoitukset', href: SRC.privateGuide },
          { label: 'Suomi.fi: Pankkitilin avaaminen yritykselle', href: SRC.suomiAccount },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks kuidas kirjendada isikliku kaardiga makstud ost või isiklikule kontole laekunud kliendimakse, kuuluvad teenuse sisse lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kas toiminimil peab olema eraldi pangakonto?', a: 'Ei. Raamatupidamisseadus seda ei nõua; see nõuab, et kõik äritehingud kirjendataks dokumentide alusel. Suomi.fi soovitab siiski eraldi kontot.' },
        { q: 'Kandsin ettevõtte kontolt raha endale. Kas see on kulu?', a: 'Ei. See on eraväljavõte (yksityisotto): see ei vähenda kasumit ja maks arvutatakse ettevõtte kasumilt. Kui eraväljavõtted muudavad omakapitali negatiivseks ja neid rahastatakse laenuga, ei saa selle laenu intresse maha arvata.' },
        { q: 'Kas osaühing võib kasutada omaniku isiklikku kontot?', a: 'Ei tasu: Oy on eraldi juriidiline isik ja tema raha ei kuulu omanikule. Omanik saab seda ainult seadusliku vara jaotamisena, näiteks dividendina, või ärilise põhjusega tehingu kaudu, näiteks töötasuna.' },
      ],
    },
    uk: {
      title: 'Чи потрібен toiminimi окремий банківський рахунок, чи можна користуватися особистим?',
      description: 'Окремий рахунок для toiminimi: що вимагає закон про бухоблік, як записати особисті зняття та вкладення (yksityisotto, yksityissijoitus) і чим відрізняється Oy.',
      lead: 'Закон не вимагає від toiminimi окремого банківського рахунку: закон про бухгалтерський облік вимагає записувати витрати, доходи й фінансові операції бізнесу за датованими документами. Але Suomi.fi прямо радить відкрити окремий рахунок — так простіше зрозуміти, які платежі стосуються бізнесу, а які особистого життя.',
      body: [
        { t: 'h2', x: 'Що вимагає закон — і чого не вимагає' },
        { t: 'p', x: 'Фізична особа (крім тих, хто займається сільським господарством і рибальством) зобов’язана вести облік своєї підприємницької та професійної діяльності (KPL 1:1 a §). В облік записують витрати, доходи й фінансові операції (KPL 2:1 §), кожен запис ґрунтується на датованому й пронумерованому документі (tosite), а зв’язок між операцією, документом і записом має легко простежуватися (KPL 2:5 §). Невеликий підприємець у встановлених межах розміру може не вести подвійного запису, але й тоді записи мають у будь-який момент показувати борги постачальникам і борги клієнтів та давати дані для податків. Вимоги про окремий банківський рахунок у законі про бухгалтерський облік немає.' },
        { t: 'h2', x: 'Як записують особисті зняття та вкладення' },
        { t: 'p', x: 'Toiminimi — не окрема юридична особа: власник не може платити собі зарплату чи укладати договори зі своєю фірмою. Тому гроші між бізнесом і особистим господарством — не «витрата» і не «дохід», а зміна власного капіталу:' },
        { t: 'ul', items: [
          'взяли гроші з рахунку бізнесу собі — це особисте зняття (yksityisotto), його не записують у витрати фірми;',
          'оплатили покупку для бізнесу з особистого рахунку чи картки — це особисте вкладення (yksityissijoitus): витрату фірми записують за чеком, а протилежною стороною є вкладення у власний капітал;',
          'клієнт сплатив рахунок фірми на ваш особистий рахунок — це продаж фірми, його записують так само, як якби гроші надійшли на рахунок бізнесу, а самі гроші — як особисте зняття.',
        ] },
        { t: 'p', x: 'Приклад: фарба для роботи коштувала 125,50 € з ALV 25,5 % і оплачена особистою карткою. Якщо фірма — платник ALV, у витрати йде 100,00 €, до відрахування 25,50 €, а на всю суму — особисте вкладення. При подвійному записі в податковій декларації вказують різницю між зняттями й вкладеннями за фінансовий рік і окремо — скільки грошей знято з рахунку бізнесу та вкладено на нього за календарний рік.' },
        { t: 'h2', x: 'Чому окремий рахунок усе ж варто відкрити' },
        { t: 'ul', items: [
          'Ясність: виписка з рахунку бізнесу — це майже готовий перелік операцій, а не суміш продуктів, оренди квартири й платежів клієнтів.',
          'Менше роботи бухгалтеру: кожен особистий рядок на спільному рахунку доводиться розбирати окремо, і це час.',
          'Перевірки й запити Податкової адміністрації (Vero): ділові надходження й витрати на окремому рахунку простіше показати й пояснити.',
          'Відкриття рахунку: за Suomi.fi, для toiminimi зазвичай можна відкрити звичайний поточний рахунок або функціональніший рахунок для бізнесу; банк зазвичай просить виписку з торговельного реєстру не старшу за три місяці, опис діяльності, оцінку обсягу платежів і посвідчення особи. Обов’язку відкрити рахунок фірмі банк не має, тож краще почати заздалегідь.',
        ] },
        { t: 'h2', x: 'Osakeyhtiö: гроші фірми — не гроші власника' },
        { t: 'p', x: 'Osakeyhtiö — окрема від акціонерів юридична особа (OYL 1:2 §). Розподіляти кошти компанії акціонерам можна лише способами, передбаченими законом про акціонерні товариства (наприклад, дивіденди), а інша операція, що зменшує кошти компанії без ділової підстави, — незаконний розподіл коштів (OYL 13:1 §). Зарплата за роботу або позика за договором — звичайні операції, і вони мають мати ділову підставу. Тому на практиці Oy має свій рахунок, а «просто взяти гроші собі», як у toiminimi, не можна.' },
        { t: 'h2', x: 'Часті помилки' },
        { t: 'ul', items: [
          'Записувати особисті зняття у витрати фірми — вони не зменшують прибуток.',
          'Оплачувати покупки для бізнесу особистою карткою й не зберігати чек — без документа витрату не записати.',
          'Не помітити, що гроші клієнта надійшли на особистий рахунок, — продаж і ALV зникають з обліку.',
          'Переносити звичку toiminimi в Oy і знімати гроші компанії без рішення чи договору.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1 luku 1 a §, 2 luku 1 ja 5 §', href: SRC.kpl },
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 1 luku 2 § ja 13 luku 1 §', href: SRC.oyl },
          { label: 'Vero: Rahan nostot ja sijoitukset rahana', href: SRC.withdrawals },
          { label: 'Vero: Veroilmoituksen täyttöohje – liikkeen- ja ammatinharjoittaja', href: SRC.returnGuide },
          { label: 'Vero: Tulolähdesiirrot, yksityiskäyttöönotot ja yksityissijoitukset', href: SRC.privateGuide },
          { label: 'Suomi.fi: Pankkitilin avaaminen yritykselle', href: SRC.suomiAccount },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, як записати покупку з особистої картки чи гроші клієнта на особистому рахунку — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Чи зобов’язаний toiminimi мати окремий банківський рахунок?', a: 'Ні, закон про бухгалтерський облік цього не вимагає. Він вимагає записувати всі ділові операції за документами. Suomi.fi радить усе ж відкрити окремий рахунок.' },
        { q: 'Я переказав собі гроші з рахунку фірми. Це витрата?', a: 'Ні. Це особисте зняття (yksityisotto): воно не зменшує прибуток, податок рахують із прибутку бізнесу. Але відсотки за позикою, якою через зняття довелося покрити від’ємний власний капітал, не віднімаються.' },
        { q: 'Чи може Oy користуватися особистим рахунком власника?', a: 'Не варто: Oy — окрема юридична особа, її гроші не належать власнику. Власник отримує їх лише як розподіл за законом (наприклад, дивіденди) або через операцію з діловою підставою, наприклад зарплату за роботу.' },
      ],
    },
  },
};
