const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const OPENAI_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_KEY) {
  console.warn("Warning: OPENAI_API_KEY not set. Requests to OpenAI will fail until it's provided in .env");
}

async function fetchWikipediaSummary(topic) {
  // Use Wikipedia REST API to fetch summary for a topic
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`;
    const res = await axios.get(url, { headers: { 'User-Agent': 'Wiki-Quiz-Generator/1.0' } });
    return res.data.extract || '';
  } catch (err) {
    console.error('Wikipedia fetch error', err.message);
    return '';
  }
}

async function callOpenAI(prompt) {
  if (!OPENAI_KEY) throw new Error("OPENAI_API_KEY not set");
  const url = "https://api.openai.com/v1/chat/completions";
  const payload = {
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 800,
    temperature: 0.2
  };
  const headers = {
    "Authorization": `Bearer ${OPENAI_KEY}`,
    "Content-Type": "application/json"
  };
  const res = await axios.post(url, payload, { headers });
  return res.data;
}

function buildPrompt(topic, summary, numQuestions) {
  return `You are a helpful assistant that generates multiple-choice quizzes from a given Wikipedia summary.
Topic: ${topic}

Wikipedia summary:
${summary}

Create ${numQuestions} multiple-choice questions. For each question return a JSON array item with fields:
- question: the question text
- options: an array of 4 options (strings) in random order
- answer: the correct option exactly matching one of the options strings

Output must be valid JSON (an array of objects). Do not include any extra text.`;
}

app.post('/api/generate', async (req, res) => {
  try {
    const { topic, numQuestions } = req.body;
    if (!topic) return res.status(400).json({ error: "Missing topic" });
    const n = parseInt(numQuestions || 5, 10);

    const summary = await fetchWikipediaSummary(topic);
    const prompt = buildPrompt(topic, summary || ("Search topic: " + topic), n);
    const aiResp = await callOpenAI(prompt);
    const content = aiResp.choices?.[0]?.message?.content || '';
    // Try parse JSON from the response
    let parsed = null;
    try {
      parsed = JSON.parse(content);
    } catch (err) {
      // Attempt to extract JSON substring
      const start = content.indexOf('[');
      const end = content.lastIndexOf(']');
      if (start !== -1 && end !== -1) {
        const sub = content.slice(start, end+1);
        parsed = JSON.parse(sub);
      } else {
        throw new Error("OpenAI did not return parseable JSON");
      }
    }
    return res.json({ topic, numQuestions: n, quiz: parsed });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message || 'Server error' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));