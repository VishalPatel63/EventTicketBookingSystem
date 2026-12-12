

import { useEffect, useState } from 'react'

import { LuX } from 'react-icons/lu'

const XIcon = <LuX className="h-4 w-4" />
const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
}

export function Modal({
  title,
  subtitle,
  icon,
  size = 'md',
  onClose,
  children,
}) {
  const [visible, setVisible] = useState(false)


  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(frame)
  }, [])


  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  return (
    <div
      className={`fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4 sm:p-6 transition-all duration-200 ${
        visible
          ? 'bg-slate-950/60 backdrop-blur-sm opacity-100'
          : 'bg-slate-950/0 backdrop-blur-none opacity-0'
      }`}
      onMouseDown={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
        className={`relative w-full ${
          sizeClasses[size] || sizeClasses.md
        } overflow-hidden rounded-[1.75rem] border border-slate-200/90 bg-white shadow-2xl shadow-slate-950/25 transition-all duration-200 ${
          visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-95 opacity-0'
        }`}
      >

        <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />

        <div className="p-6 sm:p-7">
    
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {icon && (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                  {icon}
                </span>
              )}
              <div>
                <h2 className="text-xl font-black tracking-tight text-slate-900">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              aria-label="Close dialog"
              onClick={onClose}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-400 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-700 active:scale-95"
            >
              {XIcon}
            </button>
          </div>

       
          {children}
        </div>
      </section>
    </div>
  )
}