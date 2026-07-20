import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  X,
  Upload,
  FileText,
  Sparkles,
  Check,
  AlertTriangle,
  RefreshCw,
  FileCheck
} from 'lucide-react'
import { motion } from 'framer-motion'
import { uploadDocument, generateCourse } from '../api/documents'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'

interface UploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCourseGenerated?: (courseId: string) => void
}

type UploadStep = 'select' | 'uploading' | 'processing' | 'success' | 'error'

interface ProcessingSubStep {
  id: string
  label: string
  detail: string
}

const AI_PIPELINE_STEPS: ProcessingSubStep[] = [
  { id: 'ocr', label: 'Extracting text & OCR normalization', detail: 'Parsing layout structure, headings, and code blocks' },
  { id: 'graph', label: 'Constructing semantic knowledge graph', detail: 'Mapping topic taxonomy and concept relationships' },
  { id: 'synthesis', label: 'Synthesizing module breakdown & lessons', detail: 'Drafting GitHub markdown content with LaTeX formulas' },
  { id: 'quiz', label: 'Generating active recall quizzes & 3D flashcards', detail: 'Synthesizing evaluation questions and RAG index' }
]

const MAX_FILE_SIZE_MB = 100
const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.epub']

export default function UploadDialog({ open, onOpenChange, onCourseGenerated }: UploadDialogProps) {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const [step, setStep] = useState<UploadStep>('select')
  const [dragActive, setDragActive] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  // Progress States
  const [uploadProgress, setUploadProgress] = useState(0)
  const [activePipelineIndex, setActivePipelineIndex] = useState(0)
  const [generatedCourseId, setGeneratedCourseId] = useState<string | null>(null)

  // Auto-reset when dialog opens
  useEffect(() => {
    if (open) {
      setFile(null)
      setStep('select')
      setErrorMsg(null)
      setUploadProgress(0)
      setActivePipelineIndex(0)
      setGeneratedCourseId(null)
    }
  }, [open])

  // Automatic transition to Workspace on success
  useEffect(() => {
    if (step === 'success' && generatedCourseId) {
      const timer = setTimeout(() => {
        resetAndNavigate(generatedCourseId)
      }, 1200)
      return () => clearTimeout(timer)
    }
  }, [step, generatedCourseId])

  if (!open) return null

  // File Validation
  const validateFile = (selectedFile: File): boolean => {
    const ext = '.' + selectedFile.name.split('.').pop()?.toLowerCase()
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setErrorMsg(`Unsupported file type (${ext}). Please upload PDF, DOCX, TXT, or EPUB.`)
      setStep('error')
      return false
    }

    const fileSizeMB = selectedFile.size / (1024 * 1024)
    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      setErrorMsg(`File size (${fileSizeMB.toFixed(1)}MB) exceeds maximum limit of 100MB.`)
      setStep('error')
      return false
    }

    return true
  }

  // File Selection Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0]
      setFile(selected)
      setErrorMsg(null)
      if (validateFile(selected)) {
        startUploadProcess(selected)
      }
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0]
      setFile(selected)
      setErrorMsg(null)
      if (validateFile(selected)) {
        startUploadProcess(selected)
      }
    }
  }

  // Upload & Multi-Agent Generation Execution
  const startUploadProcess = async (targetFile: File) => {
    try {
      setStep('uploading')
      setUploadProgress(15)

      // Simulate smooth upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 15
        })
      }, 200)

      // 1. Backend Document Upload
      const docRes = await uploadDocument(targetFile)
      clearInterval(progressInterval)
      setUploadProgress(100)

      // Transition to AI Processing Animation
      setStep('processing')
      setActivePipelineIndex(0)

      // Animate pipeline sub-steps while LLM runs
      const stepTimer1 = setTimeout(() => setActivePipelineIndex(1), 1000)
      const stepTimer2 = setTimeout(() => setActivePipelineIndex(2), 2200)
      const stepTimer3 = setTimeout(() => setActivePipelineIndex(3), 3500)

      // 2. Generate Course via Multi-Agent LLM Pipeline
      const courseRes = await generateCourse(docRes.id)
      
      clearTimeout(stepTimer1)
      clearTimeout(stepTimer2)
      clearTimeout(stepTimer3)
      setActivePipelineIndex(3)

      setGeneratedCourseId(courseRes.id)
      setStep('success')

      if (onCourseGenerated) {
        onCourseGenerated(courseRes.id)
      }
    } catch (err: any) {
      console.error('Upload / Generation failed:', err)
      setErrorMsg(err.response?.data?.detail || 'Document synthesis failed. Please check your network or try another file.')
      setStep('error')
    }
  }

  const resetAndNavigate = (courseId: string) => {
    onOpenChange(false)
    navigate(`/courses/${courseId}`)
  }

  const resetDialog = () => {
    setFile(null)
    setStep('select')
    setErrorMsg(null)
    setUploadProgress(0)
    setActivePipelineIndex(0)
    setGeneratedCourseId(null)
    onOpenChange(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-md transition-all">
      <motion.div 
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-xl rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-modal space-y-6 font-sans text-xs overflow-hidden relative"
      >
        
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-zinc-950 text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
              ✦
            </div>
            <div>
              <h3 className="text-base font-extrabold text-zinc-950">Synthesize AI Masterclass</h3>
              <p className="text-[11px] text-zinc-500">Transform raw documents into active recall courses</p>
            </div>
          </div>

          <button
            onClick={resetDialog}
            className="p-1.5 rounded-xl text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* STEP 1: SELECT / DRAG & DROP ZONE */}
        {step === 'select' && (
          <div className="space-y-6">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.epub"
              onChange={handleFileChange}
              className="hidden"
            />

            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 rounded-3xl border-2 border-dashed transition-all cursor-pointer text-center space-y-4 ${
                dragActive
                  ? 'border-zinc-950 bg-zinc-100 scale-[1.01]'
                  : 'border-zinc-300 bg-zinc-50/50 hover:border-zinc-400 hover:bg-zinc-50 shadow-subtle'
              }`}
            >
              <div className="h-14 w-14 rounded-2xl bg-zinc-950 text-white flex items-center justify-center mx-auto shadow-md">
                <Upload className="h-6 w-6" />
              </div>

              <div className="space-y-1 max-w-sm mx-auto">
                <p className="text-sm font-bold text-zinc-950">
                  Drag & Drop document or <span className="underline decoration-zinc-400 underline-offset-4">browse file</span>
                </p>
                <p className="text-xs text-zinc-500">
                  Upload textbooks, research papers, slide decks, or meeting transcripts.
                </p>
              </div>

              {/* Supported File Format Badges */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
                <Badge variant="secondary" className="bg-white text-zinc-800 border-zinc-200 font-mono">PDF</Badge>
                <Badge variant="secondary" className="bg-white text-zinc-800 border-zinc-200 font-mono">DOCX</Badge>
                <Badge variant="secondary" className="bg-white text-zinc-800 border-zinc-200 font-mono">TXT</Badge>
                <Badge variant="secondary" className="bg-white text-zinc-800 border-zinc-200 font-mono">EPUB</Badge>
                <Badge variant="secondary" className="bg-zinc-100 text-zinc-500 border-zinc-200">Max 100MB</Badge>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: UPLOADING STATE */}
        {step === 'uploading' && file && (
          <div className="py-8 space-y-6 text-center">
            <div className="h-14 w-14 rounded-2xl bg-zinc-950 text-white flex items-center justify-center mx-auto shadow-md">
              <FileText className="h-6 w-6 animate-pulse" />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-zinc-950">Uploading Document...</h4>
              <p className="text-xs text-zinc-500 font-mono">{file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)</p>
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <div className="flex justify-between text-xs font-mono text-zinc-500">
                <span>Sending to Lumina AI Engine...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} />
            </div>
          </div>
        )}

        {/* STEP 3: MAGICAL AI PROCESSING PIPELINE ANIMATION */}
        {step === 'processing' && file && (
          <div className="py-4 space-y-6">
            
            {/* Ambient Animated Badge */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-950 text-white shadow-md">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-white/10 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-emerald-400 animate-spin" />
                </div>
                <div>
                  <h4 className="font-bold text-xs">Multi-Agent AI Pipeline Active</h4>
                  <p className="text-[10px] text-zinc-400 font-mono">{file.name}</p>
                </div>
              </div>
              <Badge variant="secondary" className="bg-white/10 text-white border-white/20 font-mono text-[10px]">
                Gemini 2.0 Router
              </Badge>
            </div>

            {/* Pipeline Steps Tracker */}
            <div className="space-y-3 pt-1">
              {AI_PIPELINE_STEPS.map((st, idx) => {
                const isDone = activePipelineIndex > idx
                const isActive = activePipelineIndex === idx

                return (
                  <div
                    key={st.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      isDone
                        ? 'bg-zinc-50 border-zinc-200/90 text-zinc-900'
                        : isActive
                        ? 'bg-white border-zinc-950 shadow-subtle text-zinc-950 font-medium'
                        : 'bg-zinc-50/40 border-zinc-100 text-zinc-400'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isDone ? (
                        <div className="h-5 w-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                          <Check className="h-3 w-3" />
                        </div>
                      ) : isActive ? (
                        <div className="h-5 w-5 rounded-full bg-zinc-950 text-white flex items-center justify-center">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                        </div>
                      ) : (
                        <div className="h-5 w-5 rounded-full border border-zinc-300 text-zinc-400 flex items-center justify-center text-[10px] font-mono">
                          {idx + 1}
                        </div>
                      )}
                    </div>

                    <div className="space-y-0.5 text-xs">
                      <p className={`font-bold ${isActive ? 'text-zinc-950' : isDone ? 'text-zinc-900' : 'text-zinc-400'}`}>
                        {st.label}
                      </p>
                      <p className="text-[11px] text-zinc-500 font-normal leading-tight">{st.detail}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* STEP 4: SUCCESS STATE (AUTO-NAVIGATES) */}
        {step === 'success' && (
          <div className="py-8 text-center space-y-6">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="h-16 w-16 rounded-3xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-md"
            >
              <FileCheck className="h-8 w-8 text-emerald-600" />
            </motion.div>

            <div className="space-y-1">
              <h4 className="text-xl font-black text-zinc-950">Course Created Successfully!</h4>
              <p className="text-xs text-zinc-500">Opening your interactive masterclass workspace...</p>
            </div>

            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200 font-mono text-xs text-zinc-600 flex items-center justify-center gap-2">
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-zinc-950" />
              <span>Redirecting automatically...</span>
            </div>
          </div>
        )}

        {/* STEP 5: ERROR STATE */}
        {step === 'error' && (
          <div className="py-6 space-y-6 text-center">
            <div className="h-14 w-14 rounded-2xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center mx-auto shadow-sm">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-zinc-950">Upload or Validation Failed</h4>
              <p className="text-xs text-zinc-600 max-w-md mx-auto leading-relaxed">{errorMsg}</p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <Button variant="secondary" onClick={resetDialog}>
                Cancel
              </Button>
              <Button onClick={() => setStep('select')} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                <span>Try Again</span>
              </Button>
            </div>
          </div>
        )}

      </motion.div>
    </div>
  )
}
