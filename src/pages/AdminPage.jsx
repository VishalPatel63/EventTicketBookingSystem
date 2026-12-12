
import { useEffect, useMemo, useRef, useState } from 'react'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { EventForm } from '../components/admin/EventForm'
import { EventList } from '../components/admin/EventList'
import { apiRequest } from '../services/api'
import { getErrorMessage } from '../utils/format'

import {
  LuCalendar,
  LuTicket,
  LuLayers,
  LuSearch,
  LuX,
} from 'react-icons/lu'

const iconClass = 'h-5 w-5'

const CalendarIcon = <LuCalendar className={iconClass} />
const TicketIcon = <LuTicket className={iconClass} />
const LayersIcon = <LuLayers className={iconClass} />
const SearchIcon = <LuSearch className="h-4 w-4" />
const XIcon = <LuX className="h-4 w-4" />
const NO_EVENTS = []

function Stat({ label, value, hint, icon, accent = 'indigo' }) {
  const accentStyles = {
    indigo: 'bg-indigo-500/20 text-indigo-300 group-hover:bg-indigo-500/30',
    emerald: 'bg-emerald-500/20 text-emerald-300 group-hover:bg-emerald-500/30',
    fuchsia: 'bg-fuchsia-500/20 text-fuchsia-300 group-hover:bg-fuchsia-500/30',
  }

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.08] hover:shadow-xl hover:shadow-indigo-950/30">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-300">{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-xl transition ${accentStyles[accent]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-3 text-3xl font-black tracking-tight text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  )
}

export function AdminPage({ events: eventsProp, onEventsChanged, onNotify }) {
  const events = Array.isArray(eventsProp) ? eventsProp : NO_EVENTS

  const [editingEvent, setEditingEvent] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') 
  const [sortBy, setSortBy] = useState('date-asc') 

 
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [seatTarget, setSeatTarget] = useState(null)
  const [seatCount, setSeatCount] = useState('10')
  const [actionLoading, setActionLoading] = useState(false)

  const searchInputRef = useRef(null)

  const notifySuccess = (msg) => {
    toast.success(msg)
    if (typeof onNotify === 'function') onNotify(msg)
  }

  const notifyError = (msg) => {
    toast.error(msg)
    if (typeof onNotify === 'function') onNotify(msg)
  }

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) && document.activeElement !== searchInputRef.current) {
        const tag = document.activeElement?.tagName
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
          e.preventDefault()
          searchInputRef.current?.focus()
        }
      } else if (e.key === 'Escape') {
        setDeleteTarget(null)
        setSeatTarget(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const now = Date.now()

  const upcomingEvents = useMemo(
    () => events.filter((event) => new Date(event.date_time).getTime() > now),
    [events, now]
  )

  const totalSeats = useMemo(
    () =>
      upcomingEvents.reduce(
        (total, event) => total + (Number(event.seats_available) || 0),
        0
      ),
    [upcomingEvents]
  )

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase()

    const list = events.filter((event) => {
      const eventTime = new Date(event.date_time).getTime()
      if (statusFilter === 'upcoming' && eventTime <= now) return false
      if (statusFilter === 'past' && eventTime > now) return false

      if (!q) return true

      return [event.name, event.venue, event.category, event.event_code]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q))
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'date-asc') return new Date(a.date_time) - new Date(b.date_time)
      if (sortBy === 'date-desc') return new Date(b.date_time) - new Date(a.date_time)
      if (sortBy === 'seats-desc') return (Number(b.seats_available) || 0) - (Number(a.seats_available) || 0)
      return 0
    })
  }, [events, query, statusFilter, sortBy, now])

  const saveEvent = async (values, image) => {
    try {
      const body = new FormData()
      body.append('eventCode', values.eventCode)
      body.append('name', values.name)
      body.append('venue', values.venue)
      body.append('category', values.category)
      body.append('dateTime', values.dateTime)
      body.append('ticketPrice', String(values.ticketPrice))
      body.append('seatsAvailable', String(values.seatsAvailable))
      if (image) body.append('image', image)

      await apiRequest(
        editingEvent ? `/api/events/${editingEvent.id}` : '/api/events',
        {
          method: editingEvent ? 'PUT' : 'POST',
          body,
        }
      )

      notifySuccess(editingEvent ? 'Event updated successfully!' : 'New event created!')
      setEditingEvent(null)
      await onEventsChanged()
    } catch (error) {
      notifyError(getErrorMessage(error))
      throw error
    }
  }

  const requestDeleteEvent = (id) => {
    const found = events.find((ev) => ev.id === id)
    setDeleteTarget(found || { id, name: 'this event' })
  }

  const confirmDeleteEvent = async () => {
    if (!deleteTarget) return
    setActionLoading(true)
    try {
      await apiRequest(`/api/events/${deleteTarget.id}`, { method: 'DELETE' })

      if (editingEvent?.id === deleteTarget.id) {
        setEditingEvent(null)
      }

      notifySuccess('Event deleted permanently')
      setDeleteTarget(null)
      await onEventsChanged()
    } catch (error) {
      notifyError(getErrorMessage(error))
    } finally {
      setActionLoading(false)
    }
  }
  const requestAddSeats = (id) => {
    const found = events.find((ev) => ev.id === id)
    setSeatCount('10')
    setSeatTarget(found || { id, name: 'Event' })
  }

  const confirmAddSeats = async (e) => {
    e.preventDefault()
    if (!seatTarget) return

    const seats = Number(seatCount)
    if (!Number.isInteger(seats) || seats < 1) {
      toast.warning('Please enter a valid whole number greater than 0')
      return
    }

    setActionLoading(true)
    try {
      await apiRequest(`/api/events/${seatTarget.id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats }),
      })

      notifySuccess(`Added +${seats} seats successfully!`)
      setSeatTarget(null)
      await onEventsChanged()
    } catch (error) {
      notifyError(getErrorMessage(error))
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-white">
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="dark"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
  
        <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-10 text-white shadow-2xl shadow-indigo-950/20 sm:px-10">
     
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff12_1px,transparent_1px)] [background-size:20px_20px]" />

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200 backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Admin Workspace
              </span>

              {/* <span className="hidden text-xs text-slate-400 sm:inline-block">
                Tip: Press <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-slate-200">/</kbd> to search
              </span> */}
            </div>

            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              Manage your{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-fuchsia-300 bg-clip-text text-transparent">
                events
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Create events for the customer storefront, update event details, and manage available ticket inventory in real time.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <Stat
                label="Upcoming events"
                value={upcomingEvents.length}
                hint="Scheduled from now on"
                icon={CalendarIcon}
                accent="indigo"
              />
              <Stat
                label="Available tickets"
                value={totalSeats.toLocaleString()}
                hint="Across upcoming events"
                icon={TicketIcon}
                accent="emerald"
              />
              <Stat
                label="Total events"
                value={events.length}
                hint="Including past events"
                icon={LayersIcon}
                accent="fuchsia"
              />
            </div>
          </div>
        </section>

     
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[400px_1fr]">
        
          <aside className="lg:sticky lg:top-6">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-1.5 shadow-lg shadow-slate-200/50 transition-all">
              <div className="flex items-center justify-between px-4 pb-2 pt-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {editingEvent ? 'Edit event' : 'Create new event'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {editingEvent ? 'Modify details below and save' : 'Fill details to publish on storefront'}
                  </p>
                </div>

                {editingEvent && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Editing
                  </span>
                )}
              </div>

              <EventForm
                key={editingEvent?.id ?? 'new-event'}
                event={editingEvent}
                onSubmit={saveEvent}
                onCancelEdit={() => setEditingEvent(null)}
              />
            </div>
          </aside>

        
          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-lg shadow-slate-200/50 sm:p-6">
       
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-extrabold text-slate-900">
                  All events
                </h2>
                <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-bold text-indigo-600 ring-1 ring-inset ring-indigo-500/20">
                  {filteredEvents.length}
                </span>
              </div>

              <div className="relative sm:w-72">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
                  {SearchIcon}
                </span>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, venue, code..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {XIcon}
                  </button>
                )}
              </div>
            </div>

        
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'upcoming', label: 'Upcoming' },
                  { id: 'past', label: 'Past' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                      statusFilter === tab.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white"
                >
                  <option value="date-asc">Date (Earliest first)</option>
                  <option value="date-desc">Date (Latest first)</option>
                  <option value="seats-desc">Most Seats Available</option>
                </select>
              </div>
            </div>

            <div className="mt-5">
              {filteredEvents.length === 0 && events.length > 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-200/70 text-slate-500">
                    {SearchIcon}
                  </div>
                  <p className="mt-3 font-bold text-slate-800">
                    No matching events found
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try clearing your search query or switching filter tabs.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('')
                      setStatusFilter('all')
                    }}
                    className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <EventList
                  events={filteredEvents}
                  onAddSeats={requestAddSeats}
                  onEdit={setEditingEvent}
                  onDelete={requestDeleteEvent}
                />
              )}
            </div>
          </section>
        </div>
      </div>

  
      {seatTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Add Ticket Inventory</h3>
              <button
                type="button"
                onClick={() => setSeatTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                {XIcon}
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Increase available seats for <span className="font-semibold text-slate-800">{seatTarget.name}</span>.
            </p>

            <form onSubmit={confirmAddSeats} className="mt-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Seats to add
              </label>
              <input
                type="number"
                min="1"
                step="1"
                autoFocus
                value={seatCount}
                onChange={(e) => setSeatCount(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base font-bold text-slate-900 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              />

              <div className="mt-3 flex gap-2">
                {[10, 25, 50, 100].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSeatCount(String(preset))}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    +{preset}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSeatTarget(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {actionLoading ? 'Adding...' : 'Confirm Seats'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">Delete Event?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete{' '}
              <span className="font-bold text-slate-900">“{deleteTarget.name}”</span>? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={confirmDeleteEvent}
                className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50"
              >
                {actionLoading ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}