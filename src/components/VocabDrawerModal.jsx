import { useMemo, useState } from 'react'
import { Bookmark, Check, Search, Volume2, X } from 'lucide-react'
import { lookupWordMeaning } from '../data/starterStories'
import { speakText } from '../utils/speech'

export function VocabDrawerModal({
  stories,
  wordStatus,
  customDictionary,
  speechRate,
  onSetWordStatus,
  onClose,
}) {
  const [filter, setFilter] = useState('all') // 'all' | 'learning' | 'known'
  const [query, setQuery] = useState('')

  // Merge all story dictionaries for quick meaning lookup
  const mergedStoryDict = useMemo(() => {
    const merged = {}
    for (const s of stories) {
      Object.assign(merged, s.dictionary || {})
    }
    return merged
  }, [stories])

  const items = useMemo(() => {
    return Object.entries(wordStatus)
      .map(([word, status]) => ({
        word,
        status,
        entry: lookupWordMeaning(word, mergedStoryDict, customDictionary),
      }))
      .filter((item) => {
        if (filter !== 'all' && item.status !== filter) return false
        if (query.trim()) {
          const q = query.trim().toLowerCase()
          const inWord = item.word.toLowerCase().includes(q)
          const inTh = item.entry?.th?.toLowerCase().includes(q)
          return inWord || inTh
        }
        return true
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'learning' ? -1 : 1
        return a.word.localeCompare(b.word)
      })
  }, [wordStatus, mergedStoryDict, customDictionary, filter, query])

  const learningCount = Object.values(wordStatus).filter((s) => s === 'learning').length
  const knownCount = Object.values(wordStatus).filter((s) => s === 'known').length

  return (
    <div
      id="vocab-drawer-modal"
      role="dialog"
      aria-modal="true"
      aria-label="คลังคำศัพท์ของฉัน"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="animate-popover flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-stone-200 bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">คลังคำศัพท์ของฉัน</h2>
            <p className="text-xs text-slate-500">
              คำศัพท์ทั้งหมดที่คุณบันทึกไว้จากบทอ่าน (บันทึกในเครื่องอัตโนมัติ)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดคลังคำศัพท์"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-stone-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter tabs + search */}
        <div className="space-y-3 border-b border-stone-100 bg-stone-50/70 px-5 py-3.5">
          <div className="flex gap-2">
            {[
              { id: 'all', label: `ทั้งหมด (${learningCount + knownCount})` },
              { id: 'learning', label: `กำลังเรียนรู้ (${learningCount})` },
              { id: 'known', label: `ฉันรู้แล้ว (${knownCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-stone-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาคำศัพท์หรือคำแปล..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 space-y-2 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 px-6 py-10 text-center">
              <p className="text-sm font-bold text-slate-700">ยังไม่มีคำศัพท์ในหมวดนี้</p>
              <p className="mt-1 text-xs text-slate-500">
                เปิดบทอ่านแล้วแตะที่คำศัพท์ใดก็ได้ เพื่อกดบันทึกเป็น “กำลังเรียนรู้” หรือ “ฉันรู้”
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.word}
                className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-3.5"
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => speakText(item.word, { rate: speechRate })}
                    aria-label={`ฟังเสียงคำว่า ${item.word}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-slate-700 transition-colors hover:bg-blue-600 hover:text-white"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{item.word}</span>
                      {item.entry?.pos && (
                        <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                          {item.entry.pos}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      {item.entry?.th || 'ยังไม่มีคำแปลไทย'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSetWordStatus(item.word, 'learning')}
                    className={`rounded-lg p-2 transition-colors ${
                      item.status === 'learning'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-stone-100 text-slate-500 hover:bg-amber-100'
                    }`}
                    title="กำลังเรียนรู้"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetWordStatus(item.word, 'known')}
                    className={`rounded-lg p-2 transition-colors ${
                      item.status === 'known'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-stone-100 text-slate-500 hover:bg-emerald-100'
                    }`}
                    title="ฉันรู้"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
