

import { useState } from 'react'
import { toast } from 'react-toastify'
import { formatMoney } from '../../utils/format'
import { useCurrentTime } from '../../hooks/useCurrentTime'

import {
  LuCalendar,
  LuMapPin,
  LuHeart,
  LuShare2,
  LuArrowRight,
} from 'react-icons/lu'

const CalendarIcon = <LuCalendar className="h-3.5 w-3.5" />
const MapPinIcon = <LuMapPin className="h-3.5 w-3.5" />

const HeartIcon = ({ filled }) => (
  <LuHeart
    className={`h-4 w-4 transition-transform duration-200 ${
      filled ? 'scale-110 fill-rose-500 text-rose-500' : 'text-slate-700'
    }`}
  />
)

const ShareIcon = <LuShare2 className="h-4 w-4" />

const ArrowRightIcon = (
  <LuArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
)

const fallbackThemes = [
  'from-indigo-600 via-violet-600 to-fuchsia-600',
  'from-emerald-600 via-teal-600 to-cyan-600',
  'from-amber-500 via-orange-600 to-rose-600',
  'from-blue-600 via-indigo-600 to-purple-700',
]

function getRelativeBadge(diffMs) {
  if (diffMs <= 0) return null
  const hours = Math.floor(diffMs / 3_600_000)
  const days = Math.floor(hours / 24)
  if (days > 7) return null
  if (days >= 1) return `In ${days}d`
  if (hours >= 1) return `In ${hours}h`
  return 'Starting soon'
}

export function EventCard({ event, index = 0, onBook }) {
  const now = useCurrentTime()
  const [liked, setLiked] = useState(false)

  const eventDate = new Date(event.date_time)
  const diffMs = eventDate.getTime() - now
  const hasStarted = diffMs <= 0
  const seats = Number(event.seats_available) || 0
  const soldOut = seats <= 0
  const isLowStock = !soldOut && !hasStarted && seats <= 10
  const urgencyBadge = !soldOut && !hasStarted ? getRelativeBadge(diffMs) : null

  const formattedDate = eventDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const formattedTime = eventDate.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })

  const handleToggleLike = (e) => {
    e.stopPropagation()
    setLiked((prev) => {
      const next = !prev
      if (next) {
        toast.success(`Saved "${event.name}" to favorites`, { toastId: `fav-${event.id}` })
      } else {
        toast.info(`Removed from favorites`, { toastId: `fav-${event.id}` })
      }
      return next
    })
  }

  const handleShare = async (e) => {
    e.stopPropagation()
    const shareText = `${event.name} at ${event.venue} on ${formattedDate} — ${window.location.href}`
    try {
      await navigator.clipboard.writeText(shareText)
      toast.success('Event details copied to clipboard!', { toastId: `share-${event.id}` })
    } catch {
      toast.info(`Share: ${event.name}`)
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/10">

      <div
        className={`relative h-52 w-full overflow-hidden bg-gradient-to-br ${
          fallbackThemes[index % fallbackThemes.length]
        }`}
      >
        {event.image_url ? (
          <img
            src={event.image_url}
            alt={event.name}
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              soldOut || hasStarted ? 'grayscale-[40%]' : ''
            }`}
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center opacity-20">
            <span className="text-5xl font-black uppercase tracking-widest text-white">
              {event.category || 'LIVE'}
            </span>
          </div>
        )}


        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-slate-950/25" />


        <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {event.category && (
              <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-900 shadow-sm backdrop-blur">
                {event.category}
              </span>
            )}

            {urgencyBadge && (
              <span className="rounded-full bg-indigo-600/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm backdrop-blur">
                {urgencyBadge}
              </span>
            )}
          </div>


          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleLike}
              aria-label={liked ? 'Remove from favorites' : 'Save event'}
              title={liked ? 'Saved' : 'Save event'}
              className="grid h-8 w-8 place-items-center rounded-full bg-white/90 text-slate-700 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white active:scale-95"
            >
              <HeartIcon filled={liked} />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share event"
              title="Copy event details"
              className="grid h-8 w-8 place-items-center rounded-full bg-white/90 text-slate-700 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white hover:text-indigo-600 active:scale-95"
            >
              {ShareIcon}
            </button>
          </div>
        </div>


        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
            {CalendarIcon}
            <span>
              {formattedDate} · {formattedTime}
            </span>
          </span>
        </div>
      </div>


      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h2 className="line-clamp-2 text-lg font-black leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-indigo-600">
            {event.name}
          </h2>

          {event.venue && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <span className="shrink-0 text-slate-400">{MapPinIcon}</span>
              <span className="truncate">{event.venue}</span>
            </p>
          )}
        </div>


        <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Starting from
            </p>
            <p className="mt-0.5 text-xl font-black tracking-tight text-slate-900">
              {Number(event.ticket_price) === 0
                ? 'Free'
                : formatMoney(event.ticket_price)}
            </p>
          </div>

          <div className="flex flex-col items-end">
  
            {hasStarted ? (
              <span className="text-[11px] font-bold text-slate-400">
                Registration closed
              </span>
            ) : soldOut ? (
              <span className="text-[11px] font-bold text-rose-600">
                0 seats remaining
              </span>
            ) : isLowStock ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                Only {seats} left!
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-slate-500">
                {seats.toLocaleString()} seats left
              </span>
            )}

            <button
              type="button"
              disabled={soldOut || hasStarted}
              onClick={() => onBook?.(event)}
              className="group/btn mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-gradient-to-r hover:from-indigo-600 hover:to-violet-600 hover:shadow-md hover:shadow-indigo-600/25 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
            >
              <span>
                {hasStarted ? 'Started' : soldOut ? 'Sold out' : 'Book now'}
              </span>
              {!soldOut && !hasStarted && ArrowRightIcon}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}