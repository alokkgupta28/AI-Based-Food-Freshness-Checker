import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { CameraIcon, TargetIcon, ChartIcon, ShieldIcon, UploadIcon, DashboardIcon } from '../components/Icons'

const features = [
  {
    icon: CameraIcon,
    title: 'Instant Scan',
    description: 'Upload a photo and get AI-powered quality analysis in seconds.',
  },
  {
    icon: TargetIcon,
    title: '2-Class Accuracy',
    description: 'Classify food as fresh or spoiled with confidence scores.',
  },
  {
    icon: ChartIcon,
    title: 'Track History',
    description: 'View your scan history, stats, and trends in a beautiful dashboard.',
  },
  {
    icon: ShieldIcon,
    title: 'Secure and Private',
    description: 'JWT authentication keeps your data safe and accessible only to you.',
  },
]

const steps = [
  { num: '1', title: 'Register', desc: 'Create your free account in seconds' },
  { num: '2', title: 'Upload', desc: 'Drop a food image or take a photo' },
  { num: '3', title: 'Get Results', desc: 'Receive instant quality prediction with confidence %' },
]

const stats = [
  { value: '2', label: 'Quality Classes' },
  { value: '224x224', label: 'AI Input Size' },
  { value: '10MB', label: 'Max Image Size' },
]

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="overflow-hidden">
      <section className="relative min-h-[90vh] flex items-center justify-center px-4 py-20">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-900 dark:to-primary-950 -z-10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary-200/30 via-transparent to-transparent dark:from-primary-900/20 -z-10" />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="text-center lg:text-left animate-fade-in">
            <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 mb-6">
              AI-Powered Food Analysis
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
              Know Your Food Quality{' '}
              <span className="text-primary-600 dark:text-primary-400">Instantly</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-xl mx-auto lg:mx-0">
              Upload any food image. Our CNN model classifies it as fresh or spoiled with a confidence score you can trust.
            </p>

            {user ? (
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  to="/upload"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all"
                >
                  <UploadIcon className="w-5 h-5" />
                  Upload Image
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 hover:border-primary-500 text-gray-900 dark:text-white font-semibold rounded-xl transition-all"
                >
                  <DashboardIcon className="w-5 h-5" />
                  Dashboard
                </Link>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all"
                >
                  Get Started Free
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 hover:border-primary-500 text-gray-900 dark:text-white font-semibold rounded-xl transition-all"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>

          <div className="relative animate-slide-up order-first lg:order-none">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700">
              <img
                src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80"
                alt="Fresh food quality"
                className="w-full h-64 sm:h-80 lg:h-[400px] object-cover"
                loading="eager"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 p-4 bg-white/95 dark:bg-gray-800/95 rounded-xl backdrop-blur">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Sample prediction</p>
                <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">Fresh - 94%</p>
              </div>
            </div>
            <div className="absolute -z-10 -top-4 -right-4 w-72 h-72 bg-primary-200/40 dark:bg-primary-800/20 rounded-full blur-3xl" />
            <div className="absolute -z-10 -bottom-4 -left-4 w-48 h-48 bg-emerald-200/40 dark:bg-emerald-800/20 rounded-full blur-3xl" />
          </div>
        </div>
      </section>

      <section className="py-8 bg-white dark:bg-gray-800/50 border-y border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-center gap-12 sm:gap-16">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-primary-600 dark:text-primary-400">{s.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose FreshLens
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Built with modern AI and designed for ease of use. Get accurate results in seconds.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="group p-6 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-xl hover:shadow-primary-500/10 transition-all duration-300"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="mb-4 text-primary-600 dark:text-primary-400 group-hover:scale-110 transition-transform">
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">How It Works</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400">Three simple steps to food quality insights</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={step.num} className="relative text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-2xl font-bold text-primary-600 dark:text-primary-400">
                  {step.num}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{step.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{step.desc}</p>
                {i < steps.length - 1 && (
                  <div className="hidden sm:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary-300 to-transparent dark:from-primary-700" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-4 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700">
              <img
                src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80"
                loading="lazy"
                referrerPolicy="no-referrer"
                alt="Fresh vegetables"
                className="w-full h-56 object-cover"
              />
              <div className="p-4 bg-white dark:bg-gray-800">
                <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                  Fresh
                </span>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700">
              <img
                src="https://images.unsplash.com/photo-1574484284002-952d92456975?w=600&q=80"
                loading="lazy"
                referrerPolicy="no-referrer"
                alt="Spoiled food"
                className="w-full h-56 object-cover"
              />
              <div className="p-4 bg-white dark:bg-gray-800">
                <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300">
                  Spoiled
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="p-12 rounded-3xl bg-gradient-to-br from-primary-500 to-primary-700 dark:from-primary-600 dark:to-primary-800 shadow-2xl">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Check Your Food Quality?</h2>
            <p className="text-primary-100 text-lg mb-8 max-w-xl mx-auto">
              Join thousands of users who trust FreshLens for instant, accurate food analysis.
            </p>

            {!user ? (
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary-600 font-semibold rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
              >
                Get Started - It is Free
              </Link>
            ) : (
              <Link
                to="/upload"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary-600 font-semibold rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
              >
                Upload Your First Image
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
