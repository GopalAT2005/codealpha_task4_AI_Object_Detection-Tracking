import React from 'react'
import { FiTarget, FiLayers, FiCpu } from 'react-icons/fi'

export default function About() {
  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="page-title">About This Project</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Gopal | Object Detection & Tracking</p>
      </div>

      <div className="card p-8 space-y-4">
        <p>
          <strong>VisionTrack AI</strong> is a full-stack AI Object Detection and Tracking web application built as
         of the Artificial Intelligence Internship. It combines a FastAPI backend running
          Ultralytics YOLOv8 for detection and ByteTrack for multi-object tracking, with a modern React + Tailwind CSS
          frontend for images, videos, and live webcam streams.
        </p>
        <p>
          The goal of this project is to demonstrate a production-style computer-vision pipeline: from raw image/video
          upload, through model inference and tracking, to a polished, responsive user interface with detection
          history and downloadable results.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-6">
        <div className="card p-6">
          <FiTarget className="text-primary-600 mb-3" size={26} />
          <h3 className="font-bold mb-1">Objective</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Detect and track 15 common object classes across images, video, and live camera.</p>
        </div>
        <div className="card p-6">
          <FiLayers className="text-primary-600 mb-3" size={26} />
          <h3 className="font-bold mb-1">Architecture</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">FastAPI REST backend, YOLOv8 inference, ByteTrack tracking, SQLite history, React SPA frontend.</p>
        </div>
        <div className="card p-6">
          <FiCpu className="text-primary-600 mb-3" size={26} />
          <h3 className="font-bold mb-1">Tech Stack</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Python, FastAPI, OpenCV, Ultralytics YOLOv8, React, Vite, Tailwind CSS.</p>
        </div>
      </div>
    </div>
  )
}
