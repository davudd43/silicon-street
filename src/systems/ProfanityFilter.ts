import {
  PROFANITY_ALLOW_EXTRA,
  PROFANITY_AZ_EXACT_PATTERNS,
  PROFANITY_AZ_INSIDE_PATTERNS,
  PROFANITY_AZ_PREFIX_PATTERNS,
  PROFANITY_WORDS_RAW,
} from '../data/profanityWords';

const ALLOWLIST = new Set<string>([
  'salam',
  'tamam',
  'adam',
  'proqram',
  'ram',
  'vram',
  'davam',
  'axsam',
  'bayram',
  'hami',
  'hamisi',
  'gotur',
  'goturmek',
  'goturdu',
  'goturulub',
  'goturun',
  'goturen',
  'gotururem',
  'goturduk',
  'analiz',
  'kanal',
  'kassa',
  'klassik',
  'komputer',
  'musteri',
  'sistem',
  'hesab',
  'amil',
  'samir',
  'busra',
  'seid',
  'fazil',
  'fazilurey',
  'test',
  'silikon',
  'mehelle',
  'bios',
  'gpu',
  'cpu',
  'psu',
  'ssd',
  'hdd',
  'nvme',
  'ddr4',
  'ddr5',
  'atx',
  'matx',
  'asus',
  'gigabyte',
  'msi',
  'corsair',
  'seasonic',
  'kingston',
  'samsung',
  'crucial',
  'deepcool',
  'montech',
  'fractal',
  'nzxt',
  'ekwb',
  'intel',
  'nvidia',
  'amd',
  'ryzen',
  'radeon',
  'geforce',
  'rtx',
  'gtx',
  'qoz',
  'hediyye',
  ...PROFANITY_ALLOW_EXTRA.map((w) => foldText(w)),
]);

function foldChar(ch: string): string {
  switch (ch) {
    case 'ə':
    case 'Ə':
    case 'ä':
    case 'Ä':
      return 'e';
    case 'ı':
    case 'İ':
    case 'I':
    case 'i':
      return 'i';
    case 'ö':
    case 'Ö':
    case 'ó':
      return 'o';
    case 'ü':
    case 'Ü':
    case 'ú':
      return 'u';
    case 'ş':
    case 'Ş':
      return 's';
    case 'ç':
    case 'Ç':
      return 'c';
    case 'ğ':
    case 'Ğ':
      return 'g';
    case '0':
      return 'o';
    case '1':
      return 'i';
    case '3':
      return 'e';
    case '4':
      return 'a';
    case '5':
      return 's';
    case '@':
      return 'a';
    case '$':
      return 's';
    default:
      return ch.toLowerCase();
  }
}

function foldText(input: string): string {
  let out = '';
  for (const ch of input) {
    out += foldChar(ch);
  }
  return out;
}

function collapseRepeats(word: string, maxRepeat = 2): string {
  const re = new RegExp(`(.)\\1{${maxRepeat},}`, 'gu');
  return word.replace(re, (_m, c: string) => c.repeat(maxRepeat));
}

function collapseRepeats1(word: string): string {
  return word.replace(/(.)\1+/gu, '$1');
}

const EXACT_SHORT = new Set<string>(['am', 'aq', 'oc', 'sg', 'mk', 'ho', 'ass', 'cum', 'fuk', 'sex', 'sik', 'got', 'pox', 'xuy', 'pic', 'amk', 'amq']);
const VULGAR_SHORT_PREFIXES = ['sik', 'pox', 'xuy'];
const EXACT_WORDS = new Set<string>();
const STEM_PREFIXES: string[] = [];
const PHRASES: string[] = [];

for (const rawLine of PROFANITY_WORDS_RAW.split('\n')) {
  const w = rawLine.trim().toLowerCase();
  if (!w) continue;
  const folded = foldText(w);
  if (ALLOWLIST.has(folded) && !EXACT_SHORT.has(folded)) continue;
  if (folded.includes(' ')) {
    if (folded.length >= 4) PHRASES.push(folded);
    continue;
  }
  if (folded.length <= 4) {
    EXACT_WORDS.add(folded);
    EXACT_WORDS.add(w);
  } else {
    STEM_PREFIXES.push(folded);
    EXACT_WORDS.add(w);
  }
}

// Keep longer stems first and unique
const UNIQUE_STEMS = Array.from(new Set(STEM_PREFIXES)).filter((s) => s.length >= 5 && !ALLOWLIST.has(s));

const AZ_INSIDE_REGEXES: RegExp[] = [];
const AZ_PREFIX_REGEXES: RegExp[] = [];
const AZ_EXACT_REGEXES: RegExp[] = [];

function compileAzPatterns(patterns: readonly string[], mode: 'inside' | 'prefix' | 'exact'): RegExp[] {
  const out: RegExp[] = [];
  for (const p of patterns) {
    try {
      const src = mode === 'exact' ? `^(?:${p})$` : mode === 'prefix' ? `^(?:${p})` : p;
      out.push(new RegExp(src, 'iu'));
    } catch {
      // skip invalid regex pattern gracefully
    }
  }
  return out;
}

AZ_INSIDE_REGEXES.push(...compileAzPatterns(PROFANITY_AZ_INSIDE_PATTERNS, 'inside'));
AZ_PREFIX_REGEXES.push(...compileAzPatterns(PROFANITY_AZ_PREFIX_PATTERNS, 'prefix'));
AZ_EXACT_REGEXES.push(...compileAzPatterns(PROFANITY_AZ_EXACT_PATTERNS, 'exact'));

// Also compile phrase regexes once
function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PHRASE_REGEXES: RegExp[] = Array.from(new Set(PHRASES))
  .sort((a, b) => b.length - a.length)
  .map((phrase) => {
    const parts = phrase.split(/\s+/).filter(Boolean).map(escapeRegExp);
    // Avoid regex lookbehind (?<!...) which throws a SyntaxError on iOS 15 WebKit (Safari & Chrome on iPhone 7 Plus).
    return new RegExp(`(^|[^\\p{L}\\p{N}])(${parts.join('\\s+')})(?![\\p{L}\\p{N}])`, 'giu');
  });

function isCleanWord(lowerRaw: string, folded: string): boolean {
  if (ALLOWLIST.has(lowerRaw) || ALLOWLIST.has(folded)) return true;
  if (folded.startsWith('gotur') || lowerRaw.startsWith('götür')) return true;
  return false;
}

const FORBIDDEN_SUBSTRING_RE = /(partday[a-z]*|partlay[a-z]*|partay(?:an|im|ir|ib|iram|acaq|acam|ar)|partla[a-z]*|partda[a-z]*|partamaq|partadi[a-z]*|gi[cjxbzsg]+d+[iaeu]+l+[a-z]*|memes|meme)/giu;

function isTokenProfane(rawToken: string): boolean {
  const lowerRaw = rawToken.toLowerCase();
  const folded = foldText(lowerRaw);
  if (!folded || isCleanWord(lowerRaw, folded)) return false;

  const c2 = collapseRepeats(folded, 2);
  const c1 = collapseRepeats1(folded);
  const r2 = collapseRepeats(lowerRaw, 2);

  // 1. Exact matches (short & full words)
  if (
    EXACT_WORDS.has(lowerRaw) ||
    EXACT_WORDS.has(folded) ||
    EXACT_WORDS.has(c2) ||
    EXACT_WORDS.has(c1) ||
    EXACT_SHORT.has(lowerRaw) ||
    EXACT_SHORT.has(folded) ||
    EXACT_SHORT.has(c2)
  ) {
    return true;
  }

  // 2. Careful short vulgar root prefixes (only clearly vulgar Azerbaijani roots)
  for (const root of VULGAR_SHORT_PREFIXES) {
    if (folded.startsWith(root) && folded.length >= root.length && folded.length <= root.length + 6) {
      return true;
    }
  }
  if ((folded.startsWith('gotu') || folded.startsWith('gote') || folded.startsWith('gotd') || folded.startsWith('gotv') || folded.startsWith('gotn')) && !folded.startsWith('gotur')) {
    return true;
  }

  // 3. Long unmistakable profane stems (word-start match for Azerbaijani agglutinative suffixes)
  for (const stem of UNIQUE_STEMS) {
    if (folded.startsWith(stem) || c2.startsWith(stem) || c1.startsWith(stem)) {
      return true;
    }
  }

  // 4. Azerbaijani profanity engine regex rules (run against raw lowercase & folded)
  for (const re of AZ_EXACT_REGEXES) {
    if (re.test(lowerRaw) || re.test(r2) || re.test(folded)) return true;
  }
  for (const re of AZ_PREFIX_REGEXES) {
    if (re.test(lowerRaw) || re.test(r2)) return true;
  }
  for (const re of AZ_INSIDE_REGEXES) {
    if (re.test(lowerRaw) || re.test(r2)) return true;
  }

  return false;
}

const TOKEN_REGEX = /[\p{L}\p{N}@$]+/gu;
const CENSOR_CACHE = new Map<string, string>();
const MAX_CENSOR_CACHE = 512;

export function censorProfanity(text: string): string {
  if (!text) return text;
  const cached = CENSOR_CACHE.get(text);
  if (cached !== undefined) return cached;
  let result = text.replace(TOKEN_REGEX, (tok) => {
    if (isTokenProfane(tok)) return '***';
    const folded = foldText(tok);
    FORBIDDEN_SUBSTRING_RE.lastIndex = 0;
    if (FORBIDDEN_SUBSTRING_RE.test(folded)) {
      if (folded.length === tok.length) {
        let out = tok;
        FORBIDDEN_SUBSTRING_RE.lastIndex = 0;
        const hits: Array<[number, number]> = [];
        let hm: RegExpExecArray | null;
        while ((hm = FORBIDDEN_SUBSTRING_RE.exec(folded)) !== null) {
          hits.push([hm.index, hm.index + hm[0].length]);
        }
        for (let i = hits.length - 1; i >= 0; i--) {
          out = out.slice(0, hits[i][0]) + '***' + out.slice(hits[i][1]);
        }
        return out;
      }
      return '***';
    }
    return tok;
  });

  // Phrase pass on folded shadow copy, mapping spans back safely if lengths match
  const foldedShadow = foldText(result);
  if (foldedShadow.length === result.length) {
    const replacements: Array<[number, number]> = [];
    for (const re of PHRASE_REGEXES) {
      re.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(foldedShadow)) !== null) {
        const leadLen = m[1].length;
        const phraseMatch = m[2];
        if (!phraseMatch.includes('*')) {
          replacements.push([m.index + leadLen, m.index + leadLen + phraseMatch.length]);
        }
      }
    }
    if (replacements.length > 0) {
      replacements.sort((a, b) => b[0] - a[0]);
      for (const [start, end] of replacements) {
        result = result.slice(0, start) + '***' + result.slice(end);
      }
    }
  }

  if (CENSOR_CACHE.size >= MAX_CENSOR_CACHE) {
    CENSOR_CACHE.clear();
  }
  CENSOR_CACHE.set(text, result);
  return result;
}

export function containsProfanity(text: string): boolean {
  if (!text) return false;
  return censorProfanity(text) !== text;
}

export function censorProfanityHtml(html: string): string {
  if (!html) return html;
  // Split strictly into HTML tags vs text segments (safe in browser & Node tsx)
  return html
    .split(/(<[^>]*>)/g)
    .map((part) => (part.startsWith('<') && part.endsWith('>') ? part : censorProfanity(part)))
    .join('');
}
