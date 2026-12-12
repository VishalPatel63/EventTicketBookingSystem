export function Toast({ message }) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="fixed right-5 top-20 z-50 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xl"
    >
      {message}
    </div>
  );
}