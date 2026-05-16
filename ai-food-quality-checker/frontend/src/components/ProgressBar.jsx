export default function ProgressBar({ value, max = 100, label, color = 'primary' }) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100))
  const colorClasses = {
    primary: 'bg-primary-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
  }
  const barColor = colorClasses[color] || colorClasses.primary

  return (
    <div className="w-full">
      {(label || value !== undefined) && (
        <div className="flex justify-between text-sm mb-1">
          {label && <span className="text-gray-600 dark:text-gray-400">{label}</span>}
          {value !== undefined && (
            <span className="font-medium text-gray-900 dark:text-white">
              {typeof value === 'number' ? `${Math.round(percent)}%` : value}
            </span>
          )}
        </div>
      )}
      <div className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${barColor} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
