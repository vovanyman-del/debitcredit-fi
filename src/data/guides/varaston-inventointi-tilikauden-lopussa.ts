import type { Guide } from './types';

// Q&A page: "Does a small business have to count its inventory at the end of the financial year, and how is the
// inventory value booked?" Facts verified 2026-12-21, verbatim:
// - Kirjanpitolaki 1336/1997 (Finlex) 4 luku 4 § 2 mom.: "Vaihto-omaisuutta ovat sellaisinaan tai jalostettuina
//   luovutettaviksi tai kulutettaviksi tarkoitetut hyödykkeet."
// - KPL 4 luku 5 § 1 mom.: "Hankintamenoon luetaan hyödykkeen hankinnasta ja valmistuksesta aiheutuneet välittömät
//   menot."; 4 mom.: "Jollei kirjanpitovelvollinen muuta näytä, vaihto-omaisuuteen kuuluvien samanlajisten
//   hyödykkeiden hankintameno määritetään olettaen, että hyödykkeet on luovutettu siinä järjestyksessä kuin ne on
//   hankittu, tai että luovutusjärjestys on ollut hankintajärjestykselle päinvastainen. Tällaisten hyödykkeiden
//   hankintamenoksi saadaan merkitä myös toteutuneiden hankintamenojen keskiarvo, joka on painotettu vastaavilla
//   hankintamäärillä, tai muulla yleisesti käytössä olevalla hyvän kirjanpitotavan mukaisella menettelytavalla
//   laskettu arvo."
// - KPL 5 luku 6 § 1 mom.: "Tilikauden päättyessä jäljellä olevan vaihto-omaisuuden hankintameno aktivoidaan. Jos
//   vaihto-omaisuuden todennäköinen hankintameno tai luovutushinta on tilikauden päättyessä hankintamenoa pienempi,
//   on erotus kuitenkin kirjattava kuluksi."; 3 mom.: "Vaihto-omaisuuden aineisiin tai tarvikkeisiin kuuluvat
//   samanlajiset ja hankintamenoltaan vähäiset hyödykkeet, joita kirjanpitovelvollinen hankkii jatkuvasti siten, että
//   niiden määrän ja yhteenlaskettujen hankintamenojen muutokset ovat vähäisiä, saadaan merkitä taseeseen samaan
//   rahamäärään tilikaudesta toiseen."
// - KPL 3 luku 1 § 1 mom.: "Tilikaudelta on laadittava tilinpäätös"; 3 luku 13 §: "Tilinpäätöstä varmentamaan on
//   laadittava tase-erittelyt." "Tase-erittelyihin sovelletaan 2 luvun 7 ja 9 §:ää ja 10 §:n 1 ja 3 momenttia."
//   "Tase-erittelyjä ei ilmoiteta rekisteröitäväksi."; 2 luku 10 § 1 mom.: "on säilytettävä vähintään 10 vuotta
//   tilikauden päättymisestä"; 2 mom.: "tilikauden tositteet … on säilytettävä vähintään kuusi vuotta sen vuoden
//   lopusta, jonka aikana tilikausi on päättynyt"; 2 luku 7 § 2 mom.: "Tositteen, kirjanpidon tai muun kirjanpitoaineiston sisältöä ei
//   saa muuttaa tai poistaa tilinpäätöksen laatimisen jälkeen."
// - KPL 2 luku 5 § 4 mom.: "Milloin kirjauksen perusteeksi ei saada ulkopuolisen antamaa tositetta, kirjaus tulee
//   todentaa kirjanpitovelvollisen itsensä laatiman ja asianmukaisesti varmennetun tositteen avulla."
// - KPL 3 luku 3 § 1 mom. 2 k.: "johdonmukaisuus laatimisperiaatteiden ja -menetelmien soveltamisessa tilikaudesta
//   toiseen".
// - KPL 1 luku 1 a § 2 mom.: "Liiketapahtumista tulee tehdä merkinnät siten, että kirjanpitovelvollinen voi jatkuvasti
//   selvittää ostovelkojen ja myyntisaamisten määrän ja kirjanpidosta voidaan saada tarvittavat tiedot
//   verovelvollisuuden täyttämiseksi."; 3 mom.: "Ammatin- ja liikkeenharjoittaja on velvollinen laatimaan
//   tilinpäätöksen, jos sekä päättyneellä että sitä välittömästi edeltäneellä tilikaudella on ylittynyt vähintään kaksi
//   4 b §:ssä säädetyistä rajoista." (4 b §: 450 000 € tase, 900 000 € liikevaihto, 10 henkilöä).
// - Valtioneuvoston asetus pien- ja mikroyrityksen tilinpäätöksessä esitettävistä tiedoista 1753/2015 (Finlex),
//   Liite I: "2. Valmiiden ja keskeneräisten tuotteiden varastojen muutos" … "5. Materiaalit ja palvelut a) Aineet,
//   tarvikkeet ja tavarat aa) Ostot tilikauden aikana ab) Varastojen muutos".
// - Elinkeinoverolaki 360/1968 (Finlex): "Verovelvollisella verovuoden päättyessä olevan vaihto-omaisuuden
//   hankintamenosta on verovuoden kulua kuitenkin se osa, joka ylittää vastaavan vaihto-omaisuuden hankintaan
//   verovuoden päättyessä todennäköisesti tarvittavan hankintamenon tai siitä samana ajankohtana todennäköisesti
//   saatavan luovutushinnan"; "määritetään, ellei verovelvollinen muuta näytä, olettaen, että samanlaiset hyödykkeet
//   on luovutettu tai kulutettu siinä järjestyksessä, missä ne on hankittu." (Section numbers not cited: the Finlex
//   page structure did not let us pin them reliably.)
// - Vero, Elinkeinotoiminnan veroilmoituksen täyttöohje, liikkeen- ja ammatinharjoittaja (page updated 16.11.2026),
//   "Ostot ja varaston arvon muutokset": "Laske ostot ja varaston muutokset seuraavalla laskentakaavalla: Alkuvarasto
//   + ostot tilikauden aikana - loppuvarasto."; "Ilmoita elinkeinotoiminnan varallisuuteen kuuluvien tavaroiden arvo
//   ja muun vaihto-omaisuuden arvo erikseen."
// - Not used (no verbatim official source found): the word "inventaario" / a statutory duty to physically count —
//   the law requires the remaining inventory and its acquisition cost, the count is presented as the practical way
//   (the lead says the law does not prescribe the method);
//   signing/dating the list is presented through KPL 2:5 § 4 mom. ("asianmukaisesti varmennettu"); KPA 5:1 §
//   (tase-erittely content) not cited because KPA 5 a:1 § excludes small and micro companies.
// - Worked example (own arithmetic): 8 000 + 30 000 − 10 000 = 28 000 €; change +2 000 €; write-down 20 × (50 − 30)
//   = 400 €.
const SRC = {
  kpl: 'https://www.finlex.fi/fi/lainsaadanto/1997/1336',
  pma: 'https://www.finlex.fi/fi/lainsaadanto/2015/1753',
  evl: 'https://www.finlex.fi/fi/lainsaadanto/1968/360',
  taxReturn: 'https://www.vero.fi/yritykset-ja-yhteisot/verot-ja-maksut/liikkeen-tai-ammatinharjoittaja/veroilmoituksen-t%C3%A4ytt%C3%B6ohje/',
};

export const varastonInventointiTilikaudenLopussa: Guide = {
  slug: 'varaston-inventointi-tilikauden-lopussa',
  datePublished: '2026-12-24',
  dateModified: '2026-12-24',
  content: {
    ru: {
      title: 'Нужно ли маленькой фирме считать склад в конце финансового года и как записать стоимость запасов?',
      description: 'Инвентаризация склада в конце финансового года: кто считает, оценка по себестоимости или ниже, список инвентаризации и изменение запасов в отчёте.',
      lead: 'Конечный остаток нужно определить, если у фирмы есть товар для продажи или материалы для производства: себестоимость запасов, оставшихся на конец финансового года, переносится в баланс, а не в расходы; если вероятная цена закупки или продажи ниже себестоимости, разница списывается в расходы. Закон не предписывает способ, но на практике остаток определяют пересчётом на последний день финансового года и сохраняют список вместе с документами бухгалтерии.',
      body: [
        { t: 'h2', x: 'Кто обязан определять остаток' },
        { t: 'p', x: 'Запасы (vaihto-omaisuus) — это вещи, предназначенные для продажи или потребления как есть или после переработки: товар, сырьё, материалы, незавершённая и готовая продукция. По закону о бухгалтерском учёте себестоимость запасов, оставшихся на конец финансового года, активируется, то есть переходит в баланс на следующий год. Oy за каждый финансовый год составляет tilinpäätös, а для его подтверждения — расшифровки баланса (tase-erittelyt); расшифровка запасов на практике входит в них. Toiminimi обязан составлять tilinpäätös, только если хотя бы два предела микрофирмы превышены и в закончившемся, и в предыдущем финансовом году, но его записи должны давать данные для налогообложения: по инструкции Vero в налоговой декларации закупки корректируются на изменение склада (начальный остаток + закупки − конечный остаток), а стоимость товаров и прочих запасов указывается в составе имущества. Значит, конечный остаток нужен и в toiminimi.' },
        { t: 'h2', x: 'Как оценивать запасы' },
        { t: 'p', x: 'Основа — себестоимость (hankintameno): прямые расходы на покупку или изготовление; разумную долю косвенных производственных расходов включить можно, но не обязательно. Для однородных товаров, если фирма не докажет иное, считается, что первыми продаются первые купленные (FIFO), либо наоборот; допускается и средневзвешенная цена. Если на конец года вероятная цена повторной закупки или вероятная цена продажи ниже себестоимости, разницу нужно списать в расходы: устаревший, повреждённый или неходовой товар не остаётся в балансе по полной цене. Мелкие однородные материалы и принадлежности, которые закупаются постоянно так, что их количество и общая стоимость почти не меняются, можно показывать в балансе одной и той же суммой из года в год. В налогообложении правило того же направления: по закону о налогообложении предпринимательской деятельности (EVL) расходом года считается часть себестоимости остатка, превышающая вероятную цену закупки или продажи, а очерёдность по умолчанию — FIFO.' },
        { t: 'h2', x: 'Как оформить пересчёт' },
        { t: 'p', x: 'Для записи об остатке нет внешнего документа, поэтому она основывается на документе, составленном самой фирмой и надлежаще подтверждённом (KPL 2:5 § 4 mom.). На практике это список инвентаризации (inventointilista):' },
        { t: 'ul', items: [
          'дата, на которую определён остаток, и место хранения;',
          'по каждой позиции — наименование или код, количество, цена за единицу по себестоимости и сумма;',
          'отдельно — списания до более низкой стоимости и их причина;',
          'итог, совпадающий со строкой запасов в балансе;',
          'кто считал и кто проверил — имена, дата и подпись или электронное подтверждение.',
        ] },
        { t: 'p', x: 'Фирма, которая составляет tilinpäätös, прикладывает список к расшифровкам баланса. Расшифровки баланса хранят не менее 10 лет с конца финансового года, в реестр (PRH) их не подают, а после составления tilinpäätös их содержание менять нельзя. В остальных случаях список хранят как бухгалтерский документ — не менее шести лет с конца года, в котором закончился финансовый год.' },
        { t: 'h2', x: 'Изменение запасов в отчёте о прибылях и убытках' },
        { t: 'p', x: 'В течение года покупки обычно записывают сразу в расходы. В конце года их корректируют на изменение склада: в формуле отчёта о прибылях и убытках для малых фирм есть строки «Ostot tilikauden aikana» и «Varastojen muutos» в материалах и товарах, а для собственной продукции — «Valmiiden ja keskeneräisten tuotteiden varastojen muutos». Пример: начальный остаток 8 000 €, закупки за год 30 000 €, конечный остаток по списку 10 000 € (в нём уже учтено списание 20 изделий со 50 € до 30 € — на 400 €). Расход на товары: 8 000 + 30 000 − 10 000 = 28 000 €. Склад вырос на 2 000 €, и эта сумма уменьшает расходы года; запасы в балансе — 10 000 €.' },
        { t: 'h2', x: 'Практические советы и частые ошибки' },
        { t: 'ul', items: [
          'Считайте остаток на последний день финансового года. Если пересчёт сделан на несколько дней раньше или позже, скорректируйте количества на поступления и отгрузки между днём пересчёта и концом года и сохраните этот расчёт.',
          'Оценивайте по цене закупки, а не по цене продажи — оценка по цене продажи завышает прибыль.',
          'Списывайте устаревший, повреждённый и неходовой товар, если его можно продать дешевле себестоимости.',
          'Не забывайте товар, который лежит не у вас, например на внешнем складе.',
          'Применяйте один и тот же способ оценки из года в год: последовательность — общий принцип tilinpäätös (KPL 3:3 §).',
          'Не ограничивайтесь одной итоговой цифрой: нужен построчный список, иначе остаток нечем подтвердить.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a, 2:5, 2:10, 3:3, 3:13, 4:4–5 ja 5:6 §', href: SRC.kpl },
          { label: 'Finlex: Asetus pien- ja mikroyrityksen tilinpäätöksessä esitettävistä tiedoista 1753/2015, liite I', href: SRC.pma },
          { label: 'Finlex: Elinkeinoverolaki 360/1968', href: SRC.evl },
          { label: 'Vero: Veroilmoituksen täyttöohje liikkeen- ja ammatinharjoittajalle', href: SRC.taxReturn },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, как составить список инвентаризации и по какой стоимости записать склад — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Обязательно считать склад именно 31 декабря?', a: 'Остаток определяется на последний день финансового года. Считать можно и в соседние дни, если скорректировать количества на поступления и отгрузки между днём пересчёта и концом года и сохранить расчёт.' },
        { q: 'По какой цене оценивать склад?', a: 'По себестоимости, обычно по принципу FIFO. Если вероятная цена закупки или продажи на конец года ниже, разница списывается в расходы.' },
        { q: 'У toiminimi товара немного. Хватит ли примерной оценки?', a: 'Нет. В налоговой декларации закупки корректируются на конечный остаток, а запись должна опираться на документ — датированный и подтверждённый список, даже короткий.' },
      ],
    },
    fi: {
      title: 'Pitääkö pienen yrityksen laskea varasto tilikauden lopussa, ja miten varaston arvo kirjataan?',
      description: 'Varaston inventointi tilikauden lopussa: kuka laskee, arvostus hankintamenoon tai alempaan arvoon, inventointilista ja varaston muutos tuloslaskelmassa.',
      lead: 'Loppuvarasto on selvitettävä, jos yrityksellä on myytävää tavaraa tai valmistukseen tarkoitettuja aineita: tilikauden päättyessä jäljellä olevan varaston hankintameno merkitään taseeseen eikä kuluksi, ja jos todennäköinen hankintameno tai myyntihinta on hankintamenoa pienempi, erotus kirjataan kuluksi. Laki ei määrää laskentatapaa, mutta käytännössä loppuvarasto selvitetään laskemalla tilikauden viimeisen päivän tilanne, ja lista säilytetään kirjanpidon aineistossa.',
      body: [
        { t: 'h2', x: 'Kenen on selvitettävä loppuvarasto' },
        { t: 'p', x: 'Vaihto-omaisuutta ovat sellaisinaan tai jalostettuina luovutettaviksi tai kulutettaviksi tarkoitetut hyödykkeet: kauppatavara, raaka-aineet, tarvikkeet sekä keskeneräiset ja valmiit tuotteet. Kirjanpitolain mukaan tilikauden päättyessä jäljellä olevan vaihto-omaisuuden hankintameno aktivoidaan eli siirretään taseeseen seuraavalle tilikaudelle. Osakeyhtiö laatii jokaiselta tilikaudelta tilinpäätöksen ja sitä varmentamaan tase-erittelyt; varaston erittely kuuluu käytännössä niihin. Toiminimen on laadittava tilinpäätös vain, jos vähintään kaksi mikroyrityksen rajoista on ylittynyt sekä päättyneellä että sitä edeltäneellä tilikaudella, mutta kirjanpidosta on saatava verotukseen tarvittavat tiedot: Verohallinnon täyttöohjeen mukaan veroilmoituksella ostot oikaistaan varaston muutoksella (alkuvarasto + ostot – loppuvarasto), ja tavaroiden ja muun vaihto-omaisuuden arvo ilmoitetaan varallisuutena. Loppuvarasto on siis selvitettävä myös toiminimessä.' },
        { t: 'h2', x: 'Miten varasto arvostetaan' },
        { t: 'p', x: 'Lähtökohta on hankintameno: hankinnasta ja valmistuksesta aiheutuneet välittömät menot; kohtuullisen osuuden välillisistä valmistusmenoista saa lukea mukaan, mutta se ei ole pakollista. Samanlajisten hyödykkeiden hankintameno määritetään, jollei yritys muuta näytä, olettaen, että ensin hankitut on luovutettu ensin (FIFO), tai päinvastaisessa järjestyksessä; myös painotettu keskihinta on sallittu. Jos todennäköinen hankintameno tai luovutushinta on tilikauden päättyessä hankintamenoa pienempi, erotus on kirjattava kuluksi: vanhentunut, vaurioitunut tai huonosti liikkuva tavara ei jää taseeseen täyteen hintaan. Samanlajiset ja hankintamenoltaan vähäiset aineet ja tarvikkeet, joita hankitaan jatkuvasti niin, että niiden määrä ja yhteenlaskettu hankintameno muuttuvat vain vähän, saa merkitä taseeseen samaan rahamäärään vuodesta toiseen. Verotuksessa sääntö on samansuuntainen: elinkeinoverolain mukaan loppuvaraston hankintamenosta on verovuoden kulua se osa, joka ylittää todennäköisen hankintamenon tai luovutushinnan, ja oletusjärjestys on FIFO.' },
        { t: 'h2', x: 'Miten laskenta dokumentoidaan' },
        { t: 'p', x: 'Loppuvaraston kirjaukselle ei ole ulkopuolisen antamaa tositetta, joten se todennetaan yrityksen itse laatimalla ja asianmukaisesti varmennetulla tositteella (KPL 2:5 § 4 mom.). Käytännössä tämä on inventointilista:' },
        { t: 'ul', items: [
          'päivä, jonka tilanne on laskettu, ja varastopaikka;',
          'jokaisesta nimikkeestä nimi tai koodi, määrä, yksikköhinta hankintamenoon ja rivisumma;',
          'erikseen alaskirjaukset alempaan arvoon ja niiden syy;',
          'loppusumma, joka täsmää taseen vaihto-omaisuuteen;',
          'laskijan ja tarkastajan nimet, päiväys ja allekirjoitus tai sähköinen hyväksyntä.',
        ] },
        { t: 'p', x: 'Tilinpäätöksen laativa yritys liittää listan tase-erittelyihin. Tase-erittelyt säilytetään vähintään 10 vuotta tilikauden päättymisestä, niitä ei ilmoiteta rekisteröitäväksi, eikä niiden sisältöä saa muuttaa tilinpäätöksen laatimisen jälkeen. Muuten lista säilytetään tositteena vähintään kuusi vuotta sen vuoden lopusta, jonka aikana tilikausi päättyi.' },
        { t: 'h2', x: 'Varaston muutos tuloslaskelmassa' },
        { t: 'p', x: 'Tilikauden aikana ostot kirjataan yleensä suoraan kuluiksi. Tilikauden lopussa ne oikaistaan varaston muutoksella: pienyrityksen tuloslaskelmakaavassa on aineissa, tarvikkeissa ja tavaroissa rivit ”Ostot tilikauden aikana” ja ”Varastojen muutos”, ja omille tuotteille rivi ”Valmiiden ja keskeneräisten tuotteiden varastojen muutos”. Esimerkki: alkuvarasto 8 000 €, ostot 30 000 €, inventointilistan loppuvarasto 10 000 € (siinä on jo alaskirjattu 20 tuotetta 50 eurosta 30 euroon eli 400 €). Tavaroiden käyttö on 8 000 + 30 000 – 10 000 = 28 000 €. Varasto kasvoi 2 000 €, mikä pienentää tilikauden kuluja, ja taseen vaihto-omaisuus on 10 000 €.' },
        { t: 'h2', x: 'Käytännön vinkit ja yleiset virheet' },
        { t: 'ul', items: [
          'Laske varasto tilikauden viimeisen päivän tilanteesta. Jos laskenta tehdään muutamaa päivää aiemmin tai myöhemmin, oikaise määrät välillä saapuneilla ja lähteneillä toimituksilla ja säilytä oikaisulaskelma.',
          'Arvosta hankintahintaan, ei myyntihintaan – myyntihinnalla arvostettu varasto kasvattaa voittoa perusteetta.',
          'Kirjaa alas vanhentunut, vaurioitunut ja huonosti liikkuva tavara, jos sen saa myytyä vain hankintamenoa halvemmalla.',
          'Muista tavara, joka ei ole omissa tiloissa, esimerkiksi ulkopuolisessa varastossa.',
          'Käytä samaa arvostustapaa vuodesta toiseen: johdonmukaisuus on yleinen tilinpäätösperiaate (KPL 3:3 §).',
          'Älä jätä pelkkää loppusummaa: ilman rivikohtaista listaa varaston arvoa ei voi todentaa.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a, 2:5, 2:10, 3:3, 3:13, 4:4–5 ja 5:6 §', href: SRC.kpl },
          { label: 'Finlex: Asetus pien- ja mikroyrityksen tilinpäätöksessä esitettävistä tiedoista 1753/2015, liite I', href: SRC.pma },
          { label: 'Finlex: Elinkeinoverolaki 360/1968', href: SRC.evl },
          { label: 'Vero: Veroilmoituksen täyttöohje liikkeen- ja ammatinharjoittajalle', href: SRC.taxReturn },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten miten inventointilista laaditaan ja millä arvolla varasto kirjataan, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Pitääkö varasto laskea juuri 31.12.?', a: 'Arvo määritetään tilikauden viimeisen päivän tilanteesta. Laskennan voi tehdä myös lähipäivinä, kun määrät oikaistaan välillä saapuneilla ja lähteneillä toimituksilla ja oikaisulaskelma säilytetään.' },
        { q: 'Millä hinnalla varasto arvostetaan?', a: 'Hankintamenoon, yleensä FIFO-periaatteella. Jos todennäköinen hankintameno tai myyntihinta on tilikauden lopussa pienempi, erotus kirjataan kuluksi.' },
        { q: 'Toiminimellä on vähän tavaraa. Riittääkö arvio?', a: 'Ei. Veroilmoituksella ostot oikaistaan loppuvarastolla, ja kirjauksen on perustuttava tositteeseen – päivättyyn ja varmennettuun listaan, vaikka lyhyeenkin.' },
      ],
    },
    en: {
      title: 'Does a small business have to count its inventory at the end of the financial year, and how is the inventory value booked?',
      description: 'Year-end inventory count in Finland: who must count, valuation at cost or lower value, the count list as a voucher and the change in inventories.',
      lead: 'The closing stock must be established if the business holds goods for sale or materials for production: the acquisition cost of inventory remaining at the end of the financial year goes to the balance sheet, not to expenses, and if the probable purchase or selling price is lower than cost, the difference is expensed. The law does not prescribe how, but in practice the closing stock is established by counting the position on the last day of the financial year, and the list is kept with the accounting records.',
      body: [
        { t: 'h2', x: 'Who has to establish the closing stock' },
        { t: 'p', x: 'Inventory (vaihto-omaisuus) means items intended to be sold or consumed as such or after processing: goods for resale, raw materials, supplies, work in progress and finished products. Under the Accounting Act, the acquisition cost of inventory remaining at the end of the financial year is capitalised, i.e. carried to the balance sheet for the next year. A limited company (Oy) prepares financial statements for every financial year and balance sheet specifications (tase-erittelyt) to support them; in practice the inventory specification is part of these. A sole trader (toiminimi) has to prepare financial statements only if at least two of the micro-company limits were exceeded in both the ended and the preceding financial year, but its records must give the information needed for taxation: according to the Tax Administration’s instructions, purchases on the tax return are adjusted by the change in stock (opening stock + purchases − closing stock), and the value of goods and other inventory is reported as business assets. So a sole trader needs the closing stock too.' },
        { t: 'h2', x: 'How inventory is valued' },
        { t: 'p', x: 'The starting point is acquisition cost: the direct costs of purchasing or producing the item; a reasonable share of indirect production costs may be included but does not have to be. For items of the same kind, unless the business shows otherwise, the first items bought are assumed to have been sold first (FIFO), or the reverse; a weighted average cost is also allowed. If at the end of the year the probable replacement cost or selling price is lower than cost, the difference must be expensed: obsolete, damaged or slow-moving goods do not stay on the balance sheet at full cost. Low-value materials and supplies of the same kind that are bought continuously, so that their quantity and total cost change only slightly, may be shown at the same amount from year to year. Taxation follows the same direction: under the Business Income Tax Act (EVL) the part of the closing stock’s cost exceeding the probable purchase or selling price is a deductible expense for the year, and the default order is FIFO.' },
        { t: 'h2', x: 'How to document the count' },
        { t: 'p', x: 'There is no external voucher for the closing stock entry, so it is verified with a voucher the business prepares itself and verifies properly (Accounting Act chapter 2, section 5, subsection 4). In practice this is the inventory count list (inventointilista):' },
        { t: 'ul', items: [
          'the date of the position counted and the storage location;',
          'for each item: name or code, quantity, unit price at cost and line total;',
          'write-downs to a lower value shown separately, with the reason;',
          'a grand total that agrees with inventory on the balance sheet;',
          'who counted and who checked — names, date and signature or electronic approval.',
        ] },
        { t: 'p', x: 'A business that prepares financial statements attaches the list to the balance sheet specifications. These are kept for at least 10 years from the end of the financial year, are not filed with the register (PRH), and their content may not be changed after the financial statements have been prepared. Otherwise the list is kept as a voucher for at least six years from the end of the year in which the financial year ended.' },
        { t: 'h2', x: 'Change in inventories in the income statement' },
        { t: 'p', x: 'During the year, purchases are usually booked straight to expenses. At year-end they are adjusted by the change in stock: the small-company income statement format has the lines “Ostot tilikauden aikana” (purchases during the period) and “Varastojen muutos” (change in inventories) under materials, supplies and goods, and “Valmiiden ja keskeneräisten tuotteiden varastojen muutos” for own products. Example: opening stock €8,000, purchases €30,000, closing stock per the count list €10,000 (already including a write-down of 20 items from €50 to €30, i.e. €400). Cost of goods used: 8,000 + 30,000 − 10,000 = €28,000. Stock grew by €2,000, which reduces the year’s expenses, and inventory on the balance sheet is €10,000.' },
        { t: 'h2', x: 'Practical tips and common mistakes' },
        { t: 'ul', items: [
          'Count the position on the last day of the financial year. If you count a few days earlier or later, adjust the quantities for deliveries in and out in between and keep that calculation.',
          'Value at purchase price, not selling price — valuing at selling price overstates profit.',
          'Write down obsolete, damaged and slow-moving goods if they can only be sold below cost.',
          'Remember goods held outside your own premises, for example in an external warehouse.',
          'Use the same valuation method every year: consistency is a general principle of financial statements (Accounting Act chapter 3, section 3).',
          'Do not keep only a total: without a line-by-line list the inventory value cannot be verified.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Accounting Act 1336/1997, 1:1 a, 2:5, 2:10, 3:3, 3:13, 4:4–5 and 5:6 (in Finnish)', href: SRC.kpl },
          { label: 'Finlex: Decree on small and micro-company financial statements 1753/2015, annex I (in Finnish)', href: SRC.pma },
          { label: 'Finlex: Business Income Tax Act 360/1968 (in Finnish)', href: SRC.evl },
          { label: 'Vero: Tax return instructions for sole traders (in Finnish)', href: SRC.taxReturn },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as how to draw up an inventory count list and at what value to book stock, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'Do I have to count exactly on 31 December?', a: 'The value is based on the position on the last day of the financial year. You can count on nearby days if you adjust the quantities for deliveries in and out in between and keep the calculation.' },
        { q: 'At what price is inventory valued?', a: 'At acquisition cost, usually on a FIFO basis. If the probable purchase or selling price at year-end is lower, the difference is expensed.' },
        { q: 'My sole trader business has little stock. Is an estimate enough?', a: 'No. Purchases on the tax return are adjusted by the closing stock, and the entry must be based on a voucher — a dated and verified list, however short.' },
      ],
    },
    et: {
      title: 'Kas väikeettevõte peab majandusaasta lõpus lao üle lugema ja kuidas varude väärtus kirjendatakse?',
      description: 'Laoinventuur majandusaasta lõpus Soomes: kes loeb, hindamine soetusmaksumuses või madalamas väärtuses, inventuurileht ja varude muutus kasumiaruandes.',
      lead: 'Lõppvaru tuleb kindlaks teha, kui ettevõttel on müügiks mõeldud kaupa või tootmiseks mõeldud materjale: majandusaasta lõpus alles olevate varude soetusmaksumus kantakse bilanssi, mitte kuludesse, ning kui tõenäoline ostu- või müügihind on soetusmaksumusest madalam, kantakse vahe kuludesse. Seadus ei määra viisi, kuid praktikas tehakse lõppvaru kindlaks majandusaasta viimase päeva seisu kokkulugemisega ja nimekiri säilitatakse raamatupidamisdokumentide juures.',
      body: [
        { t: 'h2', x: 'Kes peab lõppvaru kindlaks tegema' },
        { t: 'p', x: 'Varud (vaihto-omaisuus) on esemed, mis on mõeldud müümiseks või tarbimiseks sellisel kujul või pärast töötlemist: müügikaup, tooraine, materjalid, lõpetamata ja valmistooted. Soome raamatupidamisseaduse järgi kapitaliseeritakse majandusaasta lõpus alles olevate varude soetusmaksumus ehk see kantakse bilanssi järgmisse aastasse. Osaühing (Oy) koostab igal majandusaastal raamatupidamise aastaaruande (tilinpäätös) ja selle kinnitamiseks bilansi lahtikirjutused (tase-erittelyt); varude lahtikirjutus kuulub praktikas nende hulka. Füüsilisest isikust ettevõtja (toiminimi) peab aastaaruande koostama ainult siis, kui vähemalt kaks mikroettevõtte piiri on ületatud nii lõppenud kui ka sellele eelnenud majandusaastal, kuid tema raamatupidamisest peab saama maksustamiseks vajalikud andmed: Soome maksuameti (Vero) juhendi järgi korrigeeritakse tuludeklaratsioonis oste varude muutusega (algvaru + ostud − lõppvaru) ning kaupade ja muude varude väärtus deklareeritakse varana. Seega on lõppvaru vaja teada ka toiminimi puhul.' },
        { t: 'h2', x: 'Kuidas varusid hinnata' },
        { t: 'p', x: 'Lähtekoht on soetusmaksumus (hankintameno): ostu või valmistamise otsesed kulud; mõistliku osa kaudsetest tootmiskuludest võib sinna arvata, kuid see ei ole kohustuslik. Samaliigiliste esemete puhul eeldatakse, kui ettevõte ei näita teisiti, et esimesena ostetud müüakse esimesena (FIFO), või vastupidi; lubatud on ka kaalutud keskmine hind. Kui aasta lõpus on tõenäoline asendusmaksumus või müügihind soetusmaksumusest madalam, tuleb vahe kanda kuludesse: vananenud, kahjustatud või halvasti liikuv kaup ei jää bilanssi täishinnaga. Samaliigilisi ja väikese maksumusega materjale ja tarvikuid, mida ostetakse pidevalt nii, et nende kogus ja kogumaksumus muutuvad vähe, võib näidata bilansis aastast aastasse sama summaga. Maksustamises kehtib samasuunaline reegel: ettevõtlustulu maksustamise seaduse (EVL) järgi on aasta kulu see osa lõppvaru soetusmaksumusest, mis ületab tõenäolise ostu- või müügihinna, ja vaikimisi järjekord on FIFO.' },
        { t: 'h2', x: 'Kuidas inventuuri dokumenteerida' },
        { t: 'p', x: 'Lõppvaru kandel ei ole välist alusdokumenti, seega tõendatakse see ettevõtte enda koostatud ja nõuetekohaselt kinnitatud dokumendiga (KPL 2:5 § 4 mom.). Praktikas on selleks inventuurileht (inventointilista):' },
        { t: 'ul', items: [
          'kuupäev, mille seis on loetud, ja ladustamiskoht;',
          'iga artikli nimetus või kood, kogus, ühikuhind soetusmaksumuses ja rea summa;',
          'eraldi allahindlused madalamale väärtusele ja nende põhjus;',
          'kogusumma, mis vastab bilansi varudele;',
          'kes loendas ja kes kontrollis – nimed, kuupäev ja allkiri või elektrooniline kinnitus.',
        ] },
        { t: 'p', x: 'Aastaaruannet koostav ettevõte lisab nimekirja bilansi lahtikirjutustele. Bilansi lahtikirjutusi säilitatakse vähemalt 10 aastat majandusaasta lõpust, neid ei esitata registrile (PRH) ja nende sisu ei tohi pärast aastaaruande koostamist muuta. Muudel juhtudel säilitatakse nimekirja raamatupidamise alusdokumendina vähemalt kuus aastat selle aasta lõpust, mil majandusaasta lõppes.' },
        { t: 'h2', x: 'Varude muutus kasumiaruandes' },
        { t: 'p', x: 'Aasta jooksul kirjendatakse ostud tavaliselt otse kuludesse. Aasta lõpus korrigeeritakse neid varude muutusega: väikeettevõtte kasumiaruande skeemis on materjalide, tarvikute ja kaupade all read „Ostot tilikauden aikana“ (ostud perioodi jooksul) ja „Varastojen muutos“ (varude muutus) ning omatoodangu jaoks „Valmiiden ja keskeneräisten tuotteiden varastojen muutos“. Näide: algvaru 8 000 €, ostud 30 000 €, inventuurilehe lõppvaru 10 000 € (selles on juba 20 toote allahindlus 50 eurolt 30 eurole ehk 400 €). Kaupade kulu: 8 000 + 30 000 − 10 000 = 28 000 €. Varud kasvasid 2 000 €, mis vähendab aasta kulusid, ja bilansis on varusid 10 000 €.' },
        { t: 'h2', x: 'Praktilised nõuanded ja levinud vead' },
        { t: 'ul', items: [
          'Loe kokku majandusaasta viimase päeva seis. Kui inventuur tehakse paar päeva varem või hiljem, korrigeeri kogused vahepeal saabunud ja lahkunud saadetistega ning säilita see arvutus.',
          'Hinda ostuhinnaga, mitte müügihinnaga – müügihinnas hinnatud varud suurendavad kasumit põhjendamatult.',
          'Hinda alla vananenud, kahjustatud ja halvasti liikuv kaup, kui seda saab müüa ainult soetusmaksumusest odavamalt.',
          'Ära unusta kaupa, mis ei asu sinu ruumides, näiteks välises laos.',
          'Kasuta aastast aastasse sama hindamisviisi: järjepidevus on aastaaruande üldpõhimõte (KPL 3:3 §).',
          'Ära jäta alles ainult kogusummat: ilma rida-realt nimekirjata ei saa varude väärtust tõendada.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a, 2:5, 2:10, 3:3, 3:13, 4:4–5 ja 5:6 §', href: SRC.kpl },
          { label: 'Finlex: Asetus pien- ja mikroyrityksen tilinpäätöksessä esitettävistä tiedoista 1753/2015, liite I', href: SRC.pma },
          { label: 'Finlex: Elinkeinoverolaki 360/1968', href: SRC.evl },
          { label: 'Vero: Veroilmoituksen täyttöohje liikkeen- ja ammatinharjoittajalle', href: SRC.taxReturn },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks kuidas inventuurilehte koostada ja millise väärtusega varud kirjendada, sisalduvad teenuses lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kas ladu tuleb kokku lugeda just 31. detsembril?', a: 'Väärtus põhineb majandusaasta viimase päeva seisul. Lugeda võib ka lähipäevadel, kui kogused korrigeeritakse vahepeal saabunud ja lahkunud saadetistega ning arvutus säilitatakse.' },
        { q: 'Millise hinnaga varusid hinnatakse?', a: 'Soetusmaksumuses, tavaliselt FIFO põhimõttel. Kui tõenäoline ostu- või müügihind on aasta lõpus madalam, kantakse vahe kuludesse.' },
        { q: 'Toiminimil on vähe kaupa. Kas hinnangust piisab?', a: 'Ei. Tuludeklaratsioonis korrigeeritakse oste lõppvaruga ja kanne peab põhinema dokumendil – dateeritud ja kinnitatud nimekirjal, olgu see kui lühike tahes.' },
      ],
    },
    uk: {
      title: 'Чи має маленька фірма перераховувати склад наприкінці фінансового року і як записати вартість запасів?',
      description: 'Інвентаризація складу наприкінці фінансового року: хто рахує, оцінка за собівартістю або нижче, список інвентаризації та зміна запасів у звіті.',
      lead: 'Кінцевий залишок треба визначити, якщо у фірми є товар для продажу або матеріали для виробництва: собівартість запасів, що залишилися на кінець фінансового року, переноситься в баланс, а не у витрати; якщо ймовірна ціна закупівлі чи продажу нижча за собівартість, різниця списується у витрати. Закон не визначає способу, але на практиці залишок визначають перерахунком на останній день фінансового року, а список зберігають разом із документами бухгалтерії.',
      body: [
        { t: 'h2', x: 'Хто має визначати залишок' },
        { t: 'p', x: 'Запаси (vaihto-omaisuus) — це речі, призначені для продажу або споживання як є чи після переробки: товар, сировина, матеріали, незавершена й готова продукція. За законом про бухгалтерський облік собівартість запасів, що залишилися на кінець фінансового року, активується, тобто переходить у баланс на наступний рік. Oy за кожен фінансовий рік складає tilinpäätös, а для його підтвердження — розшифровки балансу (tase-erittelyt); розшифровка запасів на практиці входить до них. Toiminimi зобов’язаний складати tilinpäätös, лише якщо щонайменше дві межі мікрофірми перевищено і в завершеному, і в попередньому фінансовому році, але його записи мають давати дані для оподаткування: за інструкцією Податкової адміністрації (Vero) у податковій декларації закупівлі коригуються на зміну складу (початковий залишок + закупівлі − кінцевий залишок), а вартість товарів та інших запасів зазначається у складі майна. Отже, кінцевий залишок потрібен і в toiminimi.' },
        { t: 'h2', x: 'Як оцінювати запаси' },
        { t: 'p', x: 'Основа — собівартість (hankintameno): прямі витрати на купівлю чи виготовлення; розумну частку непрямих виробничих витрат включити можна, але не обов’язково. Для однорідних товарів, якщо фірма не доведе іншого, вважається, що першими продаються першими куплені (FIFO), або навпаки; допускається й середньозважена ціна. Якщо на кінець року ймовірна ціна повторної закупівлі або ймовірна ціна продажу нижча за собівартість, різницю треба списати у витрати: застарілий, пошкоджений чи неходовий товар не залишається в балансі за повною ціною. Дрібні однорідні матеріали та приладдя, які закуповуються постійно так, що їхня кількість і загальна вартість майже не змінюються, можна показувати в балансі однією й тією самою сумою з року в рік. В оподаткуванні правило того самого напряму: за законом про оподаткування підприємницької діяльності (EVL) витратою року є частина собівартості залишку, що перевищує ймовірну ціну закупівлі чи продажу, а черговість за замовчуванням — FIFO.' },
        { t: 'h2', x: 'Як оформити перерахунок' },
        { t: 'p', x: 'Для запису про залишок немає зовнішнього документа, тому він ґрунтується на документі, складеному самою фірмою й належно підтвердженому (KPL 2:5 § 4 mom.). На практиці це список інвентаризації (inventointilista):' },
        { t: 'ul', items: [
          'дата, на яку визначено залишок, і місце зберігання;',
          'для кожної позиції — назва або код, кількість, ціна за одиницю за собівартістю та сума;',
          'окремо — списання до нижчої вартості та їхня причина;',
          'підсумок, що збігається з рядком запасів у балансі;',
          'хто рахував і хто перевірив — імена, дата й підпис або електронне підтвердження.',
        ] },
        { t: 'p', x: 'Фірма, яка складає tilinpäätös, додає список до розшифровок балансу. Розшифровки балансу зберігають щонайменше 10 років від кінця фінансового року, до реєстру (PRH) їх не подають, а після складання tilinpäätös їхній зміст змінювати не можна. В інших випадках список зберігають як бухгалтерський документ — щонайменше шість років від кінця року, у якому закінчився фінансовий рік.' },
        { t: 'h2', x: 'Зміна запасів у звіті про прибутки і збитки' },
        { t: 'p', x: 'Протягом року закупівлі зазвичай записують одразу у витрати. Наприкінці року їх коригують на зміну складу: у формі звіту про прибутки і збитки для малих фірм є рядки «Ostot tilikauden aikana» і «Varastojen muutos» у матеріалах і товарах, а для власної продукції — «Valmiiden ja keskeneräisten tuotteiden varastojen muutos». Приклад: початковий залишок 8 000 €, закупівлі за рік 30 000 €, кінцевий залишок за списком 10 000 € (у ньому вже враховано списання 20 виробів з 50 € до 30 € — на 400 €). Витрата на товари: 8 000 + 30 000 − 10 000 = 28 000 €. Склад зріс на 2 000 €, і ця сума зменшує витрати року; запаси в балансі — 10 000 €.' },
        { t: 'h2', x: 'Практичні поради й поширені помилки' },
        { t: 'ul', items: [
          'Рахуйте залишок на останній день фінансового року. Якщо перерахунок зроблено на кілька днів раніше чи пізніше, скоригуйте кількості на надходження й відвантаження між днем перерахунку та кінцем року і збережіть цей розрахунок.',
          'Оцінюйте за ціною закупівлі, а не за ціною продажу — оцінка за ціною продажу завищує прибуток.',
          'Списуйте застарілий, пошкоджений і неходовий товар, якщо його можна продати лише дешевше за собівартість.',
          'Не забувайте товар, що зберігається не у вас, наприклад на зовнішньому складі.',
          'Застосовуйте той самий спосіб оцінки з року в рік: послідовність — загальний принцип tilinpäätös (KPL 3:3 §).',
          'Не обмежуйтеся однією підсумковою цифрою: потрібен список за позиціями, інакше залишок нічим підтвердити.',
        ] },
        { t: 'links', items: [
          { label: 'Finlex: Kirjanpitolaki 1336/1997, 1:1 a, 2:5, 2:10, 3:3, 3:13, 4:4–5 ja 5:6 §', href: SRC.kpl },
          { label: 'Finlex: Asetus pien- ja mikroyrityksen tilinpäätöksessä esitettävistä tiedoista 1753/2015, liite I', href: SRC.pma },
          { label: 'Finlex: Elinkeinoverolaki 360/1968', href: SRC.evl },
          { label: 'Vero: Veroilmoituksen täyttöohje liikkeen- ja ammatinharjoittajalle', href: SRC.taxReturn },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, як скласти список інвентаризації і за якою вартістю записати склад — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Чи обов’язково рахувати склад саме 31 грудня?', a: 'Залишок визначається на останній день фінансового року. Рахувати можна й у сусідні дні, якщо скоригувати кількості на надходження й відвантаження між днем перерахунку та кінцем року і зберегти розрахунок.' },
        { q: 'За якою ціною оцінювати склад?', a: 'За собівартістю, зазвичай за принципом FIFO. Якщо ймовірна ціна закупівлі чи продажу на кінець року нижча, різниця списується у витрати.' },
        { q: 'У toiminimi товару небагато. Чи вистачить приблизної оцінки?', a: 'Ні. У податковій декларації закупівлі коригуються на кінцевий залишок, а запис має спиратися на документ — датований і підтверджений список, навіть короткий.' },
      ],
    },
  },
};
