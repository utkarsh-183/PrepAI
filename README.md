# PrepAI – AI-Powered Interview Preparation Platform

PrepAI is an AI-powered interview preparation platform that helps students practice technical interviews, improve their answers, and track their performance using AI-generated feedback.

## Features

- User registration and login
- Secure authentication using JWT
- AI-generated interview questions
- Multiple interview categories:
  - Data Structures and Algorithms (DSA)
  - DBMS
  - Object-Oriented Programming (OOP)
  - Operating Systems (OS)
  - JavaScript
- Three difficulty levels: Easy, Medium, and Hard
- AI-powered answer evaluation
- Individual question scores and feedback
- Overall interview performance score
- Interview history and detailed reports
- Dashboard with performance statistics
- Analytics to track progress
- User profile management

## Tech Stack

**Frontend**
- React.js
- JavaScript
- HTML
- CSS
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

**AI Integration**
- Google Gemini API

## Project Structure

```text
PrepAI/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       └── main.jsx
│
├── prep-ai/
│   ├── src/
│   │   ├── ai/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/utkarsh-183/PrepAI.git
cd PrepAI
```

### 2. Setup the Backend

```bash
cd prep-ai
npm install
```

Create a `.env` file inside the `prep-ai` folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/prepai
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

### 3. Setup the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at:

`http://localhost:5173`

## Environment Variables

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret key used for JWT authentication |
| GEMINI_API_KEY | Google Gemini API key |

## Future Improvements

- Interview performance recommendations
- Adaptive question difficulty
- More technical interview categories
- Deployment and production optimization

## Author

**Utkarsh Tiwari**

GitHub: [utkarsh-183](https://github.com/utkarsh-183)

LinkedIn: [Utkarsh Tiwari](https://www.linkedin.com/in/utkarsh-tiwari18)