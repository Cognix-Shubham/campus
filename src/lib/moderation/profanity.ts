export interface ModerationResult {
  isProfane: boolean;
  reason: string | null;
}

/**
 * English and Hindi/Hinglish abusive/vulgar words (normalized lowercase).
 * Kept free of ambiguous 2-letter acronyms (e.g. MC/BC) so building codes
 * or electrical terms like MCB do not false-positive.
 */
const ROMAN_PROFANITY_WORDS: readonly string[] = [
  // English
  'fuck',
  'fucker',
  'fuckers',
  'fucking',
  'fucked',
  'fucks',
  'fuckoff',
  'motherfucker',
  'motherfucking',
  'shit',
  'shitty',
  'bullshit',
  'horseshit',
  'bitch',
  'bitches',
  'bitching',
  'asshole',
  'assholes',
  'bastard',
  'bastards',
  'dick',
  'dicks',
  'dickhead',
  'cock',
  'cocks',
  'cocksucker',
  'pussy',
  'cunt',
  'cunts',
  'slut',
  'sluts',
  'whore',
  'whores',
  'wanker',
  'twat',
  'jackass',
  'dumbass',
  'jerkoff',
  'blowjob',
  'handjob',
  'porn',
  'porno',
  'pornography',
  'nigger',
  'nigga',
  'faggot',
  'retard',
  'retarded',

  // Hindi / Hinglish (Romanized)
  'madarchod',
  'madarchot',
  'maderchod',
  'maadarchod',
  'bhenchod',
  'behenchod',
  'behanchod',
  'bhenchot',
  'bhosdike',
  'bhosadike',
  'bhosdi',
  'bhosda',
  'bsdk',
  'chutiya',
  'chutiye',
  'chutiyapa',
  'chut',
  'choot',
  'gandu',
  'gaandu',
  'gaand',
  'gand',
  'lund',
  'lauda',
  'laude',
  'lawda',
  'lawde',
  'loda',
  'lode',
  'randi',
  'raand',
  'harami',
  'haramzada',
  'haramzade',
  'haramkhor',
  'kamina',
  'kamine',
  'kameena',
  'kameene',
  'kutta',
  'kutti',
  'kutiya',
  'chodu',
  'chod',
  'chodna',
  'bakchod',
  'bakchodi',
  'jhatu',
  'jhaantu',
  'bhadwa',
  'bhadwe',
  'chinal',
  'chinaal',
  'tatti',
  'suar',
];

const DEVANAGARI_PROFANITY_WORDS: readonly string[] = [
  'मादरचोद',
  'मदरचोद',
  'भेनचोद',
  'बहनचोद',
  'भोसड़ीके',
  'भोसडीके',
  'भोसड़ा',
  'चूतिया',
  'चूतिये',
  'चूत',
  'गांडू',
  'गांड',
  'लौड़ा',
  'लौड़े',
  'लंड',
  'रंडी',
  'हरामी',
  'हरामजादा',
  'हरामखोर',
  'कमीना',
  'कमीने',
  'भड़वा',
  'चोदू',
  'चोद',
  'बकचोद',
  'झाटू',
  'कुत्ता',
  'कुतिया',
  'टट्टी',
];

const ROMAN_PROFANITY_SET = new Set(ROMAN_PROFANITY_WORDS);

// Web Speech API often masks English swear words as "f***" or "***"
const MASKED_PROFANITY_REGEX = /(?:^|\s)[a-zA-Z]?\*{2,}[a-zA-Z]*(?=$|\s|[.,!?;:])/;

const LEETSPEAK_MAP: Record<string, string> = {
  '@': 'a',
  '4': 'a',
  '0': 'o',
  '1': 'i',
  '!': 'i',
  '3': 'e',
  '$': 's',
  '5': 's',
  '7': 't',
};

function normalizeRomanToken(token: string): string {
  const lowered = token.toLowerCase();
  let mapped = '';
  for (const ch of lowered) {
    mapped += LEETSPEAK_MAP[ch] ?? ch;
  }
  // Keep only ASCII letters and collapse 3+ repeated letters (e.g. "fuuuuck" -> "fuck")
  return mapped.replace(/[^a-z]/g, '').replace(/(.)\1{2,}/g, '$1');
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const DEVANAGARI_REGEX = new RegExp(
  `(?:^|[\\s.,!?;:'"()\\-])${`(?:${DEVANAGARI_PROFANITY_WORDS.map(escapeRegex).join('|')})`}(?=$|[\\s.,!?;:'"()\\-])`,
  'u'
);

export const PROFANITY_REJECTION_MESSAGE =
  'Abusive or vulgar language is not allowed. Please describe the campus issue respectfully.';

/**
 * Checks whether the provided text contains abusive, vulgar, or masked profanity
 * in English, Hindi/Hinglish, or Devanagari script.
 */
export function checkProfanity(text: string): ModerationResult {
  if (!text || typeof text !== 'string') {
    return { isProfane: false, reason: null };
  }

  const trimmed = text.trim();
  if (!trimmed) {
    return { isProfane: false, reason: null };
  }

  if (MASKED_PROFANITY_REGEX.test(trimmed)) {
    return { isProfane: true, reason: PROFANITY_REJECTION_MESSAGE };
  }

  if (DEVANAGARI_REGEX.test(trimmed)) {
    return { isProfane: true, reason: PROFANITY_REJECTION_MESSAGE };
  }

  // Split on whitespace first so obfuscated words like "f@ck" or "f.u.c.k" stay intact
  const rawTokens = trimmed.split(/\s+/);
  for (const rawToken of rawTokens) {
    const wholeNormalized = normalizeRomanToken(rawToken);
    if (wholeNormalized && ROMAN_PROFANITY_SET.has(wholeNormalized)) {
      return { isProfane: true, reason: PROFANITY_REJECTION_MESSAGE };
    }

    // Also split hyphen/slash/punctuation-joined words (e.g. "washroom/fuck")
    const subTokens = rawToken.split(/[-_/\\,.;:!?()"']+/);
    for (const part of subTokens) {
      if (!part) continue;
      const normalized = normalizeRomanToken(part);
      if (normalized && ROMAN_PROFANITY_SET.has(normalized)) {
        return { isProfane: true, reason: PROFANITY_REJECTION_MESSAGE };
      }
    }
  }

  return { isProfane: false, reason: null };
}
