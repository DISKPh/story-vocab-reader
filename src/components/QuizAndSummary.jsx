import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Languages,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react'
import { CORE_DICTIONARY } from '../data/coreDictionary'
import { lookupWordMeaning } from '../data/starterStories'
import { speakText } from '../utils/speech'
import { extractUniqueWords, tokenizeSentence } from '../utils/tokenize'

const EXCLUDED_POS = new Set(['คำนำหน้านาม', 'คำสรรพนาม', 'คำสันธาน', 'คำกริยาช่วย', 'คำนามเฉพาะ'])

function seededShuffle(list, seed) {
  const arr = [...list]
  let s = seed || 1
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296
    const j = s % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * Find the first sentence in the chapter containing the given normalized word.
 */
function findContextSentence(sentences, wordKey) {
  for (const s of sentences) {
    const tokens = tokenizeSentence(s.en)
    if (tokens.some((t) => t.type === 'word' && t.normalized === wordKey)) {
      return s
    }
  }
  return null
}

/**
 * Build Vocabulary Translation Multiple-Choice questions (4 Thai options)
 * from the words used in the chapter, prioritizing words marked "กำลังเรียนรู้",
 * tapped words, and the chapter's key vocabulary.
 */
function buildVocabQuizQuestions(story, wordStatus, wordPractice, customDictionary, seed) {
  const uniqueInStory = extractUniqueWords(story.sentences)
  const keySet = new Set(story.keyVocab || [])

  const candidates = uniqueInStory
    .map((item) => {
      const entry = lookupWordMeaning(item.key, story.dictionary, customDictionary)
      const status = wordStatus[item.key]
      const practice = wordPractice[item.key] || { read: 0, spoken: 0, tapped: 0 }
      const isKey = keySet.has(item.key)
      const inStoryDict = Boolean(story.dictionary?.[item.key] || customDictionary?.[item.key])

      const priority =
        (status === 'learning' ? 100 : 0) +
        (practice.tapped > 0 ? 60 : 0) +
        (isKey ? 40 : 0) +
        (inStoryDict ? 20 : 0) +
        (status === 'known' ? 5 : 0)

      return {
        key: item.key,
        display: item.display,
        entry,
        status,
        priority,
      }
    })
    .filter(
      (item) =>
        item.entry &&
        item.entry.th &&
        item.key.length >= 4 &&
        !EXCLUDED_POS.has(item.entry.pos),
    )

  if (candidates.length === 0) return []

  // Sort by learning/tapped/key priority, tie-break with seeded shuffle
  const shuffledTieBreak = seededShuffle(candidates, seed + 17)
  const sorted = [...shuffledTieBreak].sort((a, b) => b.priority - a.priority)

  const targetCount = Math.min(6, sorted.length)
  const selectedTargets = sorted.slice(0, targetCount)

  // Build rich distractor pool: chapter words first, then core dictionary content words
  const coreFallbackPool = Object.entries(CORE_DICTIONARY)
    .filter(([k, v]) => k.length >= 5 && !EXCLUDED_POS.has(v.pos))
    .map(([k, v]) => ({ key: k, entry: v }))

  const allDistractorPool = [...candidates, ...coreFallbackPool]

  return selectedTargets.map((target, idx) => {
    const usedMeanings = new Set([target.entry.th])
    const samePosPool = seededShuffle(
      allDistractorPool.filter(
        (d) => d.key !== target.key && d.entry.pos === target.entry.pos,
      ),
      seed + idx * 31 + 7,
    )
    const otherPosPool = seededShuffle(
      allDistractorPool.filter(
        (d) => d.key !== target.key && d.entry.pos !== target.entry.pos,
      ),
      seed + idx * 43 + 13,
    )

    const distractors = []
    for (const pool of [samePosPool, otherPosPool]) {
      for (const cand of pool) {
        if (distractors.length >= 3) break
        if (!usedMeanings.has(cand.entry.th)) {
          usedMeanings.add(cand.entry.th)
          distractors.push(cand.entry.th)
        }
      }
    }

    const rawOptions = [target.entry.th, ...distractors]
    const options = seededShuffle(rawOptions, seed + idx * 59 + 3)
    const correctIndex = options.indexOf(target.entry.th)
    const contextSentence = findContextSentence(story.sentences, target.key)

    return {
      id: `vocab-q-${story.id}-${target.key}`,
      type: 'vocab',
      wordKey: target.key,
      wordDisplay: target.display,
      pos: target.entry.pos,
      correctMeaning: target.entry.th,
      contextSentence,
      question: `เลือกคำแปลภาษาไทยที่ถูกต้องของคำว่า “${target.display}”`,
      options,
      correctIndex,
      explanationTh: `“${target.display}” (${target.entry.pos}) แปลว่า ${target.entry.th}`,
    }
  })
}

/**
 * Build combined 2-part quiz:
 * Part 1: Reading Comprehension questions (story.quiz)
 * Part 2: Vocabulary Translation Multiple-Choice questions from the chapter's words
 */
function buildAllQuestions(story, wordStatus, wordPractice, customDictionary, seed, vocabOnly) {
  const comprehensionQuestions = vocabOnly
    ? []
    : (story.quiz || []).map((q) => ({ ...q, type: 'comprehension' }))

  const vocabQuestions = buildVocabQuizQuestions(
    story,
    wordStatus,
    wordPractice,
    customDictionary,
    seed,
  )

  return {
    comprehensionCount: comprehensionQuestions.length,
    vocabCount: vocabQuestions.length,
    all: [...comprehensionQuestions, ...vocabQuestions],
  }
}

export function QuizAndSummary({
  story,
  wordStatus,
  wordPractice,
  chapterProgress,
  customDictionary,
  speechRate,
  onSetWordStatus,
  onRecordQuizCompletion,
  onBackToReader,
  onBackToLibrary,
}) {
  const [quizSeed, setQuizSeed] = useState(1)
  const [vocabOnly, setVocabOnly] = useState(false)

  // Snapshot wordStatus & wordPractice at quiz start so options/order don't jump mid-quiz
  const [sessionSnapshot, setSessionSnapshot] = useState(() => ({
    wordStatus,
    wordPractice,
  }))

  const { all: questions, comprehensionCount, vocabCount } = useMemo(
    () =>
      buildAllQuestions(
        story,
        sessionSnapshot.wordStatus,
        sessionSnapshot.wordPractice,
        customDictionary,
        quizSeed,
        vocabOnly,
      ),
    [story, sessionSnapshot, customDictionary, quizSeed, vocabOnly],
  )

  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)
  const [answers, setAnswers] = useState([]) // [{ type, correct, wordKey? }]
  const [showSummary, setShowSummary] = useState(false)

  const currentQ = questions[questionIndex]
  const isAnswered = selectedOption !== null
  const isCorrect = isAnswered && selectedOption === currentQ?.correctIndex

  const handleSelectOption = (optionIdx) => {
    if (isAnswered) return
    setSelectedOption(optionIdx)
  }

  const handleNext = () => {
    const isRight = selectedOption === currentQ.correctIndex
    const updatedAnswers = [
      ...answers,
      {
        type: currentQ.type,
        correct: isRight,
        wordKey: currentQ.wordKey || null,
      },
    ]
    setAnswers(updatedAnswers)

    if (questionIndex < questions.length - 1) {
      setQuestionIndex((i) => i + 1)
      setSelectedOption(null)
    } else {
      const score = updatedAnswers.filter((a) => a.correct).length
      const uniqueWords = extractUniqueWords(story.sentences).map((w) => w.key)
      onRecordQuizCompletion(story.id, score, questions.length, uniqueWords)
      setShowSummary(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const startFreshAttempt = (onlyVocab = false) => {
    setSessionSnapshot({ wordStatus, wordPractice })
    setVocabOnly(onlyVocab)
    setQuizSeed((s) => s + 1)
    setQuestionIndex(0)
    setSelectedOption(null)
    setAnswers([])
    setShowSummary(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Map wordKey -> boolean result from the vocab test section
  const vocabQuizResultMap = useMemo(() => {
    const map = {}
    for (const a of answers) {
      if (a.type === 'vocab' && a.wordKey) {
        map[a.wordKey] = a.correct
      }
    }
    return map
  }, [answers])

  // Build practiced vocabulary summary list for this chapter
  const summaryWords = useMemo(() => {
    const uniqueInStory = extractUniqueWords(story.sentences)
    const keySet = new Set(story.keyVocab || [])

    const ranked = uniqueInStory
      .map((item) => {
        const status = wordStatus[item.key]
        const practice = wordPractice[item.key] || { read: 0, spoken: 0, tapped: 0 }
        const entry = lookupWordMeaning(item.key, story.dictionary, customDictionary)
        const isKey = keySet.has(item.key)
        const testedResult = vocabQuizResultMap[item.key] // true | false | undefined
        const readGoal = 2
        const readAchieved = Math.min(
          readGoal,
          (practice.read || 0) +
            (practice.spoken || 0) +
            (testedResult === true ? 1 : 0) +
            (status === 'known' ? 2 : 0),
        )

        let mastery = Math.round((readAchieved / readGoal) * 60)
        if (practice.spoken > 0) mastery += 15
        if (testedResult === true) mastery += 25
        if (status === 'known') mastery = 100
        else if (status === 'learning') mastery = Math.max(mastery, 35)
        mastery = Math.min(100, Math.max(20, mastery))

        return {
          key: item.key,
          display: item.display,
          entry,
          status,
          practice,
          testedResult,
          isKey,
          readAchieved,
          readGoal,
          mastery,
          priority:
            (testedResult !== undefined ? 60 : 0) +
            (status === 'learning' ? 40 : 0) +
            (status === 'known' ? 30 : 0) +
            (practice.tapped > 0 ? 25 : 0) +
            (isKey ? 20 : 0),
        }
      })
      .filter((w) => w.entry && (w.priority > 0 || w.key.length >= 5))
      .sort((a, b) => b.priority - a.priority)

    return ranked.slice(0, 12)
  }, [story, wordStatus, wordPractice, customDictionary, vocabQuizResultMap])

  if (showSummary) {
    const totalScore = answers.filter((a) => a.correct).length
    const pct = questions.length > 0 ? Math.round((totalScore / questions.length) * 100) : 100
    const compAnswers = answers.filter((a) => a.type === 'comprehension')
    const vocabAnswers = answers.filter((a) => a.type === 'vocab')
    const compScore = compAnswers.filter((a) => a.correct).length
    const vocabScore = vocabAnswers.filter((a) => a.correct).length

    const readSentencesCount = chapterProgress?.readSentences?.length || 0
    const spokenSentencesCount = chapterProgress?.spokenSentences?.length || 0

    return (
      <div className="min-h-screen bg-[#FAF8F5] pb-20">
        <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#FAF8F5]/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
            <button
              id="summary-back-library-btn"
              type="button"
              onClick={onBackToLibrary}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-stone-200/70"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>คลังบทอ่าน</span>
            </button>
            <div className="text-sm font-bold text-slate-900">ผลการทดสอบของคุณ</div>
            <div className="w-16" />
          </div>
        </header>

        <main className="mx-auto max-w-3xl px-4 pt-6 sm:px-6">
          {/* Celebration Score Card */}
          <section
            id="results-summary-card"
            className="animate-fade-up rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-sm sm:p-8"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
              <Award className="h-8 w-8" />
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              ผลการทดสอบของคุณ
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">{story.title}</p>

            <div className="mt-5 inline-flex items-baseline gap-2 rounded-2xl bg-blue-50 px-6 py-3">
              <span className="text-4xl font-extrabold text-blue-700">
                {totalScore}/{questions.length}
              </span>
              <span className="text-sm font-bold text-blue-600">({pct}%)</span>
            </div>

            {/* 2-Part Score Breakdown */}
            <div className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-2.5">
              {compAnswers.length > 0 && (
                <div className="rounded-2xl border border-stone-200 bg-stone-50/70 px-3 py-2.5">
                  <div className="text-[11px] font-bold text-slate-500">ความเข้าใจเนื้อเรื่อง</div>
                  <div className="mt-0.5 text-lg font-extrabold text-slate-900">
                    {compScore}/{compAnswers.length}
                  </div>
                </div>
              )}
              {vocabAnswers.length > 0 && (
                <div
                  className={`rounded-2xl border border-amber-200/80 bg-amber-50/60 px-3 py-2.5 ${
                    compAnswers.length === 0 ? 'col-span-2' : ''
                  }`}
                >
                  <div className="text-[11px] font-bold text-amber-800">ทดสอบแปลคำศัพท์</div>
                  <div className="mt-0.5 text-lg font-extrabold text-amber-900">
                    {vocabScore}/{vocabAnswers.length}
                  </div>
                </div>
              )}
            </div>

            <p className="mt-3.5 text-sm font-medium text-slate-600">
              {pct >= 75
                ? 'ยอดเยี่ยมมาก! คุณเข้าใจเนื้อเรื่องและแปลคำศัพท์ในบทนี้ได้แม่นยำ'
                : 'เริ่มต้นได้ดีมาก! ลองทบทวนคำศัพท์ด้านล่างแล้วกดฝึกแปลคำศัพท์อีกรอบนะ'}
            </p>

            {/* Chapter Completion Badges */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                อ่าน {Math.max(1, readSentencesCount)}/{story.sentences.length} ประโยค
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-blue-700 ring-1 ring-blue-200">
                ฝึกพูด {spokenSentencesCount}/{story.sentences.length} ประโยค
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-amber-800 ring-1 ring-amber-200">
                บันทึกความคืบหน้าแล้ว
              </span>
            </div>
          </section>

          {/* Vocabulary Mastery List */}
          <section className="mt-7">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-lg font-extrabold text-slate-900">
                คำศัพท์ที่ฝึกในบทนี้ ({summaryWords.length} คำ)
              </h2>
              <span className="text-xs font-semibold text-slate-500">แตะลำโพงเพื่อฟังเสียง</span>
            </div>

            <div className="mt-3 space-y-2.5">
              {summaryWords.map((item) => (
                <div
                  key={item.key}
                  className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-2xs transition-colors hover:border-stone-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => speakText(item.display, { rate: speechRate })}
                        aria-label={`ฟังเสียงคำว่า ${item.display}`}
                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-slate-700 transition-colors hover:bg-blue-600 hover:text-white"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-base font-bold text-slate-900">{item.display}</span>
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            {item.entry.pos}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              item.readAchieved >= item.readGoal
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            อ่าน {item.readAchieved}/{item.readGoal}
                          </span>
                          {item.testedResult === true && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                              แปลถูก ✓
                            </span>
                          )}
                          {item.testedResult === false && (
                            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
                              ควรทบทวน
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-slate-600">{item.entry.th}</p>
                      </div>
                    </div>

                    {/* Quick status toggles */}
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSetWordStatus(item.key, 'learning')}
                        title="กำลังเรียนรู้"
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                          item.status === 'learning'
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-stone-100 text-slate-600 hover:bg-amber-100 hover:text-amber-900'
                        }`}
                      >
                        <Bookmark className="inline h-3 w-3 sm:mr-1" />
                        <span className="hidden sm:inline">กำลังเรียนรู้</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSetWordStatus(item.key, 'known')}
                        title="ฉันรู้"
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                          item.status === 'known'
                            ? 'bg-emerald-500 text-white'
                            : 'bg-stone-100 text-slate-600 hover:bg-emerald-100 hover:text-emerald-800'
                        }`}
                      >
                        <Check className="inline h-3 w-3 sm:mr-1" />
                        <span className="hidden sm:inline">ฉันรู้</span>
                      </button>
                    </div>
                  </div>

                  {/* Mastery Progress Bar */}
                  <div className="mt-3 flex items-center gap-3 pl-12">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          item.mastery >= 90
                            ? 'bg-emerald-500'
                            : item.status === 'learning'
                              ? 'bg-amber-400'
                              : 'bg-blue-500'
                        }`}
                        style={{ width: `${item.mastery}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-[11px] font-bold text-slate-500">
                      {item.mastery}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom Summary Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onBackToLibrary}
              className="flex-1 rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              กลับไปคลังบทอ่าน
            </button>
            <button
              id="summary-retry-vocab-btn"
              type="button"
              onClick={() => startFreshAttempt(true)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-amber-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-amber-300"
            >
              <Languages className="h-4 w-4" />
              <span>ฝึกแปลคำศัพท์อีกครั้ง</span>
            </button>
            <button
              type="button"
              onClick={() => startFreshAttempt(false)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition-colors hover:bg-stone-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span>ทำใหม่ทั้งหมด</span>
            </button>
          </div>
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={onBackToReader}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-blue-600"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>กลับไปอ่านบทนี้อีกครั้ง</span>
            </button>
          </div>
        </main>
      </div>
    )
  }

  if (!currentQ) {
    return null
  }

  const isVocabQuestion = currentQ.type === 'vocab'
  const hasBothSections = comprehensionCount > 0 && vocabCount > 0
  const isFirstVocabAfterComp =
    hasBothSections && isVocabQuestion && questionIndex === comprehensionCount

  const sectionIndex = isVocabQuestion
    ? questionIndex - comprehensionCount + 1
    : questionIndex + 1
  const sectionTotal = isVocabQuestion ? vocabCount : comprehensionCount

  const quizPct = Math.round(((questionIndex + (isAnswered ? 1 : 0)) / questions.length) * 100)

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-20">
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4 sm:px-6">
          <button
            id="quiz-back-btn"
            type="button"
            onClick={onBackToReader}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-stone-200/70"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>กลับหน้าอ่าน</span>
          </button>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
                isVocabQuestion
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {isVocabQuestion
                ? hasBothSections
                  ? `ส่วนที่ 2: แปลคำศัพท์ (${sectionIndex}/${sectionTotal})`
                  : `ทดสอบแปลคำศัพท์ (${sectionIndex}/${sectionTotal})`
                : `ส่วนที่ 1: ความเข้าใจ (${sectionIndex}/${sectionTotal})`}
            </span>
          </div>
        </div>
        <div className="h-1.5 w-full bg-stone-200">
          <div
            className={`h-full transition-all duration-300 ${
              isVocabQuestion ? 'bg-amber-500' : 'bg-blue-600'
            }`}
            style={{ width: `${quizPct}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-6 sm:px-6">
        {/* Transition callout when entering Part 2: Vocabulary Translation Quiz */}
        {isFirstVocabAfterComp && !isAnswered && (
          <div className="animate-fade-up mb-4 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900">
            <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              ผ่านส่วนความเข้าใจเนื้อเรื่องแล้ว! ต่อไปมาทดสอบเลือกคำแปลภาษาไทยของคำศัพท์จากบทนี้กันครับ ({vocabCount} ข้อ)
            </span>
          </div>
        )}

        <div
          key={currentQ.id}
          className="animate-fade-up rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
        >
          {isVocabQuestion ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-amber-700 uppercase">
                  <Languages className="h-3.5 w-3.5" />
                  <span>ทดสอบแปลคำศัพท์จากบทเรียน</span>
                </span>
                <span className="text-xs font-bold text-slate-400">
                  ข้อ {questionIndex + 1}/{questions.length}
                </span>
              </div>

              {/* Big Target Word + Audio Button + Thai POS */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-stone-50/80 p-4 sm:p-5">
                <div>
                  <span className="inline-block rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-800">
                    {currentQ.pos}
                  </span>
                  <h1 className="mt-1.5 font-editorial text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                    {currentQ.wordDisplay}
                  </h1>
                </div>

                <button
                  id="vocab-quiz-speak-btn"
                  type="button"
                  onClick={() => speakText(currentQ.wordDisplay, { rate: speechRate })}
                  aria-label={`ฟังเสียงคำว่า ${currentQ.wordDisplay}`}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm transition-all hover:bg-blue-700 active:scale-95"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>

              {/* Context sentence from the chapter with target word highlighted */}
              {currentQ.contextSentence && (
                <div className="mt-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-600">
                  <span className="mr-1.5 text-[11px] font-bold text-slate-400 uppercase">
                    บริบทในเรื่อง:
                  </span>
                  <span>
                    “
                    {tokenizeSentence(currentQ.contextSentence.en).map((tok) => {
                      if (tok.type === 'word' && tok.normalized === currentQ.wordKey) {
                        return (
                          <strong
                            key={tok.id}
                            className="rounded bg-blue-100 px-1 py-0.5 font-bold text-blue-800"
                          >
                            {tok.text}
                          </strong>
                        )
                      }
                      return <span key={tok.id}>{tok.text}</span>
                    })}
                    ”
                  </span>
                </div>
              )}

              <p className="mt-4 text-sm font-bold text-slate-800">
                เลือกคำแปลภาษาไทยที่ถูกต้อง:
              </p>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold tracking-wide text-blue-600 uppercase">
                  แบบทดสอบความเข้าใจเนื้อเรื่อง • {story.title}
                </div>
                <span className="text-xs font-bold text-slate-400">
                  ข้อ {questionIndex + 1}/{questions.length}
                </span>
              </div>

              <h1 className="mt-2.5 text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
                {currentQ.question}
              </h1>
              {currentQ.questionTh && (
                <p className="mt-1.5 text-sm font-medium text-slate-500">{currentQ.questionTh}</p>
              )}
            </>
          )}

          {/* Multiple-Choice Options (A / B / C / D) */}
          <div className="mt-5 space-y-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOption === idx
              const isRightOption = idx === currentQ.correctIndex

              let optionStyle =
                'border-stone-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/40'

              if (isAnswered) {
                if (isRightOption) {
                  optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold'
                } else if (isSelected && !isRightOption) {
                  optionStyle = 'border-rose-500 bg-rose-50 text-rose-900'
                } else {
                  optionStyle = 'border-stone-200 bg-stone-50/60 text-slate-400'
                }
              }

              return (
                <button
                  key={idx}
                  id={`quiz-option-${idx}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-sm transition-all sm:text-[15px] ${optionStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                        isAnswered && isRightOption
                          ? 'bg-emerald-500 text-white'
                          : isAnswered && isSelected && !isRightOption
                            ? 'bg-rose-500 text-white'
                            : 'bg-stone-100 text-slate-600'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>

                  {isAnswered && isRightOption && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  )}
                  {isAnswered && isSelected && !isRightOption && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  )}
                </button>
              )
            })}
          </div>

          {/* Instant Green/Red Feedback + Next Button */}
          {isAnswered && (
            <div
              id="quiz-feedback-banner"
              className={`animate-fade-up mt-6 rounded-2xl border p-4 ${
                isCorrect
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : 'border-rose-200 bg-rose-50 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    <span>ถูกต้อง! เก่งมาก</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-rose-600" />
                    <span>ยังไม่ถูกต้อง ดูเฉลยด้านล่างได้เลย</span>
                  </>
                )}
              </div>
              {currentQ.explanationTh && (
                <p className="mt-1.5 text-sm leading-relaxed opacity-90">
                  {currentQ.explanationTh}
                </p>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  id="quiz-next-btn"
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
                >
                  <span>
                    {questionIndex === comprehensionCount - 1 && vocabCount > 0
                      ? 'ต่อไป: ทดสอบแปลคำศัพท์'
                      : questionIndex < questions.length - 1
                        ? 'ถัดไป'
                        : 'ดูผลการทดสอบ'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
