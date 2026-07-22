import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Upload, FileText, CheckCircle2, AlertCircle, Sparkles,
  ArrowRight, X, Loader2,
} from 'lucide-react'
import { uploadDocument, getDocument, generateCourse } from '../api/documents'

type Stage = 'idle' | 'dragging' | 'uploading' | 'processing' | 'done' | 'error'

export default function WorkspacePage() {
  const [stage, setStage]   = useState<Stage>('idle')
  const [file, setFile]     = useState<File | null>(null)
  const [courseId, setCourseId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [progress, setProgress] = useState(0)
  const [statusMsg, setStatusMsg] = useState('Extracting document text...')
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const processFile = useCallback(async (f: File) => {
    if (!f.name.endsWith('.pdf')) {
      setErrorMsg('Only PDF files are supported.')
      setStage('error')
      return
    }
    if (f.size > 50 * 1024 * 1024) {
      setErrorMsg('File size must be under 50 MB.')
      setStage('error')
      return
    }

    setFile(f)
    setStage('uploading')
    setProgress(0)
    setStatusMsg('Extracting document text...')

    try {
      const progressInterval = setInterval(() => {
        setProgress(p => Math.min(p + 5, 75))
      }, 300)

      const uploadRes = await uploadDocument(f)
      clearInterval(progressInterval)
      setProgress(80)
      setStage('processing')

      const docId = uploadRes.id
      let attempts = 0
      let isReady = false

      // Poll until PDF extraction & vector index is ready
      while (attempts < 30 && !isReady) {
        attempts++
        await new Promise(r => setTimeout(r, 1200))
        try {
          const doc = await getDocument(docId)
          if (doc.status === 'ready') {
            isReady = true
          } else if (doc.status === 'failed') {
            throw new Error('PDF extraction failed on server.')
          }
        } catch (e: any) {
          if (e?.message === 'PDF extraction failed on server.') throw e
        }
      }

      if (!isReady) {
        throw new Error('PDF extraction timed out.')
      }

      setStatusMsg('Synthesizing AI course curriculum & lessons...')
      setProgress(90)

      // Call course generation API
      const course = await generateCourse(docId)
      setProgress(100)
      setCourseId(course.id)
      setStage('done')
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.detail ?? err?.message ?? 'Upload & course generation failed. Please try again.')
      setStage('error')
    }
  }, [])

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setStage('idle')
    const f = e.dataTransfer.files[0]
    if (f) processFile(f)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) processFile(f)
  }

  function reset() {
    setStage('idle')
    setFile(null)
    setCourseId(null)
    setErrorMsg('')
    setProgress(0)
    setStatusMsg('Extracting document text...')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="min-h-[calc(100dvh-60px)] flex flex-col items-center justify-center p-6 bg-[var(--bg)] font-sans text-[var(--text-primary)]">
      <div className="w-full max-w-lg space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center space-y-3"
        >
          <div className="inline-flex w-12 h-12 rounded-xl items-center justify-center bg-[var(--surface-2)] border border-[var(--border)]">
            <Sparkles className="w-6 h-6 text-[var(--accent)]" />
          </div>
          <h1 className="font-sans text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
            Upload Document
          </h1>
          <p className="font-reading text-sm text-[var(--text-secondary)]">
            Transform any PDF into an interactive, structured course with grounded tutor support.
          </p>
        </motion.div>

        {/* Upload Container */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <AnimatePresence mode="wait">
            {/* Idle / Dragging */}
            {(stage === 'idle' || stage === 'dragging') && (
              <motion.div
                key="drop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onDragOver={e => { e.preventDefault(); setStage('dragging') }}
                onDragLeave={() => setStage('idle')}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`bento-card flex flex-col items-center justify-center py-16 px-6 text-center cursor-pointer transition-all border-2 border-dashed ${
                  stage === 'dragging'
                    ? 'border-[var(--accent)] bg-[var(--accent-dim)]'
                    : 'border-[var(--border-strong)] bg-[var(--surface)] hover:border-[var(--text-secondary)]'
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <div className="w-14 h-14 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center mb-4">
                  <Upload className={`w-6 h-6 ${stage === 'dragging' ? 'text-[var(--accent)]' : 'text-[var(--text-faint)]'}`} />
                </div>
                <h3 className="font-sans text-base font-bold text-[var(--text-primary)] mb-1">
                  {stage === 'dragging' ? 'Release file to upload' : 'Drop your PDF file here'}
                </h3>
                <p className="font-reading text-xs text-[var(--text-secondary)] mb-4">
                  or click to select from your device
                </p>
                <span className="pill text-[10px]">PDF ONLY · MAX 50 MB</span>
              </motion.div>
            )}

            {/* Uploading Progress */}
            {stage === 'uploading' && (
              <motion.div
                key="uploading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bento-card p-6 space-y-4 bg-[var(--surface)] border border-[var(--border)]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-[var(--accent)]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-sans text-xs font-semibold text-[var(--text-primary)] truncate">
                      {file?.name}
                    </p>
                    <p className="font-mono text-[10px] text-[var(--text-faint)]">
                      {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : ''}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between font-mono text-[11px] text-[var(--text-faint)]">
                    <span>UPLOADING FILE...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
                    <motion.div
                      className="h-full bg-[var(--accent)] rounded-full"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Processing State */}
            {stage === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bento-card p-12 text-center flex flex-col items-center space-y-4 bg-[var(--surface)] border border-[var(--border)]"
              >
                <div className="w-14 h-14 rounded-xl bg-[var(--accent-dim)] border border-[var(--border-focus)] flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-[var(--accent)] animate-spin" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-sans text-lg font-bold text-[var(--text-primary)]">
                    Building course curriculum
                  </h3>
                  <p className="font-reading text-xs text-[var(--text-secondary)]">
                    {statusMsg}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Done Success State */}
            {stage === 'done' && (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bento-card p-10 text-center flex flex-col items-center space-y-6 bg-[var(--surface)] border border-[var(--border-strong)]"
              >
                <div className="w-14 h-14 rounded-xl bg-[rgba(63,185,80,0.12)] border border-[rgba(63,185,80,0.3)] flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-[var(--success)]" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-sans text-xl font-extrabold text-[var(--text-primary)]">
                    Course Ready!
                  </h3>
                  <p className="font-reading text-xs text-[var(--text-secondary)]">
                    Your PDF has been processed into a structured interactive course.
                  </p>
                </div>
                <div className="flex gap-3 w-full">
                  <button
                    className="btn-primary flex-1 py-2.5 gap-2 text-xs"
                    onClick={() => courseId && navigate(`/courses/${courseId}`)}
                  >
                    <span>Start Learning</span>
                    <ArrowRight className="w-4 h-4 text-black" />
                  </button>
                  <button className="btn-outline flex-1 py-2.5 text-xs" onClick={reset}>
                    Upload Another
                  </button>
                </div>
              </motion.div>
            )}

            {/* Error State */}
            {stage === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bento-card p-10 text-center flex flex-col items-center space-y-4 bg-[var(--surface)] border border-[rgba(248,81,73,0.3)]"
              >
                <div className="w-14 h-14 rounded-xl bg-[rgba(248,81,73,0.12)] border border-[rgba(248,81,73,0.3)] flex items-center justify-center">
                  <AlertCircle className="w-7 h-7 text-[var(--error)]" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-sans text-lg font-bold text-[var(--text-primary)]">
                    Upload Failed
                  </h3>
                  <p className="font-reading text-xs text-[var(--error)]">
                    {errorMsg}
                  </p>
                </div>
                <button className="btn-outline py-2 px-4 gap-2 text-xs" onClick={reset}>
                  <X className="w-4 h-4" />
                  <span>Try Again</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
