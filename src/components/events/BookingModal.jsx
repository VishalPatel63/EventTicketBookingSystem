

import { useState } from 'react'
import { toast } from 'react-toastify'
import { formatMoney } from '../../utils/format'
import { Modal } from '../common/Modal'

/* -------------------- Icons -------------------- */
import {
  LuTicket,
  LuCalendar,
  LuMapPin,
  LuMinus,
  LuPlus,
  LuShieldCheck,
} from 'react-icons/lu'

const TicketIcon = <LuTicket className="h-5 w-5" />
const CalendarIcon = <LuCalendar className="h-3.5 w-3.5" />
const MapPinIcon = <LuMapPin className="h-3.5 w-3.5" />
const MinusIcon = <LuMinus className="h-4 w-4" />
const PlusIcon = <LuPlus className="h-4 w-4" />
const ShieldCheckIcon = <LuShieldCheck className="h-4 w-4" />

export function BookingModal({ event, onClose, onConfirm }) {
  const maxSeats = Math.max(0, Number(event?.seats_available) || 0)
  const [tickets, setTickets] = useState(1)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isLowStock = maxSeats > 0 && maxSeats <= 10
  const isSoldOut = maxSeats <= 0

  const formattedDate = new Date(event.date_time).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const formattedTime = new Date(event.date_time).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })

  const updateTickets = (nextValue) => {
    setError('')
    const parsed = Math.floor(Number(nextValue))
    if (Number.isNaN(parsed)) {
      setTickets(1)
      return
    }
    const clamped = Math.max(1, Math.min(maxSeats || 1, parsed))
    setTickets(clamped)
  }

  const confirmBooking = async () => {
    if (isSoldOut) {
      toast.error('Sorry, this event is sold out.')
      return
    }

    if (!Number.isInteger(tickets) || tickets < 1 || tickets > maxSeats) {
      const msg = `Choose between 1 and ${maxSeats} tickets.`
      setError(msg)
      toast.warning(msg)
      return
    }

    setError('')
    setSubmitting(true)

    try {
      await onConfirm(tickets)
      toast.success(
        `Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${event.name}!`
      )
    } catch (submitError) {
      const msg =
        submitError instanceof Error
          ? submitError.message
          : 'Unable to complete booking.'
      setError(msg)
      toast.error(msg, { toastId: 'booking-error' })
    } finally {
      setSubmitting(false)
    }
  }


  const quickPresets = [1, 2, 4, 6].filter((count) => count <= maxSeats)

  return (
    <Modal
      title="Reserve Tickets"
      subtitle="Select your ticket quantity and confirm instant entry"
      icon={TicketIcon}
      onClose={onClose}
    >

      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-black leading-snug text-slate-900">
            {event.name}
          </h3>
          {isLowStock && (
            <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
              Only {maxSeats} left
            </span>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1">
            {CalendarIcon}
            <span>
              {formattedDate} · {formattedTime}
            </span>
          </span>

          {event.venue && (
            <span className="inline-flex items-center gap-1">
              {MapPinIcon}
              <span>{event.venue}</span>
            </span>
          )}
        </div>
      </div>


      <div className="mt-5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="ticket-qty-input"
            className="text-xs font-bold uppercase tracking-wide text-slate-600"
          >
            Select Quantity
          </label>
          <span className="text-xs font-semibold text-slate-400">
            {maxSeats.toLocaleString()} seats available
          </span>
        </div>

        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            disabled={submitting || tickets <= 1 || isSoldOut}
            onClick={() => updateTickets(tickets - 1)}
            aria-label="Decrease tickets"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {MinusIcon}
          </button>

          <input
            id="ticket-qty-input"
            type="number"
            min={1}
            max={maxSeats}
            disabled={submitting || isSoldOut}
            value={tickets}
            onChange={(e) => updateTickets(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 text-center text-lg font-black text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
          />

          <button
            type="button"
            disabled={submitting || tickets >= maxSeats || isSoldOut}
            onClick={() => updateTickets(tickets + 1)}
            aria-label="Increase tickets"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {PlusIcon}
          </button>
        </div>


        {quickPresets.length > 1 && (
          <div className="mt-2.5 flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-400">Quick:</span>
            {quickPresets.map((count) => (
              <button
                key={count}
                type="button"
                disabled={submitting}
                onClick={() => updateTickets(count)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                  tickets === count
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                }`}
              >
                {count} {count === 1 ? 'Ticket' : 'Tickets'}
              </button>
            ))}
          </div>
        )}
      </div>


      <div className="mt-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/60 p-4">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>
            {formatMoney(event.ticket_price)} × {tickets}{' '}
            {tickets === 1 ? 'ticket' : 'tickets'}
          </span>
          <span className="font-semibold text-emerald-600">Zero booking fee</span>
        </div>

        <div className="mt-2.5 flex items-baseline justify-between border-t border-indigo-100/80 pt-2.5">
          <span className="text-sm font-bold text-slate-800">Total Payable</span>
          <span className="text-2xl font-black tracking-tight text-slate-900">
            {formatMoney(event.ticket_price * tickets)}
          </span>
        </div>
      </div>


      {error && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600"
        >
          {error}
        </p>
      )}


      <div className="mt-5 flex gap-3">
        <button
          type="button"
          disabled={submitting}
          onClick={onClose}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={submitting || isSoldOut}
          onClick={confirmBooking}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              <span>Confirming...</span>
            </>
          ) : isSoldOut ? (
            <span>Sold Out</span>
          ) : (
            <>
              {ShieldCheckIcon}
              <span>Confirm Booking</span>
            </>
          )}
        </button>
      </div>
    </Modal>
  )
}