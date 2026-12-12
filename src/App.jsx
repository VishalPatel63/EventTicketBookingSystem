import { useCallback, useEffect, useState } from 'react'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthModal } from './components/auth/AuthModal'
import { BookingModal } from './components/events/BookingModal'
import { AppHeader } from './components/layout/AppHeader'
import { AdminPage } from './pages/AdminPage'
import { BookingsPage } from './pages/BookingsPage'
import { EventsPage } from './pages/EventsPage'
import { apiRequest } from './services/api'
import { getErrorMessage } from './utils/format'

function getStoredUser() {
  try {
    const user = localStorage.getItem('ticketly_user')
    return user ? JSON.parse(user) : null
  } catch {
    localStorage.removeItem('ticketly_user')
    localStorage.removeItem('ticketly_token')
    return null
  }
}

function getInitialPage() {
  return getStoredUser()?.role === 'admin' ? 'admin' : 'events'
}

const emptyFilters = {
  search: '',
  category: '',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
}

function App() {
  const [user, setUser] = useState(getStoredUser)
  const [events, setEvents] = useState([])
  const [bookings, setBookings] = useState([])
  const [page, setPage] = useState(getInitialPage)
  const [authMode, setAuthMode] = useState(null)
  const [filters, setFilters] = useState(emptyFilters)
  const [bookingEvent, setBookingEvent] = useState(null)
  const [pendingBookingEvent, setPendingBookingEvent] = useState(null)

  const notify = useCallback((message, type = 'info') => {
    if (!message) return
    if (type === 'error') {
      toast.error(message)
    } else if (type === 'success') {
      toast.success(message)
    } else {
      toast.info(message)
    }
  }, [])

  const loadEvents = useCallback(async (eventFilters = emptyFilters) => {
    const params = new URLSearchParams()

    if (eventFilters.search) params.set('search', eventFilters.search)
    if (eventFilters.category) params.set('category', eventFilters.category)

    if (eventFilters.from) {
      params.set(
        'from',
        new Date(`${eventFilters.from}T00:00:00`).toISOString()
      )
    }

    if (eventFilters.to) {
      params.set(
        'to',
        new Date(`${eventFilters.to}T23:59:59.999`).toISOString()
      )
    }

    if (eventFilters.minPrice) {
      params.set('minPrice', String(Number(eventFilters.minPrice) * 100))
    }

    if (eventFilters.maxPrice) {
      params.set('maxPrice', String(Number(eventFilters.maxPrice) * 100))
    }

    const path = params.size
      ? `/api/events/search?${params}`
      : '/api/events'

    try {
      setEvents(await apiRequest(path))
    } catch (error) {
      toast.error(getErrorMessage(error), { toastId: 'load-events-error' })
    }
  }, [])

  const loadAdminEvents = useCallback(async () => {
    try {
      setEvents(await apiRequest('/api/events/admin'))
    } catch (error) {
      toast.error(getErrorMessage(error), { toastId: 'load-admin-events-error' })
    }
  }, [])

  const loadBookings = useCallback(async () => {
    try {
      setBookings(await apiRequest('/api/bookings/me'))
    } catch (error) {
      toast.error(getErrorMessage(error), { toastId: 'load-bookings-error' })
    }
  }, [])


  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (user?.role === 'admin') {
        void loadAdminEvents()
      } else {
        void loadEvents(emptyFilters)
      }
    }, 0)

    return () => window.clearTimeout(timer)
  }, [user, loadAdminEvents, loadEvents])

  
  const handleBookRequest = (event) => {
    if (!user) {
      setPendingBookingEvent(event)
      setAuthMode('login')
      return
    }
    setBookingEvent(event)
  }

  const signIn = async (values) => {
    const path = authMode === 'register'
      ? '/api/auth/register'
      : '/api/auth/login'

    const response = await apiRequest(path, {
      method: 'POST',
      body: JSON.stringify(values),
    })

    localStorage.setItem('ticketly_token', response.token)
    localStorage.setItem('ticketly_user', JSON.stringify(response.user))

    setUser(response.user)
    setAuthMode(null)

    toast.success(
      authMode === 'register'
        ? `Account created! Welcome, ${response.user.name}`
        : `Welcome back, ${response.user.name}!`
    )

    const isAdmin = response.user.role === 'admin'
    const destination = isAdmin ? 'admin' : 'events'

    setPage(destination)
    setFilters(emptyFilters)

    if (isAdmin) {
      setPendingBookingEvent(null)
      void loadAdminEvents()
    } else {
      void loadEvents(emptyFilters)

      if (pendingBookingEvent) {
        setBookingEvent(pendingBookingEvent)
        setPendingBookingEvent(null)
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('ticketly_token')
    localStorage.removeItem('ticketly_user')

    setUser(null)
    setBookings([])
    setBookingEvent(null)
    setPendingBookingEvent(null)
    setFilters(emptyFilters)
    setPage('events')

    void loadEvents(emptyFilters)
  }

  const bookTickets = async (tickets) => {
    if (!bookingEvent) return

    await apiRequest(`/api/events/${bookingEvent.id}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    })

    setBookingEvent(null)
    toast.success('Tickets booked successfully!')

    await loadEvents(filters)
  }

  const cancelBooking = async (id) => {
    try {
      await apiRequest(`/api/bookings/${id}/cancel`, {
        method: 'POST',
      })

      toast.info('Booking cancelled & seats restored')

      await Promise.all([
        loadBookings(),
        loadEvents(filters),
      ])
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const changeCategory = (nextCategory) => {
    const nextFilters = {
      ...filters,
      category: nextCategory,
    }

    setFilters(nextFilters)
    void loadEvents(nextFilters)
  }

  const navigate = (nextPage) => {
    setPage(nextPage)

    if (nextPage === 'bookings' && user) {
      void loadBookings()
    }

    if (nextPage === 'admin' && user?.role === 'admin') {
      void loadAdminEvents()
    }

    if (nextPage === 'events') {
      void loadEvents(filters)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <ToastContainer
        position="bottom-right"
        autoClose={2800}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="dark"
      />

      <AppHeader
        user={user}
        page={page}
        onNavigate={navigate}
        onOpenAuth={(mode) => {
          setPendingBookingEvent(null)
          setAuthMode(mode)
        }}
        onLogout={logout}
      />

      {page === 'events' && (
        <EventsPage
          user={user}
          events={events}
          filters={filters}
          onFiltersChange={setFilters}
          onSearch={() => void loadEvents(filters)}
          onCategoryChange={changeCategory}
          onSignIn={() => setAuthMode('login')}
          onBook={handleBookRequest}
        />
      )}

      {page === 'bookings' && user && (
        <BookingsPage
          bookings={bookings}
          onCancel={cancelBooking}
        />
      )}

      {page === 'admin' && user?.role === 'admin' && (
        <AdminPage
          events={events}
          onEventsChanged={loadAdminEvents}
          onNotify={notify}
        />
      )}

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => {
            setAuthMode(null)
            setPendingBookingEvent(null)
          }}
          onModeChange={setAuthMode}
          onSubmit={signIn}
        />
      )}

      {bookingEvent && (
        <BookingModal
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onConfirm={bookTickets}
        />
      )}
    </div>
  )
}

export default App