import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { FiDownload, FiTrash2, FiFileText, FiVideo, FiImage } from 'react-icons/fi'
import Loader from '../components/Loader.jsx'
import { getHistory, deleteHistory, downloadUrl } from '../services/api.js'

export default function History() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await getHistory()
      setEntries(res.data)
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load history.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    try {
      await deleteHistory(id)
      setEntries((prev) => prev.filter((e) => e.id !== id))
      toast.success('Entry deleted.')
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to delete entry.')
    }
  }

  if (loading) return <Loader text="Loading detection history..." />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Detection History</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Every processed image and video, in one place.</p>
      </div>

      {entries.length === 0 ? (
        <div className="card p-12 text-center text-slate-400">
          <FiFileText size={40} className="mx-auto mb-3" />
          No history yet. Process an image or video to see it here.
        </div>
      ) : (
        <div className="grid gap-4">
          {entries.map((entry) => (
            <div key={entry.id} className="card p-5 flex flex-col md:flex-row md:items-center gap-4 justify-between animate-fadeInUp">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center shrink-0">
                  {entry.file_type === 'video' ? <FiVideo className="text-primary-600" /> : <FiImage className="text-primary-600" />}
                </div>
                <div>
                  <p className="font-semibold">{entry.filename}</p>
                  <p className="text-xs text-slate-400 mt-1">{entry.date} at {entry.time} · {entry.total_count} object(s)</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {Object.entries(entry.objects_detected).slice(0, 6).map(([label, count]) => (
                      <span key={label} className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300">
                        {label} × {count}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a className="btn-secondary" href={downloadUrl(entry.output_filename)} download>
                  <FiDownload /> Download
                </a>
                <button className="btn-danger" onClick={() => handleDelete(entry.id)}>
                  <FiTrash2 /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
