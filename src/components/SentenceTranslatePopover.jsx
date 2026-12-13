import { Languages, Volume2 } from 'lucide-react'

export function SentenceTranslatePopover({
  sentence,
  isSpeaking,
  onSpeak,
  onDismiss,
}) {
  return (
    <div
      id={`sentence-translate-popover-${sentence.id}`}
      role="region"
      aria-label="คำแปลประโยคภาษาไทย"
      className="animate-popover relative mt-3 rounded-2xl border border-slate-700/80 bg-slate-900 p-4 text-white shadow-[0_18px_40px_-14px_rgba(15,23,42,0.5)]"
    >
      {/* Top caret pointing toward the sentence */}
      <div className="pointer-events-none absolute -top-1.5 right-6 h-3 w-3 rotate-45 border-l border-t border-slate-700/80 bg-slate-900" />

      <div className="flex items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
          <Languages className="h-3.5 w-3.5" />
          <span>คำแปลประโยค</span>
        </div>

        <button
          type="button"
          onClick={onSpeak}
          aria-label="ฟังเสียงประโยคภาษาอังกฤษ"
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
            isSpeaking
              ? 'bg-blue-500 text-white'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>{isSpeaking ? 'กำลังอ่าน...' : 'ฟังเสียง'}</span>
        </button>
      </div>

      <p className="text-[15px] leading-relaxed text-slate-100">
        {sentence.th || 'ยังไม่มีคำแปลสำหรับประโยคนี้ — ลองแตะที่คำศัพท์แต่ละคำเพื่อดูความหมาย'}
      </p>

      <div className="mt-3.5 flex justify-end">
        <button
          id={`translate-got-it-${sentence.id}`}
          type="button"
          onClick={onDismiss}
          className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-blue-500 active:scale-[0.98]"
        >
          ได้รับแล้ว
        </button>
      </div>
    </div>
  )
}
