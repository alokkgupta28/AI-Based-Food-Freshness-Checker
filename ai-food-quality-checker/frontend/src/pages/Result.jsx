import { useLocation, useNavigate } from 'react-router-dom'
import Card from '../components/Card'
import ProgressBar from '../components/ProgressBar'

export default function Result() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const result = state?.result
  const image = state?.image

  if (!result) {
    navigate('/upload', { replace: true })
    return null
  }

  const {
    label,
    confidence,
    confidence_percent,
    food_label,
    food_confidence,
    food_confidence_percent,
    food_candidates,
  } = result
  const percent = typeof confidence_percent === 'number'
    ? confidence_percent
    : Math.round((confidence || 0) * 100)

  const getLabelDisplay = (l) => {
    switch (l) {
      case 'fresh': return 'Fresh'
      case 'spoiled': return 'Spoiled'
      case 'unknown': return 'Not Food / Unknown'
      default: return l
    }
  }

  const getLabelColor = (l) => {
    switch (l) {
      case 'fresh': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
      case 'spoiled': return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
      case 'unknown': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
    }
  }

  const getBarColor = (l) => {
    switch (l) {
      case 'fresh': return 'green'
      case 'spoiled': return 'red'
      case 'unknown': return 'yellow'
      default: return 'primary'
    }
  }

  const formatFoodLabel = (l) =>
    (l || 'unknown').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

  const foodPercent = typeof food_confidence_percent === 'number'
    ? food_confidence_percent
    : Math.round((food_confidence || 0) * 100)

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-slide-up">
      <Card title="Prediction result">
        <div className="space-y-6">
          {image && (
            <div className="rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
              <img src={image} alt="Analyzed" className="w-full max-h-64 object-contain" />
            </div>
          )}
          <div className="flex flex-col items-center gap-4">
            <span
              className={`px-4 py-2 rounded-full font-semibold text-lg ${getLabelColor(label)}`}
            >
              {getLabelDisplay(label)}
            </span>
            <div className="text-sm text-gray-600 dark:text-gray-400 text-center w-full">
              <div>
                Detected food:{' '}
                <span className="font-medium text-gray-900 dark:text-white">{formatFoodLabel(food_label)}</span>
              </div>
              {Array.isArray(food_candidates) && food_candidates.length > 1 && (
                <ul className="mt-2 text-xs text-gray-500 dark:text-gray-400 list-none space-y-0.5">
                  <li className="font-medium text-gray-600 dark:text-gray-300">Top guesses (ImageNet)</li>
                  {food_candidates.map((c, i) => (
                    <li key={`${c.label}-${i}`}>
                      {formatFoodLabel(c.label)}{' '}
                      <span className="tabular-nums">
                        ({typeof c.confidence_percent === 'number' ? c.confidence_percent : Math.round((c.confidence || 0) * 100)}%)
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="w-full max-w-xs">
              <ProgressBar
                value={percent}
                max={100}
                label="Confidence"
                color={getBarColor(label)}
              />
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {percent}% confidence
            </p>
            <div className="w-full max-w-xs">
              <ProgressBar
                value={foodPercent}
                max={100}
                label="Food name confidence"
                color="primary"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => navigate('/upload')}
              className="flex-1 py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
            >
              Scan another
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 py-3 px-4 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-900 dark:text-white font-medium rounded-lg transition-colors"
            >
              Dashboard
            </button>
          </div>
        </div>
      </Card>
    </div>
  )
}
