import { useState, useEffect } from 'react'
import {
  Clock,
  Award,
  Flame,
  TrendingUp,
  Brain,
  Activity,
  BarChart2,
  Sparkles,
  Zap,
  Target,
  AlertTriangle,
  ArrowUpRight,
  Layers,
  ChevronRight
} from 'lucide-react'
import { getDashboard } from '../api/dashboard'
import { DashboardResponse } from '../types'
import { LoadingState } from '../components/ui/LoadingState'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Progress } from '../components/ui/progress'
import { Button } from '../components/ui/button'

export default function AnalyticsPage() {
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedTimeframe, setSelectedTimeframe] = useState<'week' | 'month' | 'all'>('week')

  useEffect(() => {
    document.title = 'Learning Telemetry | Lumina AI'
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const res = await getDashboard()
      setData(res)
    } catch (err) {
      console.error('Failed to load analytics', err)
    } finally {
      setLoading(false)
    }
  }

  const stats = data?.stats || {
    total_courses: 3,
    total_lessons_completed: 18,
    total_time_spent_hours: 14.8,
    average_quiz_score: 92,
    current_streak_days: 5
  }

  // Weekly study hours data (Mon - Sun)
  const weeklyActivity = [
    { day: 'Mon', hours: 2.1, target: 2.0, completed: true },
    { day: 'Tue', hours: 3.4, target: 2.0, completed: true },
    { day: 'Wed', hours: 1.8, target: 2.0, completed: false },
    { day: 'Thu', hours: 2.9, target: 2.0, completed: true },
    { day: 'Fri', hours: 4.2, target: 2.0, completed: true },
    { day: 'Sat', hours: 0.8, target: 1.5, completed: false },
    { day: 'Sun', hours: 2.4, target: 1.5, completed: true }
  ]

  const maxHours = Math.max(...weeklyActivity.map((d) => d.hours))

  // Concept Retention Breakdown
  const conceptTelemetry = [
    { concept: 'Self-Attention Mechanisms', category: 'Core Concept', accuracy: 96, recallScore: 94, status: 'Mastered' },
    { concept: 'Scaled Dot-Product Formula', category: 'Math Derivation', accuracy: 68, recallScore: 62, status: 'Review Needed' },
    { concept: 'Multi-Head Attention Projections', category: 'Architecture', accuracy: 88, recallScore: 85, status: 'Proficient' },
    { concept: 'Positional Sinusoidal Embeddings', category: 'Sequence Encoding', accuracy: 91, recallScore: 90, status: 'Mastered' },
    { concept: 'Encoder-Decoder Layer Normalization', category: 'Sublayer', accuracy: 74, recallScore: 71, status: 'In Progress' }
  ]

  return (
    <div className="space-y-10 font-sans text-xs">
      
      {/* 1. Telemetry Header & Timeframe Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-200/80 pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1 bg-zinc-950 text-white border-zinc-950">
              <Activity className="h-3 w-3 text-emerald-400" />
              <span>Retention Telemetry</span>
            </Badge>
            <span className="text-zinc-400">•</span>
            <span className="text-xs font-mono text-zinc-500">Updated Real-Time</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 flex items-center gap-3">
            <span>Learning Insights & Velocity</span>
          </h1>

          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed font-normal">
            Real-time measurement of memory retention, active recall accuracy, study velocity, and concept mastery curves.
          </p>
        </div>

        {/* Timeframe Selector */}
        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl shrink-0 self-start md:self-auto">
          {(['week', 'month', 'all'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setSelectedTimeframe(tf)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase tracking-wider transition-all ${
                selectedTimeframe === tf
                  ? 'bg-zinc-950 text-white font-semibold shadow-subtle'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              {tf === 'week' ? 'This Week' : tf === 'month' ? 'This Month' : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState message="Calculating retention metrics & cognitive telemetry..." />
      ) : (
        <div className="space-y-10">
          
          {/* 2. Top Metric Grid (6 High-Impact Telemetry Indicators) */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            
            {/* Learning Time */}
            <Card className="p-5 space-y-2 border-zinc-200/80 bg-white">
              <div className="flex items-center justify-between text-zinc-500 font-mono text-[10px]">
                <span>Focus Time</span>
                <Clock className="h-3.5 w-3.5 text-zinc-400" />
              </div>
              <div className="text-2xl font-extrabold text-zinc-950 font-mono">{stats.total_time_spent_hours}h</div>
              <div className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3" /> +2.4h vs last week
              </div>
            </Card>

            {/* Recall Score */}
            <Card className="p-5 space-y-2 border-zinc-200/80 bg-white">
              <div className="flex items-center justify-between text-zinc-500 font-mono text-[10px]">
                <span>Recall Score</span>
                <Brain className="h-3.5 w-3.5 text-zinc-400" />
              </div>
              <div className="text-2xl font-extrabold text-zinc-950 font-mono">94%</div>
              <div className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3" /> +5% Active Recall
              </div>
            </Card>

            {/* Quiz Accuracy */}
            <Card className="p-5 space-y-2 border-zinc-200/80 bg-white">
              <div className="flex items-center justify-between text-zinc-500 font-mono text-[10px]">
                <span>Quiz Accuracy</span>
                <Award className="h-3.5 w-3.5 text-zinc-400" />
              </div>
              <div className="text-2xl font-extrabold text-zinc-950 font-mono">{stats.average_quiz_score}%</div>
              <div className="text-[10px] text-zinc-500 font-mono">18 Chapter Quizzes</div>
            </Card>

            {/* Completion Rate */}
            <Card className="p-5 space-y-2 border-zinc-200/80 bg-white">
              <div className="flex items-center justify-between text-zinc-500 font-mono text-[10px]">
                <span>Completion</span>
                <Target className="h-3.5 w-3.5 text-zinc-400" />
              </div>
              <div className="text-2xl font-extrabold text-zinc-950 font-mono">78%</div>
              <div className="text-[10px] text-zinc-500 font-mono">Across 3 Courses</div>
            </Card>

            {/* Knowledge Growth */}
            <Card className="p-5 space-y-2 border-zinc-200/80 bg-white">
              <div className="flex items-center justify-between text-zinc-500 font-mono text-[10px]">
                <span>Concepts Mastered</span>
                <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
              </div>
              <div className="text-2xl font-extrabold text-zinc-950 font-mono">+42</div>
              <div className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3" /> 5 New this week
              </div>
            </Card>

            {/* Daily Streak */}
            <Card className="p-5 space-y-2 border-zinc-950 bg-zinc-950 text-white shadow-modal">
              <div className="flex items-center justify-between text-zinc-400 font-mono text-[10px]">
                <span>Daily Streak</span>
                <Flame className="h-3.5 w-3.5 text-amber-400" />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">{stats.current_streak_days} Days</div>
              <div className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">
                🔥 Active Streak
              </div>
            </Card>

          </div>

          {/* 3. Middle Grid: Weekly Activity Chart + AI Retention Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Weekly Study Velocity Chart (2 Columns) */}
            <Card className="lg:col-span-2 p-6 sm:p-8 space-y-6 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <BarChart2 className="h-4 w-4 text-zinc-950" />
                    <h3 className="text-lg font-extrabold text-zinc-950">Weekly Study Velocity</h3>
                  </div>
                  <p className="text-xs text-zinc-500 font-normal">Daily focus hours compared against 2.0h/day benchmark goal.</p>
                </div>

                <Badge variant="outline" className="font-mono text-[10px]">
                  Avg 2.5h / day
                </Badge>
              </div>

              {/* Minimal Bar Visualization */}
              <div className="space-y-6 pt-2">
                <div className="grid grid-cols-7 gap-3 items-end h-48 pt-6 pb-2 border-b border-zinc-100 px-2">
                  {weeklyActivity.map((act) => {
                    const heightPercent = (act.hours / maxHours) * 100
                    return (
                      <div key={act.day} className="flex flex-col items-center gap-2 h-full justify-end group">
                        <span className="text-[10px] font-mono text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          {act.hours}h
                        </span>
                        <div className="w-full bg-zinc-100 rounded-xl overflow-hidden h-full flex items-end">
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className={`w-full rounded-t-xl transition-all duration-300 ${
                              act.completed ? 'bg-zinc-950 group-hover:bg-zinc-800' : 'bg-zinc-300'
                            }`}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-zinc-700">{act.day}</span>
                      </div>
                    )
                  })}
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-500 font-mono pt-1">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-950" /> Target Met (≥ 2.0h)
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" /> Below Target
                  </span>
                </div>
              </div>
            </Card>

            {/* AI Retention Insights Box (1 Column) */}
            <Card className="p-6 sm:p-8 space-y-5 bg-zinc-50/60 border-zinc-200/80 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-zinc-200/80 pb-3">
                  <Brain className="h-4 w-4 text-zinc-950" />
                  <h3 className="font-extrabold text-zinc-950 text-base">Gemini Retention Insights</h3>
                </div>

                <div className="space-y-3">
                  {/* Focus Recommendation */}
                  <div className="p-4 rounded-2xl bg-white border border-zinc-200 space-y-1.5 shadow-subtle">
                    <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle className="h-3.5 w-3.5" /> Action Needed: Scaled Dot-Product
                    </span>
                    <p className="text-zinc-600 leading-relaxed text-xs">
                      Quiz accuracy fell to 68% on mathematical proofs. Schedule a 10-minute active recall session today.
                    </p>
                  </div>

                  {/* Mastery Peak */}
                  <div className="p-4 rounded-2xl bg-white border border-zinc-200 space-y-1.5 shadow-subtle">
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5" /> Peak Velocity: Self-Attention
                    </span>
                    <p className="text-zinc-600 leading-relaxed text-xs">
                      94% memory retention score recorded over 3 consecutive active recall tests.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-200/80">
                <Button className="w-full justify-between font-semibold" size="default">
                  <span>Start Recommended Review</span>
                  <Zap className="h-4 w-4" />
                </Button>
              </div>
            </Card>

          </div>

          {/* 4. Concept Retention & Mastery Breakdown Table */}
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-zinc-950" />
                <h3 className="text-lg font-extrabold tracking-tight text-zinc-950">Concept Mastery Index</h3>
              </div>
              <Badge variant="secondary">5 Concepts Evaluated</Badge>
            </div>

            <Card className="overflow-hidden border border-zinc-200/80 bg-white">
              <div className="divide-y divide-zinc-100">
                {conceptTelemetry.map((item, idx) => (
                  <div key={idx} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50/50 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-zinc-950 text-sm">{item.concept}</span>
                        <Badge variant="outline" className="text-[10px] font-mono text-zinc-500">
                          {item.category}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-zinc-500 font-mono">
                        Recall Score: {item.recallScore}% • Quiz Score: {item.accuracy}%
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0">
                      <div className="w-32 space-y-1 text-right">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${
                          item.status === 'Mastered' ? 'text-emerald-600' : item.status === 'Review Needed' ? 'text-amber-600 font-extrabold' : 'text-zinc-950'
                        }`}>
                          {item.status}
                        </span>
                        <Progress value={item.recallScore} className="h-1.5" />
                      </div>

                      <Button variant="ghost" size="sm" className="text-xs text-zinc-600 font-semibold gap-1">
                        <span>Review</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </section>

        </div>
      )}

    </div>
  )
}
