import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import { getUserHistory, getUserStats } from '../services/api'
import Card from '../components/Card'
import ProgressBar from '../components/ProgressBar'
import { useTheme } from '../context/ThemeContext'

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

const chartOptions = (dark) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: dark ? '#e5e7eb' : '#374151' },
    },
  },
  scales: dark ? {
    y: { ticks: { color: '#9ca3af' }, grid: { color: '#374151' } },
    x: { ticks: { color: '#9ca3af' }, grid: { color: '#374151' } },
  } : {
    y: { ticks: { color: '#6b7280' }, grid: { color: '#e5e7eb' } },
    x: { ticks: { color: '#6b7280' }, grid: { color: '#e5e7eb' } },
  },
})

export default function UserDashboard() {
  const [stats, setStats] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { dark } = useTheme()

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, historyRes] = await Promise.all([
          getUserStats(),
          getUserHistory(20),
        ])
        setStats(statsRes.data)
        setHistory(historyRes.data)
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400">
        {error}
      </div>
    )
  }

  const doughnutData = stats
    ? {
        labels: ['Fresh', 'Spoiled'],
        datasets: [
          {
            data: [stats.fresh_count, stats.spoiled_count],
            backgroundColor: ['#22c55e', '#ef4444'],
            borderColor: dark ? '#374151' : '#fff',
            borderWidth: 2,
          },
        ],
      }
    : null

  const barLabels = history.slice(0, 10).map((_, i) => `Scan ${i + 1}`)
  const barData = {
    labels: barLabels,
    datasets: [
      {
        label: 'Confidence %',
        data: history.slice(0, 10).map((s) => Math.round((s.confidence || 0) * 100)),
        backgroundColor: history.slice(0, 10).map((s) => {
          switch (s.prediction) {
            case 'fresh': return 'rgba(34, 197, 94, 0.7)'
            case 'spoiled': return 'rgba(239, 68, 68, 0.7)'
            default: return 'rgba(107, 114, 128, 0.7)'
          }
        }),
      },
    ],
  }

  const getLabelDisplay = (l) => {
    switch (l) {
      case 'fresh': return 'Fresh'
      case 'spoiled': return 'Spoiled'
      default: return l
    }
  }

  const getLabelBadge = (l) => {
    switch (l) {
      case 'fresh': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
      case 'spoiled': return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <Link
          to="/upload"
          className="inline-flex items-center justify-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
        >
          + New scan
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total scans</p>
            <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              {stats?.total_scans ?? 0}
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Fresh</p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              {stats?.fresh_count ?? 0}
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Spoiled</p>
            <p className="text-3xl font-bold text-red-600 dark:text-red-400">
              {stats?.spoiled_count ?? 0}
            </p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Distribution">
          <div className="h-64">
            {doughnutData && (
              <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false }} />
            )}
          </div>
        </Card>
        <Card title="Recent scans confidence">
          <div className="h-64">
            <Bar data={barData} options={chartOptions(dark)} />
          </div>
        </Card>
      </div>

      {/* Scan history */}
      <Card title="Scan history">
        {history.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No scans yet. <Link to="/upload" className="text-primary-600 dark:text-primary-400 hover:underline">Upload your first image</Link>
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-2 text-sm font-medium text-gray-500 dark:text-gray-400">Date</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-gray-500 dark:text-gray-400">Result</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-gray-500 dark:text-gray-400">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {history.map((scan) => (
                  <tr key={scan.id} className="border-b border-gray-100 dark:border-gray-700/50">
                    <td className="py-3 px-2 text-sm text-gray-700 dark:text-gray-300">
                      {new Date(scan.created_at).toLocaleString()}
                    </td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getLabelBadge(scan.prediction)}`}>
                        {getLabelDisplay(scan.prediction)}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <ProgressBar value={(scan.confidence || 0) * 100} max={100} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
