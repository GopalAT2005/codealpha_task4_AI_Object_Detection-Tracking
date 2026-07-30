import React, { useCallback, useEffect, useRef, useState } from 'react'
import Webcam from 'react-webcam'
import { toast } from 'react-toastify'
import { FiPlay, FiSquare, FiActivity, FiBox } from 'react-icons/fi'
import { startLiveSession, stopLiveSession, sendLiveFrame } from '../services/api.js'

const CAPTURE_INTERVAL_MS = 600

export default function LiveCamera() {
  const webcamRef = useRef(null)
  const intervalRef = useRef(null)
  const sessionIdRef = useRef(null)
  const busyRef = useRef(false)

  const [running, setRunning] = useState(false)
  const [permissionError, setPermissionError] = useState(null)
  const [outputImage, setOutputImage] = useState(null)
  const [fps, setFps] = useState(0)
  const [totalObjects, setTotalObjects] = useState(0)
  const [summary, setSummary] = useState({})

  const captureAndSend = useCallback(async () => {
    if (busyRef.current || !webcamRef.current || !sessionIdRef.current) return
    const screenshot = webcamRef.current.getScreenshot()
    if (!screenshot) return
    busyRef.current = true
    try {
      const res = await sendLiveFrame(sessionIdRef.current, screenshot)
      setOutputImage(res.data.image)
      setFps(res.data.fps)
      setTotalObjects(res.data.total_objects)
      setSummary(res.data.objects_summary)
    } catch (err) {
      toast.error(err.friendlyMessage || 'Live detection frame failed.')
    } finally {
      busyRef.current = false
    }
  }, [])

  const start = async () => {
    setPermissionError(null)
    try {
      const res = await startLiveSession()
      sessionIdRef.current = res.data.session_id
      setRunning(true)
      intervalRef.current = setInterval(captureAndSend, CAPTURE_INTERVAL_MS)
    } catch (err) {
      toast.error(err.friendlyMessage || 'Could not start live session.')
    }
  }

  const stop = async () => {
    setRunning(false)
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = null
    if (sessionIdRef.current) {
      try {
        await stopLiveSession(sessionIdRef.current)
      } catch (_) { /* non-fatal */ }
      sessionIdRef.current = null
    }
    setOutputImage(null)
    setFps(0)
    setTotalObjects(0)
    setSummary({})
  }

  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [])

  const handleWebcamError = (err) => {
    setPermissionError('Camera permission denied or unavailable. Please allow camera access in your browser settings.')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Live Camera Detection</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Real-time detection and tracking straight from your webcam.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-4">
          <h3 className="font-semibold mb-3 text-slate-500">Live Feed</h3>
          {permissionError ? (
            <div className="h-72 flex items-center justify-center text-center text-red-500 text-sm px-6">{permissionError}</div>
          ) : (
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              onUserMediaError={handleWebcamError}
              className="w-full rounded-xl bg-black max-h-96 object-contain"
            />
          )}
        </div>
        <div className="card p-4">
          <h3 className="font-semibold mb-3 text-slate-500">Detected &amp; Tracked</h3>
          {outputImage ? (
            <img src={outputImage} alt="live detection" className="w-full rounded-xl max-h-96 object-contain bg-black" />
          ) : (
            <div className="h-72 flex items-center justify-center text-slate-400 text-sm">
              {running ? 'Waiting for first processed frame...' : 'Start the camera to begin detection.'}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {!running ? (
          <button className="btn-primary" onClick={start}>
            <FiPlay /> Start Camera
          </button>
        ) : (
          <button className="btn-danger" onClick={stop}>
            <FiSquare /> Stop Camera
          </button>
        )}
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
          <FiActivity className="text-primary-600" /> FPS: <span className="text-slate-800 dark:text-slate-100">{fps}</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
          <FiBox className="text-primary-600" /> Objects: <span className="text-slate-800 dark:text-slate-100">{totalObjects}</span>
        </div>
      </div>

      {Object.keys(summary).length > 0 && (
        <div className="card p-6">
          <h3 className="font-bold text-lg mb-4">Current Frame Summary</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(summary).map(([label, count]) => (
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
