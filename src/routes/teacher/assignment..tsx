import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import { useState } from 'react'
import type { Id } from 'convex/_generated/dataModel'

export const Route = createFileRoute('/teacher/assignment/')({
  component: TeacherAssignmentDetail,
})

function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
  )
}

function TeacherAssignmentDetail() {
  const { assignmentId } = Route.useParams()
  const { data: assignment } = useSuspenseQuery(convexQuery(api.assignments.getAssignment, { assignmentId: assignmentId as Id<"assignments"> }))
  const { data: tracking } = useSuspenseQuery(convexQuery(api.teacher.getAssignmentTracking, { assignmentId: assignmentId as Id<"assignments"> }))
  
  const [selectedSubId, setSelectedSubId] = useState<Id<"submissions"> | null>(null)
  const [filter, setFilter] = useState<'all' | 'submitted' | 'poorly_done' | 'not_accessed' | 'redone'>('all')

  const filteredTracking = tracking.filter(t => {
    if (filter === 'all') return true
    if (filter === 'submitted') return t.status === 'submitted' || t.status === 'graded'
    if (filter === 'poorly_done') return t.gradeCategory === 'poorly_done'
    if (filter === 'not_accessed') return t.status === 'not_accessed'
    if (filter === 'redone') return t.redoCount > 0
    return true
  })

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-left">
      <header className="bg-white border-b border-slate-200 py-4 px-8 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <Link to="/teacher/dashboard" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeftIcon className="w-5 h-5 text-slate-600" />
          </Link>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">{assignment.title}</h1>
            <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md">{assignment.subjectName}</span>
                <span className="text-xs text-slate-400 font-medium tracking-tight">{assignment.className}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Student Tracking</h3>
              <div className="flex gap-2">
                {(['all', 'submitted', 'poorly_done', 'not_accessed', 'redone'] as const).map(f => (
                   <button 
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tight transition-all ${filter === f ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-white text-slate-400 hover:text-slate-600 border border-slate-200'}`}
                   >
                    {f.replace('_', ' ')}
                   </button>
                ))}
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] text-slate-400 font-black uppercase tracking-widest bg-slate-50/30">
                    <th className="px-6 py-4">Student</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Score</th>
                    <th className="px-6 py-4">Activity</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredTracking.map(t => (
                    <tr key={t.studentId} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">{t.studentName}</div>
                        <div className="text-[10px] text-slate-400 font-medium">{t.regNumber}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                           <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter shadow-sm ${
                              t.status === 'graded' ? 'bg-emerald-500 text-white' :
                              t.status === 'submitted' ? 'bg-indigo-500 text-white' :
                              t.status === 'redo_requested' ? 'bg-amber-500 text-white' :
                              t.status === 'viewed' ? 'bg-blue-100 text-blue-600 border border-blue-200' :
                              'bg-slate-100 text-slate-400 border border-slate-200'
                           }`}>
                              {t.status === 'viewed' ? 'Pending' : t.status.replace('_', ' ')}
                           </span>
                           {t.redoCount > 0 && (
                              <span className="bg-red-50 text-red-500 text-[9px] font-black px-1.5 py-0.5 rounded border border-red-100 animate-pulse">
                                Redo ({t.redoCount})
                              </span>
                           )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {t.score !== undefined ? (
                           <div className="flex flex-col">
                              <span className="text-sm font-black text-slate-900">{t.score}/{assignment.maxScore}</span>
                              <span className={`text-[9px] font-bold uppercase ${t.gradeCategory === 'well_done' ? 'text-emerald-500' : t.gradeCategory === 'poorly_done' ? 'text-red-500' : t.gradeCategory === 'average' ? 'text-amber-500' : 'text-slate-400'}`}>
                                 {t.gradeCategory?.replace('_', ' ')}
                              </span>
                           </div>
                        ) : '--'}
                      </td>
                      <td className="px-6 py-4 text-[10px] text-slate-400 font-medium">
                        {t.lastActivity ? new Date(t.lastActivity).toLocaleString() : 'No activity'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {t.submissionId && (
                           <button 
                            onClick={() => setSelectedSubId(t.submissionId!)}
                            className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-tight transition-all ${selectedSubId === t.submissionId ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                           >
                            {t.status === 'graded' ? 'Re-mark' : 'Grade'}
                           </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredTracking.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-slate-400 text-sm italic">
                        No students found matching this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="lg:col-span-1">
          {selectedSubId ? (
            <GradingPanel submissionId={selectedSubId} maxScore={assignment.maxScore} onClose={() => setSelectedSubId(null)} />
          ) : (
            <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-12 text-center sticky top-24">
               <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                  <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>
               </div>
               <h4 className="text-slate-900 font-black text-sm uppercase tracking-widest mb-2">Ready to Evaluate</h4>
               <p className="text-slate-500 text-xs leading-relaxed">Select a student submission from the list to review their work and provide feedback.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function GradingPanel({ submissionId, maxScore, onClose }: { submissionId: Id<"submissions">, maxScore: number, onClose: () => void }) {
  const { data: sub } = useSuspenseQuery(convexQuery(api.submissions.getSubmissionDetails, { submissionId }))
  const gradeMutation = useMutation(api.submissions.gradeWork)
  const [score, setScore] = useState(sub.score?.toString() || '')
  const [feedback, setFeedback] = useState(sub.feedback || '')
  const [isSaving, setIsSaving] = useState(false)

  const handleGrade = async (status: 'graded' | 'redo_requested') => {
    if (status === 'graded' && !score) {
      alert("Please provide a score before confirming grade.")
      return
    }
    
    setIsSaving(true)
    try {
      await gradeMutation({
        submissionId,
        score: parseInt(score) || 0,
        feedback,
        status
      })
      onClose()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden sticky top-24 animate-in slide-in-from-right duration-300 text-left">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest">Reviewing: {sub.studentName}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-white rounded-full transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
      <div className="p-8 space-y-8">
        <div>
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Student Workspace Output</h4>
          <div className="bg-slate-50 p-8 rounded-2xl text-slate-900 text-sm border border-slate-100 max-h-64 overflow-y-auto leading-relaxed font-medium whitespace-pre-wrap shadow-inner">
            {sub.answers || "The student has not provided any text response."}
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Score Assessment (Out of {maxScore})</label>
            <div className="relative">
               <input
                 type="number" value={score} onChange={e => setScore(e.target.value)}
                 className="w-full pl-6 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-black focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all text-xl"
                 placeholder="0"
               />
               <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-bold">pts</span>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Private Feedback to Student</label>
            <textarea
              value={feedback} onChange={e => setFeedback(e.target.value)}
              rows={4}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-sm font-medium focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all resize-none"
              placeholder="What did they do well? What needs improvement?"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
          <button
            disabled={isSaving}
            onClick={() => handleGrade('redo_requested')}
            className="py-4 border border-red-200 text-red-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-red-50 transition-all disabled:opacity-50 active:scale-95 shadow-sm"
          >
            Send Back for Redo
          </button>
          <button
            disabled={isSaving}
            onClick={() => handleGrade('graded')}
            className="py-4 bg-indigo-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all disabled:opacity-50 active:scale-95"
          >
            {isSaving ? "Saving..." : "Confirm Evaluation"}
          </button>
        </div>
      </div>
    </div>
  )
}
