
export function AppHeader({
  user,
  page,
  onNavigate,
  onOpenAuth,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <button
          onClick={() => onNavigate('events')}
          className="flex items-center gap-2 text-xl font-black tracking-tight"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-lg text-white">
            T
          </span>

          {user?.role === 'admin' ? 'Ticketly Admin' : 'Ticketly'}
        </button>

        {user ? (
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-1 sm:gap-3"
          >
            {user.role === 'admin' ? (
              <>
                <button
                  onClick={() => onNavigate('admin')}
                  className={page === 'admin' ? 'nav-active' : 'nav-link'}
                >
                  Manage events
                </button>

                <button
                  onClick={() => onNavigate('events')}
                  className={page === 'events' ? 'nav-active' : 'nav-link'}
                >
                  Storefront
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('events')}
                  className={page === 'events' ? 'nav-active' : 'nav-link'}
                >
                  Events
                </button>

                <button
                  onClick={() => onNavigate('bookings')}
                  className={page === 'bookings' ? 'nav-active' : 'nav-link'}
                >
                  My Bookings
                </button>
              </>
            )}

            <button
              onClick={onLogout}
              className="ml-1 rounded-full bg-slate-100 px-3 py-2 text-sm font-bold"
            >
              {user.name}
            </button>
          </nav>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => onOpenAuth('login')}
              className="nav-link"
            >
              Log in
            </button>

            <button
              onClick={() => onOpenAuth('register')}
              className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-bold text-white"
            >
              Sign up
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
