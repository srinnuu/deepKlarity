import React, { useState } from 'react';
import './App.css';

function App() {
  const [topic, setTopic] = useState('Albert Einstein');
  const [num, setNum] = useState(5);
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState(null);

  async function generate(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setQuiz(null);
    try {
      const res = await fetch('http://localhost:4000/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, numQuestions: num })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setQuiz(data.quiz);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="App">
      <h1>AI Wiki Quiz Generator</h1>
      <form onSubmit={generate}>
        <input value={topic} onChange={e=>setTopic(e.target.value)} />
        <input type="number" min="1" max="20" value={num} onChange={e=>setNum(e.target.value)} />
        <button type="submit" disabled={loading}>{loading ? 'Generating...' : 'Generate'}</button>
      </form>
      {error && <div className="error">{error}</div>}
      {quiz && (
        <div className="quiz">
          <h2>Quiz on "{topic}"</h2>
          {quiz.map((q, i) => (
            <div key={i} className="qcard">
              <b>{i+1}. {q.question}</b>
              <ul>
                {q.options.map((opt, idx) => <li key={idx}>{opt}</li>)}
              </ul>
              <div className="answer">Answer: {q.answer}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
