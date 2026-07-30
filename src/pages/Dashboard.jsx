import React, { useEffect, useState } from 'react'
import { FiTarget, FiImage, FiVideo, FiCamera, FiBox, FiActivity } from 'react-icons/fi'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import StatCard from '../components/StatCard.jsx'
import Loader from '../components/Loader.jsx'
import { getStats, getHistory } from '../services/api.js'
import { toast } from 'react-toastify'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [chartData, setChartData] = useState([])
  const [loading, setLoading] = useState(true)
  const [cameraLive] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, historyRes] = await Promise.all([getStats(), getHistory()])
        setStats(statsRes.data)

        const totals = {}
        historyRes.data.forEach((entry) => {
          Object.entries(entry.objects_detected || {}).forEach(([label, count]) => {
            totals[label] = (totals[label] || 0) + count
          })
        })
        setChartData(Object.entries(totals).map(([name, count]) => ({ name, count })).slice(0, 10))
      } catch (err) {
        toast.error(err.friendlyMessage || 'Failed to load dashboard data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <Loader text="Loading dashboard..." />

  const s = stats || { total_detections: 0, images_processed: 0, videos_processed: 0, total_objects: 0 }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Live overview of your detection activity.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
        <StatCard icon={FiTarget} label="Total Detections" value={s.total_detections} accent="primary" />
        <StatCard icon={FiImage} label="Images Processed" value={s.images_processed} accent="cyan" />
        <StatCard icon={FiVideo} label="Videos Processed" value={s.videos_processed} accent="purple" />
        <StatCard icon={FiCamera} label="Live Camera" value={cameraLive ? 'Online' : 'Offline'} accent={cameraLive ? 'green' : 'orange'} pulse={cameraLive} />
        <StatCard icon={FiBox} label="Total Objects" value={s.total_objects} accent="pink" />
        <StatCard icon={FiActivity} label="Avg FPS" value="—" accent="green" />
      </div>

      <div className="card p-6">
        <h2 className="font-bold text-lg mb-4">Most Detected Object Classes</h2>
        {chartData.length === 0 ? (
          <p className="text-slate-400 text-sm py-10 text-center">No detections yet — process an image or video to see stats here.</p>
        ) : (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#2f5cff" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}
