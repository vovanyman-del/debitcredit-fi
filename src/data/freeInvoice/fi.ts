import type { FreeInvoiceCopy } from './types';

export const fi: FreeInvoiceCopy = {
  how: {
    title: 'Näin se toimii',
    steps: [
      'Kirjoita, kenelle lasku on, mistä se on ja mitä työ maksaa ilman ALV:tä.',
      'Lisää omat tietosi: Y-tunnus, nimi, osoite ja tilinumero.',
      'Tarkista valmis lasku ja lataa PDF.',
    ],
    note: 'Lähetät laskun asiakkaalle itse, esimerkiksi sähköpostilla tai viestillä.',
  },
  loading: 'Lomake latautuu…',
  failed: 'Lomake ei latautunut. Päivitä sivu tai kirjoita meille, niin autamme laskun kanssa.',
  noscript: 'Laskun täyttäminen vaatii JavaScriptin. Muu sivu toimii ilman sitä.',
  cta: 'Katso, miten se toimii',
  sections: [
    {
      id: 'tiedot-laskussa',
      title: 'Mitä laskussa pitää olla',
      body: [
        'Pakolliset tiedot luetellaan [arvonlisäverolain 209 e §:ssä](law). Selkokielellä laskusta pitää näkyä:',
        [
          'laskun päiväys ja numero',
          'kuka laskuttaa: nimi, osoite ja Y-tunnus',
          'ketä laskutetaan: nimi ja osoite',
          'mitä teit tai myit ja kuinka paljon',
          'milloin työ tehtiin, jos se ei ole sama päivä kuin laskun päiväys',
          'veroton hinta, verokanta ja veron määrä, jos olet ALV-velvollinen',
          'merkintä verottomuudesta, jos myyt ilman ALV:tä.',
        ],
        'Työn ajankohta on helpointa kirjoittaa suoraan riville: ”Seinien maalaus 14.–16.12.2026”.',
        'Kun loppusumma on veroineen enintään 400 €, [suppeammat tiedot riittävät](invoice): päiväys, myyjä ja Y-tunnus, mitä myytiin ja paljonko hinnassa on veroa.',
      ],
    },
    {
      id: 'toiminimi',
      title: 'Lasku toiminimellä',
      body: [
        'Laskua koskevat samat säännöt toiminimellä ja osakeyhtiöllä. Käytä nimeä, jolla olet rekisterissä, ja muista Y-tunnus: [se kuuluu yrittäjän asiakirjoihin](invoice).',
        'Lomake ei aina löydä toiminimen nimeä ja osoitetta Y-tunnuksella. Se ei haittaa, kirjoita ne itse.',
        'Ensimmäisen laskun numero voi olla 1, ja siitä jatketaan järjestyksessä. [Samaa numeroa ei saa käyttää kahdesti samalla tilikaudella](invoice).',
        'Tallenna PDF itsellesi, sillä se ei jää sivustolle. ALV-velvollinen säilyttää laskujensa kopiot [vähintään kuusi vuotta](invoice) seuraavan vuoden alusta laskien.',
      ],
    },
    {
      id: 'alv',
      title: 'Milloin laskuun lisätään ALV?',
      body: [
        'ALV-rekisteriin on ilmoittauduttava, kun liikevaihto [ylittää 20 000 € kalenterivuodessa](register). Sitä pienemmällä liikevaihdolla voit laskuttaa ilman ALV:tä tai rekisteröityä vapaaehtoisesti.',
        '**Et ole ALV-rekisterissä.** Silloin laskuun [ei saa lisätä arvonlisäveroa](invoice). Valitse lomakkeessa ”En”, niin laskuun tulee merkintä siitä, ettet ole ALV-velvollinen.',
        '**Olet ALV-rekisterissä.** Vero lisätään hintaasi. [Yleinen verokanta on 25,5 %](rates), ja se koskee esimerkiksi siivousta, remontteja, kampaamoa ja useimpia muita palveluja. Ruoan, taksin ja hotellin verokanta on 13,5 % ja lehtien 10 %.',
        'Esimerkki: työ maksaa 400 €, ALV 25,5 % on 102 € ja asiakas maksaa 502 €.',
        'Etkö muista, oletko rekisterissä? Hae Y-tunnuksellasi osoitteessa [ytj.fi](ytj).',
      ],
    },
    {
      id: 'rakennusala',
      title: 'Kun asiakas on rakennusliike',
      body: [
        'Oletko ALV-velvollinen ja teet rakennustyötä yritykselle, joka itse myy rakentamispalveluja säännöllisesti? Silloin [arvonlisäveron maksaa asiakas, et sinä](building). Tätä kutsutaan käännetyksi verovelvollisuudeksi.',
        'Tällainen lasku eroaa tavallisesta:',
        [
          'siinä on vain veroton hinta, eikä siihen lisätä veroa',
          'siinä on asiakkaan Y-tunnus',
          'siinä lukee ”käännetty verovelvollisuus” ja viitataan arvonlisäverolain 8 c §:ään.',
        ],
        'Sääntö ei koske yksityisasiakasta eikä pelkkien tarvikkeiden myyntiä. [Myyjän vastuulla on selvittää](building), täyttääkö asiakas ehdot. Jos olet epävarma, kysy asiakkaalta ennen laskutusta.',
        'Jos et itse ole ALV-velvollinen, [käännettyä verovelvollisuutta ei sovelleta](buildingGuide). Teet silloin tavallisen laskun ilman ALV:tä.',
        'Esimerkit ja ilmoittaminen OmaVerossa ovat oppaassa [Rakennusalan käännetty arvonlisävero](/opas/rakennusalan-kaannetty-arvonlisavero).',
      ],
    },
    {
      id: 'tiedot',
      title: 'Mitä tiedoillesi tapahtuu',
      body: [
        'Emme tallenna laskua emmekä kirjoittamiasi tietoja. Tekoäly kääntää rivien tekstit, ja yrityksen tiedot tarkistetaan YTJ-rekisteristä.',
        'Etkö halua kirjoittaa omia tietojasi joka kerta? Paina latauksen jälkeen ”Muista tällä puhelimella” (tai ”…tietokoneella”). Tiedot jäävät omaan selaimeesi, eivät meille. Lue lisää [tietosuojaselosteesta](/tietosuoja).',
      ],
    },
  ],
  faqTitle: 'Usein kysyttyä',
  faq: [
    { q: 'Onko tämä oikeasti ilmainen?', a: 'On. Et tarvitse tunnuksia etkä maksukorttia. Laskun alareunassa on pieni rivi ”Tehty Vaavolla · vaavo.fi · debitcredit.fi”.' },
    { q: 'Onko laskun oltava suomeksi?', a: 'Ei, [laki sallii minkä tahansa kielen](law). Suomalaisen asiakkaan ja hänen kirjanpitäjänsä on kuitenkin helpointa käsitellä suomen- tai englanninkielistä laskua, joten lasku tehdään jommallakummalla.' },
    { q: 'Voinko laskuttaa yksityishenkilöä?', a: 'Voit. Ostajan Y-tunnusta ei silloin tarvita, nimi ja osoite riittävät. Arvonlisäverolaki [vaatii laskun, kun ostaja on yritys tai muu organisaatio](law), mutta voit antaa sen myös yksityisasiakkaalle.' },
    { q: 'Mikä laskun maksuaika on?', a: '14 päivää, ja lomake laskee eräpäivän. Yritysten välillä [yli 30 päivän maksuajasta on sovittava nimenomaisesti](terms).' },
    { q: 'Laskussa on virhe. Mitä teen?', a: 'Tee uusi lasku seuraavalla numerolla ja kirjoita riville, minkä laskun se korvaa: [korjatun laskun on viitattava aiempaan](invoice). Jos summaa pitää pienentää tai palauttaa, tarvitset hyvityslaskun. Siitä on [oma opas](/opas/laskun-korjaaminen-hyvityslasku).' },
    { q: 'Onko tämä verkkolasku?', a: 'Ei, tämä on PDF. Yritys [voi pyytää laskun verkkolaskuna](einvoice), jos teidän molempien liikevaihto on yli 10 000 € tilikaudessa. Silloin tarvitset ohjelman, joka lähettää verkkolaskuja.' },
  ],
  checked: 'Säännöt tarkistettu vero.fi- ja finlex.fi-sivuilta 28.12.2026.',
};
