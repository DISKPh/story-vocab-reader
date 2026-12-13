import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  Languages,
  Mic,
  Play,
  Square,
  Volume2,
} from 'lucide-react'
import { lookupWordMeaning } from '../data/starterStories'
import { speakText, stopSpeech } from '../utils/speech'
import { extractUniqueWords, tokenizeSentence } from '../utils/tokenize'
import { SentenceTranslatePopover } from './SentenceTranslatePopover'
import { WordPopover } from './WordPopover'

export function CustomCoverArtwork({ title, accentColor = '#2563EB' }) {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${accentColor} 0%, #1e293b 100%)`,
      }}
    >
      <svg
        viewBox="0 0 640 360"
        className="h-full w-full opacity-25"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="520" cy="80" r="140" fill="white" fillOpacity="0.18" />
        <circle cx="120" cy="300" r="120" fill="white" fillOpacity="0.12" />
        <path
          d="M90 250 Q210 140 340 220 T590 150"
          stroke="white"
          strokeWidth="3"
          strokeDasharray="6 8"
          strokeOpacity="0.45"
        />
        <rect
          x="245"
          y="96"
          width="150"
          height="168"
          rx="16"
          stroke="white"
          strokeWidth="2.5"
          fill="white"
          fillOpacity="0.1"
        />
        <line x1="274" y1="138" x2="366" y2="138" stroke="white" strokeWidth="4" strokeLinecap="round" />
        <line x1="274" y1="166" x2="352" y2="166" stroke="white" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.7" />
        <line x1="274" y1="192" x2="360" y2="192" stroke="white" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.7" />
        <line x1="274" y1="218" x2="330" y2="218" stroke="white" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.5" />
      </svg>
      <span className="sr-only">{title}</span>
    </div>
  )
}

export function ChapterReader({
  story,
  wordStatus,
  chapterProgress,
  customDictionary,
  speechRate,
  onSetSpeechRate,
  onSetWordStatus,
  onRecordWordTap,
  onRecordSentenceRead,
  onSaveCustomWordMeaning,
  onBack,
  onStartSpeaking,
  onStartQuiz,
}) {
  const [selectedWord, setSelectedWord] = useState(null)
  // { sentenceId, tokenId, word, normalized, rect }
  const [openTranslateId, setOpenTranslateId] = useState(null)
  const [speakingSentenceId, setSpeakingSentenceId] = useState(null)
  const [isPlayingAll, setIsPlayingAll] = useState(false)

  const readSet = useMemo(
    () => new Set(chapterProgress?.readSentences || []),
    [chapterProgress],
  )

  const storyVocabStats = useMemo(() => {
    const words = extractUniqueWords(story.sentences)
    let learning = 0
    let known = 0
    for (const w of words) {
      if (wordStatus[w.key] === 'learning') learning += 1
      if (wordStatus[w.key] === 'known') known += 1
    }
    return { total: words.length, learning, known }
  }, [story.sentences, wordStatus])

  // Stop speech cleanly on unmount or story change
  useEffect(() => {
    return () => {
      stopSpeech()
    }
  }, [story.id])

  // Close word popover on scroll so its position stays crisp
  useEffect(() => {
    if (!selectedWord) return
    const handleScroll = () => setSelectedWord(null)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [selectedWord])

  const handleWordClick = (event, sentenceId, token) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (
      selectedWord &&
      selectedWord.sentenceId === sentenceId &&
      selectedWord.tokenId === token.id
    ) {
      setSelectedWord(null)
      return
    }
    setOpenTranslateId(null)
    onRecordWordTap(token.normalized)
    setSelectedWord({
      sentenceId,
      tokenId: token.id,
      word: token.text,
      normalized: token.normalized,
      rect,
    })
  }

  const handleSpeakSentence = (sentence) => {
    setIsPlayingAll(false)
    if (speakingSentenceId === sentence.id) {
      stopSpeech()
      setSpeakingSentenceId(null)
      return
    }

    const wordsInSentence = tokenizeSentence(sentence.en)
      .filter((t) => t.type === 'word')
      .map((t) => t.normalized)

    onRecordSentenceRead(story.id, sentence.id, wordsInSentence)

    speakText(sentence.en, {
      rate: speechRate,
      onStart: () => setSpeakingSentenceId(sentence.id),
      onEnd: () => setSpeakingSentenceId((cur) => (cur === sentence.id ? null : cur)),
    })
  }

  const handleTogglePlayAll = () => {
    if (isPlayingAll) {
      stopSpeech()
      setIsPlayingAll(false)
      setSpeakingSentenceId(null)
      return
    }

    setIsPlayingAll(true)
    const playAt = (index) => {
      if (index >= story.sentences.length) {
        setIsPlayingAll(false)
        setSpeakingSentenceId(null)
        return
      }
      const sentence = story.sentences[index]
      const wordsInSentence = tokenizeSentence(sentence.en)
        .filter((t) => t.type === 'word')
        .map((t) => t.normalized)
      onRecordSentenceRead(story.id, sentence.id, wordsInSentence)

      speakText(sentence.en, {
        rate: speechRate,
        onStart: () => setSpeakingSentenceId(sentence.id),
        onEnd: () => {
          setIsPlayingAll((stillPlaying) => {
            if (stillPlaying) {
              playAt(index + 1)
            }
            return stillPlaying
          })
        },
      })
    }

    playAt(0)
  }

  const toggleTranslate = (sentenceId) => {
    setSelectedWord(null)
    setOpenTranslateId((cur) => (cur === sentenceId ? null : sentenceId))
  }

  const activeWordEntry = selectedWord
    ? lookupWordMeaning(selectedWord.word, story.dictionary, customDictionary)
    : null

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-24">
      {/* Sticky Reader Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-4 sm:px-6">
          <button
            id="reader-back-btn"
            type="button"
            onClick={() => {
              stopSpeech()
              onBack()
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-stone-200/70 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">คลังบทอ่าน</span>
          </button>

          <div className="min-w-0 flex-1 text-center">
            <div className="truncate text-sm font-bold text-slate-900">{story.title}</div>
            <div className="truncate text-[11px] font-medium text-slate-500">
              {story.chapterNumber ? `บทที่ ${story.chapterNumber}` : 'บทอ่านของฉัน'} •{' '}
              {story.sentences.length} ประโยค
            </div>
          </div>

          {/* Speech Speed Selector (1.0x / 0.8x) */}
          <div className="flex items-center rounded-xl border border-stone-200 bg-white p-0.5 shadow-xs">
            <span className="hidden items-center px-1.5 text-slate-400 sm:inline-flex">
              <Gauge className="h-3.5 w-3.5" />
            </span>
            {[1.0, 0.8].map((rate) => (
              <button
                key={rate}
                id={`speed-btn-${rate}`}
                type="button"
                onClick={() => onSetSpeechRate(rate)}
                className={`rounded-lg px-2 py-1 text-xs font-bold transition-all ${
                  speechRate === rate
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {rate.toFixed(1)}x
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-5 sm:px-6">
        {/* Story Hero Illustration Card */}
        <article className="overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-sm">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
            {story.coverImage ? (
              <img
                src={story.coverImage}
                alt={story.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <CustomCoverArtwork title={story.title} accentColor={story.accentColor} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white/90">
                <span className="rounded-lg bg-white/20 px-2.5 py-0.5 backdrop-blur-sm">
                  {story.categoryTh || story.category}
                </span>
                <span className="rounded-lg bg-white/15 px-2 py-0.5 backdrop-blur-sm">
                  ระดับ {story.level}
                </span>
                <span className="rounded-lg bg-white/15 px-2 py-0.5 backdrop-blur-sm">
                  ~{story.readingMinutes || 3} นาที
                </span>
              </div>
              <h1 className="mt-2 font-editorial text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {story.title}
              </h1>
              {story.titleTh && (
                <p className="mt-0.5 text-sm font-medium text-slate-200">{story.titleTh}</p>
              )}
            </div>
          </div>

          {/* Reading Toolbar & Mini Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 bg-stone-50/70 px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span>กำลังเรียนรู้ {storyVocabStats.learning}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span>ฉันรู้ {storyVocabStats.known}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <BookOpenCheck className="h-3.5 w-3.5 text-blue-600" />
                <span>
                  ฟังแล้ว {readSet.size}/{story.sentences.length}
                </span>
              </span>
            </div>

            <button
              id="reader-play-all-btn"
              type="button"
              onClick={handleTogglePlayAll}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                isPlayingAll
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isPlayingAll ? (
                <>
                  <Square className="h-3 w-3 fill-current" />
                  <span>หยุดอ่านทั้งบท</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" />
                  <span>ฟังเสียงทั้งบท</span>
                </>
              )}
            </button>
          </div>
        </article>

        {/* Subtle interactive tip */}
        <p className="mt-4 px-1 text-xs font-medium text-slate-500">
          แตะที่ <span className="font-semibold text-blue-700">คำศัพท์ภาษาอังกฤษ</span>{' '}
          เพื่อดูความหมายภาษาไทยและฟังเสียง • กดไอคอนลำโพงหรือแปลภาษาด้านขวาของแต่ละประโยค
        </p>

        {/* Sentence-by-Sentence Interactive Reader */}
        <section aria-label="เนื้อหาบทอ่าน" className="mt-3 space-y-3">
          {story.sentences.map((sentence, idx) => {
            const tokens = tokenizeSentence(sentence.en)
            const isSpeaking = speakingSentenceId === sentence.id
            const isTranslateOpen = openTranslateId === sentence.id
            const isRead = readSet.has(sentence.id)

            return (
              <div
                key={sentence.id}
                id={`sentence-row-${sentence.id}`}
                className={`rounded-2xl border p-4 transition-all sm:p-5 ${
                  isSpeaking
                    ? 'border-blue-400 bg-blue-50/45 shadow-sm'
                    : isTranslateOpen
                      ? 'border-slate-300 bg-white shadow-sm'
                      : 'border-stone-200/85 bg-white hover:border-stone-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  {/* Sentence index + clickable words */}
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="text-[11px] font-bold tracking-wide text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {isRead && (
                        <CheckCircle2
                          className="h-3.5 w-3.5 text-emerald-500"
                          aria-label="ฟังประโยคนี้แล้ว"
                        />
                      )}
                    </div>

                    <p className="font-reading text-[17px] leading-[1.9] text-slate-800 sm:text-[18.5px]">
                      {tokens.map((token) => {
                        if (token.type !== 'word') {
                          return <span key={token.id}>{token.text}</span>
                        }

                        const isSelected =
                          selectedWord?.sentenceId === sentence.id &&
                          selectedWord?.tokenId === token.id
                        const status = wordStatus[token.normalized]

                        let wordClass =
                          'cursor-pointer rounded-md px-0.5 py-0.5 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-400/60 '

                        if (isSelected) {
                          wordClass += 'bg-blue-600 text-white shadow-xs font-medium'
                        } else if (status === 'learning') {
                          wordClass +=
                            'bg-amber-100/80 text-amber-800 font-medium underline decoration-amber-400 decoration-2 underline-offset-4 hover:bg-amber-200/90'
                        } else {
                          wordClass += 'text-slate-800 hover:bg-blue-50 hover:text-blue-700'
                        }

                        return (
                          <button
                            key={token.id}
                            type="button"
                            data-word-token="true"
                            onClick={(e) => handleWordClick(e, sentence.id, token)}
                            className={wordClass}
                          >
                            {token.text}
                          </button>
                        )
                      })}
                    </p>
                  </div>

                  {/* Right Quick Action Icons: Speaker + Translate */}
                  <div className="flex shrink-0 flex-col gap-1.5 pt-5 sm:flex-row sm:pt-5">
                    <button
                      id={`sentence-speak-btn-${sentence.id}`}
                      type="button"
                      onClick={() => handleSpeakSentence(sentence)}
                      title={`ฟังเสียงประโยค (${speechRate.toFixed(1)}x)`}
                      aria-label={`ฟังเสียงประโยคที่ ${idx + 1}`}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
                        isSpeaking
                          ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                          : 'border-stone-200 bg-stone-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      id={`sentence-translate-btn-${sentence.id}`}
                      type="button"
                      onClick={() => toggleTranslate(sentence.id)}
                      title="แปลประโยคเป็นภาษาไทย"
                      aria-label={`ดูคำแปลประโยคที่ ${idx + 1}`}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
                        isTranslateOpen
                          ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                          : 'border-stone-200 bg-stone-50 text-slate-600 hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Languages className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Dark-Slate Sentence Translation Popover */}
                {isTranslateOpen && (
                  <SentenceTranslatePopover
                    sentence={sentence}
                    isSpeaking={isSpeaking}
                    onSpeak={() => handleSpeakSentence(sentence)}
                    onDismiss={() => setOpenTranslateId(null)}
                  />
                )}
              </div>
            )
          })}
        </section>

        {/* Next Step CTA Panel */}
        <section className="mt-8 rounded-3xl border border-blue-200/80 bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white shadow-lg shadow-blue-900/10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-bold tracking-wide text-blue-100 uppercase">
                ขั้นตอนถัดไปของบทนี้
              </div>
              <h2 className="mt-1 text-xl font-bold tracking-tight">
                มาฝึกอ่านโดยมีผู้ช่วยกันเถอะ
              </h2>
              <p className="mt-1 text-sm text-blue-100/95">
                ฝึกอ่านออกเสียงทีละประโยคพร้อมตรวจคำที่พลาด แล้วต่อด้วยแบบทดสอบความเข้าใจท้ายบท
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:min-w-[210px]">
              <button
                id="reader-start-speaking-btn"
                type="button"
                onClick={() => {
                  stopSpeech()
                  onStartSpeaking()
                }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-sm transition-all hover:bg-blue-50 active:scale-[0.98]"
              >
                <Mic className="h-4 w-4" />
                <span>เริ่มฝึกอ่านออกเสียง</span>
              </button>

              <button
                id="reader-start-quiz-btn"
                type="button"
                onClick={() => {
                  stopSpeech()
                  onStartQuiz()
                }}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>ทำแบบทดสอบท้ายบท</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Floating Word-Tap Dictionary Popover */}
      {selectedWord && (
        <WordPopover
          key={`${selectedWord.sentenceId}-${selectedWord.tokenId}`}
          anchorRect={selectedWord.rect}
          word={selectedWord.word}
          normalized={selectedWord.normalized}
          entry={activeWordEntry}
          status={wordStatus[selectedWord.normalized]}
          speechRate={speechRate}
          onSetStatus={onSetWordStatus}
          onSaveCustomMeaning={onSaveCustomWordMeaning}
          onClose={() => setSelectedWord(null)}
        />
      )}
    </div>
  )
}
