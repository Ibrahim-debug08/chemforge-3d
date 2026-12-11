import type { ToastMessage } from '../hooks/useBuilder'
import { Icon } from './Icons'

const TONES: Record<ToastMessage['tone'], string> = {
  ok: 'border-acid/30 bg-[#101a0d]/95 text-acid',
  warn: 'border-rose/35 bg-[#1b0d16]/95 text-rose',
  info: 'border-aqua/25 bg-[#08161a]/95 text-aqua',
}

export function Toast({
  toast,
  onDismiss,
}: {
  toast: ToastMessage
  onDismiss: () => void
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[76px] z-50 flex justify-center px-4">
      <div
        key={toast.id}
        className={`animate-toast-in pointer-events-auto flex max-w-lg items-center gap-3 rounded-xl border px-4 py-2.5 text-xs shadow-2xl backdrop-blur-xl ${TONES[toast.tone]}`}
        role="status"
      >
        <span className="grid size-5 shrink-0 place-items-center rounded-full border border-current/25">
          <Icon name={toast.tone === 'warn' ? 'info' : 'check'} size={12} />
        </span>
        <span className="leading-relaxed text-slate-200">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-1 shrink-0 text-slate-500 transition hover:text-white"
          aria-label="Dismiss message"
        >
          <Icon name="x" size={13} />
        </button>
      </div>
    </div>
  )
}
