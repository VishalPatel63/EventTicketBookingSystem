

import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import logo from "../../assets/logo.png"
import { LuLogIn, LuSparkles } from 'react-icons/lu'
import {
  LuTicket,
  LuCompass,
  LuBookmark,
  LuLayoutDashboard,
  LuStore,
  LuChevronDown,
  LuLogOut,
  LuMenu,
  LuX,
} from 'react-icons/lu'

const TicketLogoIcon = <LuTicket className="h-5 w-5" />
const BookmarkTicketIcon = <LuBookmark className="h-4 w-4" />
const LayoutDashboardIcon = <LuLayoutDashboard className="h-4 w-4" />
const StoreIcon = <LuStore className="h-4 w-4" />
const ChevronDownIcon = <LuChevronDown className="h-4 w-4" />
const LogOutIcon = <LuLogOut className="h-4 w-4" />
const MenuIcon = <LuMenu className="h-5 w-5" />
const XIcon = <LuX className="h-5 w-5" />
const CompassIcon = <LuCompass className="h-4 w-4" />

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function AppHeader({
  user,
  page,
  onNavigate,
  onOpenAuth,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const dropdownRef = useRef(null)

  const isAdmin = user?.role === 'admin'


  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setMobileNavOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const navItems = isAdmin
    ? [
        { id: 'admin', label: 'Manage events', icon: LayoutDashboardIcon },
        { id: 'events', label: 'Storefront', icon: StoreIcon },
      ]
    : [
        { id: 'events', label: 'Events', icon: CompassIcon },
        { id: 'bookings', label: 'My Bookings', icon: BookmarkTicketIcon },
      ]

  const handleNavigateClick = (targetPage) => {
    onNavigate?.(targetPage)
    setMenuOpen(false)
    setMobileNavOpen(false)
  }

  const handleLogoutClick = () => {
    setMenuOpen(false)
    setMobileNavOpen(false)
    onLogout?.()
    toast.info('Signed out successfully', { toastId: 'logout-toast' })
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNavigateClick(isAdmin ? 'admin' : 'events')}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
       <img
  src={logo}
  alt="Ticketly"
  className="h-12 w-auto object-contain"
/>

        </button>


        {user ? (
          <div className="flex items-center gap-2 sm:gap-3">
        
            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1 md:flex"
            >
              {navItems.map((item) => {
                const active = page === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigateClick(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/60'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span className={active ? 'text-indigo-600' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </nav>


            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white py-1.5 pl-1.5 pr-3 text-sm font-bold text-slate-800 shadow-sm transition hover:border-indigo-200 hover:bg-slate-50 active:scale-[0.99]"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-extrabold text-white">
                  {getInitials(user.name)}
                </span>

                <span className="hidden max-w-[120px] truncate text-xs font-bold text-slate-800 sm:block">
                  {user.name}
                </span>

                <span
                  className={`text-slate-400 transition-transform duration-200 ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                >
                  {ChevronDownIcon}
                </span>
              </button>


              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2.5 w-64 origin-top-right overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-950/10"
                >

                  <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-extrabold text-slate-900">
                        {user.name}
                      </p>
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                        {isAdmin ? 'Admin' : 'Member'}
                      </span>
                    </div>
                    {user.email && (
                      <p className="mt-0.5 truncate text-xs font-medium text-slate-500">
                        {user.email}
                      </p>
                    )}
                  </div>

  
                  <div className="p-1.5">
                    {navItems.map((item) => {
                      const active = page === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavigateClick(item.id)}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                            active
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </button>
                      )
                    })}
                  </div>


                  <div className="border-t border-slate-100 p-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogoutClick}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                    >
                      {LogOutIcon}
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>


            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 md:hidden"
            >
              {mobileNavOpen ? XIcon : MenuIcon}
            </button>
          </div>
        ) : (

<div className="flex items-center gap-2.5 sm:gap-3">
  <button
    type="button"
    onClick={() => onOpenAuth?.('login')}
    className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700 active:translate-y-0 sm:px-5 sm:text-sm"
  >
    <LuLogIn className="h-4 w-4 text-slate-400 transition-colors group-hover:text-indigo-600" />
    <span>Log in</span>
  </button>

         <button
           type="button"
           onClick={() => onOpenAuth?.('register')}
           className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 ring-1 ring-white/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/35 active:translate-y-0 sm:px-5 sm:text-sm"
            >
           <LuSparkles className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
           <span>Sign up</span>
          </button>
           </div>
        )}
      </div>


      {user && mobileNavOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200/80 bg-white px-4 py-3 md:hidden"
        >
          <div className="space-y-1">
            {navItems.map((item) => {
              const active = page === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateClick(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>
        </nav>
      )}
    </header>
  )
}