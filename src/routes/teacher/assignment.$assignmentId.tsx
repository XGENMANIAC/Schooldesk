import { createFileRoute, Link } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import { useState } from 'react'
import type { Id } from 'convex/_generated/dataModel'

export const Route = createFileRoute('/teacher/assignment/$assignmentId')({
  component: AssignmentDetails,
})

function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
  )
}

function AssignmentDetails() {
  const { assignmentId } = Route.useParams()
  const { data: assignment } = useSuspenseQuery(convexQuery(api.assignments.getAssignment, { assignmentId: assignmentId as Id<"assignments"> }))
  const { data: submissions } = useSuspenseQuery(convexQuery(api.submissions.listSubmissions, { assignmentId: assignmentId as Id<"assignments"> }))
  
  const [selectedSubId, setSelectedSubId] = useState<Id<"submissions"> | null>(null)

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 py-4 px-8 flex items-center gap-4">
        <Link to="/teacher/dashboard" className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
          <ArrowLeftIcon className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">{assignment.title}</h1>
          <p className="text-xs text-slate-500 font-medium">{assignment.className} • {assignment.subjectName}</p>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Instructions</h3>
            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{assignment.description}</p>
            <div className="mt-6 flex gap-4 text-sm font-medium">
              <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg">Max Score: {assignment.maxScore}</div>
              <div className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg">Due: {new Date(assignment.dueDate).toLocaleDateString()}</div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Student Submissions ({submissions.length})</h3>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {submissions.length > 0 ? (
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Student</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Submitted</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Score</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {submissions.map(s => (
                      <tr key={s._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{s.studentName}</div>
                          <div className="text-xs text-slate-500">{s.regNumber}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {new Date(s.submittedAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            s.status === 'graded' ? 'bg-emerald-100 text-emerald-700' :
                            s.status === 'redo_requested' ? 'bg-red-100 text-red-700' :
                            'bg-indigo-100 text-indigo-700'
                          }`}>
                            {s.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">
                          {s.score !== undefined ? `${s.score}/${assignment.maxScore}` : '--'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => setSelectedSubId(s._id)}
                            className="text-sm font-bold text-indigo-600 hover:text-indigo-700"
                          >
                            Grade Work
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center text-slate-400">No submissions yet.</div>
              )}
            </div>
          </section>
        </div>

        <div className="lg:col-span-1">
          {selectedSubId ? (
            <GradingPanel submissionId={selectedSubId} maxScore={assignment.maxScore} onClose={() => setSelectedSubId(null)} />
          ) : (
            <div className="bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-3xl p-8 text-center">
              <p className="text-indigo-400 font-medium">Select a student submission to begin grading.</p>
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
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden sticky top-24">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <h3 className="font-bold text-slate-900">Grading: {sub.studentName}</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>
      <div className="p-6 space-y-6">
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Student Answer</h4>
          <div className="bg-slate-50 p-4 rounded-xl text-slate-700 text-sm italic border border-slate-100 max-h-48 overflow-y-auto">
            {sub.answers || "No text provided."}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Score (out of {maxScore})</label>
            <input 
              type="number" value={score} onChange={e => setScore(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500" 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Teacher Feedback</label>
            <textarea 
              value={feedback} onChange={e => setFeedback(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500" 
              placeholder="What could the student improve?"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button 
            disabled={isSaving}
            onClick={() => handleGrade('redo_requested')}
            className="px-4 py-3 border border-red-200 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            Request Redo
          </button>
          <button 
            disabled={isSaving}
            onClick={() => handleGrade('graded')}
            className="px-4 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-colors disabled:opacity-50"
          >
            Confirm Grade
          </button>
        </div>
      </div>
    </div>
  )
}
