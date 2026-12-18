/**
 * ============================================================================
 *  🎛️  LUMA — SINGLE SOURCE OF TRUTH FOR ALL STREAMING PROVIDERS
 * ============================================================================
 *  Naya provider add karna ho? Bas neeche ek object add kar do.
 *  Domain badal gaya? Bas `movie` / `tv` template me URL badal do.
 *  Kisi ko band karna ho? `enabled: false` kar do.
 *  ❌ BAAKI KISI FILE KO HAATH LAGANE KI ZAROORAT NAHI HAI.
 *
 *  Placeholders:
 *    {id}   -> TMDB numeric id      (550)
 *    {imdb} -> IMDb id (tt0137523), na ho to TMDB id fallback
 *    {s}    -> season number        (1)
 *    {e}    -> episode number       (1)
 *
 *  sandbox: 'open'       -> iframe bina sandbox (ads wale providers, warna refuse karte hain)
 *           'restricted' -> safe sandbox (popups/top-navigation block)
 * ============================================================================
 */

export interface ProviderConfigEntry {
  id: string;
  label: string;
  enabled: boolean;
  movie: string;
  tv: string;
  params?: Record<string, string>;
  colorParam?: string;
  /** '#' ya '' — VidLink/Viduki bina '#' ke hex maangte hain */
  colorPrefix?: string;
  subtitleLangParam?: string;
  /**
   * Audio languages (ISO 639-1) jo ye provider offer karta hai — APNE TEST KE BAAD bharo.
   * Khali chhodo to provider "Auto / Original audio" maana jayega.
   */
  languages?: string[];
  /** Agar provider URL query se audio language leta hai (docs me dekho), uska param naam */
  audioLangParam?: string;
  sandbox: 'open' | 'restricted';
  badge?: string;
  notes?: string;
}

/** Audio language selector ke labels. Naya language chahiye to yahan add karo. */
export const AUDIO_LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  hi: 'Hindi',
  ta: 'Tamil',
  te: 'Telugu',
  ml: 'Malayalam',
  kn: 'Kannada',
  bn: 'Bengali',
  mr: 'Marathi',
  pa: 'Punjabi',
  ja: 'Japanese',
  ko: 'Korean',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese',
  ru: 'Russian',
  ar: 'Arabic',
  zh: 'Chinese',
};

/** Unknown / retired provider id aane par yahi safe default use hoga */
export const DEFAULT_PROVIDER_ID = 'cinesrc';

/** Purane IDs jo retire ho gaye — inhe default par bhej do (tests isi par depend karte hain) */
export const RETIRED_PROVIDER_ALIASES: Record<string, string> = {
  videasy: DEFAULT_PROVIDER_ID,
  vidking: DEFAULT_PROVIDER_ID,
  vidlink: DEFAULT_PROVIDER_ID, // naya id 'vidlink-pro' hai
};

/**
 * ⚠️ ORDER = MENU ORDER. Language-friendly providers sabse upar rakhe hain.
 */
export const PROVIDER_CONFIG: ProviderConfigEntry[] = [
  // ───────────── ⭐ MULTI-LANGUAGE (Hindi/Tamil/Telugu etc.) ─────────────
  {
    id: 'viduki-lang',
    label: 'Viduki',
    badge: '🌐 Multi-Language',
    // NOTE (Dec 2026 docs check): viduki /2 "Multi language" hai par URL se audio language
    // select karne ka koi param documented nahi — track player ke andar Settings -> Audio se chuna jata hai.
    // Aapke notes ke hisaab se (Hindi/Tamil/Telugu) — khud test karke confirm karo
    languages: ['en', 'hi', 'ta', 'te'],
    enabled: true,
    movie: 'https://www.viduki.net/2/movie/{id}',
    tv: 'https://www.viduki.net/2/tv/{id}/{s}/{e}',
    colorParam: 'color',
    colorPrefix: '',
    sandbox: 'open',
    notes:
      'Official API 2 = multi-language engine. OpenSubtitles search built-in.',
  },
  {
    id: 'vidsrc-buzz',
    label: 'VidSrc.buzz',
    badge: '🌐 Multi-Subs + Auto-Failover',
    enabled: true,
    movie: 'https://vidsrc.buzz/embed/movie/{id}',
    tv: 'https://vidsrc.buzz/embed/tv/{id}/{s}/{e}',
    params: { autoplay: 'true' },
    sandbox: 'open',
    notes:
      'Docs: sandbox attribute lagaya to player refuse karega. IMDb id bhi chalta hai.',
  },
  {
    id: 'vidfast',
    label: 'VidFast',
    badge: '🌐 Subtitle Language',
    enabled: true,
    movie: 'https://player.vidfast.vc/movie/{id}',
    tv: 'https://player.vidfast.vc/tv/{id}/{s}/{e}',
    params: { autoPlay: 'true', autoNext: 'false' },
    subtitleLangParam: 'sub',
    sandbox: 'open',
    notes:
      'Dec 2026: player host = player.vidfast.vc (purana vidfast.vc dashboard hai).',
  },
  {
    id: 'vidlink-pro',
    label: 'VidLink',
    badge: '🌐 Custom Subtitle Inject',
    enabled: true,
    movie: 'https://vidlink.pro/movie/{id}',
    tv: 'https://vidlink.pro/tv/{id}/{s}/{e}',
    params: {
      autoplay: 'false',
      nextbutton: 'true',
      title: 'true',
      poster: 'true',
    },
    colorParam: 'primaryColor',
    colorPrefix: '',
    sandbox: 'open',
    notes:
      'sub_file=<VTT url> + sub_label=<name> se apni Hindi subtitle laga sakte hain.',
  },

  // ───────────── 🎬 MULTI-SERVER (server badal ke language try karo) ─────────────
  {
    id: 'viduki-server',
    label: 'Viduki',
    badge: '⚡ Multi-Server',
    enabled: true,
    movie: 'https://www.viduki.net/1/movie/{id}',
    tv: 'https://www.viduki.net/1/tv/{id}/{s}/{e}',
    colorParam: 'color',
    colorPrefix: '',
    sandbox: 'open',
    notes:
      'Sab server fail hone par postMessage "viduki:all-servers-failed" bhejta hai.',
  },
  {
    id: 'vidnest',
    label: 'VidNest',
    badge: '⚡ 9 Servers',
    enabled: true,
    movie: 'https://vidnest.fun/movie/{id}',
    tv: 'https://vidnest.fun/tv/{id}/{s}/{e}',
    sandbox: 'open',
    notes: 'server= lamda|primesrc|sigma|alfa|beta|gama|catflix|hexa|delta',
  },
  {
    id: 'vidnest-alfa',
    label: 'VidNest · Alfa',
    enabled: true,
    movie: 'https://vidnest.fun/movie/{id}',
    tv: 'https://vidnest.fun/tv/{id}/{s}/{e}',
    params: { server: 'alfa' },
    sandbox: 'open',
  },
  {
    id: 'vidnest-gama',
    label: 'VidNest · Gama',
    enabled: true,
    movie: 'https://vidnest.fun/movie/{id}',
    tv: 'https://vidnest.fun/tv/{id}/{s}/{e}',
    params: { server: 'gama' },
    sandbox: 'open',
  },

  // ───────────── 🛡️ SAFE / NO-ADS ─────────────
  {
    id: 'bingr',
    label: 'Bingr',
    badge: '🛡️ Native · No Ads',
    enabled: true,
    movie: '/player/direct?tmdbId={id}&type=movie',
    tv: '/player/direct?tmdbId={id}&type=tv&season={s}&episode={e}',
    sandbox: 'restricted',
    notes:
      'Internal HLS resolver. Query param ORDER mat badalna (test isi par hai).',
  },
  {
    id: 'cinesrc',
    label: 'CineSrc',
    badge: '🛡️ Sandboxed',
    enabled: true,
    movie: 'https://cinesrc.st/embed/movie/{id}',
    tv: 'https://cinesrc.st/embed/tv/{id}?s={s}&e={e}',
    params: { autoplay: 'true', autonext: 'false', continueprompt: 'false' },
    colorParam: 'color',
    colorPrefix: '#',
    sandbox: 'restricted',
  },

  // ───────────── 🔁 EXTRA FALLBACKS ─────────────
  {
    id: 'vidsrc-wtf',
    label: 'VidSrc.wtf',
    enabled: true,
    movie: 'https://vidsrc.wtf/1/movie/{id}',
    tv: 'https://vidsrc.wtf/1/tv/{id}/{s}/{e}',
    sandbox: 'open',
  },
  {
    id: 'viduki-embeds',
    label: 'Viduki · Multi-Embeds',
    enabled: true,
    movie: 'https://www.viduki.net/3/movie/{id}',
    tv: 'https://www.viduki.net/3/tv/{id}/{s}/{e}',
    colorParam: 'color',
    colorPrefix: '',
    sandbox: 'open',
  },
  {
    id: 'viduki-premium',
    label: 'Viduki · Premium',
    enabled: true,
    movie: 'https://www.viduki.net/4/movie/{id}',
    tv: 'https://www.viduki.net/4/tv/{id}/{s}/{e}',
    colorParam: 'color',
    colorPrefix: '',
    sandbox: 'open',
  },
  {
    id: 'vidzee',
    label: 'VidZee',
    enabled: true,
    movie: 'https://player.vidzee.wtf/embed/movie/{id}',
    tv: 'https://player.vidzee.wtf/embed/tv/{id}/{s}/{e}',
    sandbox: 'open',
  },
  {
    id: 'vidzee-v2',
    label: 'VidZee V2',
    enabled: true,
    movie: 'https://player.vidzee.wtf/v2/embed/movie/{id}',
    tv: 'https://player.vidzee.wtf/v2/embed/tv/{id}/{s}/{e}',
    sandbox: 'open',
  },
  {
    id: 'vidrock',
    label: 'VidRock',
    enabled: true,
    movie: 'https://vidrock.net/movie/{id}',
    tv: 'https://vidrock.net/tv/{id}/{s}/{e}',
    sandbox: 'open',
  },
  {
    id: '2embed',
    label: '2Embed',
    enabled: true,
    movie: 'https://www.2embed.cc/embed/{id}',
    // ⚠️ 2Embed ka TV format weird hai: "?" nahi, seedha "&" — docs ke hisaab se sahi hai
    tv: 'https://www.2embed.cc/embedtv/{id}&s={s}&e={e}',
    sandbox: 'open',
    notes: 'Mirror: www.2embed.skin — domain mare to yahan badal dena.',
  },
  {
    id: 'multiembed',
    label: 'MultiEmbed',
    enabled: true,
    movie: 'https://multiembed.mov/?video_id={id}&tmdb=1',
    tv: 'https://multiembed.mov/?video_id={id}&tmdb=1&s={s}&e={e}',
    sandbox: 'open',
  },
];

/** 🔄 Auto-fallback: ek provider fail ho to is order me agla try hoga */
export const FALLBACK_CHAIN: string[] = [
  'viduki-lang',
  'vidsrc-buzz',
  'vidfast',
  'vidlink-pro',
  'vidnest',
  'viduki-server',
  'vidzee',
  'vidrock',
  '2embed',
  'multiembed',
  'cinesrc',
];

export const AUTO_FALLBACK = {
  enabled: true,
  /** Provider ke explicit "all servers failed" event par turant switch */
  switchOnFailureEvent: true,
  /** Watchdog: itne ms me koi playback event na aaye to switch (0 = OFF, safe default) */
  watchdogMs: 0,
  maxSwitches: 4,
};
