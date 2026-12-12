
import { formatMoney } from '../../utils/format'
import { useCurrentTime } from '../../hooks/useCurrentTime'

export function BookingCard({ booking, onCancel }) {
  const now = useCurrentTime()

  const canCancel =
    booking.status === 'confirmed' &&
    new Date(booking.event_date_time).getTime() > now

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        {booking.image_url && (
          <img
            src={booking.image_url}
            alt=""
            className="h-16 w-20 shrink-0 rounded-xl object-cover"
            loading="lazy"
          />
        )}

        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-black">
              {booking.event_name}
            </h2>

            <span className={`status ${booking.status}`}>
              {booking.status}
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            {booking.event_venue} ·{' '}
            {new Date(booking.event_date_time).toLocaleString('en-IN')}
          </p>

          <p className="mt-2 text-sm font-bold">
            {booking.tickets} ticket(s) ·{' '}
            {formatMoney(booking.total_price)}
          </p>
        </div>
      </div>

      {canCancel && (
        <button
          onClick={() => onCancel(booking.id)}
          className="rounded-xl border border-red-200 px-4 py-2 text-sm font-bold text-red-600"
        >
          Cancel booking
        </button>
      )}
    </article>
  )
}
