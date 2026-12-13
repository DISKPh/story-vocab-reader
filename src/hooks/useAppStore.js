import { useCallback, useEffect, useMemo, useState } from 'react'
import { STARTER_STORIES } from '../data/starterStories'
import { normalizeWord } from '../utils/tokenize'

const STORAGE_KEY = 'nativread_app_state_v1'

const DEFAULT_STATE = {
  wordStatus: {}, // { [normalizedWord]: 'learning' | 'known' }
  wordPractice: {}, // { [normalizedWord]: { read: number, spoken: number, tapped: number } }
  chapterProgress: {}, // { [chapterId]: { readSentences: string[], spokenSentences: string[], quizBestScore: number | null, quizTotal: number, completedCount: number } }
  customStories: [],
  customDictionary: {}, // { [normalizedWord]: { pos: string, th: string } }
  speechRate: 1.0,
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STATE
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_STATE,
      ...parsed,
      wordStatus: parsed.wordStatus || {},
      wordPractice: parsed.wordPractice || {},
      chapterProgress: parsed.chapterProgress || {},
      customStories: Array.isArray(parsed.customStories) ? parsed.customStories : [],
      customDictionary: parsed.customDictionary || {},
      speechRate: parsed.speechRate === 0.8 ? 0.8 : 1.0,
    }
  } catch {
    return DEFAULT_STATE
  }
}

export function useAppStore() {
  const [state, setState] = useState(loadInitialState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state])

  const allStories = useMemo(
    () => [...STARTER_STORIES, ...state.customStories],
    [state.customStories],
  )

  const setSpeechRate = useCallback((rate) => {
    setState((prev) => ({ ...prev, speechRate: rate === 0.8 ? 0.8 : 1.0 }))
  }, [])

  const setWordStatus = useCallback((word, status) => {
    const key = normalizeWord(word)
    if (!key) return
    setState((prev) => {
      const nextStatus = { ...prev.wordStatus }
      if (nextStatus[key] === status) {
        delete nextStatus[key]
      } else {
        nextStatus[key] = status
      }
      return { ...prev, wordStatus: nextStatus }
    })
  }, [])

  const recordWordTap = useCallback((word) => {
    const key = normalizeWord(word)
    if (!key) return
    setState((prev) => {
      const current = prev.wordPractice[key] || { read: 0, spoken: 0, tapped: 0 }
      return {
        ...prev,
        wordPractice: {
          ...prev.wordPractice,
          [key]: { ...current, tapped: current.tapped + 1 },
        },
      }
    })
  }, [])

  const recordSentenceRead = useCallback((chapterId, sentenceId, words = []) => {
    setState((prev) => {
      const ch = prev.chapterProgress[chapterId] || {
        readSentences: [],
        spokenSentences: [],
        quizBestScore: null,
        quizTotal: 0,
        completedCount: 0,
      }
      const alreadyRead = ch.readSentences.includes(sentenceId)
      const nextReadSentences = alreadyRead
        ? ch.readSentences
        : [...ch.readSentences, sentenceId]

      const nextWordPractice = { ...prev.wordPractice }
      if (!alreadyRead) {
        for (const w of words) {
          const key = normalizeWord(w)
          if (!key) continue
          const cur = nextWordPractice[key] || { read: 0, spoken: 0, tapped: 0 }
          nextWordPractice[key] = { ...cur, read: cur.read + 1 }
        }
      }

      return {
        ...prev,
        wordPractice: nextWordPractice,
        chapterProgress: {
          ...prev.chapterProgress,
          [chapterId]: {
            ...ch,
            readSentences: nextReadSentences,
          },
        },
      }
    })
  }, [])

  const recordSentenceSpoken = useCallback((chapterId, sentenceId, matchedWords = []) => {
    setState((prev) => {
      const ch = prev.chapterProgress[chapterId] || {
        readSentences: [],
        spokenSentences: [],
        quizBestScore: null,
        quizTotal: 0,
        completedCount: 0,
      }
      const nextSpoken = ch.spokenSentences.includes(sentenceId)
        ? ch.spokenSentences
        : [...ch.spokenSentences, sentenceId]

      const nextWordPractice = { ...prev.wordPractice }
      const uniqueMatched = new Set(matchedWords.map(normalizeWord).filter(Boolean))
      for (const key of uniqueMatched) {
        const cur = nextWordPractice[key] || { read: 0, spoken: 0, tapped: 0 }
        nextWordPractice[key] = { ...cur, spoken: cur.spoken + 1 }
      }

      return {
        ...prev,
        wordPractice: nextWordPractice,
        chapterProgress: {
          ...prev.chapterProgress,
          [chapterId]: {
            ...ch,
            spokenSentences: nextSpoken,
          },
        },
      }
    })
  }, [])

  const recordQuizCompletion = useCallback((chapterId, score, total, storyWords = []) => {
    setState((prev) => {
      const ch = prev.chapterProgress[chapterId] || {
        readSentences: [],
        spokenSentences: [],
        quizBestScore: null,
        quizTotal: total,
        completedCount: 0,
      }
      const best = ch.quizBestScore === null ? score : Math.max(ch.quizBestScore, score)

      const nextWordPractice = { ...prev.wordPractice }
      for (const w of storyWords) {
        const key = normalizeWord(w)
        if (!key) continue
        const cur = nextWordPractice[key] || { read: 0, spoken: 0, tapped: 0 }
        nextWordPractice[key] = { ...cur, read: cur.read + 1 }
      }

      return {
        ...prev,
        wordPractice: nextWordPractice,
        chapterProgress: {
          ...prev.chapterProgress,
          [chapterId]: {
            ...ch,
            quizBestScore: best,
            quizTotal: total,
            completedCount: (ch.completedCount || 0) + 1,
            lastCompletedAt: new Date().toISOString(),
          },
        },
      }
    })
  }, [])

  const addCustomStory = useCallback((story) => {
    setState((prev) => ({
      ...prev,
      customStories: [story, ...prev.customStories],
    }))
  }, [])

  const deleteCustomStory = useCallback((storyId) => {
    setState((prev) => ({
      ...prev,
      customStories: prev.customStories.filter((s) => s.id !== storyId),
    }))
  }, [])

  const saveCustomWordMeaning = useCallback((word, pos, th) => {
    const key = normalizeWord(word)
    if (!key || !th.trim()) return
    setState((prev) => ({
      ...prev,
      customDictionary: {
        ...prev.customDictionary,
        [key]: { pos: pos || 'คำศัพท์', th: th.trim() },
      },
    }))
  }, [])

  const stats = useMemo(() => {
    const entries = Object.entries(state.wordStatus)
    const learningCount = entries.filter(([, s]) => s === 'learning').length
    const knownCount = entries.filter(([, s]) => s === 'known').length
    const completedChapters = Object.values(state.chapterProgress).filter(
      (c) => (c.completedCount || 0) > 0,
    ).length
    return { learningCount, knownCount, completedChapters }
  }, [state.wordStatus, state.chapterProgress])

  return {
    state,
    allStories,
    stats,
    setSpeechRate,
    setWordStatus,
    recordWordTap,
    recordSentenceRead,
    recordSentenceSpoken,
    recordQuizCompletion,
    addCustomStory,
    deleteCustomStory,
    saveCustomWordMeaning,
  }
}
