
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import { getErrorMessage } from '../../utils/format'

import {
  LuUpload,
  LuSparkles,
  LuTrash2,
} from 'react-icons/lu'

const UploadIcon = <LuUpload className="h-6 w-6" />
const SparklesIcon = <LuSparkles className="h-3.5 w-3.5" />
const TrashIcon = <LuTrash2 className="h-4 w-4" />

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

function getDefaultValues(event) {
  if (!event) {
    return {
      eventCode: '',
      name: '',
      venue: '',
      category: 'concert',
      dateTime: '',
      ticketPriceRupees: '',
      seatsAvailable: '',
    }
  }

  const localDateTime = new Date(event.date_time)
  const offset = localDateTime.getTimezoneOffset() * 60_000

  return {
    eventCode: event.event_code || '',
    name: event.name || '',
    venue: event.venue || '',
    category: event.category || 'concert',
    dateTime: new Date(localDateTime.getTime() - offset)
      .toISOString()
      .slice(0, 16),
    // Backend stores price in paise; display in Rupees for editing
    ticketPriceRupees: (Number(event.ticket_price) || 0) / 100,
    seatsAvailable: Number(event.seats_available) || 0,
  }
}

const inputBase =
  'mt-1.5 w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4'

const getInputClass = (hasError) =>
  `${inputBase} ${
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10'
      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/10'
  }`

export function EventForm({ event, onSubmit, onCancelEdit }) {
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(event?.image_url ?? null)
  const [isDragging, setIsDragging] = useState(false)
  const [serverError, setServerError] = useState('')

  const imageInputRef = useRef(null)
  const previewObjectUrl = useRef(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: getDefaultValues(event),
    mode: 'onBlur',
  })

  const watchedName = watch('name')
  const watchedCategory = watch('category')
  useEffect(() => {
    reset(getDefaultValues(event))
    setImage(null)
    setImagePreview(event?.image_url ?? null)
    setServerError('')
  }, [event, reset])

  useEffect(() => {
    return () => {
      if (previewObjectUrl.current) {
        URL.revokeObjectURL(previewObjectUrl.current)
      }
    }
  }, [])

  const handleFileSelect = (file) => {
    if (!file) return

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Only JPEG, PNG, or WebP images are allowed.')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error('Image size must be less than 5 MB.')
      return
    }

    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current)
    }

    previewObjectUrl.current = URL.createObjectURL(file)
    setImage(file)
    setImagePreview(previewObjectUrl.current)
  }

  const clearSelectedImage = () => {
    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current)
      previewObjectUrl.current = null
    }
    setImage(null)
    setImagePreview(event?.image_url ?? null)
    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
  }

  const generateEventCode = () => {
    const prefix = (watchedCategory || 'EVT').slice(0, 3).toUpperCase()
    const slug = (watchedName || '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 4)
      .toUpperCase()
    const randomNum = Math.floor(100 + Math.random() * 900)
    const generated = `${prefix}-${slug || 'LIVE'}-${randomNum}`

    setValue('eventCode', generated, { shouldValidate: true })
    toast.info(`Generated code: ${generated}`, { toastId: 'code-gen' })
  }

  const onFormSubmit = async (data) => {
    setServerError('')

    if (!event?.image_url && !image) {
      toast.warning('Please upload an event cover image.')
      return
    }

    try {
      const payload = {
        eventCode: data.eventCode.trim(),
        name: data.name.trim(),
        venue: data.venue.trim(),
        category: data.category,
        dateTime: new Date(data.dateTime).toISOString(),
        ticketPrice: Math.round(Number(data.ticketPriceRupees) * 100),
        seatsAvailable: Number(data.seatsAvailable),
      }

      await onSubmit(payload, image)

      if (!event) {
        clearSelectedImage()
        reset(getDefaultValues(null))
        setImagePreview(null)
      }
    } catch (err) {
      const msg = getErrorMessage(err)
      setServerError(msg)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      noValidate
      className="px-4 pb-5 pt-3"
    >
      <div className="space-y-4">

        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Event Code
            </label>
            <button
              type="button"
              onClick={generateEventCode}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 transition hover:text-indigo-700"
            >
              {SparklesIcon}
              <span>Auto-generate</span>
            </button>
          </div>
          <input
            type="text"
            placeholder="e.g. CON-ARJ-402"
            {...register('eventCode', {
              required: 'Event code is required',
              minLength: { value: 3, message: 'Minimum 3 characters required' },
            })}
            className={`${getInputClass(errors.eventCode)} font-mono uppercase`}
          />
          {errors.eventCode && (
            <p className="mt-1 text-xs font-semibold text-rose-600">
              {errors.eventCode.message}
            </p>
          )}
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Event Name
          </label>
          <input
            type="text"
            placeholder="e.g. Arijit Singh Live in Concert"
            {...register('name', {
              required: 'Event name is required',
              minLength: { value: 3, message: 'Name must be at least 3 characters' },
            })}
            className={getInputClass(errors.name)}
          />
          {errors.name && (
            <p className="mt-1 text-xs font-semibold text-rose-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
            Venue
          </label>
          <input
            type="text"
            placeholder="e.g. Jawaharlal Nehru Stadium, Delhi"
            {...register('venue', {
              required: 'Venue is required',
            })}
            className={getInputClass(errors.venue)}
          />
          {errors.venue && (
            <p className="mt-1 text-xs font-semibold text-rose-600">
              {errors.venue.message}
            </p>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Category
            </label>
            <select
              {...register('category', { required: true })}
              className={getInputClass(errors.category)}
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Date & Time
            </label>
            <input
              type="datetime-local"
              {...register('dateTime', {
                required: 'Date & time is required',
              })}
              className={getInputClass(errors.dateTime)}
            />
            {errors.dateTime && (
              <p className="mt-1 text-xs font-semibold text-rose-600">
                {errors.dateTime.message}
              </p>
            )}
          </div>
        </div>

<div className="grid gap-3 sm:grid-cols-2">
  <div>
    <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
      Ticket Price (₹)
    </label>

    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-bold text-slate-400">
        ₹
      </span>

      <input
        type="number"
        min="0"
        step="1"
        placeholder="Enter ticket price"
        {...register('ticketPriceRupees', {
          required: 'Price is required',
          min: { value: 0, message: 'Price cannot be negative' },
        })}
        className={`${getInputClass(errors.ticketPriceRupees)} pl-8 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
      />
    </div>

    {errors.ticketPriceRupees && (
      <p className="mt-1 text-xs font-semibold text-rose-600">
        {errors.ticketPriceRupees.message}
      </p>
    )}
  </div>

  <div>
    <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
      Available Seats
    </label>

    <input
      type="number"
      min="1"
      step="1"
      placeholder="Enter available seats"
      {...register('seatsAvailable', {
        required: 'Seats count is required',
        min: { value: 1, message: 'At least 1 seat is required' },
        validate: (v) =>
          Number.isInteger(Number(v)) || 'Must be a whole number',
      })}
      className={`${getInputClass(errors.seatsAvailable)} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
    />

    {errors.seatsAvailable && (
      <p className="mt-1 text-xs font-semibold text-rose-600">
        {errors.seatsAvailable.message}
      </p>
    )}
  </div>
</div>
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Cover Banner {event?.image_url ? '(Optional)' : '(Required)'}
            </label>
            {image && (
              <button
                type="button"
                onClick={clearSelectedImage}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
              >
                {TrashIcon}
                <span>Remove</span>
              </button>
            )}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setIsDragging(false)
              const droppedFile = e.dataTransfer.files?.[0]
              handleFileSelect(droppedFile)
            }}
            onClick={() => imageInputRef.current?.click()}
            className={`mt-1.5 cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed transition ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50/70'
                : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-slate-100/70'
            }`}
          >
            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
              className="hidden"
            />

            {imagePreview ? (
              <div className="group relative">
                <img
                  src={imagePreview}
                  alt="Event banner preview"
                  className="h-40 w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50 opacity-0 transition group-hover:opacity-100">
                  <span className="rounded-xl bg-white/90 px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow">
                    Click or drop to replace image
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center px-4 py-6 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                  {UploadIcon}
                </span>
                <p className="mt-2.5 text-xs font-bold text-slate-700">
                  Click to upload or drag & drop
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  JPEG, PNG, or WebP (Max 5 MB)
                </p>
              </div>
            )}
          </div>
        </div>
        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
          >
            {serverError}
          </div>
        )}
        <div className="pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                <span>{event ? 'Saving changes...' : 'Creating event...'}</span>
              </>
            ) : (
              <span>{event ? 'Save changes' : 'Create event'}</span>
            )}
          </button>

          {event && (
            <button
              type="button"
              onClick={onCancelEdit}
              disabled={isSubmitting}
              className="mt-2.5 w-full rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              Cancel editing
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
