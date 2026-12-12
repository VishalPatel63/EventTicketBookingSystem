
import { EventCard } from '../components/events/EventCard'

const categories = ['', 'concert', 'conference', 'sports', 'theatre']

const SearchIcon = (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </svg>
)

const LockIcon = (
  <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="11" width="16" height="10" rx="3" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
)

const CalendarOffIcon = (
  <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="3" />
    <path d="M16 2v4M8 2v4M3 10h18M9.5 14.5l5 5M14.5 14.5l-5 5" />
  </svg>
)

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100'

export function EventsPage({
  user,
  events,
  filters,
  onFiltersChange,
  onSearch,
  onCategoryChange,
  onSignIn,
  onBook,
}) {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">

        {/* Hero */}
        <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-14 text-white shadow-2xl shadow-indigo-950/20 sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-600/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-fuchsia-600/25 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:40px_40px]" />

          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200 backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Discover your next moment
            </span>

            <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
              Live experiences,
              <br />
              <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                made unforgettable.
              </span>
            </h1>

            <form
              className="mt-9 flex max-w-xl flex-col gap-2 rounded-2xl border border-white/10 bg-white p-2 shadow-xl shadow-black/20 sm:flex-row sm:items-center"
              onSubmit={(event) => {
                event.preventDefault()
                onSearch()
              }}
            >
              <span className="hidden pl-3 text-slate-400 sm:block">
                {SearchIcon}
              </span>

              <input
                value={filters.search}
                onChange={(event) =>
                  onFiltersChange({
                    ...filters,
                    search: event.target.value,
                  })
                }
                placeholder="Search events or venues"
                aria-label="Search events or venues"
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 sm:px-2"
              />

              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3 font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98]"
              >
                Search
              </button>
            </form>
          </div>
        </section>

        {/* Category chips */}
        <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((item) => {
            const active = filters.category === item

            return (
              <button
                key={item || 'all'}
                onClick={() => onCategoryChange(item)}
                aria-pressed={active}
                className={`shrink-0 rounded-full border px-5 py-2 text-sm font-semibold capitalize transition active:scale-95 ${
                  active
                    ? 'border-transparent bg-slate-900 text-white shadow-md shadow-slate-900/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                {item || 'All events'}
              </button>
            )
          })}
        </div>

        {/* Filters */}
        {user && (
          <section
            aria-label="Filter events"
            className="mt-4 grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
          >
            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
              From date
              <input
                type="date"
                value={filters.from}
                onChange={(event) =>
                  onFiltersChange({
                    ...filters,
                    from: event.target.value,
                  })
                }
                className={fieldClass}
              />
            </label>

            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
              To date
              <input
                type="date"
                value={filters.to}
                onChange={(event) =>
                  onFiltersChange({
                    ...filters,
                    to: event.target.value,
                  })
                }
                className={fieldClass}
              />
            </label>

            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Min price (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                value={filters.minPrice}
                onChange={(event) =>
                  onFiltersChange({
                    ...filters,
                    minPrice: event.target.value,
                  })
                }
                className={fieldClass}
              />
            </label>

            <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Max price (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                value={filters.maxPrice}
                onChange={(event) =>
                  onFiltersChange({
                    ...filters,
                    maxPrice: event.target.value,
                  })
                }
                className={fieldClass}
              />
            </label>

            <button
              onClick={onSearch}
              className="self-end rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-slate-900/20 transition hover:bg-slate-800 active:scale-[0.98]"
            >
              Apply filters
            </button>
          </section>
        )}

        {/* Content */}
        {!user ? (
          <div className="mx-auto mt-14 flex max-w-md flex-col items-center rounded-3xl border border-slate-200 bg-white px-8 py-12 text-center shadow-sm">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-500">
              {LockIcon}
            </span>

            <h2 className="mt-5 text-2xl font-black tracking-tight text-slate-900">
              Sign in to discover events
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Create an account or log in to view and book upcoming experiences.
            </p>

            <button
              onClick={onSignIn}
              className="mt-6 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-8 py-3 font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98]"
            >
              Get started
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              {CalendarOffIcon}
            </span>

            <h2 className="mt-5 text-xl font-extrabold text-slate-900">
              No events found
            </h2>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              No upcoming events match your search. Try changing the category or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-8 flex items-baseline justify-between">
              <h2 className="text-2xl font-black tracking-tight text-slate-900">
                Upcoming events
              </h2>

              <span className="rounded-full bg-slate-200/70 px-3 py-1 text-xs font-bold text-slate-600">
                {events.length} {events.length === 1 ? 'event' : 'events'}
              </span>
            </div>

            <section
              aria-label="Upcoming events"
              className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {events.map((event, index) => (
                <EventCard
                  key={event.id}
                  event={event}
                  index={index}
                  onBook={onBook}
                />
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  )
}
