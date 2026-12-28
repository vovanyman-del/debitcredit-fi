import type { FreeInvoiceCopy } from './types';

export const et: FreeInvoiceCopy = {
  how: {
    title: 'Kuidas see käib',
    steps: [
      'Kirjuta, kellele arve on, mille eest ja mis on hind ilma käibemaksuta.',
      'Lisa enda andmed: Y-tunnus, nimi, aadress ja pangakonto number.',
      'Kontrolli valmis arvet ja laadi PDF alla.',
    ],
    note: 'Kliendile saadad arve ise, näiteks e-posti või sõnumiga.',
  },
  loading: 'Vorm laadib…',
  failed: 'Vorm ei avanenud. Värskenda lehte või kirjuta aadressile [vladimir@debitcredit.fi](mailto:vladimir@debitcredit.fi), aitame arvega.',
  leave: { title: 'Arve ei ole veel alla laaditud', text: 'Kui lahkud lehelt või vahetad keelt, läheb sisestatu kaotsi.', stay: 'Jää siia', go: 'Lahku' },
  noscript: 'Arve täitmiseks lülita brauseris sisse JavaScript. Ülejäänud leht töötab ka ilma selleta.',
  cta: 'Vaata, kuidas see töötab',
  sections: [
    {
      id: 'tiedot-laskussa',
      title: 'Mis peab arvel olema',
      body: [
        'Kohustuslikud andmed on kirjas [Soome käibemaksuseaduse §-s 209 e](law). Lihtsalt öeldes peab arvelt näha olema:',
        [
          'arve kuupäev ja number;',
          'kes arve esitab: nimi, aadress ja Y-tunnus;',
          'kellele: nimi ja aadress;',
          'mida tegid või müüsid ja kui palju;',
          'millal töö tehti, kui see ei olnud arve kuupäeval;',
          'hind ilma käibemaksuta, maksumäär ja maksusumma, kui oled käibemaksukohustuslane;',
          'märge, et käibemaksu ei lisata, kui müüd ilma selleta.',
        ],
        'Töö kuupäeva jaoks on vormis eraldi väli. Kui täpset päeva pole, vali kuu.',
        'Real on alati kogus (vaikimisi 1), ühik ja ühiku hind ilma käibemaksuta. Kogu teenus korraga: jäta 1 ja kirjuta kogu summa.',
        'Kui arve summa koos käibemaksuga on kuni 400 €, [piisab lühemast variandist](invoice): kuupäev, müüja ja tema Y-tunnus, mida müüdi ja kui palju on hinnas käibemaksu.',
      ],
    },
    {
      id: 'toiminimi',
      title: 'Arve toiminimi alt',
      body: [
        'Toiminimi (Soome FIE) ja Oy arvele kehtivad samad reeglid. Kasuta nime, millega oled registris, ja lisa kindlasti Y-tunnus: [see peab ettevõtja dokumentidel olema](invoice).',
        'Toiminimi nime ja aadressi vorm Y-tunnuse järgi sageli ei leia. See on tavaline, kirjuta need ise.',
        'Esimese arve number võib olla 1 ja edasi lähevad numbrid järjest. [Sama numbrit ei tohi ühel majandusaastal kaks korda kasutada](invoice).',
        'Salvesta PDF endale, sest siia lehele see ei jää. Käibemaksukohustuslane hoiab oma arvete koopiad alles [vähemalt kuus aastat](invoice), arvates järgmise aasta algusest.',
      ],
    },
    {
      id: 'alv',
      title: 'Millal lisada käibemaks (ALV)?',
      body: [
        'Ilma käibemaksukohustuslaseks registreerumata võid tegutseda ainult siis, kui käive on [nii sel kui ka eelmisel kalendriaastal kuni 20 000 €](small). Kas piir täitub aasta jooksul? Käibemaks tuleb lisada [alates müügist, millega piir ületatakse](register), seega registreeru aegsasti. Alla piiri võid registreeruda ka vabatahtlikult.',
        '**Sa ei ole registris.** Siis [ei tohi arvele käibemaksu lisada](invoice). Vali vormis „Ei“ ja arvele tuleb märge, et sa ei ole käibemaksukohustuslane.',
        '**Sa oled registris.** Maks lisatakse sinu hinnale. [Tavaline määr on 25,5%](rates) ja selle alla käivad koristamine, remont, juuksur ja enamik teisi teenuseid. Toidu, takso ja hotelli määr on 13,5%, ajalehtedel ja ajakirjadel 10%.',
        'Näide: töö maksab 400 €, käibemaks 25,5% on 102 € ja klient maksab 502 €. Ta maksab sulle kogu summa ja sina annad maksu edasi maksuametile. Ehitustööl firmale võib olla teisiti, sellest allpool.',
        'Kas sa ei mäleta, kas oled registris? Otsi oma Y-tunnuse järgi lehelt [ytj.fi](ytj).',
        'Oluline on, kas olid registris töö tegemise päeval: [siis tekib maksukohustus](law). YTJ näitab ainult tänast seisu. Kui registreerusid hiljuti, kontrolli kuupäeva.',
      ],
    },
    {
      id: 'rakennusala',
      title: 'Ehitustöö firmale',
      body: [
        'Oled käibemaksukohustuslane ja tegid ehitustööd firmale, kes tegeleb ehitusega? Siis käibemaksu arvele ei lisata: [seaduse järgi maksab selle maksuametile tellija](building). Soome keeles on see käännetty verovelvollisuus ehk pöördmaksustamine.',
        'Selline tellija ei ole alati ehitusfirma. [Haldusfirma, kes võtab klientidelt pidevalt remonditööde eest raha](buildingGuide), kuulub samuti siia, isegi kui remont on tema jaoks väike osa tööst. Pood või kohvik, mille ruume sa remondid, tavaliselt ei kuulu: talle teed arve käibemaksuga.',
        'Selline arve erineb tavalisest:',
        [
          'arvel on ainult hind ilma käibemaksuta, maksu sellele ei lisata;',
          'arvel on tellija Y-tunnus;',
          'arvel on sõnad „käännetty verovelvollisuus“ ja viide käibemaksuseaduse §-le 8 c.',
        ],
        'Reegel ei kehti, kui tellija on eraisik või kui müüd ainult materjale.',
        'Vorm küsib ühe küsimuse: kas see on ehitustöö firmale, kes tegeleb ehitusega. „Jah“, kui tellija müüb pidevalt ehitustöid, annab nendeks töötajaid, ehitab või remondib hooneid müügiks (ise või alltöövõtjate kaudu) või müüb sinu töö sellisele firmale edasi. Siis käibemaksu arvele ei lisata: seaduse järgi maksab selle maksuametile tellija (AVL 8 c §). Kas sa ei tea? [Selle peab välja selgitama müüja](building), seega küsi tellijalt: „Sovelletaanko tähän työhön rakennusalan käännettyä verovelvollisuutta (AVL 8 c §)?“',
        'Kui sa ise ei ole käibemaksukohustuslane, [siis pöördmaksustamist ei kasutata](buildingGuide): teed tavalise arve ilma käibemaksuta.',
        'Näited ja deklareerimine OmaVeros on juhendis [Ehitusala pöördmaksustamine](/opas/rakennusalan-kaannetty-arvonlisavero).',
      ],
    },
    {
      id: 'tiedot',
      title: 'Mis saab sinu andmetest',
      body: [
        'Arve tegemiseks saadab vorm sisestatu meie serverisse. Me ei salvesta seal ei sinu andmeid ega valmis arvet. Y-tunnust kontrollime registrist YTJ.',
        'Tehisaru tõlgib ainult ridade sõnad. Arvud ja summad paneb arvele programm; ta ei näe ei numbreid ega muid andmeid. Kui tõlge ei vasta, palub vorm rea ise soome või inglise keeles kirjutada või jätta nii, nagu on.',
        'Kas sa ei taha oma andmeid iga kord uuesti kirjutada? Vajuta pärast allalaadimist „Jäta selles telefonis meelde“ (või „…arvutis…“). See kirje on sinu brauseris, serveris me seda ei hoia. Käibemaksukohustust me meelde ei jäta: vaatame selle iga kord registrist või küsime. Loe lähemalt [privaatsuspoliitikast](/tietosuoja).',
      ],
    },
  ],
  faqTitle: 'Korduvad küsimused',
  faq: [
    { q: 'Kas see on päriselt tasuta?', a: 'Jah. Kontot ega pangakaarti pole vaja. Arve allservas on väike rida „Tehty Vaavolla · vaavo.fi · debitcredit.fi“.' },
    { q: 'Kas arve peab olema soome keeles?', a: 'Ei, [seadus lubab mis tahes keelt](law). Soome kliendil ja tema raamatupidajal on aga kõige lihtsam vastu võtta soome- või ingliskeelset arvet, seepärast tuleb arve ühes neist keeltest.' },
    { q: 'Kas võin esitada arve eraisikule?', a: 'Jah. Ostja Y-tunnust pole siis vaja, piisab nimest ja aadressist. Käibemaksuseadus [nõuab arvet, kui ostja on ettevõte või organisatsioon](law), kuid võid selle anda ka eraisikule.' },
    { q: 'Milline maksetähtaeg arvele tuleb?', a: '14 päeva, kuupäeva paneb vorm ise. Ettevõtete vahel tuleb [üle 30-päevases tähtajas sõnaselgelt kokku leppida](terms).' },
    { q: 'Arvel on viga. Mida teha?', a: 'Tee uus arve järgmise numbriga ja kirjuta reale, millist arvet see asendab: [parandatud arve peab viitama varasemale](invoice). Kui summat tuleb vähendada või raha tagastada, on vaja kreeditarvet. Selle kohta on [eraldi juhend](/opas/laskun-korjaaminen-hyvityslasku).' },
    { q: 'Kas see on e-arve (verkkolasku)?', a: 'Ei, see on PDF. Ettevõttel [on õigus küsida e-arvet](einvoice), kui teie mõlema käive on majandusaastas üle 10 000 €. Siis on vaja programmi, mis saadab e-arveid.' },
  ],
  checked: 'Reeglid on kontrollitud lehtedelt vero.fi ja finlex.fi 28.12.2026.',
};
