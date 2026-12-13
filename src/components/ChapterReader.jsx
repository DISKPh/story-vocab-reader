import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  Image as ImageIcon,
  Languages,
  Mail,
  Megaphone,
  Mic,
  Play,
  Square,
  Tag,
  Volume2,
} from 'lucide-react'
import { lookupWordMeaning } from '../data/starterStories'
import { speakText, stopSpeech } from '../utils/speech'
import { extractUniqueWords, tokenizeSentence } from '../utils/tokenize'
import { SceneArtwork } from './SceneArtwork'
import { SentenceTranslatePopover } from './SentenceTranslatePopover'
import { WordPopover } from './WordPopover'

function DocumentContextHeader({ docMeta }) {
  if (!docMeta) return null

  if (docMeta.type === 'email') {
    return (
      <div
        id="reader-doc-header"
        className="mt-4 rounded-2xl border border-blue-200/80 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-extrabold text-blue-700">
            <Mail className="h-3.5 w-3.5" />
            <span>{docMeta.badge}</span>
          </span>
          {docMeta.date && <span className="text-xs font-medium text-slate-400">{docMeta.date}</span>}
        </div>
        <dl className="space-y-1.5 text-xs sm:text-sm">
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 font-bold text-slate-400">From:</dt>
            <dd className="font-semibold text-slate-800">{docMeta.from}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 font-bold text-slate-400">To:</dt>
            <dd className="font-medium text-slate-700">{docMeta.to}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 font-bold text-slate-400">Subject:</dt>
            <dd className="font-bold text-blue-800">{docMeta.subject}</dd>
          </div>
        </dl>
      </div>
    )
  }

  if (docMeta.type === 'notice') {
    return (
      <div
        id="reader-doc-header"
        className="mt-4 rounded-2xl border border-amber-200/90 bg-amber-50/70 p-4 shadow-2xs sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-extrabold text-white">
            <Megaphone className="h-3.5 w-3.5" />
            <span>{docMeta.badge}</span>
          </span>
          {docMeta.effective && (
            <span className="text-xs font-bold text-amber-900">{docMeta.effective}</span>
          )}
        </div>
        {docMeta.from && (
          <p className="mt-2 text-xs font-semibold text-amber-900/80">
            ออกประกาศโดย: {docMeta.from}
          </p>
        )}
      </div>
    )
  }

  if (docMeta.type === 'advertisement') {
    return (
      <div
        id="reader-doc-header"
        className="mt-4 rounded-2xl border border-teal-200/90 bg-teal-50/75 p-4 shadow-2xs sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-extrabold text-white">
            <Tag className="h-3.5 w-3.5" />
            <span>{docMeta.badge}</span>
          </span>
          {docMeta.validUntil && (
            <span className="text-xs font-bold text-teal-800">{docMeta.validUntil}</span>
          )}
        </div>
        {docMeta.highlight && (
          <p className="mt-2 text-sm font-bold text-teal-950">{docMeta.highlight}</p>
        )}
      </div>
    )
  }

  return null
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
  const [openTranslateId, setOpenTranslateId] = useState(null)
  const [speakingSentenceId, setSpeakingSentenceId] = useState(null)
  const [isPlayingAll, setIsPlayingAll] = useState(false)
  const [showInlineImages, setShowInlineImages] = useState(true)

  const readSet = useMemo(
    () => new Set(chapterProgress?.readSentences || []),
    [chapterProgress],
  )

  const inlineImageCount = useMemo(
    () => story.sentences.filter((s) => Boolean(s.illustration)).length,
    [story.sentences],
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

  useEffect(() => {
    return () => {
      stopSpeech()
    }
  }, [story.id])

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
              {story.categoryTh || story.category} • {story.sentences.length} ประโยค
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
              <SceneArtwork
                scene={story.coverSvgScene || 'custom'}
                title={story.title}
                accentColor={story.accentColor}
              />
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
                {story.chapterNumber ? `บท ${story.chapterNumber}: ` : ''}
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

            <div className="flex items-center gap-2">
              {inlineImageCount > 0 && (
                <button
                  id="reader-toggle-images-btn"
                  type="button"
                  onClick={() => setShowInlineImages((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                    showInlineImages
                      ? 'border-stone-300 bg-white text-slate-700 hover:bg-stone-100'
                      : 'border-stone-200 bg-stone-100 text-slate-400 hover:text-slate-700'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>{showInlineImages ? 'ภาพคั่น: เปิด' : 'ภาพคั่น: ปิด'}</span>
                </button>
              )}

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
          </div>
        </article>

        {/* Authentic TOEIC Document Context Header (Email / Notice / Ad) */}
        <DocumentContextHeader docMeta={story.docMeta} />

        {/* Subtle interactive tip */}
        <p className="mt-4 px-1 text-xs font-medium text-slate-500">
          แตะที่ <span className="font-semibold text-blue-700">คำศัพท์ภาษาอังกฤษ</span>{' '}
          เพื่อดูความหมายภาษาไทยและฟังเสียง • กดไอคอนลำโพงหรือแปลภาษาด้านขวาของแต่ละประโยค
        </p>

        {/* Sentence-by-Sentence Interactive Reader with Interleaved Scene Illustrations */}
        <section aria-label="เนื้อหาบทอ่าน" className="mt-3 space-y-3">
          {story.sentences.map((sentence, idx) => {
            const tokens = tokenizeSentence(sentence.en)
            const isSpeaking = speakingSentenceId === sentence.id
            const isTranslateOpen = openTranslateId === sentence.id
            const isRead = readSet.has(sentence.id)

            return (
              <div key={sentence.id} className="space-y-3">
                <div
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

                {/* Inline Scene Illustration interleaved between sentences (Nativ-style) */}
                {showInlineImages && sentence.illustration && (
                  <figure
                    id={`inline-illustration-${sentence.id}`}
                    className="animate-fade-up overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-stone-100">
                      {sentence.illustration.image ? (
                        <img
                          src={sentence.illustration.image}
                          alt={sentence.illustration.caption || story.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <SceneArtwork
                          scene={sentence.illustration.svgScene}
                          title={sentence.illustration.caption || story.title}
                          accentColor={story.accentColor}
                        />
                      )}
                    </div>
                    {sentence.illustration.caption && (
                      <figcaption className="flex items-center gap-2 border-t border-stone-100 bg-stone-50/70 px-4 py-2.5 text-xs font-medium text-slate-600">
                        <ImageIcon className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                        <span>{sentence.illustration.caption}</span>
                      </figcaption>
                    )}
                  </figure>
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
                <span>ทำแบบทดสอบ &amp; แปลคำศัพท์</span>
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
