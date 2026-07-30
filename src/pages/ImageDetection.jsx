import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { FiDownload, FiRefreshCw } from 'react-icons/fi'
import DropZone from '../components/DropZone.jsx'
import Loader from '../components/Loader.jsx'
import { detectImage, downloadUrl } from '../services/api.js'

const ALLOWED = ['image/jpeg', 'image/png']

export default function ImageDetection() {
  const [preview, setPreview] = useState(null)
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleFile = (f) => {
    if (!ALLOWED.includes(f.type)) {
      toast.error('Invalid file type. Please upload a JPG or PNG image.')
      return
    }
    if (f.size === 0) {
      toast.error('The selected file is empty.')
      return
    }
    setFile(f)
    setResult(null)
    setPreview(URL.createObjectURL(f))
  }

  const runDetection = async () => {
    if (!file) {
      toast.warn('Please choose an image first.')
      return
    }
    setLoading(true)
    try {
      const res = await detectImage(file)
      setResult(res.data)
      toast.success(`Detected ${res.data.total_objects} object(s).`)
    } catch (err) {
      toast.error(err.friendlyMessage || 'Detection failed.')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setFile(null)
    setPreview(null)
    setResult(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Image Object Detection</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Upload a JPG or PNG image to detect objects with YOLOv8.</p>
      </div>

      {!preview && (
        <DropZone accept=".jpg,.jpeg,.png" label="Upload an image" hint="JPG or PNG, up to 15MB" onFile={handleFile} />
      )}

      {preview && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-4">
            <h3 className="font-semibold mb-3 text-slate-500">Original</h3>
            <img src={preview} alt="preview" className="w-full rounded-xl object-contain max-h-96 bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="card p-4">
            <h3 className="font-semibold mb-3 text-slate-500">Detected</h3>
            {loading ? (
              <Loader text="Running YOLOv8 detection..." />
            ) : result ? (
              <img src={result.output_image} alt="result" className="w-full rounded-xl object-contain max-h-96 bg-slate-100 dark:bg-slate-800" />
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-400 text-sm">Run detection to see results here.</div>
            )}
          </div>
        </div>
      )}

      {preview && (
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary" onClick={runDetection} disabled={loading}>
            {loading ? 'Detecting...' : 'Run Detection'}
          </button>
          <button className="btn-secondary" onClick={reset}>
            <FiRefreshCw /> Reset
          </button>
          {result && (
            <a className="btn-secondary" href={downloadUrl(result.download_url.split('/').pop())} download>
              <FiDownload /> Download Result
            </a>
          )}
        </div>
      )}

      {result && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Summary</h3>
            <span className="px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 font-semibold text-sm">
              {result.total_objects} object(s)
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
            {Object.entries(result.objects_summary).map(([label, count]) => (
              <div key={label} className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-3">
                <span className="capitalize font-medium">{label}</span>
                <span className="font-bold text-primary-600">{count}</span>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-2 pr-4">Label</th>
                  <th className="py-2 pr-4">Confidence</th>
                  <th className="py-2">Bounding Box</th>
                </tr>
              </thead>
              <tbody>
                {result.detections.map((d, idx) => (
                  <tr key={idx} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="py-2 pr-4 capitalize font-medium">{d.label}</td>
                    <td className="py-2 pr-4">{(d.confidence * 100).toFixed(1)}%</td>
                    <td className="py-2 text-slate-400">
                      [{d.bbox.map((v) => v.toFixed(0)).join(', ')}]
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
