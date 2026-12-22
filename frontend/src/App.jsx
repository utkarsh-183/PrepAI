
import Profile from './pages/Profile'
import Analytics from './pages/Analytics'
import InterviewDetails from './pages/InterviewDetails'
import History from './pages/History'
import InterviewSession from './pages/InterviewSession.jsx'
import Interview from './pages/Interview'
import Dashboard from './pages/Dashboard'
import { Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

function Home() {
  return (
    <>
      {/* NAVBAR */}
      <nav className="navbar">
        <h2 className="logo">PrepAI<span>.</span></h2>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="/login" className="login-link">Login</a>
          <a href="/register" className="nav-button">Get Started</a>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-badge">
          AI-Powered Interview Preparation
        </div>

        <h1>
          Prepare Smarter.<br />
          <span>Interview Better.</span>
        </h1>

        <p>
          Practice technical interviews with AI-powered questions,
          instant feedback and personalized performance analytics.
          Build confidence and get ready for your dream job.
        </p>

        <div className="hero-buttons">
          <a href="/register" className="primary-button">
            Get Started →
          </a>

          <a href="#features" className="secondary-button">
            Explore Features
          </a>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features">
        <div className="section-heading">
          <span className="section-label">OUR FEATURES</span>

          <h2>Everything You Need to Succeed</h2>

          <p>
            Improve your interview skills with intelligent
            tools designed to help you perform better.
          </p>
        </div>

        <div className="features-container">

          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>AI-Powered Questions</h3>
            <p>
              Generate personalized technical interview
              questions based on your selected category
              and difficulty level.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Instant AI Evaluation</h3>
            <p>
              Receive detailed feedback and scores on
              your answers to understand your strengths
              and weaknesses.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Performance Analytics</h3>
            <p>
              Track your interview performance, monitor
              your scores and identify areas that need
              improvement.
            </p>
          </div>

        </div>
      </section>

      {/* STATISTICS SECTION */}
      <section className="stats-section">
        <div className="stats-container">

          <div className="stat-card">
            <h2>5+</h2>
            <p>Interview Categories</p>
          </div>

          <div className="stat-card">
            <h2>5</h2>
            <p>Questions Per Session</p>
          </div>

          <div className="stat-card">
            <h2>10</h2>
            <p>Maximum Score</p>
          </div>

          <div className="stat-card">
            <h2>24/7</h2>
            <p>Practice Anytime</p>
          </div>

        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="cta-section">
        <span className="section-label">START YOUR JOURNEY</span>

        <h2>Ready to Ace Your Next Interview?</h2>

        <p>
          Start practising today and build the confidence
          you need to succeed in technical interviews.
        </p>

        <a href="/register" className="primary-button">
          Start Your Preparation →
        </a>
      </section>

      {/* FOOTER */}
      <footer id="about" className="footer">
        <div className="footer-content">

          <div>
            <h2 className="logo">PrepAI<span>.</span></h2>
            <p>
              Your intelligent partner for technical
              interview preparation.
            </p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a href="/">Home</a>
            <a href="#features">Features</a>
            <a href="/login">Login</a>
            <a href="/register">Register</a>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 PrepAI. All rights reserved.
        </div>
      </footer>
    </>
  )
}

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/interview/:id" element={<InterviewSession />} />
        <Route path="/history" element={<History />} />
        <Route path="/interview-details/:id" element={<InterviewDetails />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
    </Routes>
  )
}

export default App
