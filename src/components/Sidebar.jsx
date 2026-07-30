import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  FiHome, FiGrid, FiImage, FiVideo, FiCamera, FiClock, FiInfo, FiMail, FiX, FiCpu,
} from 'react-icons/fi'

const links = [
  { to: '/', label: 'Home', icon: FiHome },
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/image-detection', label: 'Image Detection', icon: FiImage },
  { to: '/video-detection', label: 'Video Detection', icon: FiVideo },
  { to: '/live-camera', label: 'Live Camera', icon: FiCamera },
  { to: '/history', label: 'Detection History', icon: FiClock },
  { to: '/about', label: 'About', icon: FiInfo },
  { to: '/contact', label: 'Contact', icon: FiMail },
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed z-40 lg:static top-0 left-0 h-full w-72 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 transform transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-6 h-16 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 font-extrabold text-lg text-primary-600">
            <FiCpu className="text-2xl" />
            <span>VisionTrack AI</span>
          </div>
          <button className="lg:hidden text-slate-500" onClick={onClose}>
            <FiX size={22} />
          </button>
        </div>
        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100%-4rem)]">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors duration-200 ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-glow'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  )
}
