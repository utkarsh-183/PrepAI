import "./InterviewDetails.css";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function InterviewDetails() {
  const { id } = useParams();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `http://localhost:5000/interview/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch interview");
        }

        setInterview(data.interview);

      } catch (error) {
        console.error(error);
        alert(error.message);

      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id]);

  if (loading) {
    return <h2>Loading interview details...</h2>;
  }

  if (!interview) {
    return <h2>Interview not found.</h2>;
  }

  return (
  <div className="details-container">

    <div className="details-header">
      <h1>Interview Details</h1>
      <p>Review your interview performance and AI feedback.</p>
    </div>

    <div className="details-summary">
      <h2>{interview.category} Interview</h2>

      <div className="details-meta">
        <p>Difficulty: {interview.difficulty}</p>
        <p>Overall Score: {interview.score}/10</p>
        <p>Status: {interview.status}</p>
      </div>
    </div>

    <h2 className="details-section-title">
      Questions and Answers
    </h2>

    {interview.questions.map((item, index) => (
      <div className="question-card" key={index}>

        <h3>Question {index + 1}</h3>

        <p className="question-text">
          {item.question}
        </p>

        <div className="answer-box">
          <h4>Your Answer</h4>
          <p>{item.answer || "Not answered"}</p>
        </div>

        {interview.status === "Completed" && (
          <div className="feedback-box">

            <h4 className="ai-score">
              AI Score: {item.evaluation?.score ?? 0}/10
            </h4>

            <h4>AI Feedback</h4>
            <p>
              {item.evaluation?.feedback || "No feedback available."}
            </p>

          </div>
        )}

      </div>
    ))}

  </div>
);
}

export default InterviewDetails;