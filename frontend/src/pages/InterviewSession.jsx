import "./InterviewSession.css";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function InterviewSession() {
  const { id } = useParams();

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [evaluation, setEvaluation] = useState(null);

  // Generate AI questions
  useEffect(() => {
    const generateQuestions = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(
          `http://localhost:5000/interview/${id}/generate-questions`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Question generation failed"
          );
        }

        if (!Array.isArray(data.questions)) {
          throw new Error("Invalid questions received from server.");
        }

        setQuestions(data.questions);

      } catch (error) {
        console.error("Question Generation Error:", error);
        alert(error.message);

      } finally {
        setLoading(false);
      }
    };

    generateQuestions();
  }, [id]);

  // Update answer
  const handleAnswerChange = (value) => {
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: value
    }));
  };

  // Save one answer to MongoDB
  const saveAnswer = async (index, answer, token) => {
    const response = await fetch(
      `http://localhost:5000/interview/${id}/answer`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          questionIndex: index,
          answer
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save answer");
    }

    return data;
  };

  // Save current answer
  const handleSubmitAnswer = async () => {
    const answer = answers[currentIndex] || "";

    if (!answer.trim()) {
      alert("Please write your answer first.");
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      await saveAnswer(currentIndex, answer, token);

      alert("Answer saved successfully!");

    } catch (error) {
      console.error("Save Answer Error:", error);
      alert(error.message);

    } finally {
      setSaving(false);
    }
  };

  // Evaluate complete interview
  const handleEvaluateInterview = async () => {
    // Check whether all questions have answers
    for (let i = 0; i < questions.length; i++) {
      if (!answers[i] || !answers[i].trim()) {
        alert(`Please answer Question ${i + 1} first.`);
        setCurrentIndex(i);
        return;
      }
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      // Save all answers before evaluation
      for (let i = 0; i < questions.length; i++) {
        await saveAnswer(i, answers[i], token);
      }

      // Call evaluation API
      const response = await fetch(
        `http://localhost:5000/interview/${id}/evaluate`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Interview evaluation failed"
        );
      }

      setEvaluation(data);

    } catch (error) {
      console.error("Evaluation Error:", error);
      alert(error.message);

    } finally {
      setSaving(false);
    }
  };

  // Loading screen
  if (loading) {
    return <h2>Generating interview questions...</h2>;
  }

  // No questions
  if (questions.length === 0) {
    return <h2>No questions available.</h2>;
  }

  // Evaluation result screen
  if (evaluation) {
    return (
      <div className="interview-session">
        <div className="question-card">
          <h1>Interview Completed!</h1>

          <h2>
            Your Score: {evaluation.score}/10
          </h2>

          <p>{evaluation.feedback}</p>

          <h2>Question-wise Feedback</h2>

          {evaluation.evaluations?.map((item, index) => (
            <div key={index}>
              <h3>Question {index + 1}</h3>
              <p>Score: {item.score}/10</p>
              <p>Feedback: {item.feedback}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="interview-session">

      <h1>AI Mock Interview</h1>

      <p>
        Question {currentIndex + 1} of {questions.length}
      </p>

      <div className="question-card">

        <h2>
          {questions[currentIndex].question}
        </h2>

        <textarea
          rows="8"
          placeholder="Write your answer here..."
          value={answers[currentIndex] || ""}
          onChange={(e) => handleAnswerChange(e.target.value)}
        />

        <div className="session-buttons">

          <button
            disabled={currentIndex === 0 || saving}
            onClick={() => setCurrentIndex(currentIndex - 1)}
          >
            ← Previous
          </button>

          <button
            onClick={handleSubmitAnswer}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Answer"}
          </button>

          <button
            disabled={currentIndex === questions.length - 1 || saving}
            onClick={() => setCurrentIndex(currentIndex + 1)}
          >
            Next →
          </button>

          <button
            onClick={handleEvaluateInterview}
            disabled={saving}
          >
            {saving ? "Evaluating..." : "Submit Interview"}
          </button>

        </div>

      </div>

    </div>
  );
}

export default InterviewSession;