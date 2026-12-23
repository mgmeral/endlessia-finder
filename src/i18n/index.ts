import { createContext, useContext } from 'react';
import { LANGS, STRINGS, type Lang, type Strings } from './strings';
import { apiUrl, HAS_API } from '../core/config';

const supported = (l: string | null | undefined): l is Lang => !!l && (LANGS as readonly string[]).includes(l);

/** Countries whose main language is one of ours (everything else falls back to English). */
const COUNTRY_LANG: Record<string, Lang> = {};
const add = (l: Lang, cc: string) => cc.split(' ').forEach((c) => (COUNTRY_LANG[c] = l));
add('tr', 'TR');
add('de', 'DE AT CH LI');
add('ru', 'RU BY KZ KG TJ');
add('es', 'ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY GQ PR');
add('fr', 'FR BE LU MC SN CI ML BF NE TG BJ GA CG CD CM MG HT');
add('it', 'IT SM VA');
add('pt', 'PT BR AO MZ CV GW ST TL');
add('ja', 'JP');
add('zh', 'CN TW HK MO SG');

/** The first supported language of the device (or ?lang=xx, handy for testing translations). */
function deviceLang(): Lang | null {
  const forced = new URLSearchParams(location.search).get('lang');
  if (supported(forced)) return forced;
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const p of prefs) {
    const base = (p || '').toLowerCase().split('-')[0];
    if (supported(base)) return base;
  }
  return null;
}

export let lang: Lang = deviceLang() ?? 'en';
export let t: Strings = STRINGS[lang];
document.documentElement.lang = lang;

/**
 * Called once before the app renders: when the device speaks none of our languages, the visitor's
 * country (from the server, which sees it on Cloudflare) decides; English if that does not help.
 */
export async function initLang() {
  if (deviceLang() || !HAS_API) return;
  const KEY = 'endlessia:country';
  let cc: string | null = null;
  try {
    cc = sessionStorage.getItem(KEY);
  } catch {
    /* storage unavailable */
  }
  if (cc === null) {
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 1500); // never hold the page up for long
      const r = await fetch(apiUrl('/api/geo'), { signal: ctl.signal });
      clearTimeout(timer);
      cc = r.ok ? (((await r.json()) as { country?: string | null }).country ?? '') : '';
    } catch {
      cc = '';
    }
    try {
      sessionStorage.setItem(KEY, cc);
    } catch {
      /* storage unavailable */
    }
  }
  const l = COUNTRY_LANG[cc.toUpperCase()];
  if (!l) return;
  lang = l;
  t = STRINGS[l];
  document.documentElement.lang = l;
}

export function fill(tpl: string, vars: Record<string, string | undefined>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? t.someone);
}

export const I18nContext = createContext<Strings>(STRINGS.en);
export const useT = () => useContext(I18nContext);
