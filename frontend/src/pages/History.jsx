import "./History.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function History() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:5000/interview/history",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch history");
        }

        setInterviews(data.interviews || []);

      } catch (error) {
        console.error("History Error:", error);
        setError(error.message);

      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return <h2>Loading interview history...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

return (
  <div className="history-container">

    <div className="history-header">
      <div>
        <h1>Interview History</h1>
        <p>Total Interviews: {interviews.length}</p>
      </div>

      <button
        className="history-back"
        onClick={() => navigate("/dashboard")}
      >
        Back to Dashboard
      </button>
    </div>

    {interviews.length === 0 ? (
      <p>No interviews found. Start your first interview!</p>
    ) : (
      <div className="history-list">

        {interviews.map((interview) => (
          <div className="history-card" key={interview._id}>

            <h2>{interview.category} Interview</h2>

            <div className="history-info">
              <span className="history-badge">
                {interview.difficulty}
              </span>

              <span className={`history-status ${
                interview.status === "Completed" ? "completed" : "progress"
              }`}>
                {interview.status}
              </span>
            </div>

            <p className="history-score">
              Score: {interview.score ?? 0}/10
            </p>

            <p className="history-date">
              Date: {new Date(interview.createdAt).toLocaleDateString()}
            </p>

            <button
              className="history-details-btn"
              onClick={() =>
                navigate(`/interview-details/${interview._id}`)
              }
            >
              View Details
            </button>

          </div>
        ))}

      </div>
    )}
  </div>
);
}

export default History;
