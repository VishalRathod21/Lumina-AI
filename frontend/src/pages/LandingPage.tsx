import React, { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles,
  ArrowRight,
  Brain,
  CheckCircle2,
  ChevronDown,
  BarChart2,
  Cpu,
  Zap,
  ShieldCheck,
  Github,
  Globe,
  Layers,
  UploadCloud,
  FileText,
  Network,
  Flame,
  BookOpen,
  HelpCircle,
  Check,
  TrendingUp,
  CheckCircle
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuthStore } from '../store/authStore'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Card } from '../components/ui/card'
import { Progress } from '../components/ui/progress'
import { FlashcardDeck } from '../components/ui/FlashcardDeck'
import Navbar from '../components/Navbar'

export default function LandingPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  // Hero File Drag & Drop State
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Interactive Section States
  const [activeTab, setActiveTab] = useState<'reader' | 'flashcards'>('reader')
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  // Quiz Preview State
  const [quizSelectedOption, setQuizSelectedOption] = useState<number | null>(null)
  const [quizSubmitted, setQuizSubmitted] = useState(false)

  // File Drag & Drop Handlers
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
      setSelectedFile(e.dataTransfer.files[0])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleGenerateCourse = () => {
    if (user) {
      navigate('/dashboard')
    } else {
      navigate('/signup')
    }
  }

  const sampleFlashcards = [
    {
      id: '1',
      question: 'What is the primary advantage of Self-Attention over traditional RNNs?',
      answer: 'Self-attention evaluates all token pairwise relationships in parallel (O(1) path length), bypassing sequential bottlenecks and enabling efficient GPU scaling.',
      category: 'Deep Learning'
    },
    {
      id: '2',
      question: 'How does Retrieval-Augmented Generation (RAG) eliminate hallucinations?',
      answer: 'RAG anchors LLM prompt context strictly within verified semantic chunks extracted from your uploaded source documents.',
      category: 'AI Architecture'
    }
  ]

  const faqs = [
    {
      q: 'How does Lumina AI convert documents into interactive courses?',
      a: 'Lumina AI utilizes a multi-agent AI pipeline. It parses your PDF text, extracts structural hierarchy, generates structured markdown lessons, and builds active recall quizzes, 3D flashcards, and an inline AI tutor grounded in your material.'
    },
    {
      q: 'Are my uploaded PDFs and research notes kept private?',
      a: 'Yes. Your documents are processed isolated in your personal workspace index. We do not use your proprietary notes or research PDFs to train public models.'
    },
    {
      q: 'What file formats does the upload workspace support?',
      a: 'Lumina AI supports PDF documents, Microsoft Word files (.docx), plain text files (.txt), and EPUB e-books up to 100MB per file.'
    },
    {
      q: 'Can I export synthesized courses or sync across devices?',
      a: 'Absolutely. Course structures, notes, and telemetry automatically sync across your logged-in browser sessions and can be exported anytime.'
    }
  ]

  return (
    <div className="min-h-screen bg-white text-zinc-950 font-sans selection:bg-zinc-900 selection:text-white overflow-x-hidden">
      
      {/* 1. Fixed Universal Navigation */}
      <Navbar />

      {/* 2. Hero Section with Integrated PDF Upload Zone */}
      <section className="relative pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center space-y-8">
        
        {/* Status Pill */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-800 text-xs font-medium shadow-subtle"
        >
          <Sparkles className="h-3.5 w-3.5 text-zinc-950" />
          <span>Lumina AI 3.0 • Autonomous Document Knowledge Engine</span>
        </motion.div>

        {/* Hero Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-zinc-950 max-w-5xl mx-auto leading-[1.08]"
        >
          Turn any document into an <span className="underline decoration-zinc-300 decoration-4 underline-offset-8">interactive AI course</span> in seconds.
        </motion.h1>

        {/* Subtitle */}
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-base sm:text-lg text-zinc-500 max-w-2xl mx-auto leading-relaxed font-normal"
        >
          Transform textbooks, research papers, and technical PDFs into structured masterclasses complete with active recall quizzes, 3D flashcards, and a grounded AI companion.
        </motion.p>

        {/* Integrated Drag & Drop Upload Zone directly in Hero */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="max-w-2xl mx-auto pt-4"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.epub"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative p-8 rounded-3xl border-2 border-dashed transition-all cursor-pointer text-left space-y-4 ${
              dragActive
                ? 'border-zinc-950 bg-zinc-100/80 scale-[1.01]'
                : selectedFile
                ? 'border-zinc-950 bg-zinc-50/90 shadow-card'
                : 'border-zinc-300 bg-zinc-50/50 hover:border-zinc-400 hover:bg-zinc-50 shadow-subtle'
            }`}
          >
            {selectedFile ? (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 truncate">
                  <div className="h-11 w-11 rounded-2xl bg-zinc-950 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="truncate space-y-0.5">
                    <p className="text-sm font-bold text-zinc-950 truncate">{selectedFile.name}</p>
                    <p className="text-xs text-zinc-500 font-mono">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for synthesis
                    </p>
                  </div>
                </div>

                <Button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleGenerateCourse()
                  }}
                  size="default"
                  className="gap-2 font-semibold shrink-0 shadow-button-primary"
                >
                  <span>Generate Course</span>
                  <Sparkles className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div className="h-12 w-12 rounded-2xl bg-zinc-950 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <UploadCloud className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-zinc-950">Drag & Drop your document here</h4>
                    <p className="text-xs text-zinc-500">
                      Supports PDF, DOCX, TXT, EPUB up to 100MB
                    </p>
                  </div>
                </div>

                <Button
                  onClick={(e) => {
                    e.stopPropagation()
                    fileInputRef.current?.click()
                  }}
                  variant="secondary"
                  size="default"
                  className="gap-2 font-semibold shrink-0"
                >
                  <span>Select File</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Trust Badges */}
        <div className="flex items-center justify-center gap-6 text-xs text-zinc-400 font-medium pt-2">
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-zinc-950" /> 100% Private & Encrypted</span>
          <span>•</span>
          <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-zinc-950" /> Instant Multi-Agent Processing</span>
        </div>
      </section>

      {/* 3. Trusted Institutions Banner */}
      <section className="py-12 border-y border-zinc-200/80 bg-zinc-50/50">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            Engineered for researchers, students, & teams at leading organizations
          </p>
          <div className="flex flex-wrap items-center justify-center gap-10 md:gap-16 font-bold text-sm text-zinc-400">
            <span className="hover:text-zinc-950 transition-colors cursor-default">Stanford AI Lab</span>
            <span className="hover:text-zinc-950 transition-colors cursor-default">MIT CSAIL</span>
            <span className="hover:text-zinc-950 transition-colors cursor-default">UC Berkeley</span>
            <span className="hover:text-zinc-950 transition-colors cursor-default">Oxford Research</span>
            <span className="hover:text-zinc-950 transition-colors cursor-default">ETH Zürich</span>
          </div>
        </div>
      </section>

      {/* 4. AI Workflow Architecture Section */}
      <section id="pipeline" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <Badge variant="secondary">Autonomous Architecture</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
            How the Multi-Agent Engine Operates
          </h2>
          <p className="text-sm text-zinc-500">
            From raw unstructured document bytes to a fully interactive active-recall workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { icon: Cpu, step: '01', title: 'Document Parsing', desc: 'OCR extraction, noise cleaning, and structural section normalization.' },
            { icon: Network, step: '02', title: 'Knowledge Graph', desc: 'Semantic entity extraction & hierarchical concept map creation.' },
            { icon: Layers, step: '03', title: 'Lesson Synthesis', desc: 'Structured chapter lessons with formulas, takeaways, and code.' },
            { icon: Zap, step: '04', title: 'Active Recall Engine', desc: 'Automated quizzes, 3D flashcards, and grounded RAG companion.' }
          ].map((item, idx) => {
            const Icon = item.icon
            return (
              <Card key={idx} className="p-6 space-y-4 hover:border-zinc-300 hover:shadow-card-hover transition-all relative group">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl font-black text-zinc-950">{item.step}</span>
                  <div className="h-10 w-10 rounded-2xl bg-zinc-950 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-zinc-950">{item.title}</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">{item.desc}</p>
              </Card>
            )
          })}
        </div>
      </section>

      {/* 5. Feature Showcase 1: Course Preview (Alternating Layout) */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200/80">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <Badge variant="secondary" className="gap-1">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Interactive Course Preview</span>
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight leading-tight">
              Structured markdown lessons generated from raw files.
            </h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Lumina AI automatically structures your documents into multi-chapter courses. Every module includes core concepts, code blocks, mathematical equations, and actionable takeaways.
            </p>

            <ul className="space-y-3 text-xs text-zinc-700 font-medium">
              <li className="flex items-center gap-2.5">
                <CheckCircle className="h-4 w-4 text-zinc-950" />
                <span>Automatic chapter decomposition and syllabus hierarchy</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="h-4 w-4 text-zinc-950" />
                <span>GitHub-flavored markdown with syntax highlighting & LaTeX</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="h-4 w-4 text-zinc-950" />
                <span>Progress tracking and instant lesson completion states</span>
              </li>
            </ul>
          </div>

          {/* Interactive Mock Course Card */}
          <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-modal text-left space-y-4">
            <div className="h-9 bg-zinc-50 rounded-2xl px-4 flex items-center justify-between text-xs text-zinc-500 border border-zinc-200/80">
              <span className="font-mono text-zinc-600 font-medium">lumina.ai/viewer/transformer-networks</span>
              <Badge variant="secondary" className="bg-white text-zinc-950 border-zinc-200">Live Preview</Badge>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50/50 border border-zinc-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-950">Module 1.2 • Query-Key Attention</span>
                <span className="text-[10px] font-mono text-zinc-400">Lesson 2 of 8</span>
              </div>
              <h4 className="text-lg font-bold text-zinc-950">Scaled Dot-Product Self-Attention</h4>
              <p className="text-xs text-zinc-600 leading-relaxed">
                The attention function maps a query and a set of key-value pairs to an output. The weight assigned to each value is calculated using a compatibility function of the query with the corresponding key.
              </p>
              <div className="p-3 bg-white rounded-xl border border-zinc-200 font-mono text-[11px] text-zinc-900">
                Attention(Q, K, V) = Softmax( (Q · Kᵀ) / √dₖ ) · V
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Feature Showcase 2: Interactive Quiz Preview (Alternating Layout) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200/80">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Interactive Micro-Quiz Card */}
          <div className="order-2 lg:order-1 rounded-3xl border border-zinc-200 bg-white p-6 shadow-modal space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-zinc-950" />
                <span className="text-xs font-bold text-zinc-950">Active Recall Quiz • Chapter 1</span>
              </div>
              <span className="text-[10px] font-mono text-zinc-400">Question 1 of 3</span>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-zinc-950">
                Why is scaling by √dₖ necessary in scaled dot-product attention?
              </h4>

              <div className="space-y-2 text-xs">
                {[
                  { id: 0, text: 'To prevent large values of dot-product from pushing softmax into extremely small gradient regions.' },
                  { id: 1, text: 'To convert matrix multiplication into sequential vector operations.' },
                  { id: 2, text: 'To reduce the total dimension size of query vectors.' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setQuizSelectedOption(opt.id)
                      setQuizSubmitted(true)
                    }}
                    className={`w-full p-3 rounded-xl border text-left transition-all ${
                      quizSelectedOption === opt.id
                        ? opt.id === 0
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium'
                          : 'border-red-500 bg-red-50 text-red-950 font-medium'
                        : 'border-zinc-200 hover:border-zinc-300 bg-white text-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{opt.text}</span>
                      {quizSubmitted && opt.id === 0 && <Check className="h-4 w-4 text-emerald-600 shrink-0" />}
                    </div>
                  </button>
                ))}
              </div>

              {quizSubmitted && (
                <div className="p-3 rounded-xl bg-zinc-950 text-white text-xs space-y-1">
                  <span className="font-bold flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Correct Explanation
                  </span>
                  <p className="text-[11px] text-zinc-300 leading-snug">
                    For large values of dₖ, the dot products grow large in magnitude, pushing the softmax function into regions with extremely small gradients.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="order-1 lg:order-2 space-y-6">
            <Badge variant="secondary" className="gap-1">
              <Zap className="h-3.5 w-3.5" />
              <span>Active Recall Engine</span>
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight leading-tight">
              Test your understanding with instant, grounded feedback.
            </h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Lumina AI generates multiple-choice active recall quizzes for every chapter. Get immediate explanations referencing exact document sections to fix learning gaps.
            </p>

            <ul className="space-y-3 text-xs text-zinc-700 font-medium">
              <li className="flex items-center gap-2.5">
                <CheckCircle className="h-4 w-4 text-zinc-950" />
                <span>Automated question synthesis with distractor generation</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="h-4 w-4 text-zinc-950" />
                <span>Immediate answer explanations grounded in document context</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="h-4 w-4 text-zinc-950" />
                <span>Score tracking to measure retention velocity over time</span>
              </li>
            </ul>
          </div>

        </div>
      </section>

      {/* 7. Feature Showcase 3: Knowledge Graph & RAG Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200/80">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <Badge variant="secondary" className="gap-1">
              <Network className="h-3.5 w-3.5" />
              <span>Semantic Knowledge Graph</span>
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight leading-tight">
              Visualize topic connections & query grounded RAG companion.
            </h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Explore your document's semantic structure as an interconnected graph. Ask the AI study assistant any question and receive accurate, cited responses.
            </p>

            <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-zinc-950 pt-2">
              <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-1">
                <div className="text-lg font-black">100%</div>
                <div className="text-zinc-500 font-normal">Grounded RAG Accuracy</div>
              </div>
              <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-1">
                <div className="text-lg font-black">&lt; 2s</div>
                <div className="text-zinc-500 font-normal">Retrieval Latency</div>
              </div>
            </div>
          </div>

          {/* Knowledge Graph Concept Box */}
          <div className="rounded-3xl border border-zinc-200 bg-zinc-50/50 p-6 shadow-modal space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3">
              <span className="text-xs font-bold text-zinc-950 flex items-center gap-2">
                <Brain className="h-4 w-4" /> Semantic Node Topology
              </span>
              <Badge variant="secondary">Live Nodes</Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white border border-zinc-200 shadow-subtle space-y-1">
                <span className="font-bold text-zinc-950">Self-Attention</span>
                <p className="text-[11px] text-zinc-500">Pairwise token matrix</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-zinc-200 shadow-subtle space-y-1">
                <span className="font-bold text-zinc-950">Query-Key Weights</span>
                <p className="text-[11px] text-zinc-500">Dot-product scaling</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-zinc-200 shadow-subtle space-y-1">
                <span className="font-bold text-zinc-950">Positional Encoding</span>
                <p className="text-[11px] text-zinc-500">Sinusoidal embedding</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-zinc-200 shadow-subtle space-y-1">
                <span className="font-bold text-zinc-950">Transformer Layer</span>
                <p className="text-[11px] text-zinc-500">Encoder-Decoder block</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Feature Showcase 4: Telemetry & Analytics Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200/80">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Analytics Telemetry Card */}
          <div className="order-2 lg:order-1 rounded-3xl border border-zinc-200 bg-white p-6 shadow-modal space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <BarChart2 className="h-4 w-4 text-zinc-950" />
                <span className="text-xs font-bold text-zinc-950">Learning Telemetry & Retention</span>
              </div>
              <Badge variant="secondary" className="gap-1 bg-emerald-50 text-emerald-700 border-emerald-200">
                <Flame className="h-3 w-3" /> 5 Day Streak
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <div className="text-lg font-black text-zinc-950">14h</div>
                <div className="text-[11px] text-zinc-500">Study Time</div>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <div className="text-lg font-black text-zinc-950">92%</div>
                <div className="text-[11px] text-zinc-500">Quiz Accuracy</div>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                <div className="text-lg font-black text-zinc-950">18</div>
                <div className="text-[11px] text-zinc-500">Lessons Mastered</div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between font-semibold">
                  <span className="text-zinc-900">Transformer Architectures</span>
                  <span className="text-zinc-950 font-mono">85%</span>
                </div>
                <Progress value={85} />
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between font-semibold">
                  <span className="text-zinc-900">Retrieval-Augmented Generation</span>
                  <span className="text-zinc-950 font-mono">60%</span>
                </div>
                <Progress value={60} />
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 space-y-6">
            <Badge variant="secondary" className="gap-1">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Learning Telemetry</span>
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight leading-tight">
              Track study velocity, retention & active recall streaks.
            </h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Lumina AI measures your comprehension velocity over time. Identify weak topics before exams or interviews and track daily recall streaks.
            </p>

            <ul className="space-y-3 text-xs text-zinc-700 font-medium">
              <li className="flex items-center gap-2.5">
                <CheckCircle className="h-4 w-4 text-zinc-950" />
                <span>Real-time score tracking across chapter active recall quizzes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle className="h-4 w-4 text-zinc-950" />
                <span>AI topic mastery recommendations to target weak concepts</span>
              </li>
            </ul>
          </div>

        </div>
      </section>

      {/* 9. Interactive Sandbox Demo Section */}
      <section id="demo" className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 border-t border-zinc-200/80">
        <div className="text-center space-y-3">
          <Badge variant="secondary">Interactive Sandbox</Badge>
          <h2 className="text-3xl font-extrabold text-zinc-950 tracking-tight">Experience the Lumina AI Environment</h2>
          <p className="text-xs text-zinc-500">Toggle between the interactive lesson studio and 3D active-recall flashcard decks.</p>
        </div>

        <div className="flex justify-center gap-2 border-b border-zinc-200 pb-3 text-xs">
          <button
            onClick={() => setActiveTab('reader')}
            className={`px-4 py-2 rounded-xl transition-all font-semibold ${
              activeTab === 'reader' ? 'bg-zinc-950 text-white' : 'text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100'
            }`}
          >
            Lesson Studio
          </button>
          <button
            onClick={() => setActiveTab('flashcards')}
            className={`px-4 py-2 rounded-xl transition-all font-semibold ${
              activeTab === 'flashcards' ? 'bg-zinc-950 text-white' : 'text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100'
            }`}
          >
            Active Recall Decks
          </button>
        </div>

        <div className="pt-2">
          {activeTab === 'reader' && (
            <Card className="p-8 space-y-4 max-w-2xl mx-auto shadow-card">
              <Badge variant="secondary">Sample Lesson • Transformer Networks</Badge>
              <h3 className="text-2xl font-bold text-zinc-950">Self-Attention & Matrix Scaling</h3>
              <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
                Self-attention mechanism computes pairwise token compatibility using query-key matrix multiplication scaled by the square root of key dimension.
              </p>
              <div className="p-4 bg-zinc-50 rounded-xl font-mono text-xs text-zinc-900 border border-zinc-200">
                Attention(Q, K, V) = softmax((Q * K^T) / sqrt(d_k)) * V
              </div>
            </Card>
          )}

          {activeTab === 'flashcards' && (
            <FlashcardDeck cards={sampleFlashcards} />
          )}
        </div>
      </section>

      {/* 10. Transparent Pricing Plans */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12 border-t border-zinc-200/80">
        <div className="text-center space-y-3 max-w-xl mx-auto">
          <Badge variant="secondary">Transparent Pricing</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">Simple, Predictable Plans</h2>
          
          <div className="pt-2 flex items-center justify-center gap-3 text-xs">
            <span className={billingCycle === 'monthly' ? 'text-zinc-950 font-bold' : 'text-zinc-500'}>Monthly</span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
              className="w-12 h-6 rounded-full bg-zinc-200 p-1 flex items-center transition-all"
            >
              <div className={`h-4 w-4 rounded-full bg-zinc-950 transition-transform ${billingCycle === 'annual' ? 'translate-x-6' : ''}`} />
            </button>
            <span className={billingCycle === 'annual' ? 'text-zinc-950 font-bold' : 'text-zinc-500'}>
              Annual (Save 20%)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <Card className="p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Starter</span>
              <div className="text-4xl font-extrabold text-zinc-950">$0 <span className="text-xs font-normal text-zinc-500">/ month</span></div>
              <p className="text-xs text-zinc-500">Free forever for students testing Lumina AI.</p>
              <ul className="space-y-2.5 text-xs text-zinc-600 font-medium pt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> 3 AI Course Generations / mo</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> Standard Quiz & Flashcards</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> 10MB PDF Limit</li>
              </ul>
            </div>
            <Link to="/signup" className="block">
              <Button variant="secondary" className="w-full font-semibold">Start Free</Button>
            </Link>
          </Card>

          <Card className="p-8 space-y-6 flex flex-col justify-between border-2 border-zinc-950 shadow-card-hover relative">
            <div className="absolute -top-3 right-6 text-[10px] font-bold uppercase bg-zinc-950 text-white px-3 py-1 rounded-full">
              Most Popular
            </div>
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-950">Pro Learner</span>
              <div className="text-4xl font-extrabold text-zinc-950">
                {billingCycle === 'annual' ? '$16' : '$20'} <span className="text-xs font-normal text-zinc-500">/ month</span>
              </div>
              <p className="text-xs text-zinc-500">For active learners and researchers.</p>
              <ul className="space-y-2.5 text-xs text-zinc-900 font-medium pt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> Unlimited AI Course Generations</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> 100MB PDF Uploads</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> Priority LLM Processing</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> Advanced Grounded RAG Assistant</li>
              </ul>
            </div>
            <Link to="/signup" className="block">
              <Button className="w-full font-semibold">Upgrade to Pro</Button>
            </Link>
          </Card>

          <Card className="p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Enterprise</span>
              <div className="text-4xl font-extrabold text-zinc-950">Custom</div>
              <p className="text-xs text-zinc-500">For universities, labs, and research teams.</p>
              <ul className="space-y-2.5 text-xs text-zinc-600 font-medium pt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> Dedicated API Quota</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> Custom LMS Integrations</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-zinc-950" /> SSO & Dedicated Support</li>
              </ul>
            </div>
            <Link to="/signup" className="block">
              <Button variant="secondary" className="w-full font-semibold">Contact Sales</Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* 11. FAQ Section */}
      <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8 border-t border-zinc-200/80">
        <div className="text-center space-y-3">
          <Badge variant="secondary">FAQ</Badge>
          <h2 className="text-3xl font-extrabold text-zinc-950 tracking-tight">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3 pt-2">
          {faqs.map((faq, idx) => (
            <Card key={idx} className="overflow-hidden transition-all">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-5 text-left font-bold text-base text-zinc-950 flex items-center justify-between gap-4"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`h-4 w-4 text-zinc-500 transition-transform ${openFaq === idx ? 'rotate-180 text-zinc-950' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 pt-1 text-xs text-zinc-500 leading-relaxed border-t border-zinc-100">
                  {faq.a}
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* 12. High Impact Call to Action Banner */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl bg-zinc-950 text-white p-12 sm:p-16 text-center space-y-6 shadow-modal">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl mx-auto">
            Ready to experience autonomous AI learning?
          </h2>
          <p className="text-zinc-400 text-sm max-w-lg mx-auto font-normal leading-relaxed">
            Upload your first document today and generate a complete interactive masterclass in under 60 seconds.
          </p>
          <Link to="/signup" className="inline-block pt-2">
            <Button variant="secondary" size="lg" className="gap-2 bg-white text-zinc-950 hover:bg-zinc-100 font-semibold">
              <span>Start Building Free</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* 13. Minimalist Premium Footer */}
      <footer className="border-t border-zinc-200 bg-white py-16 px-4 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 pb-12">
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-bold text-xs">✦</div>
              <span className="font-bold text-base text-zinc-950">Lumina AI</span>
            </div>
            <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
              Autonomous document knowledge engine synthesizing interactive courses, active recall quizzes, and grounded RAG companions.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-zinc-950 font-bold uppercase text-[11px] tracking-wider">Product</h4>
            <ul className="space-y-1.5 text-zinc-500">
              <li><a href="#pipeline" className="hover:text-zinc-950 transition-colors">Pipeline</a></li>
              <li><a href="#features" className="hover:text-zinc-950 transition-colors">Features</a></li>
              <li><a href="#pricing" className="hover:text-zinc-950 transition-colors">Pricing</a></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-zinc-950 font-bold uppercase text-[11px] tracking-wider">Resources</h4>
            <ul className="space-y-1.5 text-zinc-500">
              <li><a href="#demo" className="hover:text-zinc-950 transition-colors">Sandbox</a></li>
              <li><a href="#faq" className="hover:text-zinc-950 transition-colors">FAQ</a></li>
              <li><span className="hover:text-zinc-950 cursor-pointer">API Status</span></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-zinc-950 font-bold uppercase text-[11px] tracking-wider">Legal</h4>
            <ul className="space-y-1.5 text-zinc-500">
              <li><span className="hover:text-zinc-950 cursor-pointer">Privacy Policy</span></li>
              <li><span className="hover:text-zinc-950 cursor-pointer">Terms of Service</span></li>
              <li><span className="hover:text-zinc-950 cursor-pointer">Security</span></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-zinc-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Lumina AI, Inc. All rights reserved.</p>
          <div className="flex items-center gap-4 text-zinc-400">
            <Github className="h-4 w-4 hover:text-zinc-950 cursor-pointer transition-colors" />
            <Globe className="h-4 w-4 hover:text-zinc-950 cursor-pointer transition-colors" />
            <ShieldCheck className="h-4 w-4 hover:text-zinc-950 cursor-pointer transition-colors" />
          </div>
        </div>
      </footer>

    </div>
  )
}
