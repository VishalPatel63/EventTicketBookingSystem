

import { toast } from 'react-toastify'
import { formatMoney } from '../../utils/format'
import {
  LuCalendar,
  LuMapPin,
  LuTicket,
  LuCirclePlus,
  LuPencil,
  LuTrash2,
  LuCopy,
} from 'react-icons/lu'

const CalendarIcon = <LuCalendar className="h-3.5 w-3.5" />
const MapPinIcon = <LuMapPin className="h-3.5 w-3.5" />
const TicketIcon = <LuTicket className="h-3.5 w-3.5" />
const PlusCircleIcon = <LuCirclePlus className="h-4 w-4" />
const EditIcon = <LuPencil className="h-4 w-4" />
const TrashIcon = <LuTrash2 className="h-4 w-4" />
const CopyIcon = <LuCopy className="h-3 w-3" />

const fallbackGradients = [
  'from-indigo-500 via-purple-500 to-fuchsia-500',
  'from-emerald-500 via-teal-500 to-cyan-500',
  'from-amber-500 via-orange-500 to-rose-500',
  'from-blue-600 via-indigo-600 to-violet-600',
]

export function EventList({ events = [], onAddSeats, onEdit, onDelete }) {
  const handleCopyCode = async (code) => {
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      toast.success(`Copied code "${code}"`, { toastId: `copy-${code}` })
    } catch {
      toast.info(`Event code: ${code}`)
    }
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
          {TicketIcon}
        </span>
        <p className="mt-3 text-base font-extrabold text-slate-800">
          No events to manage yet
        </p>
        <p className="mt-1 max-w-xs text-xs text-slate-500">
          Use the form on the left to publish your first event to the storefront.
        </p>
      </div>
    )
  }

  const now = Date.now()

  return (
    <div className="space-y-3.5">
      {events.map((event, index) => {
        const eventDate = new Date(event.date_time)
        const isPast = eventDate.getTime() <= now
        const seats = Number(event.seats_available) || 0
        const isSoldOut = seats <= 0
        const isLowStock = seats > 0 && seats <= 10

        const formattedDate = eventDate.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })

        const formattedTime = eventDate.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        })

        return (
          <article
            key={event.id}
            className={`group relative flex flex-col gap-4 rounded-2xl border p-4 transition-all duration-200 sm:flex-row sm:items-center sm:justify-between ${
              isPast
                ? 'border-slate-200/80 bg-slate-50/60 opacity-85 hover:opacity-100'
                : 'border-slate-200/90 bg-white hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md hover:shadow-slate-200/60'
            }`}
          >

            <div className="flex min-w-0 items-start gap-4 sm:items-center">
              {event.image_url ? (
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100">
                  <img
                    src={event.image_url}
                    alt={event.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className={`grid h-20 w-24 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${
                    fallbackGradients[index % fallbackGradients.length]
                  } text-white shadow-inner`}
                >
                  <span className="text-lg font-black tracking-wider opacity-90">
                    {(event.category || 'EVT').slice(0, 3).toUpperCase()}
                  </span>
                </div>
              )}

         
              <div className="min-w-0 flex-1">
           
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(event.event_code)}
                    title="Click to copy event code"
                    className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 ring-1 ring-inset ring-indigo-500/20 transition hover:bg-indigo-100"
                  >
                    <span>{event.event_code}</span>
                    {CopyIcon}
                  </button>

                  {event.category && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold capitalize text-slate-600">
                      {event.category}
                    </span>
                  )}

                  {isPast ? (
                    <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                      Past
                    </span>
                  ) : isSoldOut ? (
                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                      Sold Out
                    </span>
                  ) : isLowStock ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      Low Stock ({seats} left)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-500/20">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Active
                    </span>
                  )}
                </div>

           
                <h3 className="mt-1.5 truncate text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {event.name}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    {CalendarIcon}
                    <span>
                      {formattedDate} · {formattedTime}
                    </span>
                  </span>

                  {event.venue && (
                    <span className="inline-flex max-w-[180px] items-center gap-1 truncate">
                      {MapPinIcon}
                      <span className="truncate">{event.venue}</span>
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                    {TicketIcon}
                    <span>{seats.toLocaleString()} seats</span>
                  </span>

                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-extrabold text-slate-900">
                    {formatMoney(event.ticket_price)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
              <button
                type="button"
                onClick={() => onAddSeats?.(event.id)}
                title="Add more seats"
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white active:scale-95"
              >
                {PlusCircleIcon}
                <span>Seats</span>
              </button>

              <button
                type="button"
                onClick={() => onEdit?.(event)}
                title="Edit event"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 active:scale-95"
              >
                {EditIcon}
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => onDelete?.(event.id)}
                title="Delete event"
                aria-label={`Delete ${event.name}`}
                className="inline-flex items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50/60 p-2 text-rose-600 transition hover:bg-rose-600 hover:text-white active:scale-95"
              >
                {TrashIcon}
              </button>
            </div>
          </article>
        )
      })}
    </div>
  )
}