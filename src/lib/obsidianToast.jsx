import { toast } from 'sonner'
import { AlertCircle, Check, Info, X } from 'lucide-react'

export function showObsidianToast({ title, description, variant = 'success' }) {
  toast.custom(
    (id) => (
      <div className="font-sans w-96 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/12 bg-zinc-950/92 backdrop-blur-2xl px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_20px_50px_rgba(0,0,0,0.9)] flex items-center gap-3.5">
        <div
          className={`w-8 h-8 rounded-full shrink-0 border flex items-center justify-center ${
            variant === 'error'
              ? 'bg-rose-500/15 border-rose-400/35 text-rose-300'
              : variant === 'info'
                ? 'bg-white/8 border-white/20 text-zinc-200'
                : 'bg-amber-200/15 border-amber-200/35 text-amber-200 shadow-[0_0_16px_rgba(253,230,138,0.22)]'
          }`}
        >
          {variant === 'error' ? (
            <AlertCircle className="w-4 h-4" />
          ) : variant === 'info' ? (
            <Info className="w-4 h-4" />
          ) : (
            <Check className="w-4 h-4" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="section-heading text-[13px] font-semibold text-white tracking-tight">
            {title}
          </div>
          {description && (
            <p className="text-xs font-light text-zinc-400 leading-snug mt-0.5">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => toast.dismiss(id)}
          aria-label="Close notification"
          className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    ),
    { duration: 3200 },
  )
}
