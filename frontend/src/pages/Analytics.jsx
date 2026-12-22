
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Analytics.css";

function Analytics() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch("http://localhost:5000/analytics", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch analytics");
                }

                setAnalytics(data);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    if (loading) {
        return <h2>Loading Analytics...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    return (
        <div className="analytics-container">

            <header className="analytics-header">
                <div>
                    <h1>Interview Analytics</h1>
                    <p>Track your interview performance and progress.</p>
                </div>

                <Link to="/dashboard" className="analytics-back">
                    ← Dashboard
                </Link>
            </header>

            <section className="analytics-stats">

                <div className="analytics-card">
                    <span>Total Interviews</span>
                    <h2>{analytics.totalInterviews}</h2>
                </div>

                <div className="analytics-card">
                    <span>Average Score</span>
                    <h2>{analytics.averageScore}/10</h2>
                </div>

                <div className="analytics-card">
                    <span>Highest Score</span>
                    <h2>{analytics.highestScore}/10</h2>
                </div>

                <div className="analytics-card">
                    <span>Lowest Score</span>
                    <h2>{analytics.lowestScore}/10</h2>
                </div>

            </section>

            <section className="category-section">

                <h2>Category-wise Performance</h2>

                <div className="category-grid">

                    {analytics.categoryPerformance.length > 0 ? (
                        analytics.categoryPerformance.map((item, index) => (
                            <div className="category-card" key={index}>
                                <h3>{item.category}</h3>

                                <p>
                                    Average Score: {item.averageScore}/10
                                </p>

                                <p>
                                    Total Interviews: {item.totalInterviews}
                                </p>
                            </div>
                        ))
                    ) : (
                        <p>No completed interviews available yet.</p>
                    )}

                </div>

            </section>

        </div>
    );
}

export default Analytics;
