
import { useState } from 'react'
import { toast } from 'react-toastify'
import { formatMoney } from '../../utils/format'
import { useCurrentTime } from '../../hooks/useCurrentTime'

import {
  LuCalendar,
  LuMapPin,
  LuTicket,
  LuQrCode,
  LuCopy,
  LuX,
} from 'react-icons/lu'

const CalendarIcon = <LuCalendar className="h-3.5 w-3.5" />
const MapPinIcon = <LuMapPin className="h-3.5 w-3.5" />
const TicketIcon = <LuTicket className="h-4 w-4" />
const QrCodeIcon = <LuQrCode className="h-4 w-4" />
const CopyIcon = <LuCopy className="h-3 w-3" />
const XIcon = <LuX className="h-4 w-4" />

function getCountdownText(diffMs) {
  if (diffMs <= 0) return null
  const totalMinutes = Math.floor(diffMs / 60_000)
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const mins = totalMinutes % 60

  if (days > 0) return `In ${days}d ${hours}h`
  if (hours > 0) return `In ${hours}h ${mins}m`
  return `In ${Math.max(1, mins)}m`
}


export function BookingCard({ booking, onCancel }) {
  const now = useCurrentTime()
  const [showPassModal, setShowPassModal] = useState(false)

  const eventTime = new Date(booking.event_date_time).getTime()
  const isUpcoming = eventTime > now
  const isConfirmed = String(booking.status || '').toLowerCase() === 'confirmed'
  const isCancelled = String(booking.status || '').toLowerCase() === 'cancelled'

  const canCancel = isConfirmed && isUpcoming
  const countdown = isConfirmed && isUpcoming ? getCountdownText(eventTime - now) : null

  const shortRef = String(booking.booking_code || booking.id || '')
    .slice(-8)
    .toUpperCase()

  const formattedDate = new Date(booking.event_date_time).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const formattedTime = new Date(booking.event_date_time).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })

  const handleCopyRef = async () => {
    const code = booking.booking_code || booking.id
    if (!code) return
    try {
      await navigator.clipboard.writeText(String(code))
      toast.success(`Booking ID #${shortRef} copied!`, { toastId: `ref-${shortRef}` })
    } catch {
      toast.info(`Booking ID: #${shortRef}`)
    }
  }

  return (
    <>
      <article
        className={`group relative overflow-hidden rounded-3xl border bg-white transition-all duration-200 ${
          isCancelled
            ? 'border-slate-200/80 bg-slate-50/60 opacity-80'
            : 'border-slate-200/90 shadow-sm hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-200/60'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-stretch">

          <div className="flex flex-1 items-start gap-4 p-5 sm:items-center sm:p-6">

            {booking.image_url ? (
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 sm:h-24 sm:w-28">
                <img
                  src={booking.image_url}
                  alt={booking.event_name}
                  className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
                    isCancelled ? 'grayscale' : ''
                  }`}
                  loading="lazy"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="grid h-20 w-24 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-inner sm:h-24 sm:w-28"
              >
                {TicketIcon}
              </div>
            )}


            <div className="min-w-0 flex-1">

              <div className="flex flex-wrap items-center gap-2">
                {isCancelled ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                    Cancelled
                  </span>
                ) : isUpcoming ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-inset ring-emerald-500/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Confirmed
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Completed
                  </span>
                )}

                {countdown && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-inset ring-indigo-500/20">
                    {countdown}
                  </span>
                )}

                {shortRef && (
                  <button
                    type="button"
                    onClick={handleCopyRef}
                    title="Copy Booking Reference"
                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 transition hover:bg-slate-200 hover:text-slate-900"
                  >
                    <span>#{shortRef}</span>
                    {CopyIcon}
                  </button>
                )}
              </div>


              <h2 className="mt-2 truncate text-lg font-black tracking-tight text-slate-900 sm:text-xl">
                {booking.event_name}
              </h2>


              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1">
                  {CalendarIcon}
                  <span>
                    {formattedDate} · {formattedTime}
                  </span>
                </span>

                {booking.event_venue && (
                  <span className="inline-flex max-w-[220px] items-center gap-1 truncate">
                    {MapPinIcon}
                    <span className="truncate">{booking.event_venue}</span>
                  </span>
                )}
              </div>


              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800">
                  {TicketIcon}
                  <span>
                    {booking.tickets} {Number(booking.tickets) === 1 ? 'Ticket' : 'Tickets'}
                  </span>
                </span>

                <span className="rounded-lg bg-indigo-50/80 px-2.5 py-1 text-xs font-extrabold text-indigo-700">
                  {formatMoney(booking.total_price)}
                </span>
              </div>
            </div>
          </div>


          <div className="relative hidden w-px border-l-2 border-dashed border-slate-200 sm:block">
            <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border border-slate-200/90 bg-slate-50" />
            <span className="absolute -bottom-2.5 -left-2.5 h-5 w-5 rounded-full border border-slate-200/90 bg-slate-50" />
          </div>


          <div className="flex flex-row items-center justify-between gap-2.5 border-t border-dashed border-slate-200 bg-slate-50/50 px-5 py-3.5 sm:w-48 sm:flex-col sm:justify-center sm:border-t-0 sm:px-5 sm:py-5">
            {isConfirmed && (
              <button
                type="button"
                onClick={() => setShowPassModal(true)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-600 active:scale-[0.98]"
              >
                {QrCodeIcon}
                <span>View Pass</span>
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={() => onCancel?.(booking.id)}
                className="w-full rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white active:scale-[0.98]"
              >
                Cancel booking
              </button>
            )}

            {!isConfirmed && (
              <span className="w-full text-center text-xs font-semibold text-slate-400">
                No actions available
              </span>
            )}
          </div>
        </div>
      </article>


      {showPassModal && (
        <div
          onClick={() => setShowPassModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl"
          >

            <div className="relative bg-slate-950 px-6 pb-6 pt-5 text-white">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  Verified E-Ticket
                </span>
                <button
                  type="button"
                  onClick={() => setShowPassModal(false)}
                  aria-label="Close pass"
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  {XIcon}
                </button>
              </div>

              <h3 className="mt-4 text-xl font-black leading-snug">
                {booking.event_name}
              </h3>
              <p className="mt-1 text-xs text-slate-300">{booking.event_venue}</p>
            </div>


            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 text-xs">
                <div>
                  <p className="font-semibold uppercase tracking-wider text-slate-400">
                    Date & Time
                  </p>
                  <p className="mt-1 font-bold text-slate-900">
                    {formattedDate}
                    <br />
                    {formattedTime}
                  </p>
                </div>

                <div>
                  <p className="font-semibold uppercase tracking-wider text-slate-400">
                    Admit
                  </p>
                  <p className="mt-1 font-bold text-slate-900">
                    {booking.tickets} {Number(booking.tickets) === 1 ? 'Person' : 'People'}
                  </p>
                  <p className="mt-0.5 font-extrabold text-indigo-600">
                    {formatMoney(booking.total_price)}
                  </p>
                </div>
              </div>


              <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-5">
                <div className="flex h-12 w-full max-w-[210px] items-stretch justify-between gap-[3px]">
                  {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 3, 1, 4].map(
                    (w, i) => (
                      <span
                        key={i}
                        style={{ flexGrow: w }}
                        className={`rounded-sm ${i % 2 === 0 ? 'bg-slate-900' : 'bg-transparent'}`}
                      />
                    )
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-widest text-slate-700 hover:text-indigo-600"
                >
                  <span>PASS #{shortRef}</span>
                  {CopyIcon}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowPassModal(false)}
                className="mt-5 w-full rounded-xl bg-slate-900 py-3 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}