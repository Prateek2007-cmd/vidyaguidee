import { FormEvent, useEffect, useState } from "react";
import axios from "axios";
import { Navbar } from "../components/Navbar";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct_index: number;
}

interface GetQuizResponse {
  topic: string;
  questions: QuizQuestion[];
}

interface QuizSubmitResponse {
  topic: string;
  score: number;
  total: number;
}

export const QuizPage = () => {
  const [topic, setTopic] = useState("python");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QuizSubmitResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get<GetQuizResponse>(`${API_BASE}/quiz/questions`, { params: { topic } });
      setQuestions(res.data.questions);
      setAnswers({});
      setResult(null);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Failed to load quiz.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = {
        topic,
        answers: Object.entries(answers).map(([questionId, selected_index]) => ({
          question_id: Number(questionId),
          selected_index
        }))
      };
      const res = await axios.post<QuizSubmitResponse>(`${API_BASE}/quiz/submit`, payload);
      setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail ?? "Failed to submit quiz.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <Navbar />
      <main className="content">
        <h2>Skill Quiz</h2>
        <p className="muted">Test your fundamentals and track your progress over time.</p>

        <form className="card form" onSubmit={handleSubmit}>
          <div className="field">
            <label>Topic</label>
            <select value={topic} onChange={e => setTopic(e.target.value)}>
              <option value="python">Python</option>
              <option value="web">Web</option>
            </select>
          </div>

          <div className="field">
            <label>Questions</label>
            {questions.map(q => (
              <div key={q.id} className="quiz-question">
                <p>{q.question}</p>
                <div className="quiz-options">
                  {q.options.map((opt, idx) => (
                    <label key={opt} className="quiz-option">
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        checked={answers[q.id] === idx}
                        onChange={() =>
                          setAnswers(prev => ({
                            ...prev,
                            [q.id]: idx
                          }))
                        }
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {error && <div className="error">{error}</div>}
          <button className="primary" type="submit" disabled={loading || questions.length === 0}>
            {loading ? "Submitting..." : "Submit quiz"}
          </button>
        </form>

        {result && (
          <section className="mt-lg card">
            <h3>Result</h3>
            <p>
              You scored {result.score} / {result.total} ({Math.round((result.score / result.total) * 100)}%)
            </p>
          </section>
        )}
      </main>
    </div>
  );
};

