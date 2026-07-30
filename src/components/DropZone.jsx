import React, { useCallback, useRef, useState } from 'react'
import { FiUploadCloud } from 'react-icons/fi'

export default function DropZone({ accept, label, onFile, hint }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFiles = useCallback((files) => {
    if (files && files.length > 0) onFile(files[0])
  }, [onFile])

  return (
    <div
      className={`dropzone ${dragOver ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/10' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        handleFiles(e.dataTransfer.files)
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <FiUploadCloud className="mx-auto mb-3 text-primary-500" size={40} />
      <p className="font-semibold text-slate-700 dark:text-slate-200">{label}</p>
      <p className="text-sm text-slate-400 mt-1">{hint || 'Click or drag & drop a file here'}</p>
    </div>
  )
}
