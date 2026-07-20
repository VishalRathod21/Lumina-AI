import { Link } from "react-router-dom"
import { Clock, Layers, ArrowUpRight } from "lucide-react"
import { Card } from "./card"
import { Badge } from "./badge"
import { Progress } from "./progress"
import { cn } from "../../lib/utils"
import { DashboardCourseCard, Course } from "../../types"

interface CourseCardProps {
  course: Course | DashboardCourseCard | any
  className?: string
}

export function CourseCard({ course, className }: CourseCardProps) {
  const courseId = course.id || course.course_id
  const title = course.title
  const description = course.description || "Synthesized adaptive curriculum with comprehensive chapters and active recall quizzes."
  const progressVal = course.progress ?? course.completion_percentage ?? 0
  const moduleCount = course.module_count ?? course.total_chapters ?? 4
  const estimatedHours = course.estimated_hours ?? 2
  const difficulty = course.difficulty || course.difficulty_level || "Intermediate"

  return (
    <Link to={`/courses/${courseId}`} className="block group">
      <Card
        className={cn(
          "p-6 h-full flex flex-col justify-between border-zinc-200/80 bg-white hover:border-zinc-300 hover:shadow-card-hover transition-all duration-200 relative overflow-hidden group-hover:-translate-y-0.5",
          className
        )}
      >
        <div>
          {/* Header & Badges */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="bg-zinc-100 text-zinc-900 border-zinc-200">
                {course.topic || "AI Synthesis"}
              </Badge>
              {difficulty && (
                <Badge variant="outline" className="text-zinc-500 font-normal">
                  {difficulty}
                </Badge>
              )}
            </div>
            
            <div className="h-7 w-7 rounded-lg bg-zinc-50 border border-zinc-200 text-zinc-400 group-hover:text-zinc-950 group-hover:bg-zinc-100 group-hover:border-zinc-300 flex items-center justify-center transition-all">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>

          {/* Title */}
          <h3 className="text-lg font-bold text-zinc-950 tracking-tight mb-2 group-hover:text-zinc-900 transition-colors line-clamp-2 leading-snug">
            {title}
          </h3>

          {/* Description */}
          <p className="text-sm text-zinc-500 line-clamp-2 leading-relaxed mb-6">
            {description}
          </p>
        </div>

        {/* Footer info & Progress */}
        <div className="space-y-4 pt-4 border-t border-zinc-100">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span className="flex items-center gap-1.5 font-medium">
              <Layers className="h-3.5 w-3.5 text-zinc-400" />
              {moduleCount} Modules
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="h-3.5 w-3.5 text-zinc-400" />
              {estimatedHours}h Est.
            </span>
          </div>

          {/* Progress bar if ongoing */}
          {progressVal > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-zinc-500">Progress</span>
                <span className="text-zinc-950">{Math.round(progressVal)}%</span>
              </div>
              <Progress value={progressVal} className="h-1.5 bg-zinc-100" />
            </div>
          )}
        </div>
      </Card>
    </Link>
  )
}
