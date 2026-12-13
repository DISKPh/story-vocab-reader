import { useMemo, useState } from 'react'
import { FileText, Plus, Sparkles, X } from 'lucide-react'
import { extractUniqueWords, normalizeWord } from '../utils/tokenize'

const SAMPLE_TOEIC_TITLE = 'Quarterly Office Renovation Notice'
const SAMPLE_TOEIC_TITLE_TH = 'ประกาศปรับปรุงสำนักงานประจำไตรมาส'
const SAMPLE_TOEIC_PASSAGE = `All employees are advised that the third floor conference rooms will undergo renovation next Monday.
During the upgrade, staff members should reserve meeting spaces on the fifth floor through the internal portal.
The facilities team expects to complete the project before Friday afternoon without disrupting daily operations.
Please contact the operations manager immediately if your department requires temporary equipment or technical support.`

const SAMPLE_TOEIC_TH = `ขอแจ้งให้พนักงานทุกคนทราบว่าห้องประชุมชั้นสามจะได้รับการปรับปรุงในวันจันทร์หน้า
ในระหว่างการปรับปรุง บุคลากรควรจองพื้นที่ประชุมที่ชั้นห้าผ่านพอร์ทัลภายในของบริษัท
ทีมอาคารสถานที่คาดว่าจะดำเนินโครงการให้แล้วเสร็จก่อนบ่ายวันศุกร์โดยไม่กระทบต่อการทำงานประจำวัน
กรุณาติดต่อผู้จัดการฝ่ายปฏิบัติการทันทีหากแผนกของคุณต้องการอุปกรณ์ชั่วคราวหรือการสนับสนุนทางเทคนิค`

const SAMPLE_DICT = `advised = ได้รับแจ้ง (คำกริยา)
undergo = เข้ารับการ, ผ่านกระบวนการ (คำกริยา)
renovation = การปรับปรุงซ่อมแซม (คำนาม)
reserve = จอง (คำกริยา)
facilities = สิ่งอำนวยความสะดวก, ฝ่ายอาคารสถานที่ (คำนาม)
disrupting = รบกวน, ทำให้หยุดชะงัก (คำกริยา)
operations = การปฏิบัติงาน (คำนาม)
temporary = ชั่วคราว (คำคุณศัพท์)`

function splitEnglishSentences(rawText) {
  const cleaned = rawText.trim()
  if (!cleaned) return []

  // Split by newlines first, then by sentence-ending punctuation
  const lines = cleaned.split(/\n+/).map((l) => l.trim()).filter(Boolean)
  const result = []

  for (const line of lines) {
    const parts = line
      .split(/(?<=[.!?])\s+/)
      .map((p) => p.trim())
      .filter(Boolean)
    result.push(...parts)
  }

  return result
}

function parseCustomDictionary(rawInput) {
  const trimmed = rawInput.trim()
  if (!trimmed) return {}

  // Try JSON format first
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed)
      const dict = {}
      for (const [k, v] of Object.entries(parsed)) {
        const key = normalizeWord(k)
        if (!key) continue
        if (typeof v === 'string') {
          dict[key] = { pos: 'คำศัพท์', th: v }
        } else if (v && typeof v === 'object') {
          dict[key] = {
            pos: v.pos || 'คำศัพท์',
            th: v.th || v.meaning || String(v),
          }
        }
      }
      return dict
    } catch {
      // Fall through to line-by-line parser
    }
  }

  // Line-by-line format: word = meaning (pos) OR word: meaning
  const dict = {}
  const lines = trimmed.split(/\n+/)
  for (const line of lines) {
    const match = line.match(/^\s*([A-Za-z'’-]+)\s*(?:=|:|-|–)\s*(.+)$/)
    if (!match) continue
    const key = normalizeWord(match[1])
    let rest = match[2].trim()
    let pos = 'คำศัพท์'

    const posMatch = rest.match(/\(([^)]+)\)\s*$/)
    if (posMatch) {
      pos = posMatch[1].trim()
      rest = rest.slice(0, posMatch.index).trim()
    }

    if (key && rest) {
      dict[key] = { pos, th: rest }
    }
  }
  return dict
}

const ACCENT_PALETTE = ['#2563EB', '#0F766E', '#B45309', '#4338CA', '#BE123C']

const CUSTOM_CATEGORIES = [
  { key: 'notice', label: 'ใบประกาศ (Notice)' },
  { key: 'email', label: 'อีเมลธุรกิจ (Email)' },
  { key: 'ad', label: 'ใบโฆษณา (Advertisement)' },
  { key: 'business', label: 'ธุรกิจและการทำงาน (Business)' },
  { key: 'travel', label: 'การท่องเที่ยว (Travel)' },
  { key: 'story', label: 'เรื่องสั้น / นิทาน (Story)' },
]

export function AddCustomStoryModal({ onClose, onAddStory }) {
  const [title, setTitle] = useState('')
  const [titleTh, setTitleTh] = useState('')
  const [level, setLevel] = useState('B1')
  const [categoryKey, setCategoryKey] = useState('notice')
  const [passage, setPassage] = useState('')
  const [thaiLines, setThaiLines] = useState('')
  const [dictInput, setDictInput] = useState('')
  const [error, setError] = useState('')

  const parsedSentences = useMemo(() => splitEnglishSentences(passage), [passage])
  const parsedWordsCount = useMemo(
    () => extractUniqueWords(parsedSentences).length,
    [parsedSentences],
  )

  const handleLoadSample = () => {
    setTitle(SAMPLE_TOEIC_TITLE)
    setTitleTh(SAMPLE_TOEIC_TITLE_TH)
    setLevel('B1–B2')
    setCategoryKey('notice')
    setPassage(SAMPLE_TOEIC_PASSAGE)
    setThaiLines(SAMPLE_TOEIC_TH)
    setDictInput(SAMPLE_DICT)
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('กรุณาตั้งชื่อเรื่องภาษาอังกฤษก่อนบันทึก')
      return
    }
    if (parsedSentences.length === 0) {
      setError('กรุณาวางข้อความภาษาอังกฤษอย่างน้อย 1 ประโยค')
      return
    }

    const thList = thaiLines
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean)

    const id = `custom-${Date.now()}`
    const sentences = parsedSentences.map((en, idx) => ({
      id: `${id}-s-${idx + 1}`,
      en,
      th: thList[idx] || '',
    }))

    const dictionary = parseCustomDictionary(dictInput)
    const keyVocab = Object.keys(dictionary).slice(0, 10)
    const accentColor = ACCENT_PALETTE[Math.floor(Math.random() * ACCENT_PALETTE.length)]
    const chosenCat = CUSTOM_CATEGORIES.find((c) => c.key === categoryKey) || CUSTOM_CATEGORIES[0]

    const newStory = {
      id,
      isCustom: true,
      title: title.trim(),
      titleTh: titleTh.trim() || title.trim(),
      categoryKey,
      category: 'Custom Passage',
      categoryTh: chosenCat.label,
      level,
      readingMinutes: Math.max(1, Math.ceil(sentences.length / 3)),
      accentColor,
      description:
        sentences[0].en.length > 110
          ? `${sentences[0].en.slice(0, 110)}...`
          : sentences[0].en,
      keyVocab,
      sentences,
      dictionary,
      quiz: [], // Auto-generated from story dictionary in QuizAndSummary
    }

    onAddStory(newStory)
  }

  return (
    <div
      id="add-custom-story-modal"
      role="dialog"
      aria-modal="true"
      aria-label="เพิ่มบทอ่านเอง"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="animate-popover flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">เพิ่มบทอ่านเอง</h2>
              <p className="text-xs text-slate-500">
                วางบทความภาษาอังกฤษหรือข้อสอบ TOEIC เพื่อฝึกอ่านและแตะคำศัพท์ได้ทันที
              </p>
            </div>
          </div>

          <button
            id="close-add-story-modal"
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-stone-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {/* Quick sample banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-900">
              <Sparkles className="h-4 w-4 text-blue-600" />
              <span>อยากลองทดสอบนำเข้าข้อความ TOEIC ทันทีไหม?</span>
            </div>
            <button
              id="load-sample-passage-btn"
              type="button"
              onClick={handleLoadSample}
              className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-blue-700 shadow-2xs ring-1 ring-blue-200 transition-colors hover:bg-blue-600 hover:text-white"
            >
              ใส่ตัวอย่างข้อความ TOEIC
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Title & Meta */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-story-title" className="block text-xs font-bold text-slate-700">
                ชื่อเรื่อง (ภาษาอังกฤษ) *
              </label>
              <input
                id="custom-story-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น Quarterly Office Renovation Notice"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="custom-story-title-th" className="block text-xs font-bold text-slate-700">
                ชื่อเรื่องภาษาไทย (ไม่บังคับ)
              </label>
              <input
                id="custom-story-title-th"
                type="text"
                value={titleTh}
                onChange={(e) => setTitleTh(e.target.value)}
                placeholder="เช่น ประกาศปรับปรุงสำนักงาน"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-story-category" className="block text-xs font-bold text-slate-700">
                หมวดหมู่
              </label>
              <select
                id="custom-story-category"
                value={categoryKey}
                onChange={(e) => setCategoryKey(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                {CUSTOM_CATEGORIES.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="custom-story-level" className="block text-xs font-bold text-slate-700">
                ระดับภาษา
              </label>
              <select
                id="custom-story-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              >
                <option value="A1–A2">A1–A2 (พื้นฐาน)</option>
                <option value="B1">B1 (กลาง)</option>
                <option value="B1–B2">B1–B2 (TOEIC / ทำงาน)</option>
                <option value="C1">C1 (ขั้นสูง)</option>
              </select>
            </div>
          </div>

          {/* English Passage */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="custom-story-passage" className="text-xs font-bold text-slate-700">
                เนื้อหาภาษาอังกฤษ * (ระบบจะแยกเป็นประโยคให้อัตโนมัติ)
              </label>
              <span className="text-[11px] font-semibold text-blue-600">
                {parsedSentences.length} ประโยค • {parsedWordsCount} คำศัพท์
              </span>
            </div>
            <textarea
              id="custom-story-passage"
              rows={5}
              value={passage}
              onChange={(e) => setPassage(e.target.value)}
              placeholder="วางบทความภาษาอังกฤษหรือข้อสอบ TOEIC ที่นี่..."
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Optional Thai Translations */}
          <div>
            <label htmlFor="custom-story-thai" className="block text-xs font-bold text-slate-700">
              คำแปลภาษาไทยแต่ละประโยค (ไม่บังคับ — ใส่บรรทัดละ 1 ประโยคตามลำดับ)
            </label>
            <textarea
              id="custom-story-thai"
              rows={3}
              value={thaiLines}
              onChange={(e) => setThaiLines(e.target.value)}
              placeholder="บรรทัดที่ 1 = คำแปลประโยคแรก&#10;บรรทัดที่ 2 = คำแปลประโยคที่สอง"
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Optional Word-Meaning Pairs / JSON */}
          <div>
            <label htmlFor="custom-story-dict" className="block text-xs font-bold text-slate-700">
              คำศัพท์เสริม (ไม่บังคับ — รองรับทั้งรูปแบบ{' '}
              <code className="rounded bg-stone-100 px-1 py-0.5 text-[11px]">word = คำแปล (ชนิดคำ)</code>{' '}
              หรือ JSON)
            </label>
            <textarea
              id="custom-story-dict"
              rows={3}
              value={dictInput}
              onChange={(e) => setDictInput(e.target.value)}
              placeholder={`renovation = การปรับปรุงซ่อมแซม (คำนาม)\nหรือ {"renovation": {"pos": "คำนาม", "th": "การปรับปรุงซ่อมแซม"}}`}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-stone-50/70 p-3.5 font-mono text-xs leading-relaxed text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              คำศัพท์พื้นฐานและคำศัพท์ TOEIC ยอดนิยมกว่า 200 คำจะถูกจับคู่คำแปลไทยให้โดยอัตโนมัติ และคุณยังสามารถแตะเพิ่มคำแปลเองขณะอ่านได้ด้วย
            </p>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-stone-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-stone-100"
            >
              ยกเลิก
            </button>
            <button
              id="submit-custom-story-btn"
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              <span>บันทึกและเริ่มอ่านเลย</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
