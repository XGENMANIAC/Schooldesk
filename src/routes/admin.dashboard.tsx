import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useMutation } from 'convex/react'
import { api } from 'convex/_generated/api'
import { useState } from 'react'

export const Route = createFileRoute('/admin/dashboard')({
  component: AdminDashboard,
})

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  )
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"/><path d="M12 5v14"/></svg>
  )
}

function AdminDashboard() {
  const { data: users } = useSuspenseQuery(convexQuery(api.users.listUsers, {}))
  const { data: classes } = useSuspenseQuery(convexQuery(api.admin.listClasses, {}))
  const toggleStatus = useMutation(api.users.toggleUserStatus)
  const createUser = useMutation(api.admin.createUser)
  const navigate = useNavigate()
  
  const [filter, setFilter] = useState<'all' | 'teacher' | 'student'>('all')
  const [showAddUser, setShowAddUser] = useState(false)
  
  // New User Form State
  const [newName, setNewName] = useState('')
  const [newReg, setNewReg] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPass, setNewPass] = useState('')
  const [newRole, setNewRole] = useState<'teacher' | 'student'>('student')
  const [newClassId, setNewClassId] = useState<string>('')

  const handleLogout = () => {
    localStorage.removeItem('schooldesk_user')
    navigate({ to: '/admin' })
  }

  const generatePassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
    let pass = ''
    for (let i = 0; i < 10; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setNewPass(pass)
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createUser({
        name: newName,
        regNumber: newReg,
        email: newEmail,
        password: newPass,
        role: newRole,
        classId: newRole === 'student' ? (newClassId as any) : undefined
      })
      setShowAddUser(false)
      // Reset form
      setNewName('')
      setNewReg('')
      setNewEmail('')
      setNewPass('')
    } catch (err: any) {
      alert(err.message)
    }
  }

  const filteredUsers = (users as any[]).filter(u => filter === 'all' || u.role === filter)

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-slate-900 text-white py-4 px-8 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <UsersIcon className="w-8 h-8" />
          <h1 className="text-xl font-bold">SchoolDesk Admin</h1>
        </div>
        <button 
          onClick={handleLogout}
          className="text-sm bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg transition-colors font-medium border border-slate-700"
        >
          Sign Out
        </button>
      </header>

      <main className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">User Management</h2>
            <p className="text-slate-500">Monitor and manage all system users from this panel.</p>
          </div>
          <button 
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
            onClick={() => setShowAddUser(true)}
          >
            <PlusIcon className="w-5 h-5" />
            Register New User
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit shadow-sm">
          <button 
            onClick={() => setFilter('all')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filter === 'all' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            All Users
          </button>
          <button 
            onClick={() => setFilter('teacher')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filter === 'teacher' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            Teachers
          </button>
          <button 
            onClick={() => setFilter('student')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${filter === 'student' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            Students
          </button>
        </div>

        {/* Add User Modal */}
        {showAddUser && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-xl font-bold text-slate-900">Register New User</h3>
                <button onClick={() => setShowAddUser(false)} className="text-slate-400 hover:text-slate-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>
              <form onSubmit={handleAddUser} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Full Name</label>
                    <input 
                      required value={newName} onChange={e => setNewName(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900" 
                      placeholder="e.g. John Doe" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Reg Number / Username</label>
                    <input 
                      required value={newReg} onChange={e => setNewReg(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900" 
                      placeholder="e.g. STU-2025-001" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Email Address</label>
                    <input 
                      required type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900" 
                      placeholder="john@school.edu" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Temporary Password</label>
                    <div className="flex gap-2">
                      <input 
                        required value={newPass} onChange={e => setNewPass(e.target.value)}
                        className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900" 
                      />
                      <button 
                        type="button" onClick={generatePassword}
                        className="px-4 bg-slate-200 hover:bg-slate-300 rounded-xl text-slate-700 transition-colors"
                      >
                        Roll
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">System Role</label>
                    <div className="flex gap-4 pt-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" checked={newRole === 'teacher'} onChange={() => setNewRole('teacher')} className="w-4 h-4 text-indigo-600" />
                        <span className="text-sm font-semibold text-slate-700">Teacher</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" checked={newRole === 'student'} onChange={() => setNewRole('student')} className="w-4 h-4 text-indigo-600" />
                        <span className="text-sm font-semibold text-slate-700">Student</span>
                      </label>
                    </div>
                  </div>
                  {newRole === 'student' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Assigned Class</label>
                      <select 
                        required value={newClassId} onChange={e => setNewClassId(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-900"
                      >
                        <option value="">Select a class...</option>
                        {(classes as any[]).map(c => (
                          <option key={c._id} value={c._id}>{c.name} ({c.level})</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button 
                    type="button" onClick={() => setShowAddUser(false)}
                    className="px-6 py-3 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-10 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-95"
                  >
                    Confirm Registration
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* User Table */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">User Details</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">System Role</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map(user => (
                <tr key={user._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">{user.name}</div>
                    <div className="text-sm text-slate-500">{user.regNumber} • {user.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                      user.role === 'admin' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                      user.role === 'teacher' ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' :
                      'bg-emerald-100 text-emerald-700 border border-emerald-200'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      <span className={`text-sm font-medium ${user.isActive ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {user.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {user.role !== 'admin' && (
                      <button 
                        onClick={() => toggleStatus({ id: user._id, isActive: !user.isActive })}
                        className={`text-sm font-bold ${user.isActive ? 'text-red-600 hover:text-red-700' : 'text-emerald-600 hover:text-emerald-700'} transition-colors`}
                      >
                        {user.isActive ? 'Deactivate' : 'Activate User'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
