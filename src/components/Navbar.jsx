import React from 'react'
import { FiMenu, FiSun, FiMoon } from 'react-icons/fi'
import { useTheme } from './ThemeContext.jsx'

export default function Navbar({ onMenuClick }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <header className="sticky top-0 z-20 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-100 dark:border-slate-800 flex items-center justify-between px-4 md:px-8">
      <div className="flex items-center gap-3">
        <button className="lg:hidden text-slate-600 dark:text-slate-300" onClick={onMenuClick}>
          <FiMenu size={22} />
        </button>
        <span className="font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline">
          Gopal| AI Object Detection & Tracking.
        </span>
      </div>
      <button
        onClick={toggleTheme}
        className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-yellow-300 transition-colors duration-200"
        aria-label="Toggle theme"
      >
        {theme === 'dark' ? <FiSun size={18} /> : <FiMoon size={18} />}
      </button>
    </header>
  )
}
