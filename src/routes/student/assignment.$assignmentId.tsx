import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation, useQuery } from 'convex/react'
import { api } from 'convex/_generated/api'
import { useState, useEffect } from 'react'
import type { Id } from 'convex/_generated/dataModel'

export const Route = createFileRoute('/student/assignment/$assignmentId')({
  component: AssignmentSubmission,
})

function ArrowLeftIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
  )
}

function FileIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
  )
}

function AssignmentSubmission() {
  const { assignmentId } = Route.useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState<{ _id: Id<"users">, name: string, regNumber: string } | null>(null)

  const { data: assignment } = useSuspenseQuery(convexQuery(api.assignments.getAssignment, { assignmentId: assignmentId as Id<"assignments"> }))
  const submitMutation = useMutation(api.submissions.submitWork)

  useEffect(() => {
    const storedUser = localStorage.getItem('schooldesk_user')
    if (storedUser) {
      setStudent(JSON.parse(storedUser))
    } else {
      navigate({ to: '/student/login' })
    }
  }, [navigate])

  // Get current submission if any
  const submissions = useQuery(api.submissions.listSubmissions, { assignmentId: assignmentId as Id<"assignments"> })
  const mySubmission = submissions?.find(s => s.regNumber === student?.regNumber)
  const fullSub = useQuery(api.submissions.getSubmissionDetails, mySubmission ? { submissionId: mySubmission._id } : "skip" as any)

  const [answers, setAnswers] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (fullSub?.answers) setAnswers(fullSub.answers)
  }, [fullSub])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!student) return
    setIsSubmitting(true)
    try {
      await submitMutation({
        assignmentId: assignmentId as Id<"assignments">,
        studentId: student._id,
        answers
      })
      alert('Assignment submitted successfully!')
      navigate({ to: '/student/dashboard' })
    } catch (err: any) {
      alert(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!student) return null

  const isGraded = fullSub?.status === 'graded'
  const isRedo = fullSub?.status === 'redo_requested'

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-left">
      <header className="bg-white border-b border-slate-200 py-4 px-8 flex items-center gap-4 sticky top-0 z-10 shadow-sm">
        <Link to="/student/dashboard" className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600">
          <ArrowLeftIcon className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">{assignment.title}</h1>
          <p className="text-xs text-slate-500 font-medium italic">Teacher: {assignment.teacherName} • Due: {new Date(assignment.dueDate).toLocaleString()}</p>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-5xl mx-auto w-full space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 -mr-12 -mt-12 rounded-full opacity-50" />
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2 relative z-10">
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                Task Instructions
              </h3>
              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap relative z-10">{assignment.description}</p>
              
              {assignment.attachmentUrl && (
                <div className="mt-6 p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl">
                  <div className="flex items-center gap-3 mb-3">
                    <FileIcon className="w-5 h-5 text-indigo-600" />
                    <span className="text-xs font-bold text-indigo-900">Reference Material</span>
                  </div>
                  <a 
                    href={assignment.attachmentUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block w-full py-2 bg-white border border-indigo-200 text-indigo-600 text-center rounded-lg text-xs font-black hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                  >
                    View Document
                  </a>
                </div>
              )}
            </section>

            <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Submission Status</h3>
               <div className="space-y-4">
                  <div className="flex items-center justify-between">
                     <span className="text-xs text-slate-500 font-medium">Status</span>
                     <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter shadow-sm ${
                        fullSub?.status === 'graded' ? 'bg-emerald-500 text-white' :
                        fullSub?.status === 'redo_requested' ? 'bg-red-500 text-white' :
                        fullSub?.status === 'submitted' ? 'bg-indigo-500 text-white' :
                        'bg-slate-100 text-slate-400'
                     }`}>
                        {fullSub?.status?.replace('_', ' ') || 'not started'}
                     </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                     <span className="text-xs text-slate-500 font-medium">Max Score</span>
                     <span className="text-sm font-black text-slate-900">{assignment.maxScore} pts</span>
                  </div>
               </div>
            </section>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {isRedo && (
              <section className="bg-red-50 border-2 border-red-100 p-6 rounded-3xl animate-in slide-in-from-top duration-300">
                <h4 className="text-red-700 font-black flex items-center gap-2 mb-2 text-sm uppercase tracking-wider">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                  Action Required: Redo
                </h4>
                <div className="bg-white/50 p-4 rounded-xl text-red-600 text-sm font-medium italic border border-red-100">
                  "{fullSub?.feedback}"
                </div>
              </section>
            )}

            {isGraded ? (
              <section className="bg-emerald-50 border-2 border-emerald-100 p-10 rounded-3xl text-center shadow-xl shadow-emerald-50/50 animate-in zoom-in duration-300">
                <div className="relative inline-block mb-6">
                   <div className="absolute inset-0 bg-emerald-200 blur-2xl opacity-30 animate-pulse" />
                   <div className="relative text-emerald-600 font-black text-7xl flex items-baseline gap-1">
                      {fullSub.score}
                      <span className="text-2xl text-emerald-300">/ {assignment.maxScore}</span>
                   </div>
                </div>
                <h4 className="text-emerald-700 font-black uppercase tracking-widest text-sm mb-6 flex items-center justify-center gap-3">
                   <span className="h-0.5 w-8 bg-emerald-200" />
                   Teacher's Evaluation
                   <span className="h-0.5 w-8 bg-emerald-200" />
                </h4>
                <div className="bg-white p-6 rounded-2xl text-slate-600 text-sm italic shadow-inner border border-emerald-100/50 leading-relaxed font-serif">
                  "{fullSub.feedback || "Great job!"}"
                </div>
                <div className="mt-8">
                   <Link to="/student/dashboard" className="px-8 py-3 bg-white border border-emerald-200 text-emerald-600 rounded-xl font-bold hover:bg-emerald-50 transition-all text-sm">
                      Back to My Tasks
                   </Link>
                </div>
              </section>
            ) : (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                   <h3 className="text-lg font-black text-slate-900">Workspace</h3>
                   <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      {isSubmitting ? "Syncing..." : (fullSub ? "Last synced recently" : "Drafting...")}
                   </div>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden focus-within:ring-4 focus-within:ring-indigo-100 focus-within:border-indigo-400 transition-all">
                    <textarea 
                      required value={answers} onChange={e => setAnswers(e.target.value)}
                      rows={15}
                      disabled={isSubmitting}
                      className="w-full p-10 text-slate-900 placeholder:text-slate-200 focus:outline-none focus:ring-0 resize-none min-h-[400px] leading-relaxed font-medium" 
                      placeholder="Start typing your response here... Be detailed and clear." 
                    />
                    <div className="bg-slate-50 p-6 border-t border-slate-100 flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Submission Status</span>
                        <span className="text-xs text-slate-500 font-medium italic">
                          {fullSub ? `Submitted on ${new Date(fullSub.submittedAt).toLocaleDateString()}` : "Not submitted yet"}
                        </span>
                      </div>
                      <button 
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-emerald-600 text-white px-12 py-4 rounded-2xl font-black hover:bg-emerald-700 shadow-xl shadow-emerald-200 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                      >
                        {isSubmitting ? "Uploading..." : (fullSub ? "Update Submission" : "Submit Work")}
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                      </button>
                    </div>
                  </div>
                </form>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
