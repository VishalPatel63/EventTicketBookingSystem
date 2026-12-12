
import { formatMoney } from '../../utils/format'

export function EventList({ events, onAddSeats, onEdit, onDelete }) {
  if (events.length === 0) {
    return (
      <p className="rounded-2xl bg-white p-8 text-center text-slate-500">
        No events to manage.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {events.map((event, index) => (
        <article
          key={event.id}
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-center gap-4">
            {event.image_url ? (
              <img
                src={event.image_url}
                alt=""
                className="h-16 w-20 shrink-0 rounded-xl object-cover"
                loading="lazy"
              />
            ) : (
              <div
                aria-hidden="true"
                className={`admin-event-art art-${index % 4}`}
              />
            )}

            <div className="min-w-0">
              <p className="text-xs font-bold text-indigo-600">
                {event.event_code}
              </p>

              <h2 className="truncate font-black">{event.name}</h2>

              <p className="text-sm text-slate-500">
                {new Date(event.date_time).toLocaleDateString('en-IN')} ·{' '}
                {event.seats_available} seats ·{' '}
                {formatMoney(event.ticket_price)}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onAddSeats(event.id)}
              className="admin-button"
            >
              Add seats
            </button>

            <button
              onClick={() => onEdit(event)}
              className="admin-button"
            >
              Edit
            </button>

            <button
              onClick={() => onDelete(event.id)}
              className="admin-button text-red-600"
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}
