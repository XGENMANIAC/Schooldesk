import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function SchoolIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 3 10 4.5V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7.5L12 3Z"/><path d="M12 7v14"/><path d="M6 12h12"/></svg>
  )
}

function GraduationCapIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
  )
}

function BookOpenIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
  )
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m9 18 6-6-6-6"/></svg>
  )
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 py-4">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <SchoolIcon className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">SchoolDesk</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">Features</a>
            <a href="#about" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">About</a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight">
          One Platform, <span className="text-indigo-600">Unified</span> Learning
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mb-12 leading-relaxed">
          Manage assignments, submissions, and grading in one place. Separate portals for students and teachers for a focused experience.
        </p>

        {/* Portals */}
        <div className="grid md:grid-cols-2 gap-8 w-full max-w-4xl">
          {/* Teacher Portal Card */}
          <div className="group bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:border-indigo-600 hover:shadow-xl transition-all duration-300 text-left flex flex-col h-full">
            <div className="bg-indigo-100 p-4 rounded-xl w-fit mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
              <GraduationCapIcon className="w-8 h-8 text-indigo-600 group-hover:text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Teacher Portal</h2>
            <p className="text-slate-600 mb-8 flex-1">
              Create assignments, review submissions, and manage grading with ease.
            </p>
            <Link 
              to="/teacher/login"
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-colors w-full"
            >
              Enter Teacher Portal
              <ChevronRightIcon className="w-4 h-4" />
            </Link>
          </div>

          {/* Student Portal Card */}
          <div className="group bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:border-emerald-600 hover:shadow-xl transition-all duration-300 text-left flex flex-col h-full">
            <div className="bg-emerald-100 p-4 rounded-xl w-fit mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
              <BookOpenIcon className="w-8 h-8 text-emerald-600 group-hover:text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Student Portal</h2>
            <p className="text-slate-600 mb-8 flex-1">
              View your assignments, submit your work, and track your grades.
            </p>
            <Link 
              to="/student/login"
              className="inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors w-full"
            >
              Enter Student Portal
              <ChevronRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200">
        <div className="container mx-auto px-4 text-center">
          <div className="text-slate-500 text-sm mb-4">
            &copy; {new Date().getFullYear()} SchoolDesk Assignment Management Platform. All rights reserved.
          </div>
          <Link 
            to="/admin" 
            className="text-xs text-slate-300 hover:text-slate-400 transition-colors font-medium tracking-widest uppercase"
          >
            Administrator Access
          </Link>
        </div>
      </footer>
    </div>
  )
}
