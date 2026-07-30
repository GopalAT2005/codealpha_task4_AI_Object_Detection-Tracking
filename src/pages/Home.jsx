import React from 'react'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiImage, FiVideo, FiCamera, FiZap, FiShield, FiCpu } from 'react-icons/fi'

const features = [
  { icon: FiImage, title: 'Image Detection', desc: 'Upload a photo and instantly detect and label every object with confidence scores.' },
  { icon: FiVideo, title: 'Video Tracking', desc: 'Process videos frame-by-frame with persistent tracking IDs for every moving object.' },
  { icon: FiCamera, title: 'Live Camera', desc: 'Real-time webcam detection and tracking streamed straight from your browser.' },
  { icon: FiZap, title: 'YOLOv8 Powered', desc: 'State-of-the-art Ultralytics YOLOv8 models for fast, accurate detection.' },
  { icon: FiCpu, title: 'ByteTrack Tracking', desc: 'Robust multi-object tracking with automatic Deep-SORT-style fallback.' },
  { icon: FiShield, title: 'Secure Uploads', desc: 'Strict file-type and size validation keeps every upload safe.' },
]

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 via-primary-600 to-accent-500 text-white p-10 md:p-16">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-black/10 rounded-full blur-3xl" />
        <div className="relative max-w-3xl animate-fadeInUp">
          <span className="inline-block px-4 py-1 rounded-full bg-white/15 text-sm font-semibold mb-5">
            Gopal | AI Object Detection & Tracking
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-5">
            AI Object Detection &amp; Tracking, in your browser.
          </h1>
          <p className="text-lg text-white/90 mb-8">
            Detect and track objects in images, videos, and your live webcam feed using
            YOLOv8 and ByteTrack — with a modern, responsive dashboard experience.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/image-detection" className="btn-primary bg-white !text-primary-700 hover:bg-slate-100 shadow-xl">
              Try Image Detection <FiArrowRight />
            </Link>
            <Link to="/dashboard" className="btn-secondary bg-white/10 !text-white hover:bg-white/20">
              View Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="page-title mb-8">Everything you need to detect &amp; track</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="card p-6 animate-fadeInUp" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center mb-4">
                <Icon className="text-primary-600" size={22} />
              </div>
              <h3 className="font-bold text-lg mb-2">{title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-8 md:p-12 text-center bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-900">
        <h2 className="text-2xl font-extrabold mb-3">Ready to see it in action?</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-xl mx-auto">
          Jump straight into an image, video, or live camera detection session — no setup required beyond starting the backend.
        </p>
        <Link to="/live-camera" className="btn-primary inline-flex">
          Start Live Camera <FiArrowRight />
        </Link>
      </section>
    </div>
  )
}
