import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Gauge,
  Keyboard,
  Languages,
  Mic,
  MicOff,
  RotateCcw,
  Square,
  Volume2,
  AlertCircle,
} from 'lucide-react'
import {
  evaluateSpokenSentence,
  getSpeechRecognitionConstructor,
  speakText,
  stopSpeech,
} from '../utils/speech'
import { tokenizeSentence } from '../utils/tokenize'

export function SpeakingPractice({
  story,
  speechRate,
  onSetSpeechRate,
  onRecordSentenceSpoken,
  onRecordSentenceRead,
  onBackToReader,
  onProceedToQuiz,
}) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showTranslation, setShowTranslation] = useState(false)
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [interimText, setInterimText] = useState('')
  const [micError, setMicError] = useState('')
  const [showFallbackInput, setShowFallbackInput] = useState(false)
  const [fallbackText, setFallbackText] = useState('')

  // Map sentenceId -> { transcript, evaluation }
  const [resultsBySentence, setResultsBySentence] = useState({})

  const recognitionRef = useRef(null)
  const touchStartXRef = useRef(null)

  const sentences = story.sentences
  const total = sentences.length
  const currentSentence = sentences[currentIndex]
  const currentResult = resultsBySentence[currentSentence.id] || null
  const speechSupported = Boolean(getSpeechRecognitionConstructor())

  const progressPct = total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null
        recognitionRef.current.stop()
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null
    }
    setIsRecording(false)
  }

  useEffect(() => {
    return () => {
      stopSpeech()
      stopRecording()
    }
  }, [])

  const goToIndex = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= total) return
    stopSpeech()
    stopRecording()
    setIsSpeakingAudio(false)
    setInterimText('')
    setMicError('')
    setFallbackText('')
    setCurrentIndex(nextIdx)
  }

  // Keyboard left/right navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.key === 'ArrowRight' && currentIndex < total - 1) {
        goToIndex(currentIndex + 1)
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        goToIndex(currentIndex - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const handlePlayAudio = () => {
    if (isSpeakingAudio) {
      stopSpeech()
      setIsSpeakingAudio(false)
      return
    }
    stopRecording()
    const words = tokenizeSentence(currentSentence.en)
      .filter((t) => t.type === 'word')
      .map((t) => t.normalized)
    onRecordSentenceRead(story.id, currentSentence.id, words)

    speakText(currentSentence.en, {
      rate: speechRate,
      onStart: () => setIsSpeakingAudio(true),
      onEnd: () => setIsSpeakingAudio(false),
    })
  }

  const applyTranscriptEvaluation = (transcript) => {
    const trimmed = (transcript || '').trim()
    if (!trimmed) return
    const evaluation = evaluateSpokenSentence(currentSentence.en, trimmed)
    setResultsBySentence((prev) => ({
      ...prev,
      [currentSentence.id]: {
        transcript: trimmed,
        evaluation,
      },
    }))

    const matchedWords = evaluation.wordResults
      .filter((w) => w.status === 'matched')
      .map((w) => w.normalized)
    onRecordSentenceSpoken(story.id, currentSentence.id, matchedWords)
  }

  const handleToggleMic = () => {
    setMicError('')
    if (isRecording) {
      stopRecording()
      return
    }

    const SpeechRecognition = getSpeechRecognitionConstructor()
    if (!SpeechRecognition) {
      setMicError(
        'เบราว์เซอร์นี้ไม่รองรับการรับเสียงผ่านไมโครโฟน กรุณาใช้ Chrome/Edge หรือลองใช้โหมดพิมพ์ทดสอบด้านล่าง',
      )
      setShowFallbackInput(true)
      return
    }

    stopSpeech()
    setIsSpeakingAudio(false)
    setInterimText('')

    const recognition = new SpeechRecognition()
    recognition.lang = 'en-US'
    recognition.interimResults = true
    recognition.continuous = false
    recognition.maxAlternatives = 1

    let finalTranscript = ''

    recognition.onstart = () => {
      setIsRecording(true)
    }

    recognition.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += `${chunk} `
        } else {
          interim += chunk
        }
      }
      setInterimText((finalTranscript + interim).trim())
    }

    recognition.onerror = (event) => {
      setIsRecording(false)
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicError('ไม่ได้รับอนุญาตให้ใช้ไมโครโฟน กรุณาอนุญาตไมโครโฟนในเบราว์เซอร์ หรือใช้โหมดพิมพ์ทดสอบ')
        setShowFallbackInput(true)
      } else if (event.error === 'no-speech') {
        setMicError('ไม่ได้ยินเสียงพูด กรุณากดไมโครโฟนแล้วอ่านออกเสียงอีกครั้ง')
      } else if (event.error !== 'aborted') {
        setMicError('ไม่สามารถรับเสียงได้ในขณะนี้ ลองอีกครั้งหรือใช้โหมดพิมพ์ทดสอบด้านล่าง')
        setShowFallbackInput(true)
      }
    }

    recognition.onend = () => {
      setIsRecording(false)
      recognitionRef.current = null
      const spoken = finalTranscript.trim()
      if (spoken) {
        applyTranscriptEvaluation(spoken)
      }
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setMicError('ไม่สามารถเริ่มไมโครโฟนได้ กรุณาลองอีกครั้ง')
      setIsRecording(false)
    }
  }

  const handleTryAgain = () => {
    setResultsBySentence((prev) => {
      const next = { ...prev }
      delete next[currentSentence.id]
      return next
    })
    setInterimText('')
    setMicError('')
    setFallbackText('')
  }

  const handleFallbackSubmit = (e) => {
    e.preventDefault()
    if (!fallbackText.trim()) return
    applyTranscriptEvaluation(fallbackText)
  }

  // Swipe handlers for mobile card-swipe experience
  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current
    touchStartXRef.current = null
    if (Math.abs(deltaX) < 55) return
    if (deltaX < 0 && currentIndex < total - 1) {
      goToIndex(currentIndex + 1)
    } else if (deltaX > 0 && currentIndex > 0) {
      goToIndex(currentIndex - 1)
    }
  }

  const practicedCount = Object.keys(resultsBySentence).length

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-blue-600 via-blue-600 to-blue-800 text-white">
      {/* Top Practice Header */}
      <header className="mx-auto w-full max-w-2xl px-4 pt-5 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <button
            id="speaking-back-btn"
            type="button"
            onClick={() => {
              stopSpeech()
              stopRecording()
              onBackToReader()
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>กลับหน้าอ่าน</span>
          </button>

          {/* Speed toggle */}
          <div className="flex items-center rounded-xl bg-white/15 p-0.5 backdrop-blur-sm">
            <span className="hidden items-center px-1.5 text-blue-100 sm:inline-flex">
              <Gauge className="h-3.5 w-3.5" />
            </span>
            {[1.0, 0.8].map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => onSetSpeechRate(rate)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  speechRate === rate
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                {rate.toFixed(1)}x
              </button>
            ))}
          </div>
        </div>

        {/* Mode Title & Progress Counter */}
        <div className="mt-5">
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            มาฝึกอ่านโดยมีผู้ช่วยกันเถอะ
          </h1>
          <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-blue-100">
            <span>{story.title}</span>
            <span id="speaking-progress-label" className="rounded-full bg-white/20 px-2.5 py-0.5 text-white">
              {currentIndex + 1} ของ {total}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-blue-900/40">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Card-Swipe Practice Stage */}
      <main
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-4 sm:px-6"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative">
          {/* Subtle stacked card hint behind */}
          {currentIndex < total - 1 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 -bottom-2.5 h-7 rounded-b-3xl bg-white/20 backdrop-blur-xs"
            />
          )}

          {/* Active White Sentence Card */}
          <div
            key={currentSentence.id}
            id="speaking-practice-card"
            className="animate-fade-up relative rounded-3xl bg-white p-5 text-slate-900 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.45)] sm:p-7"
          >
            {/* Card top bar: Audio & Translation Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5">
              <button
                id="speaking-play-audio-btn"
                type="button"
                onClick={handlePlayAudio}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  isSpeakingAudio
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                {isSpeakingAudio ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>กำลังอ่าน...</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    <span>ฟังเสียงตัวอย่าง ({speechRate.toFixed(1)}x)</span>
                  </>
                )}
              </button>

              <button
                id="speaking-toggle-translate-btn"
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                  showTranslation
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Languages className="h-3.5 w-3.5" />
                <span>{showTranslation ? 'ซ่อนคำแปลไทย' : 'ดูคำแปลไทย'}</span>
              </button>
            </div>

            {/* Target English Sentence (color-coded after speaking evaluation) */}
            <div className="min-h-[110px] py-2">
              <p className="font-reading text-xl font-semibold leading-[1.8] text-slate-900 sm:text-2xl">
                {currentResult
                  ? currentResult.evaluation.wordResults.map((tok) => {
                      if (tok.status === 'separator') {
                        return <span key={tok.id}>{tok.text}</span>
                      }
                      if (tok.status === 'matched') {
                        return (
                          <span
                            key={tok.id}
                            className="rounded-md bg-emerald-50 px-1 py-0.5 text-emerald-700"
                          >
                            {tok.text}
                          </span>
                        )
                      }
                      return (
                        <span
                          key={tok.id}
                          className="rounded-md bg-rose-50 px-1 py-0.5 text-rose-600 underline decoration-rose-400 decoration-2 underline-offset-4"
                        >
                          {tok.text}
                        </span>
                      )
                    })
                  : currentSentence.en}
              </p>

              {/* Full-Sentence Thai Translation Drawer inside card */}
              {showTranslation && (
                <div className="animate-fade-up mt-4 rounded-2xl bg-slate-900 px-4 py-3 text-sm leading-relaxed text-slate-100">
                  {currentSentence.th || 'ยังไม่มีคำแปลสำหรับประโยคนี้'}
                </div>
              )}
            </div>

            {/* Live Recording / Evaluation Feedback Area */}
            <div className="mt-5 border-t border-slate-100 pt-5">
              {isRecording && (
                <div className="mb-4 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-center">
                  <div className="text-xs font-bold text-blue-700">
                    กำลังฟังเสียงอ่านของคุณ... พูดประโยคด้านบนได้เลย
                  </div>
                  {interimText && (
                    <p className="mt-1 text-sm italic text-slate-700">“{interimText}”</p>
                  )}
                </div>
              )}

              {currentResult && !isRecording && (
                <div
                  id="speaking-evaluation-box"
                  className={`mb-5 rounded-2xl border p-4 ${
                    currentResult.evaluation.passed
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-rose-200 bg-rose-50/70'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {currentResult.evaluation.passed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-rose-600" />
                      )}
                      <span
                        className={`text-sm font-extrabold ${
                          currentResult.evaluation.passed ? 'text-emerald-800' : 'text-rose-800'
                        }`}
                      >
                        {currentResult.evaluation.passed
                          ? 'ออกเสียงได้ยอดเยี่ยม!'
                          : 'ยังมีบางคำที่ตกหล่นหรือออกเสียงไม่ชัด'}
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                        currentResult.evaluation.passed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      แม่นยำ {currentResult.evaluation.accuracy}%
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-600">
                    ระบบได้ยิน: <span className="font-medium text-slate-800">“{currentResult.transcript}”</span>
                  </p>

                  {currentResult.evaluation.missedWords.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-semibold text-rose-700">คำที่ควรฝึกเพิ่ม:</span>
                      {currentResult.evaluation.missedWords.map((w, i) => (
                        <button
                          key={`${w}-${i}`}
                          type="button"
                          onClick={() => speakText(w, { rate: 0.8 })}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-0.5 font-bold text-rose-600 shadow-2xs ring-1 ring-rose-200 hover:bg-rose-50"
                        >
                          <Volume2 className="h-3 w-3" />
                          <span>{w}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-3.5 flex justify-end">
                    <button
                      id="speaking-try-again-btn"
                      type="button"
                      onClick={handleTryAgain}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>ลองอีกครั้ง</span>
                    </button>
                  </div>
                </div>
              )}

              {micError && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                  {micError}
                </div>
              )}

              {/* Primary Microphone Action Button */}
              <div className="flex flex-col items-center">
                <div className="relative">
                  {isRecording && (
                    <span className="animate-mic-ripple pointer-events-none absolute inset-0 rounded-full bg-rose-500" />
                  )}
                  <button
                    id="speaking-mic-btn"
                    type="button"
                    onClick={handleToggleMic}
                    aria-label={isRecording ? 'หยุดบันทึกเสียง' : 'แตะเพื่ออ่านออกเสียง'}
                    className={`relative flex h-16 w-16 items-center justify-center rounded-full shadow-lg transition-all active:scale-95 ${
                      isRecording
                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isRecording ? (
                      <MicOff className="h-7 w-7" />
                    ) : (
                      <Mic className="h-7 w-7" />
                    )}
                  </button>
                </div>

                <span className="mt-2.5 text-xs font-bold text-slate-600">
                  {isRecording
                    ? 'แตะอีกครั้งเพื่อหยุดฟัง'
                    : speechSupported
                      ? 'แตะไมโครโฟนแล้วอ่านออกเสียงประโยคนี้'
                      : 'แตะเพื่อเปิดโหมดฝึกตรวจคำ'}
                </span>

                {/* Subtle toggle for typing fallback (handy when mic isn't available) */}
                <button
                  type="button"
                  onClick={() => setShowFallbackInput((v) => !v)}
                  className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 transition-colors hover:text-blue-600"
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  <span>{showFallbackInput ? 'ซ่อนโหมดพิมพ์ทดสอบ' : 'ไม่มีไมค์? ลองพิมพ์ทดสอบการตรวจคำ'}</span>
                </button>

                {showFallbackInput && (
                  <form onSubmit={handleFallbackSubmit} className="mt-3 flex w-full gap-2">
                    <input
                      id="speaking-fallback-input"
                      type="text"
                      value={fallbackText}
                      onChange={(e) => setFallbackText(e.target.value)}
                      placeholder="พิมพ์ประโยคภาษาอังกฤษเพื่อทดสอบการไฮไลต์คำผิด..."
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      ตรวจคำ
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Card-Swipe Navigation */}
        <div className="mt-7 flex items-center justify-between gap-3">
          <button
            id="speaking-prev-btn"
            type="button"
            disabled={currentIndex === 0}
            onClick={() => goToIndex(currentIndex - 1)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white/15 px-4 py-3 text-sm font-bold text-white backdrop-blur-sm transition-all hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>ก่อนหน้า</span>
          </button>

          <div className="text-center text-xs font-semibold text-blue-100">
            ฝึกพูดแล้ว {practicedCount}/{total} ประโยค
          </div>

          {currentIndex < total - 1 ? (
            <button
              id="speaking-next-btn"
              type="button"
              onClick={() => goToIndex(currentIndex + 1)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-blue-700 shadow-md transition-all hover:bg-blue-50 active:scale-[0.98]"
            >
              <span>ประโยคถัดไป</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              id="speaking-finish-to-quiz-btn"
              type="button"
              onClick={() => {
                stopSpeech()
                stopRecording()
                onProceedToQuiz()
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-md transition-all hover:bg-amber-300 active:scale-[0.98]"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>ไปทำแบบทดสอบ</span>
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
