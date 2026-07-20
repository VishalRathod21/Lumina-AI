import { useState, useEffect } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  Sparkles,
  Cpu,
  Layers,
  Network,
  Brain,
  CheckCircle2,
  RefreshCw,
  Plus,
  ArrowRight,
  Download,
  MessageSquare,
  Activity,
  FileText,
  BookOpen,
  ChevronRight,
  Zap
} from 'lucide-react'
import { getDashboard } from '../api/dashboard'
import { DashboardResponse, DashboardCourseCard } from '../types'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Card } from '../components/ui/card'
import { Progress } from '../components/ui/progress'

interface LayoutContext {
  onUploadClick: () => void
}

interface NodeConcept {
  id: string
  label: string
  category: string
  connections: string[]
  summary: string
}

const KNOWLEDGE_GRAPH_NODES: NodeConcept[] = [
  {
    id: '1',
    label: 'Self-Attention Mechanism',
    category: 'Core Concept',
    connections: ['2', '3'],
    summary: 'Evaluates token-to-token dependencies in parallel using scaled query-key products.'
  },
  {
    id: '2',
    label: 'Query-Key Scaling (√dₖ)',
    category: 'Mathematical Proof',
    connections: ['1', '4'],
    summary: 'Prevents dot products from growing excessively large, avoiding vanishing gradients.'
  },
  {
    id: '3',
    label: 'Multi-Head Attention',
    category: 'Architecture',
    connections: ['1', '5'],
    summary: 'Projects queries, keys, and values h times to joint representation sub-spaces.'
  },
  {
    id: '4',
    label: 'Positional Encoding',
    category: 'Sequence Representation',
    connections: ['2', '5'],
    summary: 'Injects relative/absolute token position using sinusoidal function frequencies.'
  },
  {
    id: '5',
    label: 'Feed-Forward Sublayer',
    category: 'Layer Block',
    connections: ['3', '4'],
    summary: 'Position-wise fully connected feed-forward network with ReLU/GELU activation.'
  }
]

export default function WorkspacePage() {
  const { onUploadClick } = useOutletContext<LayoutContext>()
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [selectedNode, setSelectedNode] = useState<NodeConcept>(KNOWLEDGE_GRAPH_NODES[0])

  useEffect(() => {
    const fetchWorkspaceData = async () => {
      try {
        const res = await getDashboard()
        setData(res)
      } catch (err) {
        console.error('Failed to load workspace state:', err)
      }
    }
    fetchWorkspaceData()
  }, [])

  const courses: DashboardCourseCard[] = data?.all_courses || []
  const activeCourse = courses[0] || null

  const pipelineSteps = [
    { label: '01. Document OCR & Structural Parsing', status: 'completed', time: '0.4s' },
    { label: '02. Semantic Knowledge Graph & Topology', status: 'completed', time: '1.2s' },
    { label: '03. Chapter Markdown & LaTeX Synthesis', status: 'active', time: 'In progress...' },
    { label: '04. Active Recall Quiz & Flashcards Engine', status: 'pending', time: 'Queued' }
  ]

  const chapters = [
    { title: 'Chapter 1: Scaled Dot-Product Self-Attention', duration: '15 mins', status: 'Ready', count: '4 Flashcards • 1 Quiz' },
    { title: 'Chapter 2: Multi-Head Projection Dynamics', duration: '20 mins', status: 'Ready', count: '6 Flashcards • 2 Quizzes' },
    { title: 'Chapter 3: Positional Sinusoidal Embeddings', duration: '18 mins', status: 'Synthesizing', count: 'Processing...' },
    { title: 'Chapter 4: Encoder-Decoder Cross-Attention', duration: '25 mins', status: 'Queued', count: 'Pending...' }
  ]

  const recentConversations = [
    { title: 'Derivation of √dₖ scaling factor in softmax', time: '10 mins ago', topic: 'Chapter 1' },
    { title: 'Differences between Sinusoidal vs Learned Embeddings', time: '2 hours ago', topic: 'Chapter 3' },
    { title: 'Computational complexity comparison O(1) vs O(N)', time: 'Yesterday', topic: 'Chapter 2' }
  ]

  const workspaceEvents = [
    { text: 'Synthesized Chapter 2: Multi-Head Projection Dynamics', time: 'Just now', icon: CheckCircle2, color: 'text-emerald-600' },
    { text: 'Knowledge graph node links validated for 5 concepts', time: '3 mins ago', icon: Network, color: 'text-zinc-950' },
    { text: 'Uploaded document Transformer_Networks_2026.pdf (14.2 MB)', time: '6 mins ago', icon: FileText, color: 'text-zinc-500' }
  ]

  return (
    <div className="space-y-10 font-sans text-xs">
      
      {/* 1. Workspace Header Bar */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-200/80 pb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="gap-1 bg-zinc-950 text-white border-zinc-950">
                <Sparkles className="h-3 w-3 text-emerald-400" />
                <span>AI Operating System</span>
              </Badge>
              <span className="text-zinc-400">•</span>
              <span className="text-xs font-mono text-zinc-500">Workspace ID: ws_98f420c</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 leading-tight flex items-center gap-3">
              <span>Lumina AI Synthesis Studio</span>
            </h1>

            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed max-w-2xl font-normal">
              Autonomous document knowledge management, multi-agent parsing, and real-time concept topology.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button onClick={onUploadClick} size="default" className="gap-2 font-semibold shadow-subtle">
              <Plus className="h-4 w-4" />
              <span>Synthesize New PDF</span>
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Top Grid: Current Generation & AI Multi-Agent Processing Status */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active Generation Card (2 Columns) */}
        <Card className="lg:col-span-2 p-6 sm:p-8 bg-zinc-950 text-white border-zinc-900 shadow-modal relative overflow-hidden flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
                <Badge className="bg-white/10 text-white border-white/20 font-mono text-[11px]">
                  Active Multi-Agent Synthesis
                </Badge>
              </div>
              <span className="text-xs font-mono text-zinc-400">84% Pipeline Progress</span>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                {activeCourse?.title || 'Transformer Architecture & Attention Mechanisms'}
              </h2>
              <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono pt-1">
                <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5 text-white" /> Transformer_Networks_2026.pdf</span>
                <span>•</span>
                <span>14.2 MB</span>
                <span>•</span>
                <span className="text-emerald-400 font-semibold">Gemini 2.0 Engine</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-zinc-400 font-mono">
                <span>Synthesizing Chapter 3 Markdown...</span>
                <span>84%</span>
              </div>
              <Progress value={84} className="h-1.5 bg-white/10" />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-3 text-xs text-zinc-400">
                <span className="flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> 4 Modules</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Brain className="h-3.5 w-3.5" /> 18 Concept Nodes</span>
              </div>

              {activeCourse && (
                <Link to={`/courses/${activeCourse.course_id}`}>
                  <Button size="default" className="bg-white text-zinc-950 hover:bg-zinc-100 font-semibold gap-2">
                    <span>Open Workspace</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </Card>

        {/* AI Processing Status Box (1 Column) */}
        <Card className="p-6 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-zinc-950" />
              <h3 className="font-bold text-zinc-950">AI Agent Status</h3>
            </div>
            <Badge variant="secondary" className="font-mono text-[10px]">4 Agents</Badge>
          </div>

          <div className="space-y-3">
            {pipelineSteps.map((st, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                  st.status === 'completed'
                    ? 'bg-zinc-50 border-zinc-200 text-zinc-900'
                    : st.status === 'active'
                    ? 'bg-zinc-950 text-white border-zinc-950 font-semibold shadow-subtle'
                    : 'bg-zinc-50/50 border-zinc-100 text-zinc-400'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  {st.status === 'completed' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : st.status === 'active' ? (
                    <RefreshCw className="h-4 w-4 animate-spin text-emerald-400 shrink-0" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border border-zinc-300 shrink-0" />
                  )}
                  <span className="truncate text-xs">{st.label}</span>
                </div>
                <span className={`text-[10px] font-mono shrink-0 ${st.status === 'active' ? 'text-emerald-400' : 'text-zinc-400'}`}>
                  {st.time}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 text-center">
            <span className="text-[11px] text-zinc-500">Autonomous processing • &lt; 2.5s total delay</span>
          </div>
        </Card>

      </section>

      {/* 3. Knowledge Graph Topology & Node Detail Card */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3">
          <div className="flex items-center gap-2">
            <Network className="h-4 w-4 text-zinc-950" />
            <h3 className="text-lg font-extrabold tracking-tight text-zinc-950">Semantic Knowledge Graph</h3>
          </div>
          <Badge variant="secondary">Interactive Concept Nodes</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Interactive Topology Graph Area (2 Columns) */}
          <Card className="lg:col-span-2 p-6 space-y-4 bg-zinc-50/50 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-zinc-500">Document Concept Links • Click node to examine topology</span>
              <Badge variant="outline" className="font-mono text-[10px]">5 Active Nodes</Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {KNOWLEDGE_GRAPH_NODES.map((node) => {
                const isSelected = selectedNode.id === node.id
                return (
                  <button
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className={`p-4 rounded-2xl border text-left transition-all space-y-2 relative group ${
                      isSelected
                        ? 'border-zinc-950 bg-zinc-950 text-white shadow-modal scale-[1.02]'
                        : 'border-zinc-200 bg-white hover:border-zinc-300 text-zinc-900 shadow-subtle'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${isSelected ? 'bg-white/10 text-white' : 'bg-zinc-100 text-zinc-600'}`}>
                        {node.category}
                      </span>
                      <div className={`h-2 w-2 rounded-full ${isSelected ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-300'}`} />
                    </div>

                    <h4 className="font-bold text-sm leading-snug">{node.label}</h4>

                    <div className="flex items-center gap-1 text-[11px] text-zinc-400 font-mono">
                      <span>{node.connections.length} Links</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>

          {/* Node Detail Inspector Card (1 Column) */}
          <Card className="p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <Badge variant="secondary" className="font-mono text-[10px]">{selectedNode.category}</Badge>
                <span className="text-[10px] font-mono text-zinc-400">Node ID: #{selectedNode.id}</span>
              </div>

              <h3 className="text-base font-extrabold text-zinc-950">{selectedNode.label}</h3>

              <p className="text-xs text-zinc-600 leading-relaxed font-normal bg-zinc-50 p-3.5 rounded-2xl border border-zinc-200/80">
                {selectedNode.summary}
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-100">
              <span className="text-[11px] font-semibold text-zinc-950">Connected Nodes:</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedNode.connections.map((cId) => {
                  const connNode = KNOWLEDGE_GRAPH_NODES.find((n) => n.id === cId)
                  return (
                    <Badge key={cId} variant="outline" className="text-zinc-600 bg-white font-mono text-[10px]">
                      → {connNode?.label || `Node ${cId}`}
                    </Badge>
                  )
                })}
              </div>
            </div>
          </Card>

        </div>
      </section>

      {/* 4. Generated Chapters & Syllabus Hierarchy */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-zinc-950" />
            <h3 className="text-lg font-extrabold tracking-tight text-zinc-950">Synthesized Chapter Outline</h3>
          </div>
          <Badge variant="secondary" className="font-mono">4 Chapters</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {chapters.map((chap, idx) => (
            <Card key={idx} className="p-5 flex items-center justify-between gap-4 hover:border-zinc-300 transition-all">
              <div className="space-y-1 truncate">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-zinc-500 font-mono text-[10px]">
                    {chap.duration}
                  </Badge>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${
                    chap.status === 'Ready' ? 'text-emerald-600' : chap.status === 'Synthesizing' ? 'text-zinc-950 animate-pulse' : 'text-zinc-400'
                  }`}>
                    • {chap.status}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-zinc-950 truncate">{chap.title}</h4>
                <p className="text-xs text-zinc-500 font-mono">{chap.count}</p>
              </div>

              <Button variant="ghost" size="sm" className="shrink-0 gap-1 text-xs font-semibold">
                <span>View</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. Bottom Grid: Quick Actions + RAG Conversations + Workspace Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Actions Card */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-zinc-950" />
              <h3 className="font-bold text-zinc-950">Quick Actions</h3>
            </div>
          </div>

          <div className="space-y-2">
            <Button onClick={onUploadClick} className="w-full justify-between font-semibold" size="default">
              <span className="flex items-center gap-2"><Plus className="h-4 w-4" /> Synthesize Document</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="secondary" className="w-full justify-between text-xs font-semibold">
              <span className="flex items-center gap-2"><Download className="h-4 w-4 text-zinc-500" /> Export Course PDF</span>
              <Badge variant="outline" className="font-mono text-[10px]">PDF</Badge>
            </Button>
            <Button variant="secondary" className="w-full justify-between text-xs font-semibold">
              <span className="flex items-center gap-2"><Brain className="h-4 w-4 text-zinc-500" /> Generate Active Recall Deck</span>
              <Badge variant="outline" className="font-mono text-[10px]">3D</Badge>
            </Button>
          </div>
        </Card>

        {/* Recent Grounded RAG Conversations */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-zinc-950" />
              <h3 className="font-bold text-zinc-950">Grounded RAG Discussions</h3>
            </div>
          </div>

          <div className="space-y-2.5">
            {recentConversations.map((conv, idx) => (
              <div key={idx} className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80 hover:border-zinc-300 transition-all space-y-1">
                <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono">
                  <span>{conv.topic}</span>
                  <span>{conv.time}</span>
                </div>
                <h4 className="font-bold text-zinc-950 text-xs line-clamp-1">{conv.title}</h4>
              </div>
            ))}
          </div>
        </Card>

        {/* Live Workspace Activity Event Feed */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-zinc-950" />
              <h3 className="font-bold text-zinc-950">Workspace Activity</h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-600 font-bold">● Live</span>
          </div>

          <div className="space-y-3">
            {workspaceEvents.map((evt, idx) => {
              const Icon = evt.icon
              return (
                <div key={idx} className="flex items-start gap-3 text-xs border-b border-zinc-100 last:border-0 pb-2.5 last:pb-0">
                  <div className="h-7 w-7 rounded-xl bg-zinc-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className={`h-3.5 w-3.5 ${evt.color}`} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-medium text-zinc-900 leading-snug">{evt.text}</p>
                    <p className="text-[10px] text-zinc-400 font-mono">{evt.time}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

      </section>

    </div>
  )
}
