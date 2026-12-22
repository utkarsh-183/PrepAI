
// 1. Load environment variables FIRST
const dotenv = require("dotenv");
dotenv.config();

// 2. Import modules
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const ai = require("./ai/gemini");
const Interview = require("./models/Interview");
const authMiddleware = require("./middleware/authMiddleware");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const bcrypt = require("bcryptjs");

// 3. Initialize Express
const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// 4. Server configuration
const PORT = process.env.PORT || 5000;

// 5. Home route
app.get("/", (req, res) => {
    res.send("Welcome to PrepAI Backend!");
});

// 6. About route
app.get("/about", (req, res) => {
    res.send("This is PrepAI - Your AI Interview Preparation Platform!");
});

// 7. User Registration API
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: "User registered successfully!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
});

// 8. User Login API
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
});

// 9. Protected Profile API
app.get("/profile", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch profile",
            error: error.message
        });
    }
});

// 10. Start Interview API
app.post("/interview/start", authMiddleware, async (req, res) => {
    try {
        const { category, difficulty } = req.body;

        if (!category || !difficulty) {
            return res.status(400).json({
                message: "Category and difficulty are required"
            });
        }

        const interview = new Interview({
            userId: req.userId,
            category,
            difficulty
        });

        await interview.save();

        res.status(201).json({
            message: "Interview started successfully!",
            interview
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to start interview",
            error: error.message
        });
    }
});

app.get("/interview/history", authMiddleware, async (req, res) => {
    try {
        const interviews = await Interview.find({
            userId: req.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Interview history fetched successfully!",
            totalInterviews: interviews.length,
            interviews
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching interview history",
            error: error.message
        });
    }
});

app.get("/dashboard", authMiddleware, async (req, res) => {
    try {
        const interviews = await Interview.find({
            userId: req.userId
        }).sort({ createdAt: -1 });

        const totalInterviews = interviews.length;

        const completedInterviews = interviews.filter(
            interview => interview.status === "Completed"
        ).length;

        const totalScore = interviews
            .filter(interview => interview.status === "Completed")
            .reduce((sum, interview) => sum + interview.score, 0);

        const averageScore = completedInterviews > 0
            ? Number((totalScore / completedInterviews).toFixed(2))
            : 0;

        const latestInterviewScore = interviews.length > 0
            ? interviews[0].score
            : 0;

        res.status(200).json({
            message: "Dashboard data fetched successfully!",
            totalInterviews,
            completedInterviews,
            averageScore,
            latestInterviewScore
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching dashboard data",
            error: error.message
        });
    }
});

app.get("/analytics", authMiddleware, async (req, res) => {
    try {
        const interviews = await Interview.find({
            userId: req.userId,
            status: "Completed"
        });

        const totalInterviews = interviews.length;

        if (totalInterviews === 0) {
            return res.status(200).json({
                message: "No completed interviews available for analytics.",
                totalInterviews: 0,
                averageScore: 0,
                highestScore: 0,
                lowestScore: 0,
                categoryPerformance: []
            });
        }

        const totalScore = interviews.reduce(
            (sum, interview) => sum + interview.score, 0
        );

        const averageScore = Number(
            (totalScore / totalInterviews).toFixed(2)
        );

        const scores = interviews.map(interview => interview.score);

        const highestScore = Math.max(...scores);
        const lowestScore = Math.min(...scores);

        const categoryMap = {};

        interviews.forEach(interview => {
            const category = interview.category;

            if (!categoryMap[category]) {
                categoryMap[category] = {
                    totalScore: 0,
                    count: 0
                };
            }

            categoryMap[category].totalScore += interview.score;
            categoryMap[category].count++;
        });

        const categoryPerformance = Object.entries(categoryMap).map(
            ([category, data]) => ({
                category,
                averageScore: Number(
                    (data.totalScore / data.count).toFixed(2)
                ),
                totalInterviews: data.count
            })
        );

        res.status(200).json({
            message: "Analytics fetched successfully!",
            totalInterviews,
            averageScore,
            highestScore,
            lowestScore,
            categoryPerformance
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching analytics",
            error: error.message
        });
    }
});

// 11. Get Interview Details API
app.get("/interview/:id", authMiddleware, async (req, res) => {
    try {
        const interview = await Interview.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        res.status(200).json({
            message: "Interview fetched successfully!",
            interview
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch interview",
            error: error.message
        });
    }
});


// 12. AI Question Generation API
app.post("/interview/:id/generate-questions", authMiddleware, async (req, res) => {
    try {
        const interview = await Interview.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        // Prevent unnecessary regeneration
        if (interview.questions && interview.questions.length === 5) {
            return res.status(200).json({
                message: "Questions already generated",
                questions: interview.questions
            });
        }

        // Fetch questions from previous interviews
        const previousInterviews = await Interview.find({
            userId: req.userId,
            category: interview.category,
            difficulty: interview.difficulty,
            _id: { $ne: interview._id }
        })
        .select("questions.question")
        .sort({ createdAt: -1 })
        .limit(10);

        // Collect previous questions
        const previousQuestions = previousInterviews
            .flatMap(item => item.questions.map(q => q.question))
            .slice(0, 40);

        const prompt = `
            You are an expert technical interviewer.

            Generate exactly 5 unique interview questions.

            Category: ${interview.category}
            Difficulty: ${interview.difficulty}

            REQUIREMENTS:

            1. Generate questions strictly related to the selected category.
            2. Match the selected difficulty level.
            3. Cover different subtopics within the category.
            4. Avoid asking the same concept in multiple questions.
            5. Use different question styles where appropriate.
            6. Make questions clear and suitable for technical interviews.
            7. Do not repeat or closely resemble any previous questions.

            PREVIOUSLY ASKED QUESTIONS:
            ${JSON.stringify(previousQuestions)}

            Generate five fresh questions that test different concepts.

            Return ONLY a valid JSON array of 5 strings.
            Do not include markdown or explanations.

            Example:
            [
                "Question 1",
                "Question 2",
                "Question 3",
                "Question 4",
                "Question 5"
            ]
        `;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        const questions = JSON.parse(response.text);

        // Validate AI response
        if (
            !Array.isArray(questions) ||
            questions.length !== 5 ||
            !questions.every(q => typeof q === "string" && q.trim())
        ) {
            return res.status(502).json({
                message: "AI returned an invalid question format"
            });
        }

        // Check for duplicate questions within the response
        const normalizedQuestions = questions.map(q =>
            q.trim().toLowerCase()
        );

        if (new Set(normalizedQuestions).size !== 5) {
            return res.status(502).json({
                message: "AI generated duplicate questions. Please retry."
            });
        }

        interview.questions = questions.map(question => ({
            question: question.trim(),
            answer: ""
        }));

        await interview.save();

        res.status(200).json({
            message: "Questions generated successfully!",
            questions: interview.questions
        });

    } catch (error) {
        console.error("Gemini Error:", error);

        res.status(500).json({
            message: "Question generation failed",
            error: error.message
        });
    }
});


// 13. Start Server after MongoDB connects
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

app.put("/interview/:id/answer", authMiddleware, async (req, res) => {
    try {
        const { questionIndex, answer } = req.body;

        // Validate input
        if (
            !Number.isInteger(questionIndex) ||
            questionIndex < 0 ||
            typeof answer !== "string" ||
            !answer.trim()
        ) {
            return res.status(400).json({
                message: "Valid question index and answer are required"
            });
        }

        // Find interview belonging to logged-in user
        const interview = await Interview.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        // Check whether question exists
        if (questionIndex >= interview.questions.length) {
            return res.status(400).json({
                message: "Invalid question index"
            });
        }

        // Save the answer
        interview.questions[questionIndex].answer = answer.trim();

        await interview.save();

        res.status(200).json({
            message: "Answer submitted successfully!",
            question: interview.questions[questionIndex]
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to submit answer",
            error: error.message
        });
    }
});

app.post("/interview/:id/evaluate", authMiddleware, async (req, res) => {
    try {
        // Find interview belonging to logged-in user
        const interview = await Interview.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        // Check whether all questions have been answered
        const unanswered = interview.questions.some(
            (q) => !q.answer.trim()
        );

        if (unanswered) {
            return res.status(400).json({
                message: "Please answer all questions before evaluation"
            });
        }

        const prompt = `
        You are an experienced technical interviewer.

        Evaluate the following interview answers.

        Category: ${interview.category}
        Difficulty: ${interview.difficulty}

        Questions and Answers:
        ${interview.questions.map((q, index) => `
            Question ${index + 1}: ${q.question}
            Answer: ${q.answer}
        `).join("\n")}

        Evaluate each answer out of 10.

        Return ONLY valid JSON in this format:
        {
            "evaluations": [
                {
                    "score": 8,
                    "feedback": "Good explanation with minor missing details."
                }
            ],
            "overallFeedback": "Overall performance feedback."
        }
        `;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        const result = JSON.parse(response.text);

        if (
            !Array.isArray(result.evaluations) ||
            result.evaluations.length !== interview.questions.length ||
            result.evaluations.some(
                (e) =>
                    !Number.isFinite(e.score) ||
                    e.score < 0 ||
                    e.score > 10 ||
                    typeof e.feedback !== "string"
            ) ||
            typeof result.overallFeedback !== "string"
        ) {
            return res.status(502).json({
                message: "AI returned an invalid evaluation format"
            });
        }

        // Save individual evaluations
        interview.questions.forEach((question, index) => {
            question.evaluation.score = result.evaluations[index].score;
            question.evaluation.feedback = result.evaluations[index].feedback;
        });

        // Calculate average score out of 10
        const totalScore = result.evaluations.reduce(
            (sum, evaluation) => sum + evaluation.score,
            0
        );

        interview.score = Number(
            (totalScore / interview.questions.length).toFixed(2)
        );

        interview.feedback = result.overallFeedback;
        interview.status = "Completed";

        await interview.save();

        res.status(200).json({
            message: "Interview evaluated successfully!",
            score: interview.score,
            feedback: interview.feedback,
            evaluations: interview.questions.map((q) => q.evaluation)
        });

    } catch (error) {
        console.error("Evaluation Error:", error);

        res.status(500).json({
            message: "Interview evaluation failed",
            error: error.message
        });
    }
});

startServer();