

import { useEffect, useMemo, useRef, useState } from 'react'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { EventCard } from '../components/events/EventCard'
import {
  LuSearch,
  LuSlidersVertical,
  LuCalendarOff,
  LuX,
} from 'react-icons/lu'

const categories = [
  { id: '', label: 'All events' },
  { id: 'concert', label: 'Concerts' },
  { id: 'conference', label: 'Conferences' },
  { id: 'sports', label: 'Sports' },
  { id: 'theatre', label: 'Theatre' },
]

const SearchIcon = <LuSearch className="h-5 w-5" />
const SlidersIcon = <LuSlidersVertical className="h-4 w-4" />
const CalendarOffIcon = <LuCalendarOff className="h-8 w-8" />
const XIcon = <LuX className="h-4 w-4" />

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10'

export function EventsPage({
  user,
  events = [],
  filters,
  onFiltersChange,
  onSearch,
  onCategoryChange,
  onSignIn,
  onBook,
}) {
  const [showFilters, setShowFilters] = useState(true)
  const [sortBy, setSortBy] = useState('recommended')
  const searchInputRef = useRef(null)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        const tag = document.activeElement?.tagName
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          e.preventDefault()
          searchInputRef.current?.focus()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const activeFilterCount = useMemo(() => {
    return [filters.from, filters.to, filters.minPrice, filters.maxPrice].filter(
      (val) => val !== '' && val !== null && val !== undefined
    ).length
  }, [filters])

  const sortedEvents = useMemo(() => {
    const list = Array.isArray(events) ? [...events] : []
    if (sortBy === 'date-asc') {
      return list.sort((a, b) => new Date(a.date_time) - new Date(b.date_time))
    }
    if (sortBy === 'price-asc') {
      return list.sort((a, b) => (Number(a.ticket_price) || 0) - (Number(b.ticket_price) || 0))
    }
    if (sortBy === 'price-desc') {
      return list.sort((a, b) => (Number(b.ticket_price) || 0) - (Number(a.ticket_price) || 0))
    }
    return list
  }, [events, sortBy])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    onSearch()
    if (filters.search?.trim()) {
      toast.info(`Searching for "${filters.search.trim()}"`, { toastId: 'search-toast' })
    }
  }

  const handleApplyFilters = () => {
    const min = Number(filters.minPrice)
    const max = Number(filters.maxPrice)

    if (filters.minPrice !== '' && filters.maxPrice !== '' && min > max) {
      toast.warning('Min price cannot be greater than Max price')
      return
    }

    if (filters.from && filters.to && new Date(filters.from) > new Date(filters.to)) {
      toast.warning('"From date" cannot be after "To date"')
      return
    }

    onSearch()
    toast.success('Filters applied', { toastId: 'filter-applied' })
  }

  const handleResetFilters = () => {
    onFiltersChange({
      ...filters,
      search: '',
      from: '',
      to: '',
      minPrice: '',
      maxPrice: '',
    })
    onCategoryChange('')
    setSortBy('recommended')
    toast.info('All filters cleared', { toastId: 'filter-reset' })
    setTimeout(() => onSearch(), 0)
  }

  const applyPricePreset = (min, max) => {
    onFiltersChange({
      ...filters,
      minPrice: min,
      maxPrice: max,
    })
  }
  const handleBookWithFeedback = (event) => {
    if (!user) {
      toast.info('Please log in or sign up to book tickets', {
        toastId: 'auth-required',
      })
      onSignIn?.()
      return
    }
    onBook?.(event)
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100/80 via-slate-50 to-white">
      <ToastContainer
        position="bottom-right"
        autoClose={2800}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="dark"
      />

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <section className="relative mt-6 overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-14 text-white shadow-2xl shadow-indigo-950/20 sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-600/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-fuchsia-600/25 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:40px_40px]" />

          <div className="relative max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Discover your next moment
              </span>
            </div>

            <h1 className="mt-5 text-4xl font-black leading-[1.06] tracking-tight sm:text-6xl">
              Live experiences,
              <br />
              <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                made unforgettable.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
              Explore concerts, conferences, live sports, and theatre shows happening near you. Instant booking, zero hassle.
            </p>

            <form
              className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-white/15 bg-white p-2 shadow-2xl shadow-black/30 sm:flex-row sm:items-center"
              onSubmit={handleSearchSubmit}
            >
              <span className="hidden pl-3 text-slate-400 sm:block">
                {SearchIcon}
              </span>

              <input
                ref={searchInputRef}
                value={filters.search}
                onChange={(event) =>
                  onFiltersChange({
                    ...filters,
                    search: event.target.value,
                  })
                }
                placeholder="Search events, artists, or venues..."
                aria-label="Search events or venues"
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400 sm:px-2"
              />

              {filters.search && (
                <button
                  type="button"
                  onClick={() => {
                    onFiltersChange({ ...filters, search: '' })
                  }}
                  aria-label="Clear search"
                  className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 sm:block"
                >
                  {XIcon}
                </button>
              )}

              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98]"
              >
                Search
              </button>
            </form>
          </div>
        </section>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((item) => {
              const active = filters.category === item.id

              return (
                <button
                  key={item.id || 'all'}
                  onClick={() => onCategoryChange(item.id)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full border px-5 py-2 text-sm font-semibold transition active:scale-95 ${
                    active
                      ? 'border-transparent bg-slate-900 text-white shadow-md shadow-slate-900/20'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              showFilters || activeFilterCount > 0
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {SlidersIcon}
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="grid h-5 w-5 place-items-center rounded-full bg-indigo-600 text-[11px] font-extrabold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
        {showFilters && (
          <section
            aria-label="Filter events"
            className="mt-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-200/40"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Quick Budget:
                </span>
                {[
                  { label: 'Under ₹500', min: '0', max: '500' },
                  { label: '₹500 – ₹2,000', min: '500', max: '2000' },
                  { label: 'VIP (₹2,000+)', min: '2000', max: '' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPricePreset(preset.min, preset.max)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {(activeFilterCount > 0 || filters.search || filters.category) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700"
                >
                  Clear all filters
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
                  step="1"
                  placeholder="0"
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
                  step="1"
                  placeholder="Any"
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
                type="button"
                onClick={handleApplyFilters}
                className="self-end rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-slate-900/20 transition hover:bg-indigo-600 active:scale-[0.98]"
              >
                Apply filters
              </button>
            </div>
          </section>
        )}

        {sortedEvents.length === 0 ? (
          <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              {CalendarOffIcon}
            </span>

            <h2 className="mt-5 text-xl font-extrabold text-slate-900">
              No events found
            </h2>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              No upcoming events match your current search or filter criteria.
            </p>

            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black tracking-tight text-slate-900">
                  Upcoming events
                </h2>

                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600 ring-1 ring-inset ring-indigo-500/20">
                  {sortedEvents.length} {sortedEvents.length === 1 ? 'event' : 'events'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm outline-none transition focus:border-indigo-500"
                >
                  <option value="recommended">Recommended</option>
                  <option value="date-asc">Date: Soonest first</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <section
              aria-label="Upcoming events"
              className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {sortedEvents.map((event, index) => (
                <EventCard
                  key={event.id}
                  event={event}
                  index={index}
                  onBook={handleBookWithFeedback}
                />
              ))}
            </section>
          </>
        )}
      </div>
    </main>
  )
}