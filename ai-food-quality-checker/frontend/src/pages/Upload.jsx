import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { predict, getErrorMessage } from '../services/api'
import Card from '../components/Card'

export default function Upload() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const navigate = useNavigate()

  const handleFile = useCallback((f) => {
    if (!f?.type?.startsWith('image/')) {
      setError('Please select an image (JPG, PNG, WebP)')
      return
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('File must be under 10 MB')
      return
    }
    setError('')
    setFile(f)
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result)
    reader.readAsDataURL(f)
  }, [])

  const onDrop = (e) => {
    e.preventDefault()
    setDragActive(false)
    handleFile(e.dataTransfer.files?.[0])
  }

  const onDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(e.type === 'dragenter' || e.type === 'dragover')
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!file) {
      setError('Please select an image')
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data } = await predict(file)
      navigate('/result', { state: { result: data, image: preview } })
    } catch (err) {
      setError(getErrorMessage(err) || 'Prediction failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      <Card title="Upload food image">
        <form onSubmit={onSubmit} className="space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}
          <div
            onDrop={onDrop}
            onDragEnter={onDrag}
            onDragLeave={onDrag}
            onDragOver={onDrag}
            className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
              dragActive
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
            }`}
          >
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer block">
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="max-h-64 mx-auto rounded-lg object-contain"
                />
              ) : (
                <div className="space-y-2">
                  <div className="text-5xl">📷</div>
                  <p className="text-gray-600 dark:text-gray-400">
                    Drag & drop or <span className="text-primary-600 dark:text-primary-400 font-medium">browse</span>
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-500">
                    JPG, PNG, WebP up to 10 MB
                  </p>
                </div>
              )}
            </label>
          </div>
          <button
            type="submit"
            disabled={!file || loading}
            className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Analyzing...' : 'Analyze food quality'}
          </button>
        </form>
      </Card>
    </div>
  )
}
