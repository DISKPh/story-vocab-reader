/**
 * Normalize a word token for dictionary lookups and vocabulary storage.
 * Strips possessive 's and surrounding punctuation, lowercases.
 */
export function normalizeWord(raw) {
  if (!raw) return ''
  let cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '')

  // Keep contractions like don't / didn't, strip possessive 's -> base word if needed
  if (cleaned.endsWith("'s") || cleaned.endsWith("’s")) {
    cleaned = cleaned.slice(0, -2)
  }
  return cleaned
}

/**
 * Tokenize an English sentence into interactive word tokens and non-word segments (spaces, punctuation).
 * Preserves contractions (didn't, Mulan's) and hyphenated words (real-time) as single clickable tokens.
 */
export function tokenizeSentence(sentence) {
  if (!sentence) return []
  const regex = /([A-Za-z]+(?:['’-][A-Za-z]+)*)|([^A-Za-z]+)/g
  const tokens = []
  let match
  let index = 0

  while ((match = regex.exec(sentence)) !== null) {
    if (match[1]) {
      tokens.push({
        id: `w-${index}`,
        type: 'word',
        text: match[1],
        normalized: normalizeWord(match[1]),
      })
    } else if (match[2]) {
      tokens.push({
        id: `p-${index}`,
        type: 'separator',
        text: match[2],
      })
    }
    index += 1
  }

  return tokens
}

/**
 * Extract unique normalized English words from an array of sentences.
 */
export function extractUniqueWords(sentences) {
  const seen = new Set()
  const ordered = []

  for (const s of sentences) {
    const text = typeof s === 'string' ? s : s.en
    const tokens = tokenizeSentence(text)
    for (const token of tokens) {
      if (token.type === 'word' && token.normalized && !seen.has(token.normalized)) {
        seen.add(token.normalized)
        ordered.push({
          key: token.normalized,
          display: token.text.replace(/['’]s$/i, ''),
        })
      }
    }
  }

  return ordered
}
