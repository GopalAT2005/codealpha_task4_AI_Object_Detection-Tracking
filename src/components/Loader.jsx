import React from 'react'

export default function Loader({ text = 'Processing...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 gap-3">
      <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      <p className="text-slate-500 dark:text-slate-400 font-medium">{text}</p>
    </div>
  )
}
