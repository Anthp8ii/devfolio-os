/**
 * Content Moderation & Safety Utility
 * Filters bad words, profanity, racial/ethnic slurs, hate speech,
 * and blocks adult, nudity, and NSFW images/links.
 */

// Comprehensive dictionary of racial, ethnic, and hateful slurs
const SEVERE_HATE_SLURS: string[] = [
  'nigger', 'nigga', 'n1gger', 'n1gga', 'nigg3r', 'nlgger', 'nlgga',
  'kike', 'k1ke', 'kyke',
  'chink', 'ch1nk', 'gook', 'g00k',
  'spic', 'sp1c', 'wetback', 'beaner',
  'faggot', 'fag', 'f4g', 'fagg0t', 'dyke',
  'tranny', 'shemale',
  'towelhead', 'raghead', 'sandnigger',
  'coon', 'c00n', 'darkie', 'jigaboo', 'porchmonkey',
  'zipperhead', 'slanteye',
  'redskin', 'injun',
  'retard', 'r3tard', 'retarded'
];

// General vulgarity and profanity dictionary
const GENERAL_PROFANITY: string[] = [
  'fuck', 'fucking', 'fucked', 'fucker', 'fuckin', 'fuk', 'fck', 'f*ck', 'fucc',
  'shit', 'shitty', 'sh1t', 'sh*t', 'bullshit',
  'bitch', 'bitches', 'b1tch', 'b*tch',
  'asshole', 'ass', 'a$$', 'a$$hole', 'arsehole',
  'cunt', 'c*nt', 'cumper',
  'dick', 'dickhead', 'd1ck',
  'cock', 'cocksucker', 'c0ck',
  'pussy', 'pussies', 'pu$$y',
  'bastard', 'b4stard',
  'slut', 'sluts', 'whore', 'whores',
  'twat', 'wanker', 'motherfucker', 'muthaboard'
];

// Adult, nudity, pornographic, and NSFW keyword tokens
const ADULT_NSFW_KEYWORDS: string[] = [
  'porn', 'porno', 'pornography', 'xxx', 'nsfw', 'adult', 'erotic', 'erotica',
  'nude', 'nudity', 'naked', 'topless', 'nudist', 'nudism',
  'hentai', 'ecchi', 'lewd', 'camgirl', 'chaturbate', 'stripchat',
  'onlyfans', 'fansly', 'patreon-leaks',
  'boobs', 'tits', 'titties', 'vagina', 'penis', 'dildo', 'masturbate',
  'masturbation', 'blowjob', 'handjob', 'orgasm', 'ejaculation',
  'hardcore', 'anal', 'milf', 'fetish', 'bdsm', 'escort', 'sexvideo', 'sexcam',
  'deepthroat', 'gangbang', 'creampie', 'cumshot', 'rule34', 'xvideos', 'pornhub'
];

// Blocklist of known adult, pornographic, and NSFW domains
const ADULT_DOMAIN_BLOCKLIST: string[] = [
  'pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com', 'redtube.com',
  'youporn.com', 'chaturbate.com', 'onlyfans.com', 'fansly.com', 'stripchat.com',
  'cam4.com', 'livejasmin.com', 'brazzers.com', 'bangbros.com', 'spankbang.com',
  'beeg.com', 'tubegalore.com', 'motherless.com', 'adultfriendfinder.com',
  'playboy.com', 'penthouse.com', 'hustler.com', 'rule34.xxx', 'gelbooru.com',
  'danbooru.donmai.us', 'e-hentai.org', 'nhentai.net', 'hentaihaven.xxx',
  'redgifs.com', 'erome.com', 'heavy-r.com', 'camsoda.com', 'bongacams.com'
];

/**
 * Normalize text to detect leetspeak substitutions
 */
function normalizeLeetspeak(input: string): string {
  return input
    .toLowerCase()
    .replace(/[@4]/g, 'a')
    .replace(/[3]/g, 'e')
    .replace(/[1!|]/g, 'i')
    .replace(/[0]/g, 'o')
    .replace(/[$5]/g, 's')
    .replace(/[7+]/g, 't')
    .replace(/[\s\-_._*#^~]/g, '');
}

/**
 * Filter out profane words and racial slurs by masking with asterisks
 */
export function filterProfanity(text: string): {
  cleanText: string;
  hasSevereSlur: boolean;
  hasProfanity: boolean;
  detectedTerms: string[];
} {
  if (!text || typeof text !== 'string') {
    return { cleanText: '', hasSevereSlur: false, hasProfanity: false, detectedTerms: [] };
  }

  let clean = text;
  let hasSevereSlur = false;
  let hasProfanity = false;
  const detectedTerms: string[] = [];

  const allBanned = [
    ...SEVERE_HATE_SLURS.map(s => ({ word: s, isSlur: true })),
    ...GENERAL_PROFANITY.map(p => ({ word: p, isSlur: false }))
  ];

  for (const item of allBanned) {
    // Regex matches word boundary or common punctuation boundary
    const escaped = item.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9])(${escaped})([^a-zA-Z0-9]|$)`, 'gi');

    if (regex.test(clean)) {
      if (item.isSlur) {
        hasSevereSlur = true;
      } else {
        hasProfanity = true;
      }
      detectedTerms.push(item.word);

      // Mask the bad word with asterisks preserving start/end character where appropriate
      clean = clean.replace(regex, (match, p1, p2, p3) => {
        const masked = p2.length <= 2 
          ? '*'.repeat(p2.length) 
          : p2[0] + '*'.repeat(p2.length - 2) + p2[p2.length - 1];
        return `${p1}${masked}${p3}`;
      });
    }
  }

  // Double check normalized stream for obfuscated slurs
  const normalized = normalizeLeetspeak(text);
  for (const slur of SEVERE_HATE_SLURS) {
    const cleanSlur = slur.replace(/[^a-z]/g, '');
    if (normalized.includes(cleanSlur)) {
      hasSevereSlur = true;
      detectedTerms.push(slur);
    }
  }

  return {
    cleanText: clean,
    hasSevereSlur,
    hasProfanity,
    detectedTerms: Array.from(new Set(detectedTerms))
  };
}

/**
 * Check if a URL or text refers to adult, pornographic, nudity, or NSFW content
 */
export function checkAdultOrNsfwContent(input: string): {
  isAdult: boolean;
  reason?: string;
  matchedTerm?: string;
} {
  if (!input || typeof input !== 'string') {
    return { isAdult: false };
  }

  const lower = input.toLowerCase().trim();

  // 1. Check against adult domain blocklist
  for (const domain of ADULT_DOMAIN_BLOCKLIST) {
    if (lower.includes(domain)) {
      return {
        isAdult: true,
        reason: `Links to adult domain (${domain}) are strictly forbidden.`,
        matchedTerm: domain
      };
    }
  }

  // 2. Check for explicit adult/NSFW keywords in URLs or filenames
  try {
    // If it looks like a URL
    if (lower.startsWith('http://') || lower.startsWith('https://') || lower.includes('www.') || lower.includes('/')) {
      for (const kw of ADULT_NSFW_KEYWORDS) {
        // Match keyword as part of path, param, or subdomain
        const kwRegex = new RegExp(`[/._?&=#-]${kw}[/._?&=#-]|^${kw}[/._?&=#-]|[/._?&=#-]${kw}$`, 'i');
        if (kwRegex.test(lower) || lower.includes(`/${kw}/`) || lower.includes(`=${kw}`)) {
          return {
            isAdult: true,
            reason: `Adult or NSFW link detected (${kw}).`,
            matchedTerm: kw
          };
        }
      }
    }
  } catch (e) {
    // fallback
  }

  // 3. Check for overt nudity / pornographic keyword tokens in general text
  const tokens = lower.split(/[\s,./\\_?!:;()]+/);
  for (const token of tokens) {
    if (ADULT_NSFW_KEYWORDS.includes(token)) {
      return {
        isAdult: true,
        reason: `Explicit adult content keyword detected ("${token}").`,
        matchedTerm: token
      };
    }
  }

  return { isAdult: false };
}

/**
 * Check and validate an image URL for safety
 */
export function validateImageUrl(imageUrl?: string | null): {
  isSafe: boolean;
  sanitizedUrl?: string;
  reason?: string;
} {
  if (!imageUrl || !imageUrl.trim()) {
    return { isSafe: true, sanitizedUrl: undefined };
  }

  const url = imageUrl.trim();

  // Check for adult/NSFW domains or keywords
  const adultCheck = checkAdultOrNsfwContent(url);
  if (adultCheck.isAdult) {
    return {
      isSafe: false,
      sanitizedUrl: undefined,
      reason: adultCheck.reason || 'Image link blocked due to adult or nudity safety policies.'
    };
  }

  // Must be valid http/https or data URI image
  if (!url.startsWith('https://') && !url.startsWith('http://') && !url.startsWith('data:image/')) {
    return {
      isSafe: false,
      sanitizedUrl: undefined,
      reason: 'Image must be a secure HTTP(S) URL or valid image data URI.'
    };
  }

  return {
    isSafe: true,
    sanitizedUrl: url
  };
}

/**
 * Full submission validator for posts, comments, forum threads, and news
 */
export interface ContentValidationResult {
  isValid: boolean;
  errorMessage?: string;
  sanitizedTitle?: string;
  sanitizedContent: string;
  sanitizedImageUrl?: string;
  sanitizedTags?: string[];
  sanitizedCode?: string;
  wasModified: boolean;
  warnings: string[];
}

export function validateAndSanitizeSubmission(params: {
  title?: string;
  content: string;
  imageUrl?: string;
  codeSnippet?: string;
  tags?: string[];
  category?: string;
}): ContentValidationResult {
  const warnings: string[] = [];
  let wasModified = false;

  // 1. Check Title
  let sanitizedTitle = params.title || '';
  if (sanitizedTitle) {
    const titleAdult = checkAdultOrNsfwContent(sanitizedTitle);
    if (titleAdult.isAdult) {
      return {
        isValid: false,
        errorMessage: `Post rejected: Title contains prohibited adult content (${titleAdult.matchedTerm}).`,
        sanitizedContent: '',
        wasModified: false,
        warnings: []
      };
    }

    const titleProfanity = filterProfanity(sanitizedTitle);
    if (titleProfanity.hasSevereSlur) {
      return {
        isValid: false,
        errorMessage: 'Post rejected: Racial slurs and hate speech are strictly prohibited.',
        sanitizedContent: '',
        wasModified: false,
        warnings: []
      };
    }
    if (titleProfanity.cleanText !== sanitizedTitle) {
      sanitizedTitle = titleProfanity.cleanText;
      wasModified = true;
      warnings.push('Title profanity was automatically filtered.');
    }
  }

  // 2. Check Content Body
  const content = params.content || '';
  const contentAdult = checkAdultOrNsfwContent(content);
  if (contentAdult.isAdult) {
    return {
      isValid: false,
      errorMessage: `Post rejected: Adult content or explicit nudity references are strictly prohibited (${contentAdult.matchedTerm}).`,
      sanitizedContent: '',
      wasModified: false,
      warnings: []
    };
  }

  const contentProfanity = filterProfanity(content);
  if (contentProfanity.hasSevereSlur) {
    return {
      isValid: false,
      errorMessage: 'Post rejected: Racial slurs and hate speech are strictly prohibited on DevFolio OS.',
      sanitizedContent: '',
      wasModified: false,
      warnings: []
    };
  }

  let sanitizedContent = contentProfanity.cleanText;
  if (contentProfanity.cleanText !== content) {
    wasModified = true;
    warnings.push('Profanity in post body was filtered.');
  }

  // 3. Check Image URL
  let sanitizedImageUrl = params.imageUrl;
  if (params.imageUrl) {
    const imgCheck = validateImageUrl(params.imageUrl);
    if (!imgCheck.isSafe) {
      return {
        isValid: false,
        errorMessage: `Image rejected: ${imgCheck.reason || 'Prohibited image attachment.'}`,
        sanitizedContent: '',
        wasModified: false,
        warnings: []
      };
    }
    sanitizedImageUrl = imgCheck.sanitizedUrl;
  }

  // 4. Check Tags
  let sanitizedTags = params.tags || [];
  if (sanitizedTags.length > 0) {
    sanitizedTags = sanitizedTags
      .map(tag => {
        const adult = checkAdultOrNsfwContent(tag);
        if (adult.isAdult) return '';
        const prof = filterProfanity(tag);
        if (prof.hasSevereSlur) return '';
        return prof.cleanText;
      })
      .filter(Boolean);
  }

  // 5. Check Code Snippet
  let sanitizedCode = params.codeSnippet;
  if (sanitizedCode) {
    const codeSlur = filterProfanity(sanitizedCode);
    if (codeSlur.hasSevereSlur) {
      return {
        isValid: false,
        errorMessage: 'Code snippet rejected due to severe slur/hate speech violation.',
        sanitizedContent: '',
        wasModified: false,
        warnings: []
      };
    }
    sanitizedCode = codeSlur.cleanText;
  }

  return {
    isValid: true,
    sanitizedTitle,
    sanitizedContent,
    sanitizedImageUrl,
    sanitizedTags,
    sanitizedCode,
    wasModified,
    warnings
  };
}

/**
 * Quick helper to sanitize any string before rendering on screen
 */
export function sanitizeTextForDisplay(text: string): string {
  if (!text) return '';
  return filterProfanity(text).cleanText;
}

/**
 * Quick helper to verify if an image URL is safe for rendering
 */
export function isSafeDisplayImage(url?: string | null): boolean {
  if (!url) return false;
  return validateImageUrl(url).isSafe;
}
