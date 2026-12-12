
import { useState } from 'react'
import { formatMoney } from '../../utils/format'
import { Modal } from '../common/Modal'

export function BookingModal({ event, onClose, onConfirm }) {
  const [tickets, setTickets] = useState(1)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const confirmBooking = async () => {
    if (
      !Number.isInteger(tickets) ||
      tickets < 1 ||
      tickets > event.seats_available
    ) {
      setError(`Choose between 1 and ${event.seats_available} tickets.`)
      return
    }

    setError('')
    setSubmitting(true)

    try {
      await onConfirm(tickets)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Unable to complete booking.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      <p className="text-sm text-slate-500">
        {event.venue} · {new Date(event.date_time).toLocaleString('en-IN')}
      </p>

      <label className="mt-5 block text-sm font-bold">
        Number of tickets

        <input
          type="number"
          min={1}
          max={event.seats_available}
          value={tickets}
          onChange={(inputEvent) =>
            setTickets(Number(inputEvent.target.value))
          }
          className="form-input mt-2"
        />
      </label>

      <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-100 p-4">
        <span className="text-sm font-bold">Total</span>

        <span className="text-xl font-black">
          {formatMoney(event.ticket_price * tickets)}
        </span>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm font-bold text-red-600">
          {error}
        </p>
      )}

      <button
        disabled={submitting}
        onClick={confirmBooking}
        className="mt-5 w-full rounded-xl bg-indigo-600 py-3 font-bold text-white disabled:opacity-50"
      >
        {submitting ? 'Booking…' : 'Confirm booking'}
      </button>
    </Modal>
  )
}
