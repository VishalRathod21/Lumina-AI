import { useEffect, useState, useCallback, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import ReactFlow, {
  Node, Edge, Background, Controls,
  Position, Handle, MarkerType
} from 'reactflow'
import 'reactflow/dist/style.css'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw, GitFork, Sparkles, ArrowLeft } from 'lucide-react'
import { getMindmap, regenerateMindmap } from '../api/mindmap'
import type { MindmapResponse } from '../types'

// Custom Root Node Component
function CustomRootNode({ data }: { data: { label: string } }) {
  return (
    <div className="px-5 py-3 rounded-xl bg-[#FAFAFA] text-black border-2 border-white shadow-[0_8px_24px_rgba(255,255,255,0.15)] font-sans font-extrabold text-sm tracking-tight text-center max-w-xs">
      <Handle type="source" position={Position.Bottom} className="!bg-[var(--accent)] !w-2.5 !h-2.5 opacity-0" />
      <div>{data.label}</div>
    </div>
  )
}

// Custom Chapter Node Component
function CustomChapterNode({ data }: { data: { label: string } }) {
  return (
    <div className="px-4 py-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border-strong)] text-[var(--text-primary)] font-sans font-semibold text-xs text-center max-w-xs shadow-md">
      <Handle type="target" position={Position.Top} className="!bg-[var(--accent)] !w-2 !h-2 opacity-0" />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} className="!bg-[var(--accent)] !w-2 !h-2 opacity-0" />
    </div>
  )
}

// Custom Lesson Node Component
function CustomLessonNode({ data }: { data: { label: string; description?: string } }) {
  return (
    <div className="px-3.5 py-2 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-secondary)] font-reading text-xs text-center max-w-xs hover:border-[var(--accent)] hover:text-[var(--text-primary)] transition-all cursor-pointer">
      <Handle type="target" position={Position.Top} className="!bg-[var(--accent)] !w-2 !h-2 opacity-0" />
      <div className="font-medium">{data.label}</div>
      <Handle type="source" position={Position.Bottom} className="!bg-[var(--accent)] !w-2 !h-2 opacity-0" />
    </div>
  )
}

const nodeTypes = {
  rootNode: CustomRootNode,
  chapterNode: CustomChapterNode,
  lessonNode: CustomLessonNode,
}

export default function MindmapPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()
  const [data, setData]             = useState<MindmapResponse | null>(null)
  const [loading, setLoading]       = useState(true)
  const [regenerating, setRegenerating] = useState(false)
  const [confirmOpen, setConfirmOpen]   = useState(false)

  const fetchMap = useCallback(async () => {
    if (!courseId) return
    setLoading(true)
    try {
      const res = await getMindmap(courseId)
      setData(res)
    } catch {
      // empty fallback
    } finally {
      setLoading(false)
    }
  }, [courseId])

  useEffect(() => {
    fetchMap()
  }, [fetchMap])

  const handleRegenerate = async () => {
    if (!courseId) return
    setConfirmOpen(false)
    setRegenerating(true)
    try {
      const res = await regenerateMindmap(courseId)
      setData(res)
    } catch {
      // error handled
    } finally {
      setRegenerating(false)
    }
  }

  // Generate Flow Nodes & Edges layout
  const { nodes, edges } = useMemo(() => {
    if (!data) return { nodes: [], edges: [] }

    const flowNodes: Node[] = []
    const flowEdges: Edge[] = []

    // 1. Root Node
    flowNodes.push({
      id: data.root.id || 'root',
      type: 'rootNode',
      data: { label: data.root.label },
      position: { x: 400, y: 40 },
    })

    // Group nodes by level
    const chapters = data.nodes.filter(n => n.level === 1)
    const lessons = data.nodes.filter(n => n.level === 2)

    // Layout Chapters horizontally
    const chapterWidth = 260
    const startX = 400 - ((chapters.length - 1) * chapterWidth) / 2

    chapters.forEach((ch, idx) => {
      const chX = startX + idx * chapterWidth
      const chY = 160

      flowNodes.push({
        id: ch.id,
        type: 'chapterNode',
        data: { label: ch.label },
        position: { x: chX, y: chY },
      })

      // Edge from Root to Chapter
      flowEdges.push({
        id: `e-root-${ch.id}`,
        source: data.root.id || 'root',
        target: ch.id,
        style: { stroke: 'var(--border-strong)', strokeWidth: 1.5 },
      })

      // Child lessons under this chapter
      const childLessons = lessons.filter(l => l.parent_id === ch.id)
      childLessons.forEach((les, lIdx) => {
        const lesX = chX + (lIdx - (childLessons.length - 1) / 2) * 160
        const lesY = chY + 140 + lIdx * 65

        flowNodes.push({
          id: les.id,
          type: 'lessonNode',
          data: { label: les.label, description: les.description },
          position: { x: lesX, y: lesY },
        })

        flowEdges.push({
          id: `e-${ch.id}-${les.id}`,
          source: ch.id,
          target: les.id,
          style: { stroke: 'var(--border)', strokeWidth: 1 },
        })
      })
    })

    // Cross-links
    if (data.cross_links) {
      data.cross_links.forEach((cl, i) => {
        flowEdges.push({
          id: `cl-${i}`,
          source: cl.from_id,
          target: cl.to_id,
          label: cl.relationship,
          labelStyle: { fill: 'var(--accent)', fontFamily: 'monospace', fontSize: 10 },
          labelBgStyle: { fill: 'var(--surface-3)', rx: 4 },
          style: { stroke: 'var(--accent)', strokeDasharray: '4 4', strokeWidth: 1.5 },
          markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--accent)' },
        })
      })
    }

    return { nodes: flowNodes, edges: flowEdges }
  }, [data])

  const onNodeClick = (_: any, node: Node) => {
    if (node.type === 'lessonNode') {
      navigate(`/courses/${courseId}`, { state: { lessonId: node.id } })
    }
  }

  if (loading || regenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100dvh-60px)] bg-[var(--bg)] text-[var(--text-primary)] space-y-4">
        <div className="w-8 h-8 border-2 border-[var(--border)] border-t-[var(--accent)] rounded-full animate-spin" />
        <div className="text-center space-y-1">
          <p className="font-sans text-sm font-bold">
            {regenerating ? 'Regenerating Knowledge Map...' : 'Synthesizing Course Knowledge Map...'}
          </p>
          <p className="font-mono text-xs text-[var(--text-faint)]">
            Mapping cross-chapter concept dependencies
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100dvh-60px)] bg-[var(--bg)] font-sans text-[var(--text-primary)] relative">
      {/* Top Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[var(--surface)] shrink-0 z-10">
        <div className="flex items-center gap-4">
          <Link
            to={`/courses/${courseId}`}
            className="flex items-center gap-1 font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Reader</span>
          </Link>
          <div className="h-4 w-[1px] bg-[var(--border)]" />
          <div className="flex items-center gap-2">
            <GitFork className="w-4 h-4 text-[var(--accent)]" />
            <h1 className="font-sans text-xs sm:text-sm font-bold text-[var(--text-primary)]">
              KNOWLEDGE GRAPH & MIND MAP
            </h1>
          </div>
        </div>

        <button
          onClick={() => setConfirmOpen(true)}
          className="btn-outline btn-primary-sm gap-1.5 text-xs font-mono"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Regenerate Map</span>
        </button>
      </div>

      {/* ReactFlow Interactive Canvas */}
      <div className="flex-1 w-full relative bg-[var(--bg)]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={onNodeClick}
          fitView
          className="bg-black"
        >
          <Background color="rgba(255,255,255,0.07)" gap={24} size={1} />
          <Controls className="!bg-[var(--surface)] !border-[var(--border)] !rounded-lg !shadow-lg text-[var(--text-primary)]" />
        </ReactFlow>
      </div>

      {/* Confirmation Modal for Regenerate */}
      <AnimatePresence>
        {confirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center gap-2 text-[var(--accent)] font-mono text-xs font-semibold">
                <Sparkles className="w-4 h-4" />
                <span>CONFIRM REGENERATION</span>
              </div>
              <h3 className="font-sans text-lg font-bold text-[var(--text-primary)]">
                Regenerate Knowledge Map?
              </h3>
              <p className="font-reading text-xs text-[var(--text-secondary)] leading-relaxed">
                This will re-analyze all course chapters and synthesize a fresh dependency tree. This takes ~15 seconds.
              </p>
              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setConfirmOpen(false)} className="btn-outline btn-primary-sm">
                  Cancel
                </button>
                <button onClick={handleRegenerate} className="btn-primary btn-primary-sm">
                  Regenerate
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
