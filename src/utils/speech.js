import { tokenizeSentence } from './tokenize'

let activeUtterance = null

/**
 * Pick the clearest available English voice from the browser's speechSynthesis voices.
 */
function pickEnglishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices || voices.length === 0) return null

  const preferredNames = [
    'Google US English',
    'Samantha',
    'Alex',
    'Microsoft Aria',
    'Microsoft Jenny',
    'Daniel',
  ]

  for (const name of preferredNames) {
    const match = voices.find((v) => v.name.includes(name) && v.lang.startsWith('en'))
    if (match) return match
  }

  return (
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en-')) ||
    voices[0]
  )
}

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function stopSpeech() {
  if (!isSpeechSynthesisSupported()) return
  window.speechSynthesis.cancel()
  activeUtterance = null
}

/**
 * Speak English text using Web Speech API at the given rate (1.0 or 0.8).
 */
export function speakText(text, { rate = 1.0, onStart, onEnd, onError } = {}) {
  if (!isSpeechSynthesisSupported() || !text) {
    onEnd?.()
    return
  }

  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = rate
  utterance.pitch = 1.0

  const voice = pickEnglishVoice()
  if (voice) {
    utterance.voice = voice
  }

  utterance.onstart = () => onStart?.()
  utterance.onend = () => {
    if (activeUtterance === utterance) {
      activeUtterance = null
    }
    onEnd?.()
  }
  utterance.onerror = (e) => {
    if (activeUtterance === utterance) {
      activeUtterance = null
    }
    // Ignore deliberate cancellations
    if (e.error !== 'interrupted' && e.error !== 'canceled') {
      onError?.(e)
    }
    onEnd?.()
  }

  activeUtterance = utterance
  window.speechSynthesis.speak(utterance)
}

/**
 * Check if browser supports Web Speech Recognition.
 */
export function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

function cleanForSpeechCompare(word) {
  return word
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]/g, '')
}

/**
 * Simple Levenshtein distance for lenient pronunciation comparison (e.g. minor inflection differences).
 */
function levenshtein(a, b) {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length

  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = 0; i <= a.length; i++) dp[i][0] = i
  for (let j = 0; j <= b.length; j++) dp[0][j] = j

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    }
  }
  return dp[a.length][b.length]
}

function wordsMatch(expected, spoken) {
  const a = cleanForSpeechCompare(expected)
  const b = cleanForSpeechCompare(spoken)
  if (!a || !b) return false
  if (a === b) return true
  // Allow tiny speech-recognition variations on longer words (e.g., distance <= 1 for length >= 5)
  if (a.length >= 5 && b.length >= 5 && levenshtein(a, b) <= 1) return true
  return false
}

/**
 * Evaluate spoken transcript against target English sentence using Longest Common Subsequence (LCS)
 * alignment so skipping one word doesn't cascade errors across the rest of the sentence.
 * Returns per-token evaluation + overall accuracy percentage.
 */
export function evaluateSpokenSentence(targetSentence, spokenTranscript) {
  const tokens = tokenizeSentence(targetSentence)
  const targetWordIndices = []
  const targetWords = []

  tokens.forEach((tok, idx) => {
    if (tok.type === 'word') {
      targetWordIndices.push(idx)
      targetWords.push(tok.text)
    }
  })

  const spokenWords = (spokenTranscript || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  const m = targetWords.length
  const n = spokenWords.length

  // LCS DP table
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (wordsMatch(targetWords[i - 1], spokenWords[j - 1])) {
        dp[i][j] = dp[i - 1][j - 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
      }
    }
  }

  // Backtrack matched target indices
  const matchedSet = new Set()
  let i = m
  let j = n
  while (i > 0 && j > 0) {
    if (wordsMatch(targetWords[i - 1], spokenWords[j - 1])) {
      matchedSet.add(i - 1)
      i -= 1
      j -= 1
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i -= 1
    } else {
      j -= 1
    }
  }

  const wordResults = tokens.map((tok, idx) => {
    if (tok.type !== 'word') {
      return { ...tok, status: 'separator' }
    }
    const wordIdx = targetWordIndices.indexOf(idx)
    const matched = matchedSet.has(wordIdx)
    return {
      ...tok,
      status: matched ? 'matched' : 'missed',
    }
  })

  const matchedCount = matchedSet.size
  const totalWords = targetWords.length
  const accuracy = totalWords > 0 ? Math.round((matchedCount / totalWords) * 100) : 100
  const missedWords = targetWords.filter((_, idx) => !matchedSet.has(idx))

  return {
    wordResults,
    matchedCount,
    totalWords,
    accuracy,
    missedWords,
    passed: accuracy >= 75,
  }
}
