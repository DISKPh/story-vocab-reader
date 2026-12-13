import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react'
import { lookupWordMeaning } from '../data/starterStories'
import { speakText } from '../utils/speech'
import { extractUniqueWords } from '../utils/tokenize'

/**
 * If a custom story doesn't include explicit comprehension questions,
 * auto-generate up to 4 vocabulary comprehension questions from its dictionary words.
 */
function buildQuestionsForStory(story, customDictionary) {
  if (story.quiz && story.quiz.length > 0) return story.quiz

  const uniqueWords = extractUniqueWords(story.sentences)
  const withMeanings = uniqueWords
    .map((w) => ({
      ...w,
      entry: lookupWordMeaning(w.key, story.dictionary, customDictionary),
    }))
    .filter((item) => item.entry && item.key.length >= 4)

  if (withMeanings.length < 4) {
    return [
      {
        id: 'auto-fallback-1',
        question: `How many sentences did you read in "${story.title}"?`,
        questionTh: `บทอ่านเรื่อง "${story.title}" มีทั้งหมดกี่ประโยค?`,
        options: [
          `${story.sentences.length} sentences`,
          `${story.sentences.length + 3} sentences`,
          `${Math.max(1, story.sentences.length - 2)} sentences`,
          `${story.sentences.length + 6} sentences`,
        ],
        correctIndex: 0,
        explanationTh: `บทอ่านนี้มีทั้งหมด ${story.sentences.length} ประโยค`,
      },
    ]
  }

  const picked = withMeanings.slice(0, 4)
  return picked.map((target, idx) => {
    const distractors = withMeanings
      .filter((w) => w.key !== target.key)
      .slice(0, 3)
      .map((w) => w.entry.th)
    const options = [target.entry.th, ...distractors]
    // Deterministic rotation by index so correct answer isn't always index 0
    const shift = idx % options.length
    const rotated = [...options.slice(shift), ...options.slice(0, shift)]
    const correctIndex = rotated.indexOf(target.entry.th)

    return {
      id: `auto-q-${idx}`,
      question: `What is the Thai meaning of "${target.display}"?`,
      questionTh: `คำศัพท์ "${target.display}" (${target.entry.pos}) มีความหมายว่าอะไร?`,
      options: rotated,
      correctIndex,
      explanationTh: `"${target.display}" (${target.entry.pos}) แปลว่า ${target.entry.th}`,
    }
  })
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
  const questions = useMemo(
    () => buildQuestionsForStory(story, customDictionary),
    [story, customDictionary],
  )

  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState(null)
  const [answers, setAnswers] = useState([]) // array of boolean
  const [showSummary, setShowSummary] = useState(false)

  const currentQ = questions[questionIndex]
  const isAnswered = selectedOption !== null
  const isCorrect = isAnswered && selectedOption === currentQ.correctIndex

  const handleSelectOption = (optionIdx) => {
    if (isAnswered) return
    setSelectedOption(optionIdx)
  }

  const handleNext = () => {
    const updatedAnswers = [...answers, selectedOption === currentQ.correctIndex]
    setAnswers(updatedAnswers)

    if (questionIndex < questions.length - 1) {
      setQuestionIndex((i) => i + 1)
      setSelectedOption(null)
    } else {
      const score = updatedAnswers.filter(Boolean).length
      const uniqueWords = extractUniqueWords(story.sentences).map((w) => w.key)
      onRecordQuizCompletion(story.id, score, questions.length, uniqueWords)
      setShowSummary(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleRetryQuiz = () => {
    setQuestionIndex(0)
    setSelectedOption(null)
    setAnswers([])
    setShowSummary(false)
  }

  // Build practiced vocabulary summary list for this chapter
  const summaryWords = useMemo(() => {
    const uniqueInStory = extractUniqueWords(story.sentences)
    const keySet = new Set(story.keyVocab || [])

    // Prioritize: words marked learning/known, words tapped, and chapter's keyVocab
    const ranked = uniqueInStory
      .map((item) => {
        const status = wordStatus[item.key]
        const practice = wordPractice[item.key] || { read: 0, spoken: 0, tapped: 0 }
        const entry = lookupWordMeaning(item.key, story.dictionary, customDictionary)
        const isKey = keySet.has(item.key)
        const readGoal = 2
        const readAchieved = Math.min(readGoal, (practice.read || 0) + (practice.spoken || 0) + (status === 'known' ? 2 : 0))

        // Mastery score 0–100
        let mastery = Math.round((readAchieved / readGoal) * 60)
        if (practice.spoken > 0) mastery += 20
        if (status === 'known') mastery = 100
        else if (status === 'learning') mastery = Math.max(mastery, 35)
        mastery = Math.min(100, Math.max(20, mastery))

        return {
          key: item.key,
          display: item.display,
          entry,
          status,
          practice,
          isKey,
          readAchieved,
          readGoal,
          mastery,
          priority:
            (status === 'learning' ? 40 : 0) +
            (status === 'known' ? 30 : 0) +
            (practice.tapped > 0 ? 25 : 0) +
            (isKey ? 20 : 0),
        }
      })
      .filter((w) => w.entry && (w.priority > 0 || w.key.length >= 5))
      .sort((a, b) => b.priority - a.priority)

    return ranked.slice(0, 12)
  }, [story, wordStatus, wordPractice, customDictionary])

  if (showSummary) {
    const finalScore = answers.filter(Boolean).length
    const pct = Math.round((finalScore / questions.length) * 100)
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
                {finalScore}/{questions.length}
              </span>
              <span className="text-sm font-bold text-blue-600">({pct}%)</span>
            </div>

            <p className="mt-3 text-sm font-medium text-slate-600">
              {pct >= 75
                ? 'ยอดเยี่ยมมาก! คุณเข้าใจเนื้อเรื่องและคำศัพท์ในบทนี้เป็นอย่างดี'
                : 'เริ่มต้นได้ดีมาก! ลองทบทวนคำศัพท์ด้านล่างแล้วกลับมาลองใหม่อีกครั้งนะ'}
            </p>

            {/* Chapter Completion Badges */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                อ่าน {Math.max(1, readSentencesCount)}/{story.sentences.length} ประโยค
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-blue-700 ring-1 ring-blue-200">
                ฝึกพูด {spokenSentencesCount}/{story.sentences.length} ประโยค
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-amber-800 ring-1 ring-amber-200">
                บันทึกความคืบหน้าอัตโนมัติแล้ว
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
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-slate-900">{item.display}</span>
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            {item.entry.pos}
                          </span>
                          {/* Completion badge e.g. อ่าน 2/2 */}
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              item.readAchieved >= item.readGoal
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            อ่าน {item.readAchieved}/{item.readGoal}
                          </span>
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
              type="button"
              onClick={onBackToReader}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 transition-colors hover:bg-stone-50"
            >
              <BookOpen className="h-4 w-4" />
              <span>กลับไปอ่านบทนี้</span>
            </button>
            <button
              type="button"
              onClick={handleRetryQuiz}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 transition-colors hover:bg-stone-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span>ทำใหม่</span>
            </button>
          </div>
        </main>
      </div>
    )
  }

  // Comprehension Quiz Phase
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

          <span className="text-xs font-extrabold text-slate-600">
            คำถามข้อที่ {questionIndex + 1} / {questions.length}
          </span>
        </div>
        <div className="h-1 w-full bg-stone-200">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${quizPct}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-7 sm:px-6">
        <div
          key={currentQ.id}
          className="animate-fade-up rounded-3xl border border-stone-200/90 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="text-xs font-bold tracking-wide text-blue-600 uppercase">
            แบบทดสอบความเข้าใจท้ายบท • {story.title}
          </div>

          <h1 className="mt-2.5 text-xl font-bold leading-snug text-slate-900 sm:text-2xl">
            {currentQ.question}
          </h1>
          {currentQ.questionTh && (
            <p className="mt-1.5 text-sm font-medium text-slate-500">{currentQ.questionTh}</p>
          )}

          {/* Options */}
          <div className="mt-6 space-y-3">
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
                    <span>ยังไม่ถูกต้อง ลองดูคำอธิบายด้านล่างนะ</span>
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
                    {questionIndex < questions.length - 1 ? 'ถัดไป' : 'ดูผลการทดสอบ'}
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
