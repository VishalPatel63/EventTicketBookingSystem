
import { BookingCard } from '../components/bookings/BookingCard'

const TicketIcon = (
  <svg
    className="h-8 w-8"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z" />
    <path d="M13 5v14" strokeDasharray="2 3" />
  </svg>
)

export function BookingsPage({ bookings, onCancel }) {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">

        {/* Header */}
        <header className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-9 text-white shadow-2xl shadow-indigo-950/20 sm:px-10">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-fuchsia-600/20 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Your tickets
              </span>

              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                My{' '}
                <span className="bg-gradient-to-r from-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">
                  bookings
                </span>
              </h1>

              <p className="mt-2 max-w-xl text-sm text-slate-300 sm:text-base">
                View your reserved events and manage your tickets in one place.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 backdrop-blur">
              <p className="text-xs font-medium text-slate-400">
                Total bookings
              </p>
              <p className="text-3xl font-black tracking-tight">
                {bookings.length}
              </p>
            </div>
          </div>
        </header>

        {/* List */}
        <section className="mt-8 space-y-4" aria-label="Bookings list">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={onCancel}
            />
          ))}

          {bookings.length === 0 && (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-500">
                {TicketIcon}
              </span>

              <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                No bookings yet
              </h2>

              <p className="mt-1 max-w-sm text-sm text-slate-500">
                When you book an event, your tickets will show up here.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
