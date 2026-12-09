/**
 * Shared Unicode-aware profanity filter for both Client and Cloudflare Worker.
 *
 * Carefully distinguishes Vietnamese diacritics from safe unaccented collisions
 * (e.g., "các", "lớn", "đủ", "đều", "cách", "học", "dự án", "tư vấn", "đánh giá").
 */

const SEPARATOR = '[.\\-_*+\\s]{0,2}';
const REQ_SEPARATOR = '[.\\-_*+\\s]{1,2}';
const WORD_START = '(?<![\\p{L}\\p{N}])';
const WORD_END = '(?![\\p{L}\\p{N}])';

const ACCENTED_TERMS = [
  'địt',
  'đụ',
  'đéo',
  'cặc',
  'lồn',
  'buồi',
  'dái',
  'đĩ',
  'điếm',
  'đm',
  'đcm',
  'đkm',
  'chó đẻ',
  'mẹ kiếp',
  'khốn nạn',
  'súc vật',
  'óc chó',
  'ngu lồn',
  'cái lồn',
  'vãi lồn',
  'vãi cặc',
];

const SAFE_UNACCENTED_TERMS = [
  'dit',
  'djt',
  'dm',
  'dcm',
  'dkm',
  'vcl',
  'vkl',
  'clgt',
  'clmm',
  'vcc',
  'buoi',
  'du ma',
  'du me',
  'duma',
  'dume',
  'cho de',
  'me kiep',
  'khon nan',
  'suc vat',
  'oc cho',
  'fuck',
  'fucker',
  'fucking',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'dick',
  'pussy',
  'cunt',
  'motherfucker',
  'slut',
  'whore',
];

/**
 * Terms that match normal Vietnamese words when unaccented ("các", "lớn", "đều", "đủ").
 * Only catch them when obfuscated with explicit separator characters like "c.a.c" or "l.o.n".
 */
const OBFUSCATED_ONLY_TERMS = ['cac', 'lon', 'deo'];

function escapeRegExp(char: string): string {
  return char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildPattern(phrase: string, requireSeparator: boolean): RegExp {
  const sep = requireSeparator ? REQ_SEPARATOR : SEPARATOR;
  const words = phrase.trim().split(/\s+/);
  const body = words
    .map((word) => Array.from(word).map(escapeRegExp).join(sep))
    .join('[\\s.\\-_*+]+');
  return new RegExp(`${WORD_START}${body}${WORD_END}`, 'iu');
}

const ACCENTED_REGEXES = ACCENTED_TERMS.map((term) => buildPattern(term, false));
const UNACCENTED_REGEXES = [
  ...SAFE_UNACCENTED_TERMS.map((term) => buildPattern(term, false)),
  ...OBFUSCATED_ONLY_TERMS.map((term) => buildPattern(term, true)),
];

export function stripVietnameseDiacritics(input: string): string {
  return input
    .normalize('NFC')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/\p{Mn}+/gu, '')
    .normalize('NFC');
}

export function isInappropriate(raw: string): boolean {
  if (!raw || typeof raw !== 'string') {
    return false;
  }
  const normalized = raw.normalize('NFC').toLowerCase();
  if (ACCENTED_REGEXES.some((re) => re.test(normalized))) {
    return true;
  }
  const unaccented = stripVietnameseDiacritics(normalized);
  return UNACCENTED_REGEXES.some((re) => re.test(unaccented));
}
