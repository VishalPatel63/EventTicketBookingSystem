

import { useEffect, useMemo, useRef, useState } from 'react'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { BookingCard } from '../components/bookings/BookingCard'
import {
  LuTicket,
  LuSearch,
  LuX,
  LuTriangleAlert,
} from 'react-icons/lu'
const NO_BOOKINGS = []

const TicketIcon = <LuTicket className="h-8 w-8" />
const SearchIcon = <LuSearch className="h-4 w-4" />
const XIcon = <LuX className="h-4 w-4" />
const AlertIcon = <LuTriangleAlert className="h-6 w-6" />

export function BookingsPage({ bookings: bookingsProp, onCancel, onExplore }) {
  const bookings = Array.isArray(bookingsProp) ? bookingsProp : NO_BOOKINGS

  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all') 
  const [sortBy, setSortBy] = useState('newest') 
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const searchInputRef = useRef(null)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current) {
        const tag = document.activeElement?.tagName
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          e.preventDefault()
          searchInputRef.current?.focus()
        }
      } else if (e.key === 'Escape') {
        setCancelTarget(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const now = Date.now()

  // Extract event date safely regardless of flat or nested booking object shape
  const getEventTime = (booking) => {
    const rawDate = booking?.event_date_time || booking?.date_time || booking?.event?.date_time
    if (!rawDate) return null
    const parsed = new Date(rawDate).getTime()
    return Number.isNaN(parsed) ? null : parsed
  }

  const isCancelled = (booking) =>
    String(booking?.status || '').toLowerCase() === 'cancelled'

  const stats = useMemo(() => {
    let upcomingCount = 0
    let totalSeats = 0

    bookings.forEach((b) => {
      const cancelled = isCancelled(b)
      const seats = Number(b.seats || b.quantity || b.tickets || 1) || 1
      if (!cancelled) {
        totalSeats += seats
      }
      const eventTime = getEventTime(b)
      if (!cancelled && eventTime && eventTime > now) {
        upcomingCount += 1
      }
    })

    return {
      total: bookings.length,
      upcoming: upcomingCount,
      seats: totalSeats,
    }
  }, [bookings, now])

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase()

    const list = bookings.filter((b) => {
      const eventTime = getEventTime(b)
      const cancelled = isCancelled(b)

      if (activeTab === 'upcoming') {
        if (cancelled || (eventTime !== null && eventTime <= now)) return false
      } else if (activeTab === 'past') {
        if (!cancelled && (eventTime === null || eventTime > now)) return false
      }

      if (!q) return true

      const searchableFields = [
        b.event_name,
        b.name,
        b.event?.name,
        b.venue,
        b.event?.venue,
        b.booking_code,
        b.reference,
        b.id,
      ]

      return searchableFields
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'event-date') {
        const tA = getEventTime(a) ?? Infinity
        const tB = getEventTime(b) ?? Infinity
        return tA - tB
      }

      const cA = new Date(a.created_at || 0).getTime()
      const cB = new Date(b.created_at || 0).getTime()
      return cB - cA
    })
  }, [bookings, query, activeTab, sortBy, now])


  const requestCancel = (bookingOrId) => {
    const target =
      typeof bookingOrId === 'object' && bookingOrId !== null
        ? bookingOrId
        : bookings.find((b) => b.id === bookingOrId) || { id: bookingOrId }

    setCancelTarget(target)
  }

  const confirmCancelBooking = async () => {
    if (!cancelTarget || typeof onCancel !== 'function') return

    setCancelling(true)
    try {
      await onCancel(cancelTarget.id)
      toast.success('Booking cancelled successfully')
      setCancelTarget(null)
    } catch (error) {
      toast.error(error?.message || 'Unable to cancel booking. Please try again.')
    } finally {
      setCancelling(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100/80 via-slate-50 to-white">
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="dark"
      />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
  
        <header className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-10 text-white shadow-2xl shadow-indigo-950/20 sm:px-10">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full bg-fuchsia-600/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff12_1px,transparent_1px)] [background-size:20px_20px]" />

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Your tickets
              </span>

              {bookings.length > 0 && (
                <span className="hidden text-xs text-slate-400 sm:inline-block">
                  {/* Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-slate-200">/</kbd> to search tickets */}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              My{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                bookings
              </span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              View your reserved events, check entry details, and manage your tickets in one place.
            </p>

            <div className="mt-7 grid grid-cols-3 gap-3 sm:max-w-lg">
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur transition hover:border-white/20 hover:bg-white/[0.08]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Total bookings
                </p>
                <p className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {stats.total}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur transition hover:border-white/20 hover:bg-white/[0.08]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Upcoming
                </p>
                <p className="mt-1 text-2xl font-black tracking-tight text-emerald-300 sm:text-3xl">
                  {stats.upcoming}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur transition hover:border-white/20 hover:bg-white/[0.08]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Active tickets
                </p>
                <p className="mt-1 text-2xl font-black tracking-tight text-indigo-300 sm:text-3xl">
                  {stats.seats}
                </p>
              </div>
            </div>
          </div>
        </header>

       
        {bookings.length > 0 && (
          <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
       
            <div className="inline-flex self-start rounded-xl bg-slate-100 p-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'past', label: 'Past / Cancelled' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                    activeTab === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>


            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-56 sm:flex-initial">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                  {SearchIcon}
                </span>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search event or code..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-8 text-xs font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute inset-y-0 right-2 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {XIcon}
                  </button>
                )}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort bookings"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white"
              >
                <option value="newest">Latest booked</option>
                <option value="event-date">Event date</option>
              </select>
            </div>
          </div>
        )}

   
        <section className="mt-6 space-y-4" aria-label="Bookings list">
          {bookings.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                {TicketIcon}
              </span>

              <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                No bookings yet
              </h2>

              <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                When you reserve tickets for an event, your digital passes and booking details will appear right here.
              </p>

              {typeof onExplore === 'function' && (
                <button
                  type="button"
                  onClick={onExplore}
                  className="mt-6 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98]"
                >
                  Explore upcoming events
                </button>
              )}
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <p className="text-base font-extrabold text-slate-800">
                No matching bookings found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing your search or switching to another tab.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setActiveTab('all')
                  toast.info('Filters reset', { toastId: 'bookings-reset' })
                }}
                className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Show all bookings
              </button>
            </div>
          ) : (
            filteredBookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onCancel={() => requestCancel(booking)}
              />
            ))
          )}
        </section>
      </div>

     
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose-50 text-rose-600">
                {AlertIcon}
              </span>

              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Cancel this booking?
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Are you sure you want to cancel your reservation
                  {(cancelTarget.event_name || cancelTarget.name || cancelTarget.event?.name) && (
                    <>
                      {' '}for{' '}
                      <span className="font-bold text-slate-900">
                        “{cancelTarget.event_name || cancelTarget.name || cancelTarget.event?.name}”
                      </span>
                    </>
                  )}
                  ? Your seats will be released immediately.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Keep ticket
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={confirmCancelBooking}
                className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}