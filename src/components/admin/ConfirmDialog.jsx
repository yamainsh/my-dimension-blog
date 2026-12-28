import { AlertDialog } from 'radix-ui'
import { AlertTriangle, KeyRound, X } from 'lucide-react'

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  variant = 'danger',
  onConfirm,
}) {
  const isDanger = variant === 'danger'

  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/12 bg-zinc-950/96 backdrop-blur-2xl p-7 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_30px_90px_rgba(0,0,0,0.95)] focus:outline-none">
          <AlertDialog.Cancel asChild>
            <button
              type="button"
              aria-label="Close confirmation dialog"
              className="absolute right-4 top-4 w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </AlertDialog.Cancel>

          <div className="flex flex-col items-center text-center space-y-4">
            <div
              className={`w-12 h-12 rounded-full border flex items-center justify-center ${
                isDanger
                  ? 'bg-rose-500/12 border-rose-400/35 text-rose-300 shadow-[0_0_24px_rgba(244,63,94,0.18)]'
                  : 'bg-amber-200/12 border-amber-200/30 text-amber-200 shadow-[0_0_24px_rgba(253,230,138,0.2)]'
              }`}
            >
              {isDanger ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <KeyRound className="w-5 h-5" />
              )}
            </div>

            <div className="space-y-1.5">
              <AlertDialog.Title className="section-heading text-xl text-white">
                {title}
              </AlertDialog.Title>
              <AlertDialog.Description className="text-sm font-light text-zinc-400 leading-relaxed">
                {description}
              </AlertDialog.Description>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2 w-full">
              <AlertDialog.Cancel asChild>
                <button
                  type="button"
                  className="glass-pill flex-1 rounded-full py-2.5 text-sm font-medium text-zinc-200 hover:text-white cursor-pointer"
                >
                  {cancelLabel}
                </button>
              </AlertDialog.Cancel>
              <AlertDialog.Action asChild>
                <button
                  type="button"
                  onClick={onConfirm}
                  className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition cursor-pointer ${
                    isDanger
                      ? 'bg-rose-500/90 hover:bg-rose-500 text-white shadow-[0_0_24px_rgba(244,63,94,0.25)]'
                      : 'btn-ivory'
                  }`}
                >
                  {confirmLabel}
                </button>
              </AlertDialog.Action>
            </div>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
