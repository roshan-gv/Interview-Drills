import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { drillsAPI, attemptsAPI } from '../utils/api'
import { 
  Clock, 
  CheckCircle, 
  ArrowLeft, 
  ArrowRight,
  Loader,
  AlertCircle
} from 'lucide-react'

const Drill = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  
  const [drill, setDrill] = useState(null)
  const [questions, setQuestions] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [timeLeft, setTimeLeft] = useState(0)
  const [startTime, setStartTime] = useState(null)
  const [completed, setCompleted] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => {
    fetchDrill()
  }, [id])

  useEffect(() => {
    if (drill && !completed) {
      setTimeLeft(drill.timeLimit * 60) // Convert minutes to seconds
      setStartTime(Date.now())
    }
  }, [drill, completed])

  useEffect(() => {
    if (timeLeft > 0 && !completed) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && !completed) {
      handleSubmit()
    }
  }, [timeLeft, completed])

  const fetchDrill = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const [drillResponse, questionsResponse] = await Promise.all([
        drillsAPI.getDrill(id),
        drillsAPI.getDrillQuestions(id)
      ])
      
      setDrill(drillResponse.data.drill)
      setQuestions(questionsResponse.data.questions)
    } catch (error) {
      console.error('Failed to fetch drill:', error)
      setError('Failed to load drill. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }))
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmit = async () => {
    if (completed) return
    
    try {
      setSubmitting(true)
      setCompleted(true)
      
      const timeSpent = Math.floor((Date.now() - startTime) / 1000)
      
      const answersArray = Object.entries(answers).map(([qid, text]) => ({
        qid,
        text: text || ''
      }))
      
      const response = await attemptsAPI.submitAttempt({
        drillId: id,
        answers: answersArray,
        timeSpent
      })
      
      setResult(response.data.attempt)
    } catch (error) {
      console.error('Failed to submit attempt:', error)
      setError('Failed to submit answers. Please try again.')
      setCompleted(false)
    } finally {
      setSubmitting(false)
    }
  }

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreMessage = (score) => {
    if (score >= 80) return 'Excellent work!'
    if (score >= 60) return 'Good job!'
    if (score >= 40) return 'Keep practicing!'
    return 'Don\'t give up!'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading drill...</p>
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
            <button onClick={fetchDrill} className="btn btn-primary mr-2">
              Try Again
            </button>
            <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!drill || !questions.length) {
    return (
      <div className="text-center py-16">
        <div className="card max-w-md mx-auto">
          <div className="card-body text-center">
            <p className="text-gray-600 mb-4">Drill not found</p>
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Show results
  if (completed && result) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card">
          <div className="card-body text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Drill Completed!
            </h2>
            <p className="text-gray-600 mb-6">
              {getScoreMessage(result.score)}
            </p>
            
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Score</p>
                  <p className={`text-3xl font-bold ${getScoreColor(result.score)}`}>
                    {result.score}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Time Taken</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatTime(result.timeSpent)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="btn btn-secondary flex-1"
              >
                Back to Dashboard
              </button>
              <button
                onClick={() => navigate('/history')}
                className="btn btn-primary flex-1"
              >
                View History
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const currentQ = questions[currentQuestion]
  const progress = ((currentQuestion + 1) / questions.length) * 100

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="btn btn-ghost inline-flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span className={timeLeft < 300 ? 'text-red-600 font-semibold' : ''}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Question {currentQuestion + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="card">
        <div className="card-body">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {currentQ.prompt}
          </h2>
          
          <div className="mb-6">
            <textarea
              value={answers[currentQ.id] || ''}
              onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
              placeholder="Type your answer here..."
              className="textarea"
              rows={6}
            />
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="btn btn-secondary inline-flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <div className="flex space-x-2">
              {currentQuestion === questions.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn btn-primary inline-flex items-center space-x-2"
                >
                  {submitting ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Submit</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="btn btn-primary inline-flex items-center space-x-2"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Question Navigation */}
      <div className="mt-6">
        <div className="flex flex-wrap gap-2">
          {questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`w-10 h-10 rounded-full text-sm font-medium transition-colors ${
                index === currentQuestion
                  ? 'bg-blue-600 text-white'
                  : answers[questions[index].id]
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Drill
