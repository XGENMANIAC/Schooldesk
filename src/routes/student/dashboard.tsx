import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import { useEffect, useState, Suspense } from 'react'
import type { Id } from 'convex/_generated/dataModel'

export const Route = createFileRoute('/student/dashboard')({
  component: StudentDashboard,
  errorComponent: ({ error }) => (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 text-center">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Portal Error</h2>
        <p className="text-slate-500 mb-8 leading-relaxed">{error.message}</p>
        <button 
          onClick={() => {
              localStorage.removeItem('schooldesk_user');
              window.location.href = '/student/login';
          }}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
        >
          Sign Out & Re-login
        </button>
      </div>
    </div>
  )
})

function BookIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
  )
}

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
  )
}

function BellIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
  )
}

function StudentDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState<{ _id: Id<"users">, name: string, role: string, classId: Id<"classes"> } | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('schooldesk_user')
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser)
      if (parsedUser.role === 'student' && parsedUser.classId) {
        setUser(parsedUser)
      } else {
        // Missing classId or wrong role - force re-login to get fresh data
        localStorage.removeItem('schooldesk_user')
        navigate({ to: '/student/login' })
      }
    } else {
      navigate({ to: '/student/login' })
    }
  }, [navigate])

  if (!user) return null

  return (
    <Suspense fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-slate-500 font-bold animate-pulse">Loading your portal...</p>
            </div>
        </div>
    }>
        <DashboardContent studentId={user._id} studentName={user.name} classId={user.classId} />
    </Suspense>
  )
}

function DashboardContent({ studentId, studentName, classId }: { studentId: Id<"users">, studentName: string, classId: Id<"classes"> }) {
  const { data } = useSuspenseQuery(convexQuery(api.student.getDashboardData, { studentId, classId }))
  const { student: studentData, assignments, notifications, revisionMaterials } = data
  
  const markRead = useMutation(api.notifications.markRead)
  const navigate = useNavigate()

  const [showNotifications, setShowNotifications] = useState(false)
  const [activeTab, setActiveTab] = useState<'assignments' | 'revision'>('assignments')

  const handleLogout = () => {
    localStorage.removeItem('schooldesk_user')
    navigate({ to: '/student/login' })
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-emerald-600 text-white py-4 px-8 flex items-center justify-between shadow-lg sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <BookIcon className="w-8 h-8" />
          <h1 className="text-xl font-bold">Student Portal</h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-emerald-700 rounded-full transition-colors"
            >
              <BellIcon className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full border-2 border-emerald-600">
                  {unreadCount}
                </span>
              )}
            </button>
            
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                  <h4 className="font-bold text-slate-900">Notifications</h4>
                  <span className="text-xs text-slate-500">{unreadCount} unread</span>
                </div>
                <div className="max-h-96 overflow-y-auto text-left">
                  {notifications.length > 0 ? (
                    notifications.map(n => (
                      <div 
                        key={n._id} 
                        className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 ${!n.isRead ? 'bg-emerald-50/50' : ''}`}
                        onClick={() => markRead({ id: n._id })}
                      >
                        <p className={`text-sm ${!n.isRead ? 'text-emerald-900 font-medium' : 'text-slate-600'}`}>{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {new Date(n._creationTime).toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-slate-400 text-sm">No notifications</div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="text-right hidden sm:block">
            <div className="text-sm font-medium">{studentName}</div>
            <div className="text-xs text-emerald-100">{studentData.className} • {studentData.regNumber}</div>
          </div>
          <button 
            onClick={handleLogout}
            className="text-sm bg-emerald-700 hover:bg-emerald-800 px-4 py-2 rounded-lg transition-colors font-medium border border-emerald-500"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Hello, {studentName.split(' ')[0]}!</h2>
            <p className="text-slate-500">You are in {studentData.className}. Here are your active assignments.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-slate-500 text-sm font-bold uppercase mb-1">Pending Tasks</div>
            <div className="text-3xl font-black text-slate-900">
              {assignments.filter((a: any) => a.submissionStatus === 'pending' || a.submissionStatus === 'redo_requested').length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-emerald-500 text-sm font-bold uppercase mb-1">Notes Available</div>
            <div className="text-3xl font-black text-slate-900">
              {revisionMaterials.length}
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-left">
            <div className="text-indigo-500 text-sm font-bold uppercase mb-1">Classroom</div>
            <div className="text-xl font-black text-slate-900 truncate">
              {studentData.className}
            </div>
          </div>
        </div>

        <div className="flex border-b border-slate-200 gap-8">
           <button 
            onClick={() => setActiveTab('assignments')}
            className={`pb-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'assignments' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
           >
            My Assignments
           </button>
           <button 
            onClick={() => setActiveTab('revision')}
            className={`pb-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'revision' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
           >
            Revision Materials
           </button>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-left">
            {activeTab === 'assignments' ? (
              assignments.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                      <th className="px-6 py-3">Assignment</th>
                      <th className="px-6 py-3">Subject</th>
                      <th className="px-6 py-3">Due Date</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {assignments.map((a: any) => (
                      <tr 
                        key={a._id} 
                        className="hover:bg-slate-50 transition-colors cursor-pointer" 
                        onClick={() => navigate({ to: '/student/assignment/$assignmentId', params: { assignmentId: a._id } })}
                      >
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{a.title}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">{a.subjectName}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {new Date(a.dueDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            a.submissionStatus === 'graded' ? 'bg-indigo-100 text-indigo-700' :
                            a.submissionStatus === 'submitted' ? 'bg-emerald-100 text-emerald-700' :
                            a.submissionStatus === 'redo_requested' ? 'bg-red-100 text-red-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {a.submissionStatus === 'pending' ? 'Not Started' : a.submissionStatus.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-900 text-right">
                          {a.score !== undefined ? `${a.score}%` : '--'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center">
                  <CheckCircleIcon className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-slate-900 font-bold mb-1">No assignments yet</h4>
                  <p className="text-slate-500 text-sm">Your teachers haven't posted any assignments for your class yet.</p>
                </div>
              )
            ) : (
              revisionMaterials.length > 0 ? (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                      <th className="px-6 py-3">Title</th>
                      <th className="px-6 py-3">Subject</th>
                      <th className="px-6 py-3">Posted By</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {revisionMaterials.map((m: any) => (
                      <tr key={m._id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{m.title}</div>
                          <div className="text-xs text-slate-400 truncate max-w-xs">{m.description}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">{m.subjectName || 'General'}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{m.teacherName}</td>
                        <td className="px-6 py-4 text-right">
                          <a 
                            href={m.attachmentUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg text-xs font-black hover:bg-emerald-100 transition-colors"
                          >
                            Read Note
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="p-12 text-center">
                  <BookIcon className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-slate-900 font-bold mb-1">No revision materials</h4>
                  <p className="text-slate-500 text-sm">There are no study notes available for you at the moment.</p>
                </div>
              )
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
