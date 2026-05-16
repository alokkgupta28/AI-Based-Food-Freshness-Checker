import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Footer() {
  const { user } = useAuth()

  return (
    <footer className="mt-10 border-t border-slate-200/50 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-xl font-extrabold bg-gradient-to-r from-primary-600 to-teal-500 bg-clip-text text-transparent">
              <img src="/freshlens-logo.svg" alt="FreshLens logo" className="w-8 h-8 drop-shadow-sm filter dark:invert-0" />
              <span>FreshLens</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              AI-powered food quality analysis with a clean two-class model for faster, clearer decisions.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-4">
              Quick Links
            </h3>
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
              <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400 hover:translate-x-1 transition-all">
                Home
              </Link>
              <Link to={user ? '/upload' : '/register'} className="hover:text-primary-600 dark:hover:text-primary-400 hover:translate-x-1 transition-all">
                Analyze food
              </Link>
              <Link to={user ? '/dashboard' : '/login'} className="hover:text-primary-600 dark:hover:text-primary-400 hover:translate-x-1 transition-all">
                {user ? 'Dashboard' : 'Login'}
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-4">
              Engine Info
            </h3>
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
              <p className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Fresh & Spoiled</p>
              <p className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-primary-500"></span> Pre-trained MobileNetV2</p>
              <p className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-teal-500"></span> 224x224 Matrix</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-slate-200/60 dark:border-slate-800/60 pt-8 text-sm text-slate-500 dark:text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FreshLens AI Technologies</p>
          <p className="font-semibold bg-gradient-to-r from-primary-500 to-teal-500 bg-clip-text text-transparent">Scan Smarter. Waste Less.</p>
        </div>
      </div>
    </footer>
  )
}
