import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { FiMail, FiUser, FiMessageSquare, FiSend } from 'react-icons/fi'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all fields.')
      return
    }
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      toast.success('Thanks! Your message has been noted (demo only — no backend email service configured).')
      setForm({ name: '', email: '', message: '' })
    }, 800)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="page-title">Contact</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Questions or feedback about this project? Reach out below.</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-8 space-y-5">
        <div>
          <label className="text-sm font-semibold mb-1.5 block">Name</label>
          <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus-within:ring-2 ring-primary-400">
            <FiUser className="text-slate-400" />
            <input name="name" value={form.name} onChange={handleChange} className="bg-transparent outline-none w-full" placeholder="Your name" />
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold mb-1.5 block">Email</label>
          <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus-within:ring-2 ring-primary-400">
            <FiMail className="text-slate-400" />
            <input type="email" name="email" value={form.email} onChange={handleChange} className="bg-transparent outline-none w-full" placeholder="you@example.com" />
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold mb-1.5 block">Message</label>
          <div className="flex items-start gap-2 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 focus-within:ring-2 ring-primary-400">
            <FiMessageSquare className="text-slate-400 mt-1" />
            <textarea name="message" value={form.message} onChange={handleChange} rows={5} className="bg-transparent outline-none w-full resize-none" placeholder="How can we help?" />
          </div>
        </div>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Sending...' : <>Send Message <FiSend /></>}
        </button>
      </form>
    </div>
  )
}
