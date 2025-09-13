import { useAuth } from '../contexts/AuthContext'
import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { 
  BookOpen, 
  Clock, 
  Target, 
  TrendingUp,
  ArrowRight,
  CheckCircle
} from 'lucide-react'

const Landing = () => {
  const { user, login, loading } = useAuth()

  // Redirect if already authenticated
  if (user && !loading) {
    return <Navigate to="/dashboard" replace />
  }

  const features = [
    {
      icon: BookOpen,
      title: 'Comprehensive Drills',
      description: 'Practice with carefully curated interview questions across multiple topics and difficulty levels.'
    },
    {
      icon: Clock,
      title: 'Timed Challenges',
      description: 'Test your knowledge under pressure with timed drills that simulate real interview conditions.'
    },
    {
      icon: Target,
      title: 'Smart Scoring',
      description: 'Get detailed feedback on your answers with keyword-based scoring and performance insights.'
    },
    {
      icon: TrendingUp,
      title: 'Track Progress',
      description: 'Monitor your improvement over time with detailed history and performance analytics.'
    }
  ]

  const benefits = [
    'Practice with real interview questions',
    'Get instant feedback on your answers',
    'Track your progress over time',
    'Build confidence for technical interviews',
    'Access multiple difficulty levels',
    'Secure Google OAuth authentication'
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">ID</span>
              </div>
              <span className="font-semibold text-gray-900">Interview Drills</span>
            </div>
            <button
              onClick={login}
              className="btn btn-primary"
            >
              Sign In with Google
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Master Your
            <span className="text-blue-600"> Interview Skills</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Practice with interactive drills, get instant feedback, and track your progress. 
            Build confidence for your next technical interview.
          </p>
          <button
            onClick={login}
            className="btn btn-primary btn-lg inline-flex items-center space-x-2"
          >
            <span>Get Started</span>
            <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Why Choose Interview Drills?
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Our platform provides everything you need to excel in technical interviews.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div key={index} className="card text-center">
                <div className="card-body">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Everything You Need to Succeed
              </h2>
              <p className="text-lg text-gray-600">
                Join thousands of developers who have improved their interview skills with our platform.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">
                  What You'll Get
                </h3>
                <ul className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-gray-50 rounded-lg p-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Ready to Get Started?
                </h3>
                <p className="text-gray-600 mb-6">
                  Sign in with your Google account to access all features and start practicing immediately.
                </p>
                <button
                  onClick={login}
                  className="btn btn-primary w-full"
                >
                  Sign In with Google
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">ID</span>
            </div>
            <span className="font-semibold">Interview Drills</span>
          </div>
          <p className="text-gray-400">
            © 2024 Interview Drills. Built with React, Node.js, and MongoDB.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default Landing
