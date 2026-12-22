const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        category: {
            type: String,
            required: true
        },

        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            required: true
        },

        questions: [
            {
                question: {
                    type: String,
                    required: true
                },

                answer: {
                    type: String,
                    default: ""
                },

                evaluation: {
                    score: {
                        type: Number,
                        default: 0
                    },

                    feedback: {
                        type: String,
                        default: ""
                    }
                }
            }
        ],

        score: {
            type: Number,
            default: 0
        },

        feedback: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["In Progress", "Completed"],
            default: "In Progress"
        }
    },
    {
        timestamps: true
    }
);

const Interview = mongoose.model("Interview", interviewSchema);

module.exports = Interview;