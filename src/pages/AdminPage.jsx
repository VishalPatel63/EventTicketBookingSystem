import { useMemo, useState } from 'react'
import { EventForm } from '../components/admin/EventForm'
import { EventList } from '../components/admin/EventList'
import { apiRequest } from '../services/api'
import { getErrorMessage } from '../utils/format'

// Parent se events na aaye (loading, error ya galat response) to isse page crash nahi hota
const NO_EVENTS = []

function Stat({ label, value, hint, icon }) {
  return (
    <div className="group rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur transition hover:border-white/20 hover:bg-white/10">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-300">{label}</p>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500/20 text-indigo-300 transition group-hover:bg-indigo-500/30">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-3xl font-black tracking-tight text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  )
}

const iconClass = 'h-5 w-5'

const CalendarIcon = (
  <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="3" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
)

const TicketIcon = (
  <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z" />
    <path d="M13 5v14" strokeDasharray="2 3" />
  </svg>
)

const LayersIcon = (
  <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 2 9 5-9 5-9-5z" />
    <path d="m3 12 9 5 9-5M3 17l9 5 9-5" />
  </svg>
)

const SearchIcon = (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </svg>
)

export function AdminPage({ events: eventsProp, onEventsChanged, onNotify }) {
  // Array na ho to khali list maan lo, taki .filter / .reduce / .length crash na karein
  const events = Array.isArray(eventsProp) ? eventsProp : NO_EVENTS

  const [editingEvent, setEditingEvent] = useState(null)
  const [query, setQuery] = useState('')

  const upcomingEvents = events.filter(
    (event) => new Date(event.date_time).getTime() > Date.now()
  )

  const totalSeats = upcomingEvents.reduce(
    (total, event) => total + (Number(event.seats_available) || 0),
    0
  )

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase()

    if (!q) return events

    // Backend snake_case me bhejta hai, isliye event_code (eventCode nahi)
    return events.filter((event) =>
      [event.name, event.venue, event.category, event.event_code]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q))
    )
  }, [events, query])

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
        editingEvent
          ? `/api/events/${editingEvent.id}`
          : '/api/events',
        {
          method: editingEvent ? 'PUT' : 'POST',
          body,
        }
      )

      onNotify(editingEvent ? 'Event updated' : 'Event created')

      setEditingEvent(null)

      await onEventsChanged()
    } catch (error) {
      onNotify(getErrorMessage(error))
      throw error
    }
  }

  const deleteEvent = async (id) => {
    if (!window.confirm('Delete this event? This action cannot be undone.')) {
      return
    }

    try {
      await apiRequest(`/api/events/${id}`, {
        method: 'DELETE',
      })

      if (editingEvent?.id === id) {
        setEditingEvent(null)
      }

      onNotify('Event deleted')

      await onEventsChanged()
    } catch (error) {
      onNotify(getErrorMessage(error))
    }
  }

  const addSeats = async (id) => {
    const value = window.prompt('Number of seats to add')

    if (value === null || value.trim() === '') return

    const seats = Number(value)

    if (!Number.isInteger(seats) || seats < 1) {
      onNotify('Enter a whole number of seats greater than zero')
      return
    }

    try {
      await apiRequest(`/api/events/${id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats }),
      })

      onNotify('Seats added')

      await onEventsChanged()
    } catch (error) {
      onNotify(getErrorMessage(error))
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">

        {/* Hero */}
        <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-10 text-white shadow-2xl shadow-indigo-950/20 sm:px-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-600/30 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-fuchsia-600/20 blur-3xl" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Admin workspace
            </span>

            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Manage your{' '}
              <span className="bg-gradient-to-r from-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">
                events
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Create events for the customer storefront, update event details, and manage available ticket inventory.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <Stat
                label="Upcoming events"
                value={upcomingEvents.length}
                hint="Scheduled from now on"
                icon={CalendarIcon}
              />

              <Stat
                label="Available tickets"
                value={totalSeats.toLocaleString()}
                hint="Across upcoming events"
                icon={TicketIcon}
              />

              <Stat
                label="Total events"
                value={events.length}
                hint="Including past events"
                icon={LayersIcon}
              />
            </div>
          </div>
        </section>

        {/* Content */}
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[400px_1fr]">

          <aside className="lg:sticky lg:top-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-1.5 shadow-sm">

              <div className="flex items-center justify-between px-4 pb-1 pt-4">
                <h2 className="text-lg font-extrabold text-slate-900">
                  {editingEvent ? 'Edit event' : 'New event'}
                </h2>

                {editingEvent && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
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

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-center gap-3">
                <h2 className="text-xl font-extrabold text-slate-900">
                  All events
                </h2>

                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                  {filteredEvents.length}
                </span>
              </div>

              <label className="relative block sm:w-72">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                  {SearchIcon}
                </span>

                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search events..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </label>
            </div>

            <div className="mt-5">
              {filteredEvents.length === 0 && events.length > 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">

                  <p className="font-semibold text-slate-700">
                    No events match “{query}”
                  </p>

                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="mt-3 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <EventList
                  events={filteredEvents}
                  onAddSeats={addSeats}
                  onEdit={setEditingEvent}
                  onDelete={deleteEvent}
                />
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}