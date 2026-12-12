
import { useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '../../utils/format'

const emptyForm = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: 0,
  seatsAvailable: 0,
}

function getInitialForm(event) {
  if (!event) return emptyForm

  const localDateTime = new Date(event.date_time)
  const offset = localDateTime.getTimezoneOffset() * 60_000

  return {
    eventCode: event.event_code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: new Date(localDateTime.getTime() - offset)
      .toISOString()
      .slice(0, 16),
    ticketPrice: event.ticket_price,
    seatsAvailable: event.seats_available,
  }
}

export function EventForm({ event, onSubmit, onCancelEdit }) {
  const [form, setForm] = useState(() => getInitialForm(event))
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(
    event?.image_url ?? null
  )
  const [error, setError] = useState('')

  const imageInput = useRef(null)
  const previewObjectUrl = useRef(null)

  useEffect(() => {
    return () => {
      if (previewObjectUrl.current) {
        URL.revokeObjectURL(previewObjectUrl.current)
      }
    }
  }, [])

  const submit = async (formEvent) => {
    formEvent.preventDefault()
    setError('')

    try {
      await onSubmit(
        {
          ...form,
          dateTime: new Date(form.dateTime).toISOString(),
        },
        image
      )

      if (!event) {
        if (previewObjectUrl.current) {
          URL.revokeObjectURL(previewObjectUrl.current)
        }

        previewObjectUrl.current = null
        setForm(emptyForm)
        setImage(null)
        setImagePreview(null)

        if (imageInput.current) {
          imageInput.current.value = ''
        }
      }
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    }
  }

  const selectImage = (file) => {
    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current)
    }

    previewObjectUrl.current = null
    setImage(file)

    if (file) {
      previewObjectUrl.current = URL.createObjectURL(file)
      setImagePreview(previewObjectUrl.current)
    } else {
      setImagePreview(event?.image_url ?? null)
    }
  }

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  return (
    <form
      onSubmit={submit}
      className="h-fit rounded-2xl border border-slate-200 bg-white p-5"
    >
      <h2 className="mb-4 text-lg font-black">
        {event ? 'Update event' : 'Add event'}
      </h2>

      <div className="grid gap-3">
        <input
          required
          placeholder="Event code"
          value={form.eventCode}
          onChange={(e) => updateField('eventCode', e.target.value)}
          className="form-input"
        />

        <input
          required
          placeholder="Event name"
          value={form.name}
          onChange={(e) => updateField('name', e.target.value)}
          className="form-input"
        />

        <input
          required
          placeholder="Venue"
          value={form.venue}
          onChange={(e) => updateField('venue', e.target.value)}
          className="form-input"
        />

        <label className="text-sm font-bold text-slate-600">
          Event image {event?.image_url ? '(optional replacement)' : '(required)'}

          <input
            ref={imageInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required={!event?.image_url}
            onChange={(e) => selectImage(e.target.files?.[0] ?? null)}
            className="form-input mt-1 text-sm"
          />
        </label>

        <p className="text-xs text-slate-500">
          JPEG, PNG, or WebP; up to 5 MB.
        </p>

        {imagePreview && (
          <img
            src={imagePreview}
            alt="Event image preview"
            className="h-40 w-full rounded-xl object-cover"
          />
        )}

        <select
          value={form.category}
          onChange={(e) => updateField('category', e.target.value)}
          className="form-input"
        >
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>

        <input
          required
          type="datetime-local"
          value={form.dateTime}
          onChange={(e) => updateField('dateTime', e.target.value)}
          className="form-input"
        />

        <label className="text-sm font-bold text-slate-600">
          Ticket price (₹)

          <input
            required
            type="number"
            min={0}
            step="0.01"
            value={form.ticketPrice / 100}
            onChange={(e) =>
              updateField(
                'ticketPrice',
                Math.round(Number(e.target.value) * 100)
              )
            }
            className="form-input mt-1"
          />
        </label>

        <input
          required
          type="number"
          min={0}
          placeholder="Seats"
          value={form.seatsAvailable}
          onChange={(e) =>
            updateField('seatsAvailable', Number(e.target.value))
          }
          className="form-input"
        />

        {error && (
          <p role="alert" className="text-sm font-bold text-red-600">
            {error}
          </p>
        )}

        <button className="rounded-xl bg-indigo-600 py-3 font-bold text-white">
          {event ? 'Save changes' : 'Create event'}
        </button>

        {event && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-sm font-bold text-slate-500"
          >
            Cancel editing
          </button>
        )}
      </div>
    </form>
  )
}
