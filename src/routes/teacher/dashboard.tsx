import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import { useEffect, useState, useRef, Suspense } from 'react'
import type { Id } from 'convex/_generated/dataModel'

export const Route = createFileRoute('/teacher/dashboard')({
  component: TeacherDashboard,
  errorComponent: ({ error }) => (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 text-center text-left">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Dashboard Error</h2>
        <p className="text-slate-500 mb-8 leading-relaxed">{error.message}</p>
        <button 
          onClick={() => {
              localStorage.removeItem('schooldesk_user');
              window.location.href = '/teacher/login';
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

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  )
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 5v14M5 12h14"/></svg>
  )
}

function BellIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
  )
}

function FileIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
  )
}

function TeacherDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState<{ _id: Id<"users">, name: string, role: string } | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('schooldesk_user')
    if (!storedUser) {
      navigate({ to: '/teacher/login' })
      return
    }
    const parsedUser = JSON.parse(storedUser)
    if (parsedUser.role !== 'teacher') {
      navigate({ to: '/teacher/login' })
      return
    }
    setUser(parsedUser)
  }, [navigate])

  if (!user) return null

  return (
    <Suspense fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-slate-500 font-bold animate-pulse">Loading teacher console...</p>
            </div>
        </div>
    }>
        <DashboardContent teacherId={user._id} teacherName={user.name} />
    </Suspense>
  )
}

function DashboardContent({ teacherId, teacherName }: { teacherId: Id<"users">, teacherName: string }) {
  const { data } = useSuspenseQuery(convexQuery(api.teacher.getDashboardData, { teacherId }))
  const { teacher: teacherData, assignments, notifications, revisionMaterials: revMaterials } = data
  
  const createAssignment = useMutation(api.assignments.createAssignment)
  const generateUploadUrl = useMutation(api.files.generateUploadUrl)
  const createClass = useMutation(api.teacher.createClass)
  const createSubject = useMutation(api.teacher.createSubject)
  const createRevision = useMutation(api.revision.createRevisionMaterial)
  const markRead = useMutation(api.notifications.markRead)
  
  const navigate = useNavigate()

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showClassModal, setShowClassModal] = useState(false)
  const [showSubjectModal, setShowSubjectModal] = useState(false)
  const [showRevisionModal, setShowRevisionModal] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [activeTab, setActiveTab] = useState<'assignments' | 'revision'>('assignments')
  
  // New Assignment State
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [subjectIdx, setSubjectIdx] = useState('0')
  const [dueDate, setDueDate] = useState('')
  const [maxScore, setMaxScore] = useState('100')
  const [allowFile, setAllowFile] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  // Revision Material State
  const [revTitle, setRevTitle] = useState('')
  const [revDesc, setRevDesc] = useState('')
  const [revSubjectIdx, setRevSubjectIdx] = useState('0')
  const [revVisibility, setRevVisibility] = useState<'class' | 'school'>('class')
  const [revFile, setRevFile] = useState<File | null>(null)
  const revFileInputRef = useRef<HTMLInputElement>(null)

  // New Class State
  const [className, setClassName] = useState('')
  const [classLevel, setClassLevel] = useState('')
  const [classStream, setClassStream] = useState('')

  // New Subject State
  const [subjName, setSubjName] = useState('')
  const [subjClassId, setSubjClassId] = useState('')

  const handleLogout = () => {
    localStorage.removeItem('schooldesk_user')
    navigate({ to: '/teacher/login' })
  }

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (teacherData.subjects.length === 0) {
      alert("Please create a subject first.")
      return
    }
    
    setIsSubmitting(true)
    const selectedSubject = teacherData.subjects[parseInt(subjectIdx)]
    
    try {
      let attachmentId: Id<"_storage"> | undefined = undefined;

      if (selectedFile) {
        const postUrl = await generateUploadUrl();
        const result = await fetch(postUrl, {
          method: "POST",
          headers: { "Content-Type": selectedFile.type },
          body: selectedFile,
        });
        const { storageId } = await result.json();
        attachmentId = storageId;
      }

      await createAssignment({
        title,
        description: desc,
        subjectId: selectedSubject._id,
        teacherId,
        classId: selectedSubject.classId,
        dueDate: new Date(dueDate).getTime(),
        isDownloadableOnly: false,
        allowFileAttachment: allowFile,
        maxScore: parseInt(maxScore),
        status: 'published',
        attachmentId,
      })

      setShowCreateModal(false)
      setTitle('')
      setDesc('')
      setDueDate('')
      setSelectedFile(null)
    } catch (err: any) {
      alert(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createClass({ name: className, level: classLevel, stream: classStream })
      setShowClassModal(false)
      setClassName('')
      setClassLevel('')
      setClassStream('')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createSubject({ name: subjName, classId: subjClassId as Id<"classes">, teacherId })
      setShowSubjectModal(false)
      setSubjName('')
      setSubjClassId('')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleCreateRevision = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!revFile) {
      alert("Please select a file to upload.")
      return
    }
    
    setIsSubmitting(true)
    const selectedSubject = teacherData.subjects[parseInt(revSubjectIdx)]
    
    try {
      const postUrl = await generateUploadUrl();
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": revFile.type },
        body: revFile,
      });
      const { storageId } = await result.json();

      await createRevision({
        title: revTitle,
        description: revDesc,
        teacherId,
        subjectId: selectedSubject?._id,
        classId: revVisibility === 'class' ? selectedSubject?.classId : undefined,
        attachmentId: storageId,
        visibility: revVisibility,
      })

      setShowRevisionModal(false)
      setRevTitle('')
      setRevDesc('')
      setRevFile(null)
    } catch (err: any) {
      alert(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-indigo-600 text-white py-4 px-8 flex items-center justify-between shadow-lg sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <BookIcon className="w-8 h-8" />
          <h1 className="text-xl font-bold">Teacher Console</h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-indigo-700 rounded-full transition-colors"
            >
              <BellIcon className="w-6 h-6" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full border-2 border-indigo-600">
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
                <div className="max-h-96 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map(n => (
                      <div 
                        key={n._id} 
                        className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 ${!n.isRead ? 'bg-indigo-50/50' : ''}`}
                        onClick={() => markRead({ id: n._id })}
                      >
                        <p className={`text-sm ${!n.isRead ? 'text-indigo-900 font-medium' : 'text-slate-600'}`}>{n.message}</p>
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
            <div className="text-sm font-medium">{teacherName}</div>
            <div className="text-xs text-indigo-100">{teacherData.regNumber}</div>
          </div>
          <button 
            onClick={handleLogout}
            className="text-sm bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-lg transition-colors font-medium border border-indigo-500"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-8 text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Welcome, Teacher {teacherName.split(' ')[0]}</h2>
            <p className="text-slate-500">Manage your classes and assignments from here.</p>
          </div>
          <div className="flex gap-2">
             <button 
              className="bg-white text-indigo-600 border border-indigo-200 px-4 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-50 shadow-sm transition-all"
              onClick={() => setShowClassModal(true)}
            >
              Add Class
            </button>
            <button 
              className="bg-white text-indigo-600 border border-indigo-200 px-4 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-50 shadow-sm transition-all"
              onClick={() => setShowSubjectModal(true)}
            >
              Add Subject
            </button>
            <button 
              className="bg-indigo-50 text-indigo-700 px-4 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-100 shadow-sm transition-all"
              onClick={() => setShowRevisionModal(true)}
            >
              Post Revision Notes
            </button>
            <button 
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-md transition-all active:scale-95"
              onClick={() => setShowCreateModal(true)}
            >
              <PlusIcon className="w-5 h-5" />
              Create Assignment
            </button>
          </div>
        </div>

        <div className="flex border-b border-slate-200 gap-8">
           <button 
            onClick={() => setActiveTab('assignments')}
            className={`pb-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'assignments' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
           >
            Assignments
           </button>
           <button 
            onClick={() => setActiveTab('revision')}
            className={`pb-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'revision' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
           >
            Revision Materials
           </button>
        </div>

        {/* Create Assignment Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
            <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-indigo-50/30">
                <h3 className="text-xl font-bold text-slate-900">New Assignment</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-white rounded-full transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
              <form onSubmit={handleCreateAssignment} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Assignment Title</label>
                    <input 
                      required value={title} onChange={e => setTitle(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900" 
                      placeholder="e.g. Calculus Midterm Project" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Subject & Class</label>
                    <select 
                      value={subjectIdx} onChange={e => setSubjectIdx(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900"
                    >
                      {teacherData.subjects.length > 0 ? (
                        teacherData.subjects.map((s, i) => (
                          <option key={s._id} value={i}>{s.name} ({s.className})</option>
                        ))
                      ) : (
                        <option value="">No subjects found</option>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Due Date</label>
                    <input 
                      required type="datetime-local" value={dueDate} onChange={e => setDueDate(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Maximum Score</label>
                    <input 
                      required type="number" value={maxScore} onChange={e => setMaxScore(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-600 text-slate-900" 
                    />
                  </div>
                  <div className="flex items-center gap-3 h-full pt-6">
                    <input 
                      type="checkbox" id="allowFile" checked={allowFile} onChange={e => setAllowFile(e.target.checked)}
                      className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" 
                    />
                    <label htmlFor="allowFile" className="text-sm font-semibold text-slate-700">Allow Student PDF Attachments</label>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Attach Document (Optional)</label>
                    <div className="flex items-center gap-4">
                       <button 
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-200 flex items-center gap-2"
                      >
                        <FileIcon className="w-4 h-4" />
                        {selectedFile ? 'Change File' : 'Upload From Computer'}
                      </button>
                      <span className="text-xs text-slate-400 font-medium italic">
                        {selectedFile ? selectedFile.name : 'No file selected (PDF/Word)'}
                      </span>
                      <input 
                        type="file" ref={fileInputRef} className="hidden" 
                        onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Instructions</label>
                    <textarea 
                      required value={desc} onChange={e => setDesc(e.target.value)}
                      rows={4}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900" 
                      placeholder="Detail the steps for the assignment..." 
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button 
                    type="button" onClick={() => setShowCreateModal(false)}
                    className="px-6 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Discard Draft
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="px-10 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {isSubmitting ? "Posting..." : "Post Assignment"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add Class Modal */}
        {showClassModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
            <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-slate-900 text-lg">Add New Class</h3>
                <button onClick={() => setShowClassModal(false)} className="text-slate-400 hover:text-slate-600"><PlusIcon className="w-6 h-6 rotate-45" /></button>
              </div>
              <form onSubmit={handleAddClass} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Class Name</label>
                  <input required value={className} onChange={e => setClassName(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg" placeholder="e.g. Form 3A" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Level</label>
                    <input required value={classLevel} onChange={e => setClassLevel(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg" placeholder="e.g. 3" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Stream</label>
                    <input required value={classStream} onChange={e => setClassStream(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg" placeholder="e.g. A" />
                  </div>
                </div>
                <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold">Save Class</button>
              </form>
            </div>
          </div>
        )}

        {/* Add Subject Modal */}
        {showSubjectModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
            <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="font-bold text-slate-900 text-lg">Add New Subject</h3>
                <button onClick={() => setShowSubjectModal(false)} className="text-slate-400 hover:text-slate-600"><PlusIcon className="w-6 h-6 rotate-45" /></button>
              </div>
              <form onSubmit={handleAddSubject} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Subject Name</label>
                  <input required value={subjName} onChange={e => setSubjName(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg" placeholder="e.g. Mathematics" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Assigned Class</label>
                  <select required value={subjClassId} onChange={e => setSubjClassId(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg">
                    <option value="">Select a class...</option>
                    {teacherData.allClasses.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold">Save Subject</button>
              </form>
            </div>
          </div>
        )}

        {/* Post Revision Modal */}
        {showRevisionModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
            <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-emerald-50/30">
                <h3 className="text-xl font-bold text-slate-900">Post Revision Materials</h3>
                <button onClick={() => setShowRevisionModal(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-white rounded-full transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
              <form onSubmit={handleCreateRevision} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Material Title</label>
                    <input 
                      required value={revTitle} onChange={e => setRevTitle(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900" 
                      placeholder="e.g. History Revision Notes - Term 2" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Visibility</label>
                    <select 
                      value={revVisibility} onChange={e => setRevVisibility(e.target.value as 'class' | 'school')}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900"
                    >
                      <option value="class">Only My Selected Class</option>
                      <option value="school">All Students in School</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Subject Context</label>
                    <select 
                      value={revSubjectIdx} onChange={e => setRevSubjectIdx(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900"
                    >
                      {teacherData.subjects.map((s, i) => (
                        <option key={s._id} value={i}>{s.name} ({s.className})</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Upload Document (PDF/Word)</label>
                    <div className="flex items-center gap-4">
                       <button 
                        type="button"
                        onClick={() => revFileInputRef.current?.click()}
                        className="px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-200 flex items-center gap-2"
                      >
                        <FileIcon className="w-4 h-4" />
                        {revFile ? 'Change File' : 'Upload From Computer'}
                      </button>
                      <span className="text-xs text-slate-400 font-medium italic">
                        {revFile ? revFile.name : 'No file selected'}
                      </span>
                      <input 
                        type="file" ref={revFileInputRef} className="hidden" 
                        onChange={e => setRevFile(e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Brief Description</label>
                    <textarea 
                      required value={revDesc} onChange={e => setRevDesc(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900" 
                      placeholder="e.g. This document covers all the major topics for the upcoming history exam..." 
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button 
                    type="button" onClick={() => setShowRevisionModal(false)}
                    className="px-6 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="px-10 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50"
                  >
                    {isSubmitting ? "Uploading..." : "Post Materials"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* My Classes */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-indigo-600" />
              My Classes & Subjects
            </h3>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <ul className="divide-y divide-slate-100">
                {teacherData.subjects.length > 0 ? (
                  teacherData.subjects.map(subject => (
                    <li key={subject._id} className="p-4 hover:bg-slate-50 transition-colors">
                      <div className="font-bold text-slate-900">{subject.name}</div>
                      <div className="text-sm text-slate-500">{subject.className}</div>
                    </li>
                  ))
                ) : (
                  <li className="p-8 text-center text-slate-400 text-sm italic">You haven't assigned yourself any classes yet. Use "Add Subject" to begin.</li>
                )}
              </ul>
            </div>
          </div>

          {/* Recent Assignments or Revision Materials */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 capitalize">Recent {activeTab}</h3>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {activeTab === 'assignments' ? (
                assignments.length > 0 ? (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                        <th className="px-6 py-3">Assignment</th>
                        <th className="px-6 py-3">Class</th>
                        <th className="px-6 py-3">Due Date</th>
                        <th className="px-6 py-3 text-right">Submissions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {assignments.map(a => (
                        <tr 
                          key={a._id} 
                          className="hover:bg-slate-50 transition-colors cursor-pointer" 
                          onClick={() => navigate({ to: '/teacher/assignment/$assignmentId', params: { assignmentId: a._id } })}
                        >
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-900">{a.title}</div>
                            <div className="text-xs text-slate-500">{a.subjectName}</div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 font-medium">{a.className}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {new Date(a.dueDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm font-black text-indigo-600 text-right">
                            {a.submissionCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-12 text-center">
                    <BookIcon className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                    <h4 className="text-slate-900 font-bold mb-1">No assignments created yet</h4>
                    <p className="text-slate-500 text-sm">Create your first assignment to start tracking student progress.</p>
                  </div>
                )
              ) : (
                revMaterials.length > 0 ? (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                        <th className="px-6 py-3">Title</th>
                        <th className="px-6 py-3">Class/Scope</th>
                        <th className="px-6 py-3">Visibility</th>
                        <th className="px-6 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {revMaterials.map(m => (
                        <tr key={m._id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-900">{m.title}</div>
                            <div className="text-xs text-slate-500">{m.subjectName}</div>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 font-medium">{m.className}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${m.visibility === 'school' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'}`}>
                              {m.visibility}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <a href={m.attachmentUrl} target="_blank" rel="noreferrer" className="text-xs font-black text-indigo-600 hover:underline">Download</a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-12 text-center">
                    <FileIcon className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                    <h4 className="text-slate-900 font-bold mb-1">No revision materials yet</h4>
                    <p className="text-slate-500 text-sm">Upload notes or revision materials for your students.</p>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
