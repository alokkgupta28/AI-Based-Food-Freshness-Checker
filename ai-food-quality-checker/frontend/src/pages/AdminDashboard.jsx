import { useState, useEffect } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import { getAdminAnalytics, getAdminUsers, deleteAdminUser } from '../services/api'
import Card from '../components/Card'
import ProgressBar from '../components/ProgressBar'
import { useTheme } from '../context/ThemeContext'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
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

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null)
  const { dark } = useTheme()

  const load = async () => {
    try {
      const [analyticsRes, usersRes] = await Promise.all([
        getAdminAnalytics(),
        getAdminUsers(),
      ])
      setAnalytics(analyticsRes.data)
      setUsers(usersRes.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return
    setDeleting(id)
    try {
      await deleteAdminUser(id)
      setUsers((u) => u.filter((x) => x.id !== id))
    } catch (err) {
      alert(err.response?.data?.detail || 'Delete failed')
    } finally {
      setDeleting(null)
    }
  }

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

  const byLabel = analytics?.scans_by_label || {}
  const barData = {
    labels: ['Fresh', 'Spoiled'],
    datasets: [
      {
        label: 'Scans',
        data: [byLabel.fresh || 0, byLabel.spoiled || 0],
        backgroundColor: ['rgba(34, 197, 94, 0.7)', 'rgba(239, 68, 68, 0.7)'],
      },
    ],
  }

  const last7 = analytics?.scans_last_7_days || []
  const lineData = {
    labels: last7.map((d) => d.date),
    datasets: [
      {
        label: 'Scans per day',
        data: last7.map((d) => d.count),
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.3,
        fill: true,
      },
    ],
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Admin dashboard
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total users</p>
            <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              {analytics?.total_users ?? 0}
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total scans</p>
            <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
              {analytics?.total_scans ?? 0}
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Fresh scans</p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              {byLabel.fresh ?? 0}
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">Spoiled scans</p>
            <p className="text-3xl font-bold text-red-600 dark:text-red-400">
              {byLabel.spoiled ?? 0}
            </p>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Scans by quality">
          <div className="h-64">
            <Bar data={barData} options={chartOptions(dark)} />
          </div>
        </Card>
        <Card title="Scans last 7 days">
          <div className="h-64">
            <Line data={lineData} options={chartOptions(dark)} />
          </div>
        </Card>
      </div>

      {/* Users table */}
      <Card title="Users">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-2 text-sm font-medium text-gray-500 dark:text-gray-400">Email</th>
                <th className="text-left py-3 px-2 text-sm font-medium text-gray-500 dark:text-gray-400">Name</th>
                <th className="text-left py-3 px-2 text-sm font-medium text-gray-500 dark:text-gray-400">Scans</th>
                <th className="text-left py-3 px-2 text-sm font-medium text-gray-500 dark:text-gray-400">Admin</th>
                <th className="text-left py-3 px-2 text-sm font-medium text-gray-500 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-gray-100 dark:border-gray-700/50">
                  <td className="py-3 px-2 text-sm text-gray-700 dark:text-gray-300">{u.email}</td>
                  <td className="py-3 px-2 text-sm text-gray-700 dark:text-gray-300">{u.full_name || '-'}</td>
                  <td className="py-3 px-2 text-sm text-gray-700 dark:text-gray-300">{u.scan_count}</td>
                  <td className="py-3 px-2">
                    {u.is_admin ? (
                      <span className="px-2 py-1 rounded text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                        Admin
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-2">
                    {!u.is_admin && (
                      <button
                        onClick={() => handleDelete(u.id)}
                        disabled={deleting === u.id}
                        className="text-sm text-red-600 dark:text-red-400 hover:underline disabled:opacity-50"
                      >
                        {deleting === u.id ? 'Deleting...' : 'Delete'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
