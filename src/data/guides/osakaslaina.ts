import type { Guide } from './types';

// Q&A page: "Can I take money out of my osakeyhtiö as a loan (osakaslaina)? How is it taxed?"
// Facts verified 2026-12-17, verbatim:
// - Osakeyhtiölaki 624/2006 (Finlex, consolidated) 13 luku 1 § 3 mom.: "Muu liiketapahtuma, joka vähentää yhtiön
//   varoja tai lisää sen velkoja ilman liiketaloudellista perustetta, on laitonta varojenjakoa." 13 luku 4 §:
//   "Vastoin tämän lain tai yhtiöjärjestyksen määräyksiä yhtiöstä saadut varat on palautettava, jos varojen saaja
//   tiesi tai hänen olisi pitänyt tietää jakamisen tapahtuneen tämän lain tai yhtiöjärjestyksen vastaisesti."
//   The 2006 Act has no separate section on loans to shareholders: 13 luku 10 § is "Omien osakkeiden hankinnan
//   rahoittaminen" (not a loan-to-shareholder rule), so the page does NOT claim a distributable-funds or security
//   condition for an osakaslaina. 8 luku: "Toimintakertomuksessa on erikseen ilmoitettava rahalainat ... yhtiön
//   lähipiiriin kuuluvalle ... jos ... yhteismäärä ylittää 20 000 euroa tai viisi prosenttia yhtiön taseen omasta
//   pääomasta" — applies only when a toimintakertomus is required, so small/micro companies are not told this.
// - Tuloverolaki 1535/1992 (Finlex) 53 a §: "Luonnollisen henkilön veronalaista pääomatuloa on osakeyhtiöstä
//   verovuonna saadusta rahalainasta verovuoden päättyessä maksamatta oleva määrä, jos verovelvollinen, hänen
//   perheenjäsenensä tai he yhdessä omistavat suoraan tai välillisesti vähintään 10 prosenttia yhtiön osakkeista
//   tai heillä on vastaava osuus yhtiön kaikkien osakkeiden tuottamasta äänimäärästä." 124 § 2 mom. (wording in
//   force for 2026; the amendment from 1.1.2027 keeps 30/34 % and changes only the corporate rate): "Pääomatulosta
//   suoritetaan tuloveroa 30 prosenttia ... Siltä osin kuin verovelvollisen verotettavan pääomatulon määrä ylittää
//   30 000 euroa, pääomatulosta suoritetaan veroa 34 prosenttia".
// - Vero, syventävä ohje Luonnollisen henkilön osakeyhtiöstä nostaman osakaslainan verotus (VH/3794/00.01.00/2023,
//   2.8.2023): "Osakaslainaa ei veroteta pääomatulona myöskään siltä osin kuin se on maksettu takaisin ennen sen
//   nostovuoden päättymistä."; "Perheenjäseninä pidetään puolisoa ja alaikäisiä lapsia."; 3.1 "TVL 53 a §:n nojalla
//   pääomatulona verotettavasta osakaslainasta ei tarvitse periä korkoa."; 3.2 (loans not taxed as capital income,
//   incl. drawn and repaid in the same tax year, or ownership under 10 %) "Perittävän koron tulee olla vähintään
//   valtiovarainministeriön vahvistaman peruskoron suuruinen." "Jos peruskorko on negatiivinen tai nolla,
//   osakaslainasta ei tarvitse periä korkoa" "Perimättä jätetty korko voidaan näissä tilanteissa verottaa
//   osakkeenomistajalla ... VML 29 §:n 1 momentin mukaisena peiteltynä osinkona."; 4.1 "lainansaajalla on oikeus
//   vähentää pääomatuloistaan tulonhankkimismenona se osuus pääomatulona verotetusta osakaslainasta" ...
//   "Edellytyksenä on, että maksu on suoritettu viimeistään viidentenä verovuonna lainan nostamisvuoden jälkeen."
//   (deducted in the year of repayment; a deficit gives alijäämähyvitys within TVL 131 § limits); 4.3 "Jos
//   menettelyn tarkoitus on yksinomaan jatkaa osakaslainan vähennysaikaa uusilla lainoilla, voidaan vanhan lainan
//   takaisinmaksu kyseenalaistaa ja soveltaa VML 28 §:n veron kiertämistä koskevaa säännöstä."; 5 "Osakaslaina voi
//   tulla verotetuksi osakkaan peiteltynä osinkona vain poikkeustapauksessa" (e.g. borrower insolvent, loan contrary
//   to the Limited Liability Companies Act, company waives repayment); 8.2 "Suomalaisen osakeyhtiön on annettava
//   vuosi-ilmoitus niistä verovuoden päättyessä maksamatta olevista osakaslainoista" and of deductible repayments.
// - Vero, syventävä ohje Peitelty osinko (VH/3393/00.01.00/2025, 28.8.2025) 4.3: "Peiteltyä osinkoa muodostuu, jos
//   osakeyhtiön varoilla maksetaan osakkaan yksityisiä menoja"; "asianmukaisesti osakkaan saamana palkkana tai
//   osakaslainana, peiteltyä osinkoa ei muodostu."; "Peiteltyä osinkoa ei muodostu myöskään silloin, jos osakas
//   korvaa hankinnat yhtiölle pian".
// - Vero, syventävä ohje Osinkotulojen verotus (VH/476/00.01.00/2026, 24.2.2026): "Osakaslaina vähennetään
//   osakkeiden matemaattisesta arvosta, jos 10 prosentin omistusosuus- tai äänimäärävaatimus täyttyy sen tilikauden
//   lopussa, jonka nettovarallisuuteen matemaattisen arvon laskenta perustuu."
// - Valtioneuvoston asetus 1753/2015 (PMA, Finlex) 3 luku 9 § "Lainat toimitusjohtajalle ja hallintoelimiin
//   kuuluville henkilöille ...": "heille myönnettyjen rahalainojen yhteenlaskettu määrä samoin kuin
//   määrän vähennys ja lisäys tilikauden aikana sekä lainojen pääasialliset korko- ja muut ehdot"; 4 luku: chapter 3
//   notes apply also to micro companies (except 5 §).
// - Corrections 2026-12-17: hidden-dividend examples follow the Vero loan guide section 5 (borrower already
//   insolvent when the loan was granted or loan very large for their means, or the company in practice does not
//   collect; later insolvency alone is not a hidden dividend if the company tried to collect); the OYL paragraph
//   presents the written agreement / amount / schedule / ability to repay as good practice, not a statutory list;
//   the shareholder checks/reports the loan in their own tax return (Form 13 via MyTax / OmaVero), the company
//   files its annual information return; et uses "osad" (osaühingu osad), not "aktsiad".
// - Not used (not verified on an official source): the current peruskorko figure; the company tax-return form
//   number for shareholder loans.
// - Worked example (own arithmetic): 10 000 − 4 000 = 6 000 €; 6 000 × 30 % = 1 800 € if total capital income
//   stays ≤ 30 000 €; repayment deadline for a 2026 loan: fifth tax year after 2026 = 2031.
// Updated for 2027 (verified 2026-12-24):
// - Laki 1099/2026 and 1299/2026 (TVL 124 § 2 mom. from tax year 2027): "Pääomatulosta suoritetaan tuloveroa 30 prosenttia
//   ... ylittää 30 000 euroa, pääomatulosta suoritetaan veroa 34 prosenttia" — unchanged. Example moved to a 2027 loan:
//   unpaid on 31.12.2027 → 2027 capital income; fifth tax year after 2027 = 2032.
const VERO = 'https://www.vero.fi';

const SRC = {
  oyl: 'https://www.finlex.fi/fi/lainsaadanto/2006/624',
  tvl: 'https://www.finlex.fi/fi/lainsaadanto/1992/1535',
  pma: 'https://www.finlex.fi/fi/lainsaadanto/2015/1753',
  loanGuide: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/48739/luonnollisen-henkilon-osakeyhtiosta-nostaman-osakaslainan-verotus2/`,
  hiddenDividend: `${VERO}/syventavat-vero-ohjeet/ohje-hakusivu/48147/peitelty-osinko11/`,
  form13En: `${VERO}/en/About-us/contact-us/forms/filling-instructions/13-account-of-shareholder-loans-and-distribution-of-earned-and-capital-income-for-dividends--instructions/`,
};

export const osakaslaina: Guide = {
  slug: 'osakaslaina',
  datePublished: '2026-12-21',
  dateModified: '2027-01-01',
  content: {
    ru: {
      title: 'Можно ли взять деньги из своей Oy в долг (osakaslaina)? Как это облагается налогом?',
      description: 'Заём владельцу из Oy: часть, не возвращённая к 31.12, — доход от капитала (30 %/34 %), проценты, вычет при возврате за 5 лет, учёт и примечания.',
      lead: 'Да, Oy может дать владельцу настоящий заём. Но если вы с семьёй владеете не менее чем 10 % акций, сумма, полученная в течение года и не возвращённая к 31 декабря, облагается у вас как доход от капитала — 30 %, а свыше 30 000 € — 34 %. Возврат в следующие пять лет можно вычесть из доходов от капитала.',
      body: [
        { t: 'h2', x: 'Что говорит закон об акционерных обществах' },
        { t: 'p', x: 'Отдельного запрета на заём акционеру в законе (OYL 624/2006) нет. Но любая операция, которая уменьшает имущество фирмы без деловой причины, считается незаконным распределением средств (OYL 13:1 § 3 mom.), а полученное так нужно вернуть. На практике заём должен быть настоящим: письменный договор, сумма, график возврата и реальная возможность вернуть деньги.' },
        { t: 'h2', x: 'Налог: что не вернули к концу года' },
        { t: 'p', x: 'По TVL 53 a § заём, полученный в налоговом году, облагается как доход от капитала физического лица в той части, которая не возвращена к концу года, — если заёмщик, его супруг и несовершеннолетние дети вместе владеют прямо или косвенно не менее чем 10 % акций или голосов. Ставка: 30 %, а с части доходов от капитала свыше 30 000 € в год — 34 %.' },
        { t: 'h2', x: 'Вернуть до 31 декабря — и проценты' },
        { t: 'p', x: 'Часть, возвращённая в том же году, доходом не считается. Но по такому займу фирма должна брать проценты не ниже базовой ставки (peruskorko), которую утверждает Министерство финансов, если она выше нуля; несобранные проценты могут обложить как скрытые дивиденды (peitelty osinko). По займу, который облагается как доход от капитала, проценты брать не обязательно. Если старый заём гасят новым только ради продления срока вычета, налоговая может применить правило об обходе налогов (VML 28 §).' },
        { t: 'h2', x: 'Возврат позже уменьшает налог' },
        { t: 'p', x: 'Если заём уже обложили налогом, его возврат вычитается из доходов от капитала того года, когда вы платите, — при условии, что деньги возвращены не позднее пятого налогового года после года получения займа. Если доходов от капитала не хватает, возникает дефицит, который в пределах закона уменьшает налог с трудовых доходов (alijäämähyvitys). Скрытыми дивидендами такой заём считают лишь в исключительных случаях — например, если заёмщик был неплатёжеспособен уже при выдаче займа (или заём очень велик для его средств) либо фирма на деле его не взыскивает. Одна лишь поздняя неплатёжеспособность заём скрытыми дивидендами не делает, если фирма пыталась его взыскать.' },
        { t: 'h2', x: 'Пример' },
        { t: 'p', x: 'Владелец 100 % акций берёт у Oy 10 000 € в марте 2027 года и возвращает 4 000 € в ноябре. На 31.12.2027 не возвращено 6 000 € — это его доход от капитала за 2027 год. Если других доходов от капитала немного, налог 30 %, то есть 1 800 €. Если он вернёт 6 000 € в 2028 году, эту сумму можно вычесть из доходов от капитала 2028 года; последний год для вычитаемого возврата — 2032. На возвращённые в ноябре 4 000 € фирма начисляет проценты не ниже базовой ставки, если она положительна.' },
        { t: 'h2', x: 'Учёт, примечания и личные платежи' },
        { t: 'p', x: 'В бухгалтерии фирмы заём — это требование к акционеру в балансе, а не расход. Займы генеральному директору и членам правления показывают в примечаниях к годовому отчёту: общую сумму, изменения за год и основные условия (PMA 3:9 §, также для микрофирм). Фирма подаёт ежегодную информационную декларацию о займах, не возвращённых на конец года, и о возвратах, а акционер проверяет заём в своей налоговой декларации и при необходимости сообщает его сам (форма 13 через OmaVero). Непогашенный заём уменьшает математическую стоимость акций, а от неё зависит, какая часть дивидендов облагается как доход от капитала. Если вы оплатили личные расходы со счёта фирмы и это не оформлено как зарплата или заём и не возмещено быстро, налоговая может считать это скрытыми дивидендами.' },
        { t: 'links', items: [
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 13 luku 1 ja 4 §', href: SRC.oyl },
          { label: 'Finlex: Tuloverolaki 1535/1992, 53 a, 54 c ja 124 §', href: SRC.tvl },
          { label: 'Finlex: Valtioneuvoston asetus 1753/2015 (PMA), 3 luku 9 §', href: SRC.pma },
          { label: 'Vero: Luonnollisen henkilön osakeyhtiöstä nostaman osakaslainan verotus', href: SRC.loanGuide },
          { label: 'Vero: Peitelty osinko', href: SRC.hiddenDividend },
        ] },
        { t: 'h2', x: 'Обычные вопросы — без доплаты' },
        { t: 'p', x: 'Для клиентов Debit Credit обычные вопросы по бухгалтерии и налогам — например, как оформить заём владельцу и что будет с налогом на конец года — входят в обслуживание без доплаты, на русском или финском. Поручения, требующие отдельного изучения, оплачиваются как дополнительная работа.' },
      ],
      faq: [
        { q: 'Если я верну заём 31 декабря, налога не будет?', a: 'Не будет: облагается только часть, не возвращённая к концу года. Но за время займа фирма должна взять проценты не ниже базовой ставки, если она положительна.' },
        { q: 'Обязательно ли брать проценты с займа?', a: 'С займа, который облагается как доход от капитала, — нет. Если заём возвращён в том же году или у вас меньше 10 % акций, нужны проценты не ниже базовой ставки.' },
        { q: 'Я уже заплатил налог с займа. Что даст возврат?', a: 'Возврат вычитается из доходов от капитала в год оплаты, если он сделан не позднее пятого налогового года после года получения займа.' },
      ],
    },
    fi: {
      title: 'Voinko nostaa rahaa osakeyhtiöstäni lainana (osakaslaina)? Miten se verotetaan?',
      description: 'Osakaslaina: vuoden lopussa maksamatta oleva osa on pääomatuloa (30 %/34 %), korko, vähennys takaisinmaksusta 5 vuoden sisällä, kirjaus ja liitetiedot.',
      lead: 'Voit, jos laina on todellinen laina. Jos omistat perheesi kanssa vähintään 10 % osakkeista, verovuonna nostettu ja vuoden lopussa maksamatta oleva määrä verotetaan pääomatulonasi – 30 %, yli 30 000 euron osalta 34 %. Seuraavien viiden vuoden aikana tehdyn takaisinmaksun voi vähentää pääomatuloista.',
      body: [
        { t: 'h2', x: 'Mitä osakeyhtiölaki sanoo' },
        { t: 'p', x: 'Osakeyhtiölaissa (624/2006) ei ole erillistä kieltoa lainata osakkaalle. Jokainen liiketapahtuma, joka vähentää yhtiön varoja ilman liiketaloudellista perustetta, on kuitenkin laitonta varojenjakoa (OYL 13:1 § 3 mom.), ja niin saadut varat on palautettava. Käytännössä lainan pitäisi olla todellinen: kirjallinen sopimus, summa, takaisinmaksuaikataulu ja todellinen kyky maksaa laina takaisin.' },
        { t: 'h2', x: 'Vero: mitä ei ole maksettu vuoden loppuun mennessä' },
        { t: 'p', x: 'TVL 53 a §:n mukaan osakeyhtiöstä verovuonna saadusta rahalainasta verovuoden päättyessä maksamatta oleva määrä on luonnollisen henkilön veronalaista pääomatuloa, jos lainansaaja, hänen puolisonsa ja alaikäiset lapsensa omistavat yhdessä tai erikseen, suoraan tai välillisesti vähintään 10 % osakkeista tai äänistä. Pääomatulon vero on 30 %, ja vuotuisen pääomatulon 30 000 euroa ylittävältä osalta 34 %.' },
        { t: 'h2', x: 'Takaisinmaksu ennen 31.12. – ja korko' },
        { t: 'p', x: 'Samana vuonna takaisin maksettua osaa ei veroteta pääomatulona. Tällaisesta lainasta yhtiön on kuitenkin perittävä korkoa vähintään valtiovarainministeriön vahvistaman peruskoron verran, jos peruskorko on positiivinen; perimättä jätetty korko voidaan verottaa peiteltynä osinkona. Pääomatulona verotettavasta osakaslainasta korkoa ei tarvitse periä. Jos vanha laina maksetaan uudella lainalla vain vähennysajan jatkamiseksi, Verohallinto voi soveltaa veron kiertämistä koskevaa säännöstä (VML 28 §).' },
        { t: 'h2', x: 'Myöhempi takaisinmaksu pienentää veroa' },
        { t: 'p', x: 'Kun pääomatulona verotettu laina maksetaan takaisin, maksu vähennetään sen vuoden pääomatuloista, jona se maksetaan – edellyttäen, että maksu tehdään viimeistään viidentenä verovuonna lainan nostovuoden jälkeen. Jos pääomatuloja ei ole riittävästi, syntyy alijäämä, joka laissa säädetyin rajoin pienentää ansiotulojen veroa (alijäämähyvitys). Peiteltynä osinkona osakaslaina verotetaan vain poikkeustapauksessa, esimerkiksi jos lainansaaja oli maksukyvytön jo lainaa myönnettäessä (tai laina oli hänen varoihinsa nähden hyvin suuri) tai yhtiö ei käytännössä peri saatavaansa. Pelkkä myöhempi maksukyvyttömyys ei tee lainasta peiteltyä osinkoa, jos yhtiö on yrittänyt periä sen.' },
        { t: 'h2', x: 'Esimerkki' },
        { t: 'p', x: 'Yhtiön koko osakekannan omistaja nostaa osakaslainaa 10 000 € maaliskuussa 2027 ja maksaa takaisin 4 000 € marraskuussa. 31.12.2027 maksamatta on 6 000 €, joka on hänen vuoden 2027 pääomatuloaan. Jos muuta pääomatuloa on vähän, vero on 30 % eli 1 800 €. Jos hän maksaa 6 000 € takaisin vuonna 2028, summan voi vähentää vuoden 2028 pääomatuloista; viimeinen vähennyskelpoisen takaisinmaksun vuosi on 2032. Marraskuussa palautetuista 4 000 eurosta yhtiö perii korkoa vähintään peruskoron verran, jos se on positiivinen.' },
        { t: 'h2', x: 'Kirjaus, liitetiedot ja yksityismenot' },
        { t: 'p', x: 'Yhtiön kirjanpidossa laina on taseeseen merkittävä saaminen osakkaalta, ei kulu. Toimitusjohtajalle ja hallituksen jäsenille annetuista lainoista esitetään liitetietona yhteismäärä, muutokset tilikauden aikana ja pääasialliset ehdot (PMA 3:9 §, myös mikroyrityksessä). Yhtiö antaa vuosi-ilmoituksen vuoden lopussa maksamatta olevista osakaslainoista ja takaisinmaksuista, ja osakas tarkistaa lainan omassa veroilmoituksessaan ja ilmoittaa sen tarvittaessa itse (lomake 13 OmaVerossa). Maksamaton laina vähennetään osakkeiden matemaattisesta arvosta, mikä vaikuttaa osingon jakautumiseen pääoma- ja ansiotuloon. Jos maksat yksityismenoja yhtiön tililtä eikä niitä käsitellä palkkana tai osakaslainana eikä korvata pian, ne voidaan verottaa peiteltynä osinkona.' },
        { t: 'links', items: [
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 13 luku 1 ja 4 §', href: SRC.oyl },
          { label: 'Finlex: Tuloverolaki 1535/1992, 53 a, 54 c ja 124 §', href: SRC.tvl },
          { label: 'Finlex: Valtioneuvoston asetus 1753/2015 (PMA), 3 luku 9 §', href: SRC.pma },
          { label: 'Vero: Luonnollisen henkilön osakeyhtiöstä nostaman osakaslainan verotus', href: SRC.loanGuide },
          { label: 'Vero: Peitelty osinko', href: SRC.hiddenDividend },
        ] },
        { t: 'h2', x: 'Tavanomaiset kysymykset ilman lisämaksua' },
        { t: 'p', x: 'Debit Creditin asiakkaiden tavanomaiset kirjanpito- ja verokysymykset, kuten miten osakaslaina kirjataan ja mitä vuoden lopussa maksamattomalle osalle tapahtuu verotuksessa, sisältyvät palveluun ilman lisämaksua suomeksi tai venäjäksi. Erillistä perehtymistä vaativat toimeksiannot veloitetaan lisätöinä.' },
      ],
      faq: [
        { q: 'Jos maksan lainan takaisin 31.12., veroa ei tule?', a: 'Ei tule, koska verotetaan vain vuoden lopussa maksamatta oleva osa. Laina-ajalta yhtiön on kuitenkin perittävä korkoa vähintään peruskoron verran, jos peruskorko on positiivinen.' },
        { q: 'Pitääkö osakaslainasta periä korkoa?', a: 'Pääomatulona verotettavasta lainasta ei. Jos laina maksetaan takaisin samana vuonna tai omistat alle 10 %, korkoa on perittävä vähintään peruskoron verran.' },
        { q: 'Laina on jo verotettu. Mitä takaisinmaksusta seuraa?', a: 'Takaisinmaksu vähennetään maksuvuoden pääomatuloista, jos se tehdään viimeistään viidentenä verovuonna lainan nostovuoden jälkeen.' },
      ],
    },
    en: {
      title: 'Can I take money out of my Oy as a loan (osakaslaina)? How is it taxed?',
      description: 'Shareholder loan from a Finnish Oy: the part unpaid at 31 December is capital income (30 %/34 %), interest, 5-year repayment deduction, books and notes.',
      lead: 'Yes, if it is a genuine loan. If you and your family own at least 10 % of the shares, the amount borrowed during the year and still unpaid on 31 December is taxed as your capital income — 30 %, and 34 % on the part above €30,000. Repayments made within the next five years can be deducted from capital income.',
      body: [
        { t: 'h2', x: 'What the Limited Liability Companies Act says' },
        { t: 'p', x: 'The Act (624/2006) has no separate ban on lending to a shareholder. However, any transaction that reduces the company’s assets without a business reason is an unlawful distribution of assets (chapter 13, section 1, subsection 3), and funds received that way must be returned. In practice the loan should be real: a written agreement, the amount, a repayment schedule and a genuine ability to repay.' },
        { t: 'h2', x: 'Tax: whatever is unpaid at year end' },
        { t: 'p', x: 'Under section 53 a of the Income Tax Act, the part of a loan received from a limited company during the tax year that is unpaid at the end of the year is a natural person’s taxable capital income, if the borrower, their spouse and minor children together or separately own, directly or indirectly, at least 10 % of the shares or votes. Capital income is taxed at 30 %, and at 34 % on the part of annual capital income above €30,000.' },
        { t: 'h2', x: 'Repaying before 31 December — and interest' },
        { t: 'p', x: 'The part repaid in the same year is not taxed as capital income. On such a loan, however, the company must charge interest at least at the base rate (peruskorko) confirmed by the Ministry of Finance, if that rate is positive; uncharged interest may be taxed as a hidden dividend. No interest is needed on a loan taxed as capital income. If an old loan is repaid with a new one only to extend the deduction period, the Tax Administration may apply the tax avoidance rule (section 28 of the Act on Assessment Procedure).' },
        { t: 'h2', x: 'Repaying later reduces your tax' },
        { t: 'p', x: 'When a loan already taxed as capital income is repaid, the repayment is deducted from capital income in the year you pay it, provided it is made by the fifth tax year after the year the loan was taken. If you lack capital income, the deficit reduces the tax on earned income within the statutory limits (alijäämähyvitys). A shareholder loan is taxed as a hidden dividend only in exceptional cases, for example if the borrower was already insolvent when the loan was granted (or the loan was very large for their means), or the company in practice does not collect it. Later insolvency alone does not make it a hidden dividend if the company tried to collect.' },
        { t: 'h2', x: 'Example' },
        { t: 'p', x: 'The sole shareholder borrows €10,000 from the Oy in March 2027 and repays €4,000 in November. On 31 December 2027, €6,000 is unpaid — that is the owner’s capital income for 2027. With little other capital income, the tax is 30 %, or €1,800. If the owner repays the €6,000 in 2028, it can be deducted from 2028 capital income; the last year for a deductible repayment is 2032. On the €4,000 repaid in November, the company charges interest at least at the base rate, if that rate is positive.' },
        { t: 'h2', x: 'Bookkeeping, notes and private expenses' },
        { t: 'p', x: 'In the company’s books the loan is a receivable from the shareholder on the balance sheet, not an expense. Loans to the managing director and board members are disclosed in the notes: the total, changes during the year and the main terms (Government Decree 1753/2015, chapter 3, section 9, micro companies included). The company files an annual information return on shareholder loans unpaid at year end and on repayments, and the shareholder checks the loan in their own tax return and reports it if needed (Form 13 via MyTax). An unpaid loan is subtracted from the mathematical value of the shares, which affects how dividends split between capital and earned income. If you pay private expenses from the company account and they are neither treated as salary or a shareholder loan nor reimbursed soon, they may be taxed as a hidden dividend.' },
        { t: 'links', items: [
          { label: 'Finlex: Limited Liability Companies Act 624/2006, chapter 13, sections 1 and 4 (in Finnish)', href: SRC.oyl },
          { label: 'Finlex: Income Tax Act 1535/1992, sections 53 a, 54 c and 124 (in Finnish)', href: SRC.tvl },
          { label: 'Finlex: Government Decree 1753/2015, chapter 3, section 9 (in Finnish)', href: SRC.pma },
          { label: 'Vero: Taxation of shareholder loans of natural persons (in Finnish)', href: SRC.loanGuide },
          { label: 'Vero: Form 13 — the shareholder’s own report on shareholder loans (instructions)', href: SRC.form13En },
          { label: 'Vero: Peitelty osinko (in Finnish)', href: SRC.hiddenDividend },
        ] },
        { t: 'h2', x: 'Usual questions at no extra cost' },
        { t: 'p', x: 'Debit Credit clients’ usual accounting and tax questions, such as how to document a shareholder loan and what happens to the unpaid part at year end, are answered at no extra cost; assignments requiring separate research are charged as additional work. Our accountant works in Finnish and Russian.' },
      ],
      faq: [
        { q: 'If I repay the loan on 31 December, is there no tax?', a: 'Correct: only the part unpaid at year end is taxed. For the loan period, however, the company must charge interest at least at the base rate, if that rate is positive.' },
        { q: 'Does a shareholder loan have to carry interest?', a: 'Not a loan taxed as capital income. If the loan is repaid in the same year or you own less than 10 %, interest at least at the base rate is required.' },
        { q: 'The loan has already been taxed. What does repaying it do?', a: 'The repayment is deducted from capital income in the year you pay, if it is made by the fifth tax year after the year the loan was taken.' },
      ],
    },
    et: {
      title: 'Kas saan võtta oma osaühingust (Oy) raha laenuna (osakaslaina)? Kuidas seda maksustatakse?',
      description: 'Osanikulaen Soome Oy-st: 31.12 tagasi maksmata osa on kapitalitulu (30 %/34 %), intress, tagasimakse mahaarvamine 5 aasta jooksul, kirjendus.',
      lead: 'Saab, kui tegemist on päris laenuga. Kui teie ja teie pere omate vähemalt 10 % osadest, maksustatakse aasta jooksul võetud ja 31. detsembriks tagasi maksmata summa teie kapitalituluna – 30 %, üle 30 000 € osalt 34 %. Järgmise viie aasta jooksul tehtud tagasimakse saab kapitalitulust maha arvata.',
      body: [
        { t: 'h2', x: 'Mida ütleb Soome osaühinguseadus' },
        { t: 'p', x: 'Osaühinguseaduses (OYL 624/2006) ei ole eraldi keeldu osanikule laenu anda. Iga tehing, mis vähendab ühingu vara ilma ärilise põhjuseta, on aga ebaseaduslik vara jaotamine (OYL 13:1 § 3 mom.) ja nii saadud raha tuleb tagastada. Praktikas peaks laen olema päris: kirjalik leping, summa, tagasimakse ajakava ja tegelik võime laen tagasi maksta.' },
        { t: 'h2', x: 'Maks: mis on aasta lõpuks tasumata' },
        { t: 'p', x: 'Tulumaksuseaduse (TVL) 53 a § järgi on osaühingult maksuaastal saadud laenu aasta lõpus tasumata osa füüsilise isiku maksustatav kapitalitulu, kui laenusaaja, tema abikaasa ja alaealised lapsed omavad koos või eraldi, otse või kaudselt vähemalt 10 % osadest või häältest. Kapitalitulu maks on 30 % ja aastase kapitalitulu 30 000 eurot ületavalt osalt 34 %.' },
        { t: 'h2', x: 'Tagasimakse enne 31. detsembrit – ja intress' },
        { t: 'p', x: 'Samal aastal tagasi makstud osa kapitalituluna ei maksustata. Sellise laenu pealt peab ühing aga võtma intressi vähemalt rahandusministeeriumi kinnitatud baasintressi (peruskorko) ulatuses, kui see on positiivne; võtmata jäetud intressi võidakse maksustada varjatud dividendina (peitelty osinko). Kapitalituluna maksustatava laenu pealt intressi võtma ei pea. Kui vana laen makstakse uue laenuga ainult mahaarvamise aja pikendamiseks, võib Soome maksuamet (Vero) rakendada maksudest kõrvalehoidumise sätet (VML 28 §).' },
        { t: 'h2', x: 'Hilisem tagasimakse vähendab maksu' },
        { t: 'p', x: 'Kui juba kapitalituluna maksustatud laen makstakse tagasi, arvatakse makse maha selle aasta kapitalitulust, mil maksate – tingimusel, et makse tehakse hiljemalt viiendal maksuaastal pärast laenu võtmise aastat. Kui kapitalitulu ei jätku, tekib puudujääk, mis seaduse piires vähendab töötulu maksu (alijäämähyvitys). Varjatud dividendina maksustatakse osanikulaenu ainult erandjuhul, näiteks kui laenusaaja oli maksejõuetu juba laenu andmisel (või laen oli tema võimalusi arvestades väga suur) või ühing laenu tegelikult sisse ei nõua. Ainuüksi hilisem maksejõuetus ei tee laenust varjatud dividendi, kui ühing on püüdnud seda sisse nõuda.' },
        { t: 'h2', x: 'Näide' },
        { t: 'p', x: 'Ainuomanik võtab märtsis 2027 Oy-st laenu 10 000 € ja maksab novembris tagasi 4 000 €. 31.12.2027 on tasumata 6 000 € – see on tema 2027. aasta kapitalitulu. Kui muud kapitalitulu on vähe, on maks 30 % ehk 1 800 €. Kui ta maksab 6 000 € tagasi 2028. aastal, saab selle 2028. aasta kapitalitulust maha arvata; viimane mahaarvatava tagasimakse aasta on 2032. Novembris tagastatud 4 000 € pealt võtab ühing intressi vähemalt baasintressi ulatuses, kui see on positiivne.' },
        { t: 'h2', x: 'Kirjendus, lisad ja isiklikud kulud' },
        { t: 'p', x: 'Ühingu raamatupidamises on laen bilansis nõue osaniku vastu, mitte kulu. Juhatuse liikmetele ja tegevjuhile antud laenud avalikustatakse aastaaruande lisades: kogusumma, muutused aasta jooksul ja põhitingimused (PMA 3:9 §, ka mikroettevõttel). Ühing esitab maksuametile iga-aastase teatise aasta lõpus tasumata osanikulaenudest ja tagasimaksetest, osanik aga kontrollib laenu oma maksudeklaratsioonis ja vajadusel teatab selle ise (vorm 13 OmaVero kaudu). Tasumata laen arvatakse maha osade matemaatilisest väärtusest, mis mõjutab dividendi jagunemist kapitali- ja töötuluks. Kui maksate isiklikke kulusid ühingu kontolt ja neid ei vormistata palgana ega laenuna ega hüvitata kiiresti, võidakse neid maksustada varjatud dividendina.' },
        { t: 'links', items: [
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 13 luku 1 ja 4 §', href: SRC.oyl },
          { label: 'Finlex: Tuloverolaki 1535/1992, 53 a, 54 c ja 124 §', href: SRC.tvl },
          { label: 'Finlex: Valtioneuvoston asetus 1753/2015 (PMA), 3 luku 9 §', href: SRC.pma },
          { label: 'Vero: Luonnollisen henkilön osakeyhtiöstä nostaman osakaslainan verotus', href: SRC.loanGuide },
          { label: 'Vero: vorm 13 – osaniku enda teatis osanikulaenude kohta (juhend, inglise keeles)', href: SRC.form13En },
        ] },
        { t: 'h2', x: 'Tavapärased küsimused ilma lisatasuta' },
        { t: 'p', x: 'Debit Crediti klientide tavapärased raamatupidamis- ja maksuküsimused, näiteks kuidas osanikulaen vormistada ja mis saab aasta lõpus tasumata osast, kuuluvad teenuse sisse lisatasuta; eraldi uurimist vajavad ülesanded on tasulised lisatööd. Raamatupidaja suhtleb soome ja vene keeles.' },
      ],
      faq: [
        { q: 'Kui maksan laenu tagasi 31. detsembril, siis maksu ei tule?', a: 'Ei tule, sest maksustatakse ainult aasta lõpus tasumata osa. Laenuperioodi eest peab ühing aga võtma intressi vähemalt baasintressi ulatuses, kui see on positiivne.' },
        { q: 'Kas osanikulaenult tuleb võtta intressi?', a: 'Kapitalituluna maksustatavalt laenult mitte. Kui laen makstakse tagasi samal aastal või omate alla 10 %, on vaja intressi vähemalt baasintressi ulatuses.' },
        { q: 'Laen on juba maksustatud. Mida tagasimakse annab?', a: 'Tagasimakse arvatakse maha maksmise aasta kapitalitulust, kui see tehakse hiljemalt viiendal maksuaastal pärast laenu võtmise aastat.' },
      ],
    },
    uk: {
      title: 'Чи можу я взяти гроші зі своєї Oy у позику (osakaslaina)? Як це оподатковується?',
      description: 'Позика власнику з Oy: частина, не повернута до 31.12, — дохід від капіталу (30 %/34 %), відсотки, вирахування повернення за 5 років, облік.',
      lead: 'Так, якщо це справжня позика. Якщо ви з родиною володієте щонайменше 10 % акцій, сума, отримана протягом року й не повернута до 31 грудня, оподатковується як ваш дохід від капіталу — 30 %, а понад 30 000 € — 34 %. Повернення в наступні п’ять років можна вирахувати з доходів від капіталу.',
      body: [
        { t: 'h2', x: 'Що каже закон про акціонерні товариства' },
        { t: 'p', x: 'Окремої заборони позичати акціонеру в законі (OYL 624/2006) немає. Але будь-яка операція, яка зменшує майно фірми без ділової причини, вважається незаконним розподілом коштів (OYL 13:1 § 3 mom.), і отримане так треба повернути. На практиці позика має бути справжньою: письмовий договір, сума, графік повернення і реальна змога повернути гроші.' },
        { t: 'h2', x: 'Податок: що не повернули до кінця року' },
        { t: 'p', x: 'За TVL 53 a § позика, отримана в податковому році, оподатковується як дохід від капіталу фізичної особи в тій частині, яку не повернуто до кінця року, — якщо позичальник, його чоловік чи дружина та неповнолітні діти разом або окремо, прямо чи опосередковано володіють щонайменше 10 % акцій або голосів. Ставка 30 %, а з частини річних доходів від капіталу понад 30 000 € — 34 %.' },
        { t: 'h2', x: 'Повернути до 31 грудня — і відсотки' },
        { t: 'p', x: 'Частина, повернута в тому ж році, доходом від капіталу не вважається. Але за такою позикою фірма має брати відсотки не нижче базової ставки (peruskorko), яку затверджує Міністерство фінансів, якщо вона вища за нуль; незібрані відсотки можуть оподаткувати як приховані дивіденди (peitelty osinko). За позикою, що оподатковується як дохід від капіталу, відсотки брати не обов’язково. Якщо стару позику гасять новою лише заради продовження строку вирахування, Податкова адміністрація (Vero) може застосувати правило про ухилення від податків (VML 28 §).' },
        { t: 'h2', x: 'Пізніше повернення зменшує податок' },
        { t: 'p', x: 'Якщо позику вже оподаткували як дохід від капіталу, її повернення вираховується з доходів від капіталу того року, коли ви платите, — за умови, що гроші повернуто не пізніше п’ятого податкового року після року отримання позики. Якщо доходів від капіталу не вистачає, виникає дефіцит, який у межах закону зменшує податок з трудових доходів (alijäämähyvitys). Прихованими дивідендами таку позику вважають лише у виняткових випадках — наприклад, якщо позичальник був неплатоспроможний уже під час видачі позики (або позика дуже велика для його статків) чи фірма фактично її не стягує. Сама лише пізніша неплатоспроможність не робить позику прихованими дивідендами, якщо фірма намагалася її стягнути.' },
        { t: 'h2', x: 'Приклад' },
        { t: 'p', x: 'Власник 100 % акцій бере в Oy 10 000 € у березні 2027 року й повертає 4 000 € у листопаді. На 31.12.2027 не повернуто 6 000 € — це його дохід від капіталу за 2027 рік. Якщо інших доходів від капіталу мало, податок 30 %, тобто 1 800 €. Якщо він поверне 6 000 € у 2028 році, цю суму можна вирахувати з доходів від капіталу 2028 року; останній рік для вирахуваного повернення — 2032. На повернуті в листопаді 4 000 € фірма нараховує відсотки не нижче базової ставки, якщо вона додатна.' },
        { t: 'h2', x: 'Облік, примітки та особисті платежі' },
        { t: 'p', x: 'У бухгалтерії фірми позика — це вимога до акціонера в балансі, а не витрата. Позики генеральному директору й членам правління показують у примітках до річного звіту: загальну суму, зміни за рік і основні умови (PMA 3:9 §, також для мікрофірм). Фірма подає щорічну інформаційну декларацію про позики, не повернуті на кінець року, і про повернення, а акціонер перевіряє позику у своїй податковій декларації та за потреби повідомляє її сам (форма 13 через OmaVero). Неповернута позика зменшує математичну вартість акцій, а від неї залежить, яка частина дивідендів оподатковується як дохід від капіталу. Якщо ви оплатили особисті витрати з рахунку фірми і це не оформлено як зарплату чи позику та не відшкодовано швидко, податкова може вважати це прихованими дивідендами.' },
        { t: 'links', items: [
          { label: 'Finlex: Osakeyhtiölaki 624/2006, 13 luku 1 ja 4 §', href: SRC.oyl },
          { label: 'Finlex: Tuloverolaki 1535/1992, 53 a, 54 c ja 124 §', href: SRC.tvl },
          { label: 'Finlex: Valtioneuvoston asetus 1753/2015 (PMA), 3 luku 9 §', href: SRC.pma },
          { label: 'Vero: Luonnollisen henkilön osakeyhtiöstä nostaman osakaslainan verotus', href: SRC.loanGuide },
          { label: 'Vero: форма 13 — власне повідомлення акціонера про позики (інструкція англійською)', href: SRC.form13En },
        ] },
        { t: 'h2', x: 'Поточні питання — без доплати' },
        { t: 'p', x: 'Для клієнтів Debit Credit поточні питання з бухгалтерії та податків — наприклад, як оформити позику власнику і що буде з податком на кінець року — входять в обслуговування без доплати, фінською або російською. Завдання, що потребують окремого вивчення, оплачуються як додаткова робота.' },
      ],
      faq: [
        { q: 'Якщо я поверну позику 31 грудня, податку не буде?', a: 'Не буде: оподатковується лише частина, не повернута до кінця року. Але за час позики фірма має взяти відсотки не нижче базової ставки, якщо вона додатна.' },
        { q: 'Чи обов’язково брати відсотки з позики?', a: 'З позики, що оподатковується як дохід від капіталу, — ні. Якщо позику повернуто в тому ж році або у вас менше 10 % акцій, потрібні відсотки не нижче базової ставки.' },
        { q: 'Я вже заплатив податок з позики. Що дасть повернення?', a: 'Повернення вираховується з доходів від капіталу в рік оплати, якщо його зроблено не пізніше п’ятого податкового року після року отримання позики.' },
      ],
    },
  },
};
