
export function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-slate-950/50 p-5 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-black">{title}</h2>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="text-2xl leading-none text-slate-400"
          >
            ×
          </button>
        </div>

        {children}
      </section>
    </div>
  )
}
