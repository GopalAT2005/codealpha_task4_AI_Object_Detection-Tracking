import React from 'react'
import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-100 dark:border-slate-800 py-8 px-4 md:px-8 text-sm text-slate-500 dark:text-slate-400">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <p>© {new Date().getFullYear()} VisionTrack AI — Detect. Track. Analyze.</p>
        <div className="flex items-center gap-4">
          <a href="#" className="hover:text-primary-600 transition-colors"><FiGithub size={18} /></a>
          <a href="#" className="hover:text-primary-600 transition-colors"><FiLinkedin size={18} /></a>
          <a href="#" className="hover:text-primary-600 transition-colors"><FiMail size={18} /></a>
        </div>
      </div>
    </footer>
  )
}
