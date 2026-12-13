import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Bookmark, Check, Edit3, Volume2, X } from 'lucide-react'
import { speakText } from '../utils/speech'

const POS_OPTIONS = ['คำนาม', 'คำกริยา', 'คำคุณศัพท์', 'คำวิเศษณ์', 'คำบุพบท', 'สำนวน/วลี']

export function WordPopover({
  anchorRect,
  word,
  normalized,
  entry,
  status, // 'learning' | 'known' | undefined
  speechRate,
  onSetStatus,
  onSaveCustomMeaning,
  onClose,
}) {
  const cardRef = useRef(null)
  const [coords, setCoords] = useState({ top: 0, left: 0, placement: 'below', arrowLeft: 140 })
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [draftPos, setDraftPos] = useState(entry?.pos || 'คำนาม')
  const [draftTh, setDraftTh] = useState(entry?.th || '')

  useLayoutEffect(() => {
    if (!anchorRect || !cardRef.current) return
    const card = cardRef.current
    const cardWidth = Math.min(312, window.innerWidth - 24)
    const cardHeight = card.offsetHeight || 200
    const margin = 12
    const gap = 10

    const anchorCenterX = anchorRect.left + anchorRect.width / 2
    let left = anchorCenterX - cardWidth / 2
    left = Math.max(margin, Math.min(left, window.innerWidth - cardWidth - margin))

    const spaceAbove = anchorRect.top
    const spaceBelow = window.innerHeight - anchorRect.bottom

    let placement = 'above'
    let top = anchorRect.top - cardHeight - gap
    if (spaceAbove < cardHeight + gap + 56 && spaceBelow >= spaceAbove) {
      placement = 'below'
      top = anchorRect.bottom + gap
    }

    const arrowLeft = Math.max(20, Math.min(cardWidth - 20, anchorCenterX - left))

    setCoords({
      top: Math.max(margin, Math.min(top, window.innerHeight - cardHeight - margin)),
      left,
      placement,
      arrowLeft,
    })
  }, [anchorRect, isEditing, entry])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const handleOutside = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) {
        // Ignore clicks on another word button (handled by word click)
        if (e.target.closest?.('[data-word-token="true"]')) return
        onClose()
      }
    }
    window.addEventListener('keydown', handleKey)
    document.addEventListener('mousedown', handleOutside)
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.removeEventListener('mousedown', handleOutside)
    }
  }, [onClose])

  const handleSpeakWord = () => {
    speakText(word, {
      rate: speechRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    })
  }

  const handleSaveEdit = (e) => {
    e.preventDefault()
    if (!draftTh.trim()) return
    onSaveCustomMeaning(normalized, draftPos, draftTh)
    setIsEditing(false)
  }

  return (
    <div
      ref={cardRef}
      id="word-dictionary-popover"
      role="dialog"
      aria-label={`ความหมายของคำว่า ${word}`}
      style={{
        position: 'fixed',
        top: `${coords.top}px`,
        left: `${coords.left}px`,
        width: 'min(312px, calc(100vw - 24px))',
      }}
      className="animate-popover z-50 rounded-2xl border border-slate-700/90 bg-slate-900 p-4 text-white shadow-[0_20px_50px_-12px_rgba(15,23,42,0.55)]"
    >
      {/* Pointer Arrow */}
      <div
        style={{ left: `${coords.arrowLeft - 7}px` }}
        className={`pointer-events-none absolute h-3.5 w-3.5 rotate-45 border-slate-700/90 bg-slate-900 ${
          coords.placement === 'above'
            ? '-bottom-[7px] border-b border-r'
            : '-top-[7px] border-l border-t'
        }`}
      />

      {/* Top row: Word + Audio + Close */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            id="word-popover-speak-btn"
            type="button"
            onClick={handleSpeakWord}
            aria-label={`ฟังเสียงคำว่า ${word}`}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all ${
              isSpeaking
                ? 'bg-blue-500 text-white ring-4 ring-blue-500/30'
                : 'bg-slate-800 text-sky-300 hover:bg-blue-600 hover:text-white'
            }`}
          >
            <Volume2 className="h-4.5 w-4.5" />
          </button>
          <div>
            <div className="text-lg font-bold tracking-tight text-white">{word}</div>
            {entry?.pos && !isEditing && (
              <span className="mt-0.5 inline-block rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-sky-300">
                {entry.pos}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsEditing((v) => !v)}
            title="แก้ไขหรือเพิ่มคำแปลไทย"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
          <button
            id="word-popover-close-btn"
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างคำศัพท์"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Meaning body or quick custom editor */}
      {isEditing ? (
        <form onSubmit={handleSaveEdit} className="mt-3 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {POS_OPTIONS.map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setDraftPos(pos)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  draftPos === pos
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {pos}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={draftTh}
            onChange={(e) => setDraftTh(e.target.value)}
            placeholder="พิมพ์คำแปลภาษาไทย..."
            autoFocus
            className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              บันทึกคำแปล
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-3 rounded-xl bg-slate-800/75 px-3.5 py-2.5">
          {entry ? (
            <p className="text-[15px] font-medium leading-relaxed text-slate-100">{entry.th}</p>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-400">ยังไม่มีคำแปลในพจนานุกรม</p>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="shrink-0 rounded-lg bg-blue-600/20 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-blue-600/35"
              >
                + เพิ่มคำแปล
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bottom Status Toggle Buttons */}
      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <button
          id="word-status-learning-btn"
          type="button"
          onClick={() => onSetStatus(normalized, 'learning')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
            status === 'learning'
              ? 'bg-amber-400 text-slate-950 shadow-sm ring-2 ring-amber-300/60'
              : 'border border-amber-400/35 bg-amber-400/15 text-amber-300 hover:bg-amber-400 hover:text-slate-950'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>กำลังเรียนรู้</span>
        </button>

        <button
          id="word-status-known-btn"
          type="button"
          onClick={() => onSetStatus(normalized, 'known')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
            status === 'known'
              ? 'bg-emerald-500 text-white shadow-sm ring-2 ring-emerald-400/50'
              : 'border border-slate-600 bg-slate-700/80 text-slate-200 hover:border-emerald-500/60 hover:bg-emerald-600 hover:text-white'
          }`}
        >
          <Check className="h-3.5 w-3.5" />
          <span>ฉันรู้</span>
        </button>
      </div>
    </div>
  )
}
