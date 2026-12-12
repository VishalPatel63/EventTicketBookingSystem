
import { formatMoney } from '../../utils/format'
import { useCurrentTime } from '../../hooks/useCurrentTime'

export function EventCard({ event, index, onBook }) {
  const now = useCurrentTime()

  const hasStarted = new Date(event.date_time).getTime() <= now
  const soldOut = event.seats_available === 0

  return (
    <article className="event-card">
      <div className={`event-art art-${index % 4} relative`}>
        {event.image_url && (
          <img
            src={event.image_url}
            alt={event.name}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        )}

        <span className="relative z-10 rounded-full bg-white/90 px-3 py-1 text-xs font-black uppercase text-slate-800">
          {event.category}
        </span>
      </div>

      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          {new Date(event.date_time).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </p>

        <h2 className="mt-2 text-xl font-black">{event.name}</h2>

        <p className="mt-2 text-sm text-slate-500">
          {event.venue}
        </p>

        <div className="mt-5 flex items-end justify-between">
          <div>
            <p className="text-xs text-slate-400">From</p>
            <p className="text-lg font-black">
              {formatMoney(event.ticket_price)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-slate-400">
              {event.seats_available} seats left
            </p>

            <button
              disabled={soldOut || hasStarted}
              onClick={() => onBook(event)}
              className="mt-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {soldOut ? 'Sold out' : 'Book'}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
