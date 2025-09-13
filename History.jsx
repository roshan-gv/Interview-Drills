import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { attemptsAPI } from '../utils/api'
import { 
  Clock, 
  TrendingUp, 
  Target,
  Calendar,
  ArrowRight,
  Loader,
  AlertCircle,
  BarChart3
} from 'lucide-react'

const History = () => {
  const [attempts, setAttempts] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('attempts')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const [attemptsResponse, statsResponse] = await Promise.all([
        attemptsAPI.getAttempts({ limit: 10 }),
        attemptsAPI.getStats()
      ])
      
      setAttempts(attemptsResponse.data.attempts)
      setStats(statsResponse.data.stats)
    } catch (error) {
      console.error('Failed to fetch history:', error)
      setError('Failed to load history. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50'
    if (score >= 60) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'badge-beginner'
      case 'intermediate': return 'badge-intermediate'
      case 'advanced': return 'badge-advanced'
      default: return 'badge-beginner'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading history...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <div className="card max-w-md mx-auto">
          <div className="card-body text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 mb-4">{error}</p>
            <button onClick={fetchData} className="btn btn-primary">
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Your History
        </h1>
        <p className="text-gray-600">
          Track your progress and see your performance over time.
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('attempts')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'attempts'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Recent Attempts
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'stats'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Statistics
            </button>
          </nav>
        </div>
      </div>

      {/* Attempts Tab */}
      {activeTab === 'attempts' && (
        <div>
          {attempts.length === 0 ? (
            <div className="text-center py-16">
              <div className="card max-w-md mx-auto">
                <div className="card-body text-center">
                  <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No attempts yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Start practicing to see your history here.
                  </p>
                  <Link to="/dashboard" className="btn btn-primary">
                    Browse Drills
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {attempts.map((attempt) => (
                <div key={attempt.id} className="card">
                  <div className="card-body">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {attempt.drill.title}
                          </h3>
                          <span className={`badge ${getDifficultyColor(attempt.drill.difficulty)}`}>
                            {attempt.drill.difficulty}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-6 text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(attempt.completedAt)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{formatTime(attempt.timeSpent)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(attempt.score)}`}>
                          {attempt.score}%
                        </div>
                        <Link
                          to={`/attempt/${attempt.id}`}
                          className="btn btn-ghost btn-sm inline-flex items-center space-x-1"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Stats Tab */}
      {activeTab === 'stats' && stats && (
        <div>
          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="card">
              <div className="card-body text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {stats.totalAttempts}
                </p>
                <p className="text-gray-600">Total Attempts</p>
              </div>
            </div>

            <div className="card">
              <div className="card-body text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {stats.averageScore}%
                </p>
                <p className="text-gray-600">Average Score</p>
              </div>
            </div>

            <div className="card">
              <div className="card-body text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {stats.bestScore ? stats.bestScore.score : 0}%
                </p>
                <p className="text-gray-600">Best Score</p>
              </div>
            </div>
          </div>

          {/* Best Score Details */}
          {stats.bestScore && (
            <div className="card mb-8">
              <div className="card-body">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  🏆 Best Performance
                </h3>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      {stats.bestScore.drill.title}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Achieved {stats.bestScore.score}% score
                    </p>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {stats.bestScore.score}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent Attempts Summary */}
          {stats.recentAttempts.length > 0 && (
            <div className="card">
              <div className="card-body">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Recent Performance
                </h3>
                <div className="space-y-3">
                  {stats.recentAttempts.map((attempt, index) => (
                    <div key={attempt.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm text-gray-500">#{index + 1}</span>
                        <span className="font-medium text-gray-900">
                          {attempt.drill.title}
                        </span>
                        <span className={`badge ${getDifficultyColor(attempt.drill.difficulty)}`}>
                          {attempt.drill.difficulty}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-600">
                          {formatDate(attempt.completedAt)}
                        </span>
                        <span className={`px-2 py-1 rounded text-sm font-semibold ${getScoreColor(attempt.score)}`}>
                          {attempt.score}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default History
