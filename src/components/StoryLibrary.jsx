import { useMemo, useState } from 'react'
import {
  Award,
  BookOpen,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Mail,
  Megaphone,
  Mic,
  Plane,
  Plus,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react'
import { extractUniqueWords } from '../utils/tokenize'
import { SceneArtwork } from './SceneArtwork'

const CATEGORY_TABS = [
  { key: 'all', label: 'ทั้งหมด', icon: Sparkles },
  { key: 'travel', label: 'การท่องเที่ยว', icon: Plane },
  { key: 'business', label: 'ธุรกิจ & งาน', icon: Briefcase },
  { key: 'ad', label: 'ใบโฆษณา', icon: Tag },
  { key: 'notice', label: 'ใบประกาศ', icon: Megaphone },
  { key: 'email', label: 'อีเมล', icon: Mail },
  { key: 'story', label: 'นิทาน', icon: BookOpen },
]

export function StoryLibrary({
  stories,
  wordStatus,
  chapterProgress,
  stats,
  onOpenStory,
  onOpenSpeaking,
  onOpenAddModal,
  onOpenVocabDrawer,
  onDeleteCustomStory,
}) {
  const [selectedCategory, setSelectedCategory] = useState('all')

  const filteredStories = useMemo(() => {
    if (selectedCategory === 'all') return stories
    return stories.filter((s) => (s.categoryKey || 'business') === selectedCategory)
  }, [stories, selectedCategory])

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-16">
      {/* Top Editorial Header */}
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-slate-900">
                Nativ<span className="text-blue-600">Read</span>
              </div>
              <div className="hidden text-[11px] font-medium text-slate-500 sm:block">
                ฝึกอ่านภาษาอังกฤษพร้อมภาพคั่น • ท่องเที่ยว ธุรกิจ ใบโฆษณา ประกาศ และอีเมล
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="library-open-vocab-btn"
              type="button"
              onClick={onOpenVocabDrawer}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:border-amber-300 hover:bg-amber-50/70"
            >
              <Bookmark className="h-3.5 w-3.5 text-amber-500" />
              <span>คลังคำศัพท์</span>
              <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] text-amber-800">
                {stats.learningCount + stats.knownCount}
              </span>
            </button>

            <button
              id="library-add-story-btn"
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span>เพิ่มบทอ่านเอง</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        {/* Compact Learning Overview Strip */}
        <section className="flex flex-col justify-between gap-5 rounded-3xl border border-stone-200/90 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
          <div>
            <h1 className="font-editorial text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              คลังบทอ่านภาษาอังกฤษ
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              ฝึกอ่านเรื่องสั้นและเอกสารจริงพร้อมภาพประกอบคั่นทุกบท แตะคำศัพท์ดูคำแปลไทยและฝึกออกเสียงได้ทันที
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onOpenVocabDrawer}
              className="flex flex-col items-center rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-center transition-colors hover:bg-amber-100/70"
            >
              <span className="text-lg font-extrabold leading-none text-amber-700">
                {stats.learningCount}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-amber-800">กำลังเรียนรู้</span>
            </button>

            <button
              type="button"
              onClick={onOpenVocabDrawer}
              className="flex flex-col items-center rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-2.5 text-center transition-colors hover:bg-emerald-100/70"
            >
              <span className="text-lg font-extrabold leading-none text-emerald-700">
                {stats.knownCount}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-emerald-800">ฉันรู้แล้ว</span>
            </button>

            <div className="flex flex-col items-center rounded-2xl border border-blue-200/80 bg-blue-50/70 px-4 py-2.5 text-center">
              <span className="text-lg font-extrabold leading-none text-blue-700">
                {stats.completedChapters}/{stories.length}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-blue-800">บทที่จบแล้ว</span>
            </div>
          </div>
        </section>

        {/* Category Filter Tabs */}
        <nav
          aria-label="กรองตามหมวดหมู่เนื้อหา"
          className="mt-5 flex items-center gap-2 overflow-x-auto pb-1"
        >
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon
            const active = selectedCategory === tab.key
            const count =
              tab.key === 'all'
                ? stories.length
                : stories.filter((s) => (s.categoryKey || 'business') === tab.key).length

            return (
              <button
                key={tab.key}
                id={`category-tab-${tab.key}`}
                type="button"
                onClick={() => setSelectedCategory(tab.key)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'border border-stone-200/90 bg-white text-slate-600 hover:border-stone-300 hover:bg-stone-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-sky-300' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-white/15 text-white' : 'bg-stone-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </nav>

        {/* Story Cards Grid */}
        <section aria-label="รายการบทอ่าน" className="mt-5 grid gap-6 md:grid-cols-2">
          {filteredStories.map((story) => {
            const prog = chapterProgress[story.id]
            const readCount = prog?.readSentences?.length || 0
            const totalSentences = story.sentences.length
            const pct = totalSentences > 0 ? Math.round((readCount / totalSentences) * 100) : 0
            const inlineScenes = story.sentences.filter((s) => Boolean(s.illustration)).length

            const uniqueWords = extractUniqueWords(story.sentences)
            const learningInStory = uniqueWords.filter(
              (w) => wordStatus[w.key] === 'learning',
            ).length

            return (
              <article
                key={story.id}
                id={`story-card-${story.id}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md"
              >
                {/* Cover Illustration */}
                <button
                  type="button"
                  onClick={() => onOpenStory(story.id)}
                  className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900 text-left focus:outline-none"
                >
                  {story.coverImage ? (
                    <img
                      src={story.coverImage}
                      alt={story.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <SceneArtwork
                      scene={story.coverSvgScene || 'custom'}
                      title={story.title}
                      accentColor={story.accentColor}
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />

                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-lg bg-slate-950/65 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                      {story.chapterNumber ? `บทที่ ${story.chapterNumber}` : 'บทอ่านเอง'}
                    </span>
                    <span className="rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-800">
                      {story.level}
                    </span>
                  </div>

                  {prog?.quizBestScore !== null && prog?.quizBestScore !== undefined && (
                    <div className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                      <Award className="h-3.5 w-3.5" />
                      <span>
                        Quiz {prog.quizBestScore}/{prog.quizTotal}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-x-4 bottom-3.5">
                    <div className="text-[11px] font-semibold text-blue-200">
                      {story.categoryTh || story.category}
                    </div>
                    <h2 className="mt-0.5 font-editorial text-xl font-semibold text-white sm:text-2xl">
                      {story.title}
                    </h2>
                  </div>
                </button>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold text-slate-900">
                      {story.titleTh || story.title}
                    </div>
                    {story.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomStory(story.id)}
                        title="ลบบทอ่านนี้"
                        className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {story.description}
                  </p>

                  {/* Meta stats */}
                  <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {story.sentences.length} ประโยค
                    </span>
                    {inlineScenes > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                        <ImageIcon className="h-3 w-3" />
                        ภาพคั่น {inlineScenes} ฉาก
                      </span>
                    )}
                    {learningInStory > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                        กำลังเรียนรู้ {learningInStory} คำ
                      </span>
                    )}
                    {prog?.completedCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        อ่านจบแล้ว
                      </span>
                    )}
                  </div>

                  {/* Subtle progress bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                      <span>ความคืบหน้าการอ่าน</span>
                      <span>
                        {readCount}/{totalSentences} ประโยค
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-5 flex items-center gap-2 pt-1">
                    <button
                      id={`open-story-btn-${story.id}`}
                      type="button"
                      onClick={() => onOpenStory(story.id)}
                      className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-600"
                    >
                      {readCount > 0 ? 'อ่านต่อจากเดิม' : 'เริ่มอ่านบทนี้'}
                    </button>

                    <button
                      id={`open-speaking-btn-${story.id}`}
                      type="button"
                      onClick={() => onOpenSpeaking(story.id)}
                      title="มาฝึกอ่านโดยมีผู้ช่วยกันเถอะ"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm font-bold text-blue-700 transition-colors hover:bg-blue-100"
                    >
                      <Mic className="h-4 w-4" />
                      <span className="hidden sm:inline">ฝึกพูด</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      </main>
    </div>
  )
}
