import React, { useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { FiDownload, FiRefreshCw } from 'react-icons/fi'
import DropZone from '../components/DropZone.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import { detectVideo, downloadUrl } from '../services/api.js'

const ALLOWED = ['video/mp4', 'video/avi', 'video/x-msvideo']

export default function VideoDetection() {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [progress, setProgress] = useState(0)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const videoRef = useRef(null)

  const handleFile = (f) => {
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['mp4', 'avi'].includes(ext)) {
      toast.error('Invalid file type. Please upload an MP4 or AVI video.')
      return
    }
    if (f.size === 0) {
      toast.error('The selected file is empty.')
      return
    }
    setFile(f)
    setResult(null)
    setProgress(0)
    setPreviewUrl(URL.createObjectURL(f))
  }

  const runDetection = async () => {
    if (!file) {
      toast.warn('Please choose a video first.')
      return
    }
    setLoading(true)
    setProgress(5)
    try {
      const res = await detectVideo(file, (evt) => {
        if (evt.total) {
          // Upload progress only accounts for the first half; processing is server-side.
          const pct = Math.round((evt.loaded * 50) / evt.total)
          setProgress(Math.max(5, pct))
        }
      })
      setProgress(100)
      setResult(res.data)
      toast.success(`Processed ${res.data.frames_processed} frames — ${res.data.total_unique_objects} unique object(s) tracked.`)
    } catch (err) {
      toast.error(err.friendlyMessage || 'Video processing failed.')
      setProgress(0)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setFile(null)
    setPreviewUrl(null)
    setResult(null)
    setProgress(0)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Video Object Detection &amp; Tracking</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Upload an MP4 or AVI file — every object is detected and tracked with a persistent ID across frames.
        </p>
      </div>

      {!previewUrl && (
        <DropZone accept=".mp4,.avi" label="Upload a video" hint="MP4 or AVI, up to 200MB" onFile={handleFile} />
      )}

      {previewUrl && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-4">
            <h3 className="font-semibold mb-3 text-slate-500">Original</h3>
            <video ref={videoRef} src={previewUrl} controls className="w-full rounded-xl max-h-96 bg-black" />
          </div>
          <div className="card p-4">
            <h3 className="font-semibold mb-3 text-slate-500">Processed (tracked)</h3>
            {result ? (
              <video src={downloadUrl(result.download_url.split('/').pop())} controls className="w-full rounded-xl max-h-96 bg-black" />
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-400 text-sm">Run detection to generate the tracked video.</div>
            )}
          </div>
        </div>
      )}

      {previewUrl && (
        <div className="space-y-3">
          {(loading || progress > 0) && (
            <div>
              <ProgressBar value={progress} />
              <p className="text-xs text-slate-400 mt-1">
                {loading ? 'Uploading & processing frame-by-frame on the server...' : progress === 100 ? 'Done' : ''}
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <button className="btn-primary" onClick={runDetection} disabled={loading}>
              {loading ? 'Processing...' : 'Run Detection & Tracking'}
            </button>
            <button className="btn-secondary" onClick={reset}>
              <FiRefreshCw /> Reset
            </button>
            {result && (
              <a className="btn-secondary" href={downloadUrl(result.download_url.split('/').pop())} download>
                <FiDownload /> Download Processed Video
              </a>
            )}
          </div>
        </div>
      )}

      {result && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Summary</h3>
            <span className="px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 font-semibold text-sm">
              {result.total_unique_objects} unique object(s)
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(result.objects_summary).map(([label, count]) => (
              <div key={label} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3">
                <span className="capitalize font-medium">{label}</span>
                <span className="font-bold text-primary-600">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
