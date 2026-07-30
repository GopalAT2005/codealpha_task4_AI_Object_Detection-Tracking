import React from 'react'

export default function StatCard({ icon: Icon, label, value, accent = 'primary', pulse = false }) {
  const accents = {
    primary: 'from-primary-500 to-primary-700 text-primary-600',
    green: 'from-emerald-500 to-emerald-700 text-emerald-600',
    orange: 'from-orange-400 to-orange-600 text-orange-600',
    cyan: 'from-cyan-400 to-cyan-600 text-cyan-600',
    pink: 'from-pink-500 to-pink-700 text-pink-600',
    purple: 'from-violet-500 to-violet-700 text-violet-600',
  }
  return (
    <div className="card p-5 animate-fadeInUp hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className={`mt-2 text-3xl font-extrabold ${pulse ? 'animate-pulseSoft' : ''}`}>{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${accents[accent]} bg-opacity-10`}>
          <Icon className={accents[accent].split(' ').pop()} size={22} />
        </div>
      </div>
    </div>
  )
}
