import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { 
  LayoutDashboard, FileImage, Users, CheckSquare, LineChart, 
  Network, LogOut, Eye, FileText, ShieldCheck, User,
  Cpu, Plus
} from 'lucide-react'

const Layout = () => {
  const { logout, user } = useAuth()
  const location = useLocation()

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'New Screening', path: '/screening/new', icon: FileImage },
    { name: 'Patients', path: '/patients', icon: Users },
    { name: 'Review Queue', path: '/reviews', icon: CheckSquare },
    { name: 'Explainability (XAI)', path: '/explainability', icon: Eye },
    { name: 'Clinical Reports', path: '/reports', icon: FileText },
    { name: 'Research Metrics', path: '/research', icon: LineChart },
    { name: 'Federated Learning', path: '/federated', icon: Network },
    { name: 'Administration', path: '/admin', icon: ShieldCheck },
  ]

  return (
    <div className="min-h-screen bg-transparent flex flex-col relative overflow-hidden font-sans antialiased text-[#4F5A64]">
      <div className="relative z-10 flex flex-col flex-1">
        {/* ── Top Clinical Announcement Strip (Huvitz Steel-Teal #538BA0) ── */}
        <div className="h-7 px-6 bg-[#538BA0] text-white text-[11px] font-medium flex items-center justify-between tracking-wide">
          <span>Ophthalmology Clinical Decision Support &bull; Privacy-Preserving DR Screening Network</span>
          <span className="hidden sm:inline opacity-90">EfficientNet-B3 Model Active</span>
        </div>

        <div className="flex flex-1">
          {/* ── Clean Clinical White Sidebar (#FFFFFF, Border #DCE4EA) ── */}
          <aside className="w-64 glass-sidebar flex flex-col border-r border-[#DCE4EA] bg-white">
            {/* Brand Header matching muted teal band */}
            <div className="h-16 px-5 border-b border-[#DCE4EA] bg-[#6FA3B6] flex items-center">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-lg bg-white/95 border border-white/60 flex items-center justify-center text-[#3373A5] flex-shrink-0 shadow-sm">
                  <Cpu className="w-5 h-5 text-[#3373A5]" />
                </div>
                <div>
                  <div className="flex items-center space-x-1">
                    <span className="text-base font-extrabold text-white tracking-tight">Clinex</span>
                    <span className="text-base font-extrabold text-[#EAF5F9] tracking-tight">AI</span>
                  </div>
                  <p className="text-[10px] font-medium text-white/90 tracking-wider uppercase">DR Decision Support</p>
                </div>
              </div>
            </div>
            
            {/* Navigation Links */}
            <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto bg-white">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname.startsWith(item.path)
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center px-3.5 py-2.5 text-xs font-medium rounded-lg transition-colors ${
                      isActive 
                        ? 'bg-[#E9F2F6] text-[#1F2A33] border border-[#BFD7E2] font-semibold' 
                        : 'text-[#4F5A64] hover:bg-[#F3F7FA] hover:text-[#1F2A33] border border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mr-3 flex-shrink-0 ${isActive ? 'text-[#3373A5]' : 'text-[#6FA3B6]'}`} />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </nav>
            
            {/* Authenticated Clinician User Card */}
            <div className="p-3.5 border-t border-[#DCE4EA] bg-[#F7FAFC]">
              <div className="flex items-center space-x-2.5 mb-2.5 px-3 py-2 bg-white rounded-lg border border-[#DCE4EA]">
                <div className="w-7 h-7 rounded-full bg-[#EAF2F6] border border-[#C6DCE6] flex items-center justify-center text-[#3373A5] flex-shrink-0">
                  <User className="w-3.5 h-3.5 text-[#3373A5]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#1F2A33] truncate">{user?.email || 'clinician@hospital.org'}</p>
                  <p className="text-[10px] font-medium text-[#538BA0] uppercase tracking-wider">{user?.role || 'Clinician'}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex items-center justify-center w-full px-3 py-2 text-xs font-medium text-[#B42318] bg-white hover:bg-[#FCEAE9] border border-[#DCE4EA] hover:border-[#F2C3BE] rounded-lg transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 mr-2" />
                Sign Out
              </button>
            </div>
          </aside>

          {/* ── Main View Area With Clinical Teal Top Navigation ── */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Top Navigation Bar (#6FA3B6 Huvitz Brand Teal) */}
            <header className="h-16 px-6 border-b border-[#5D94A8] bg-[#6FA3B6] flex items-center justify-between sticky top-0 z-20 shadow-sm">
              <div className="flex items-center space-x-3">
                <span className="text-sm font-bold text-white tracking-tight">Ophthalmology Clinical Suite</span>
                <span className="text-white/50">&bull;</span>
                <span className="text-xs text-white/90 hidden sm:inline">Hospital AI Node</span>
              </div>

              <div className="flex items-center space-x-3">
                {/* Status Pill */}
                <div className="hidden md:flex items-center space-x-2 px-3 py-1 bg-white/95 rounded-full border border-white/80 text-[11px] shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-[#3373A5] animate-pulse"></span>
                  <span className="text-[#1F2A33] font-semibold">EfficientNet-B3</span>
                  <span className="text-[#B8C8D2]">|</span>
                  <span className="text-[#538BA0] font-medium">Active</span>
                </div>

                {/* Primary Action Button (#3373A5 Cobalt-Steel Blue like "Accept all") */}
                <Link
                  to="/screening/new"
                  className="inline-flex items-center px-4 py-1.5 bg-[#3373A5] hover:bg-[#265D88] text-white text-xs font-semibold rounded-full shadow-sm transition-colors border border-[#2B6491]"
                >
                  <Plus className="w-3.5 h-3.5 mr-1 text-white" />
                  New Screening
                </Link>
              </div>
            </header>

            {/* Main Workspace Content */}
            <main className="flex-1 p-5 md:p-8 overflow-y-auto bg-transparent flex flex-col justify-between">
              <div className="max-w-7xl mx-auto w-full">
                <Outlet />
              </div>
              <footer className="mt-10 py-3 px-4 bg-white rounded-xl text-center text-xs text-[#75828E] font-normal max-w-4xl mx-auto w-full border border-[#DCE4EA] shadow-sm">
                This tool provides AI-assisted screening support and is not a substitute for professional medical diagnosis. Final clinical decisions must be made by qualified healthcare professionals.
              </footer>
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Layout
