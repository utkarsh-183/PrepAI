
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const [stats, setStats] = useState({
    totalInterviews: 0,
    completedInterviews: 0,
    averageScore: 0,
    latestInterviewScore: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:5000/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (response.ok) {
          setStats(data);
        } else {
          alert(data.message || "Unable to load dashboard");
        }
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  if (loading) {
    return <h2>Loading Dashboard...</h2>;
  }

  return (
    <div className="dashboard-layout">

      <aside className="dashboard-sidebar">
        <h2 className="dashboard-logo">PrepAI<span>.</span></h2>

        <nav>
          <Link to="/dashboard" className="active">
            Dashboard
          </Link>

          <Link to="/analytics">
            Analytics
          </Link>

          <Link to="/history">
            Interview History
          </Link>

          <Link to="/">
            Home
          </Link>
          <Link to="/profile">My Profile</Link>
        </nav>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Track your interview preparation progress.</p>
          </div>

          <Link to="/interview" className="start-interview-btn">
            + Start New Interview
          </Link>
        </header>

        <section className="welcome-section">
          <h2>Welcome Back! 👋</h2>
          <p>Keep practising. Every interview brings you closer to success.</p>
        </section>

        <section className="dashboard-stats">

          <div className="stat-card">
            <span>Total Interviews</span>
            <h2>{stats.totalInterviews}</h2>
            <p>Your practice sessions</p>
          </div>

          <div className="stat-card">
            <span>Completed Interviews</span>
            <h2>{stats.completedInterviews}</h2>
            <p>Successfully completed</p>
          </div>

          <div className="stat-card">
            <span>Average Score</span>
            <h2>{stats.averageScore}/10</h2>
            <p>Your overall performance</p>
          </div>

          <div className="stat-card">
            <span>Latest Score</span>
            <h2>{stats.latestInterviewScore}/10</h2>
            <p>Your latest interview result</p>
          </div>

        </section>

        <section className="dashboard-bottom">
          <h2>Ready for your next challenge?</h2>
          <p>Test your knowledge with an AI-powered mock interview.</p>

          <Link to="/interview" className="bottom-button">
            Start Practising →
          </Link>
        </section>

      </main>
    </div>
  );
}

export default Dashboard;
