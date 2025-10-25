
# Wiki Quiz Generator (AI-assisted)

This project includes:
- backend: Node.js + Express server that fetches a Wikipedia summary and calls OpenAI to generate multiple-choice quizzes.
- frontend: Simple React app to request quiz generation and display results.

Quick start:
1. Backend:
   - cd backend
   - copy .env.example to .env and set OPENAI_API_KEY
   - npm install
   - npm start
2. Frontend:
   - cd frontend
   - npm install
   - npm start

Notes:
- This project requires an OpenAI API key set as OPENAI_API_KEY in backend/.env
- If you prefer not to rely on OpenAI, the backend can be adapted to use local heuristics for question generation.
