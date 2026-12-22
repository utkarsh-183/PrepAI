import "./Interview.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Interview() {
  const [category, setCategory] = useState("DSA");
  const [difficulty, setDifficulty] = useState("Easy");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleStartInterview = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:5000/interview/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          category,
          difficulty
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to start interview");
        return;
      }

      const interviewId = data.interview._id;

      alert("Interview started successfully!");

      navigate(`/interview/${interviewId}`);

    } catch (error) {
      console.error("Interview error:", error);
      alert("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="interview-setup">
      <h1>Prepare for Your Interview</h1>

      <p>Select your preferred category and difficulty level.</p>

      <div className="setup-card">

        <label>Interview Category</label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="DSA">Data Structures & Algorithms</option>
          <option value="DBMS">Database Management Systems</option>
          <option value="OOP">Object Oriented Programming</option>
          <option value="OS">Operating Systems</option>
          <option value="JavaScript">JavaScript</option>
        </select>

        <label>Difficulty Level</label>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <button
          onClick={handleStartInterview}
          disabled={loading}
        >
          {loading ? "Starting..." : "Start Interview →"}
        </button>

      </div>
    </div>
  );
}

export default Interview;