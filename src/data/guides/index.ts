import type { Guide } from './types';
import { toiminimiVaiOy } from './toiminimi-vai-oy';
import { osakeyhtionPerustaminen } from './osakeyhtion-perustaminen';
import { kevytyrittajyysVaiToiminimi } from './kevytyrittajyys-vai-toiminimi';
import { osinkoVaiPalkka } from './osinko-vai-palkka';
import { kirjanpidonHinta } from './kirjanpidon-hinta';
import { toiminimenVerotus } from './toiminimen-verotus';
import { yrittajanVahennykset } from './yrittajan-vahennykset';
import { ennakkovero } from './ennakkovero';
import { alvOpas } from './alv-opas';
import { palkanlaskenta } from './palkanlaskenta';
import { starttiraha } from './starttiraha';
import { tilitoimistonVaihto } from './tilitoimiston-vaihto';
import { yhdistyksenKirjanpito } from './yhdistyksen-kirjanpito';
import { virolainenOuSuomessa } from './virolainen-ou-suomessa';
import { rakennusalanKaannettyArvonlisavero } from './rakennusalan-kaannetty-arvonlisavero';
import { kilometrikorvausPaivaraha2026 } from './kilometrikorvaus-paivaraha-2026';
import { ajopaivakirja } from './ajopaivakirja';
import { ensimmainenTyontekija } from './ensimmainen-tyontekija';
import { verotili } from './verotili';
import { yelVakuutus } from './yel-vakuutus';
import { tilinpaatosPienyritykselle } from './tilinpaatos-pienyritykselle';
import { ulkomaalainenYrittajaSuomessa } from './ulkomaalainen-yrittaja-suomessa';
import { pikkujoulutJaJoululahjat } from './pikkujoulut-ja-joululahjat';
import { venajankielinenTilitoimisto } from './venajankielinen-tilitoimisto';
import { palkkailmoitusTulorekisteriin } from './palkkailmoitus-tulorekisteriin';
import { lounasYrityksenKortilla } from './lounas-yrityksen-kortilla';
import { laskunKorjaaminenHyvityslasku } from './laskun-korjaaminen-hyvityslasku';
import { alvLaskeminenVerollisestaHinnasta } from './alv-laskeminen-verollisesta-hinnasta';
import { palkkaItselleTosite } from './palkka-itselle-tosite';
import { taksiyrittajanKirjanpito } from './taksiyrittajan-kirjanpito';
import { ravintolanKirjanpito } from './ravintolan-kirjanpito';
import { toiminimenLopettaminen } from './toiminimen-lopettaminen';
import { tyokalutOsamaksullaOmissaNimissa } from './tyokalut-osamaksulla-omissa-nimissa';
import { matkalaskuJaKuitit } from './matkalasku-ja-kuitit';
import { stripeMaksutKirjanpidossa } from './stripe-maksut-kirjanpidossa';
import { vuokrasopimusTositteena } from './vuokrasopimus-tositteena';
import { yrityksenVuosijuhlaOsakeyhtiossa } from './yrityksen-vuosijuhla-osakeyhtiossa';
import { vanhatOstolaskutMaksettuMyohemmin } from './vanhat-ostolaskut-maksettu-myohemmin';
import { vakuutuksetIlmanYelia } from './vakuutukset-ilman-yelia';
import { yrityksenOsoitteenMuutos } from './yrityksen-osoitteen-muutos';
import { saldovahvistusVastapuolenKanssa } from './saldovahvistus-vastapuolen-kanssa';
import { kuittienSailyttaminen } from './kuittien-sailyttaminen';
import { hankinnatEnnenVuodenvaihdetta } from './hankinnat-ennen-vuodenvaihdetta';
import { osakaslaina } from './osakaslaina';
import { varastonInventointiTilikaudenLopussa } from './varaston-inventointi-tilikauden-lopussa';
import { luottotappioMaksamatonLasku } from './luottotappio-maksamaton-lasku';
import { lahjakorttienMyynti } from './lahjakorttien-myynti';
import { toiminimenOmaPankkitili } from './toiminimen-oma-pankkitili';

export * from './types';

// Order shown on the hub; drives routing, prerender and the sitemap.
export const guides: Guide[] = [
  venajankielinenTilitoimisto,
  toiminimiVaiOy,
  osakeyhtionPerustaminen,
  kevytyrittajyysVaiToiminimi,
  osinkoVaiPalkka,
  kirjanpidonHinta,
  toiminimenVerotus,
  yrittajanVahennykset,
  ennakkovero,
  alvOpas,
  palkanlaskenta,
  starttiraha,
  tilitoimistonVaihto,
  yhdistyksenKirjanpito,
  virolainenOuSuomessa,
  rakennusalanKaannettyArvonlisavero,
  kilometrikorvausPaivaraha2026,
  ajopaivakirja,
  ensimmainenTyontekija,
  verotili,
  yelVakuutus,
  tilinpaatosPienyritykselle,
  ulkomaalainenYrittajaSuomessa,
  pikkujoulutJaJoululahjat,
  palkkailmoitusTulorekisteriin,
  lounasYrityksenKortilla,
  laskunKorjaaminenHyvityslasku,
  alvLaskeminenVerollisestaHinnasta,
  palkkaItselleTosite,
  taksiyrittajanKirjanpito,
  ravintolanKirjanpito,
  toiminimenLopettaminen,
  tyokalutOsamaksullaOmissaNimissa,
  matkalaskuJaKuitit,
  stripeMaksutKirjanpidossa,
  vuokrasopimusTositteena,
  yrityksenVuosijuhlaOsakeyhtiossa,
  vanhatOstolaskutMaksettuMyohemmin,
  vakuutuksetIlmanYelia,
  yrityksenOsoitteenMuutos,
  saldovahvistusVastapuolenKanssa,
  kuittienSailyttaminen,
  hankinnatEnnenVuodenvaihdetta,
  osakaslaina,
  varastonInventointiTilikaudenLopussa,
  luottotappioMaksamatonLasku,
  lahjakorttienMyynti,
  toiminimenOmaPankkitili,
];

export const guideSlugs: string[] = guides.map((g) => g.slug);

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

/** Prefer relevant follow-up reading; use hub order as the fallback. */
export function relatedGuides(slug: string, limit = 3): Guide[] {
  if (slug === tilitoimistonVaihto.slug) {
    return [kirjanpidonHinta, palkanlaskenta, yrittajanVahennykset].slice(0, limit);
  }
  if (slug === yhdistyksenKirjanpito.slug) {
    return [alvOpas, palkanlaskenta, kirjanpidonHinta].slice(0, limit);
  }
  if (slug === rakennusalanKaannettyArvonlisavero.slug) {
    return [alvOpas, virolainenOuSuomessa, kirjanpidonHinta].slice(0, limit);
  }
  if (slug === kilometrikorvausPaivaraha2026.slug) {
    return [palkanlaskenta, yrittajanVahennykset, toiminimenVerotus].slice(0, limit);
  }
  if (slug === ajopaivakirja.slug) {
    return [kilometrikorvausPaivaraha2026, yrittajanVahennykset, toiminimenVerotus].slice(0, limit);
  }
  if (slug === ensimmainenTyontekija.slug) {
    return [palkanlaskenta, kilometrikorvausPaivaraha2026, osinkoVaiPalkka].slice(0, limit);
  }
  if (slug === verotili.slug) {
    return [alvOpas, ennakkovero, ensimmainenTyontekija].slice(0, limit);
  }
  if (slug === yelVakuutus.slug) {
    return [toiminimenVerotus, starttiraha, toiminimiVaiOy].slice(0, limit);
  }
  if (slug === tilinpaatosPienyritykselle.slug) {
    return [kirjanpidonHinta, osinkoVaiPalkka, toiminimenVerotus].slice(0, limit);
  }
  if (slug === ulkomaalainenYrittajaSuomessa.slug) {
    return [toiminimiVaiOy, virolainenOuSuomessa, yelVakuutus].slice(0, limit);
  }
  if (slug === pikkujoulutJaJoululahjat.slug) {
    return [yrittajanVahennykset, alvOpas, palkanlaskenta].slice(0, limit);
  }
  if (slug === palkkailmoitusTulorekisteriin.slug) {
    return [palkanlaskenta, ensimmainenTyontekija, verotili].slice(0, limit);
  }
  if (slug === lounasYrityksenKortilla.slug) {
    return [pikkujoulutJaJoululahjat, kilometrikorvausPaivaraha2026, yrittajanVahennykset].slice(0, limit);
  }
  if (slug === laskunKorjaaminenHyvityslasku.slug) {
    return [alvOpas, alvLaskeminenVerollisestaHinnasta, verotili].slice(0, limit);
  }
  if (slug === alvLaskeminenVerollisestaHinnasta.slug) {
    return [alvOpas, laskunKorjaaminenHyvityslasku, rakennusalanKaannettyArvonlisavero].slice(0, limit);
  }
  if (slug === palkkaItselleTosite.slug) {
    return [osinkoVaiPalkka, palkkailmoitusTulorekisteriin, toiminimenVerotus].slice(0, limit);
  }
  if (slug === taksiyrittajanKirjanpito.slug) {
    return [alvOpas, ajopaivakirja, toiminimenVerotus].slice(0, limit);
  }
  if (slug === ravintolanKirjanpito.slug) {
    return [alvOpas, alvLaskeminenVerollisestaHinnasta, ensimmainenTyontekija].slice(0, limit);
  }
  if (slug === toiminimenLopettaminen.slug) {
    return [toiminimenVerotus, yelVakuutus, tilinpaatosPienyritykselle].slice(0, limit);
  }
  if (slug === tyokalutOsamaksullaOmissaNimissa.slug) {
    return [yrittajanVahennykset, palkkaItselleTosite, toiminimenVerotus].slice(0, limit);
  }
  if (slug === matkalaskuJaKuitit.slug) {
    return [kilometrikorvausPaivaraha2026, ajopaivakirja, palkkailmoitusTulorekisteriin].slice(0, limit);
  }
  if (slug === stripeMaksutKirjanpidossa.slug) {
    return [alvOpas, alvLaskeminenVerollisestaHinnasta, rakennusalanKaannettyArvonlisavero].slice(0, limit);
  }
  if (slug === vuokrasopimusTositteena.slug) {
    return [palkkaItselleTosite, alvLaskeminenVerollisestaHinnasta, laskunKorjaaminenHyvityslasku].slice(0, limit);
  }
  if (slug === yrityksenVuosijuhlaOsakeyhtiossa.slug) {
    return [pikkujoulutJaJoululahjat, lounasYrityksenKortilla, osinkoVaiPalkka].slice(0, limit);
  }
  if (slug === vanhatOstolaskutMaksettuMyohemmin.slug) {
    return [tilinpaatosPienyritykselle, alvOpas, toiminimenVerotus].slice(0, limit);
  }
  if (slug === vakuutuksetIlmanYelia.slug) {
    return [yelVakuutus, yrittajanVahennykset, toiminimenVerotus].slice(0, limit);
  }
  if (slug === yrityksenOsoitteenMuutos.slug) {
    return [osakeyhtionPerustaminen, laskunKorjaaminenHyvityslasku, toiminimenLopettaminen].slice(0, limit);
  }
  if (slug === saldovahvistusVastapuolenKanssa.slug) {
    return [laskunKorjaaminenHyvityslasku, vanhatOstolaskutMaksettuMyohemmin, tilinpaatosPienyritykselle].slice(0, limit);
  }
  if (slug === kuittienSailyttaminen.slug) {
    return [matkalaskuJaKuitit, vuokrasopimusTositteena, toiminimenLopettaminen].slice(0, limit);
  }
  if (slug === hankinnatEnnenVuodenvaihdetta.slug) {
    return [yrittajanVahennykset, tilinpaatosPienyritykselle, tyokalutOsamaksullaOmissaNimissa].slice(0, limit);
  }
  if (slug === osakaslaina.slug) {
    return [osinkoVaiPalkka, palkkaItselleTosite, tilinpaatosPienyritykselle].slice(0, limit);
  }
  if (slug === varastonInventointiTilikaudenLopussa.slug) {
    return [tilinpaatosPienyritykselle, ravintolanKirjanpito, hankinnatEnnenVuodenvaihdetta].slice(0, limit);
  }
  if (slug === luottotappioMaksamatonLasku.slug) {
    return [laskunKorjaaminenHyvityslasku, alvOpas, saldovahvistusVastapuolenKanssa].slice(0, limit);
  }
  if (slug === lahjakorttienMyynti.slug) {
    return [alvOpas, ravintolanKirjanpito, alvLaskeminenVerollisestaHinnasta].slice(0, limit);
  }
  if (slug === toiminimenOmaPankkitili.slug) {
    return [toiminimenVerotus, palkkaItselleTosite, kuittienSailyttaminen].slice(0, limit);
  }
  const i = guides.findIndex((g) => g.slug === slug);
  if (i === -1) return guides.slice(0, limit);
  const n = Math.min(limit, guides.length - 1);
  return Array.from({ length: n }, (_, k) => guides[(i + 1 + k) % guides.length]);
}
