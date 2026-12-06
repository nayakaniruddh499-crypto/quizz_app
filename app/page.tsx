"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { get, push, ref, set } from "@firebase/database";
import { database, isFirebaseConfigured } from "@/lib/firebase";

type QuizQuestion = {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: string;
};

const optionLabels = ["Option A", "Option B", "Option C", "Option D"] as const;
const emptyForm = {
  question: "",
  options: ["", "", "", ""] as [string, string, string, string],
  correctAnswer: "Option A",
};

export default function Home() {
  const [form, setForm] = useState(emptyForm);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(isFirebaseConfigured);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchQuestions = useCallback(async (): Promise<QuizQuestion[]> => {
    if (!database) return [];

    const snapshot = await get(ref(database, "questions"));
    if (!snapshot.exists()) return [];

    const savedQuestions = snapshot.val() as Record<
      string,
      Omit<QuizQuestion, "id">
    >;
    return Object.entries(savedQuestions)
      .map(([id, question]) => ({ id, ...question }))
      .reverse();
  }, []);

  useEffect(() => {
    if (!database) return;

    let active = true;
    fetchQuestions()
      .then((savedQuestions) => {
        if (active) {
          setQuestions(savedQuestions);
          setError("");
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not load questions. Check your Firebase connection and try again.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchQuestions]);

  const loadQuestions = useCallback(async () => {
    setIsLoading(true);
    try {
      setQuestions(await fetchQuestions());
      setError("");
    } catch {
      setError("Could not load questions. Check your Firebase connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }, [fetchQuestions]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!database) return;

    setIsSaving(true);
    setError("");
    setNotice("");
    try {
      const questionRef = push(ref(database, "questions"));
      await set(questionRef, {
        question: form.question.trim(),
        options: form.options.map((option) => option.trim()),
        correctAnswer: form.correctAnswer,
      });
      setForm(emptyForm);
      setNotice("Question saved successfully.");
      await loadQuestions();
    } catch {
      setError("Could not save your question. Check your Firebase connection and try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Quiz Creator home">
          <span className="brand-mark" aria-hidden="true">Q</span>
          <span>quiz<span className="brand-light">craft</span></span>
        </Link>
        <span className="topbar-label">QUESTION BUILDER</span>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <div className="eyebrow"><span className="eyebrow-dot" /> YOUR IDEAS, QUIZZED</div>
        <h1 id="page-title">Quiz Creator</h1>
        <p>Write a question, add your options, and build your collection.</p>
      </section>

      {!isFirebaseConfigured && (
        <div className="alert alert-info" role="status">
          <span className="alert-icon" aria-hidden="true">i</span>
          <span>
            Firebase isn&apos;t configured yet. Add your project values to{" "}
            <code>.env.local</code> to save and load questions.
          </span>
        </div>
      )}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}

      <section className="content-grid">
        <div className="panel form-panel">
          <div className="panel-heading">
            <div className="panel-icon form-icon" aria-hidden="true">✎</div>
            <div>
              <h2>Create a question</h2>
              <p>Fill in the details below to get started.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="question">Question</label>
            <textarea
              id="question"
              name="question"
              placeholder="e.g. What is React?"
              value={form.question}
              onChange={(event) => setForm({ ...form, question: event.target.value })}
              rows={3}
              required
              maxLength={500}
            />

            <fieldset className="options-fieldset">
              <legend className="field-label">Answer options</legend>
              <div className="options-grid">
                {optionLabels.map((label, index) => (
                  <div className="option-field" key={label}>
                    <label className="option-label" htmlFor={`option-${index}`}>
                      <span className={`option-letter option-${index}`} aria-hidden="true">
                        {String.fromCharCode(65 + index)}
                      </span>
                      {label}
                    </label>
                    <input
                      id={`option-${index}`}
                      name={`option-${index}`}
                      type="text"
                      placeholder={`Enter ${label.toLowerCase()}`}
                      value={form.options[index]}
                      onChange={(event) => {
                        const options = [...form.options] as typeof form.options;
                        options[index] = event.target.value;
                        setForm({ ...form, options });
                      }}
                      required
                      maxLength={200}
                    />
                  </div>
                ))}
              </div>
            </fieldset>

            <label className="field-label" htmlFor="correct-answer">Correct answer</label>
            <div className="select-wrap">
              <select
                id="correct-answer"
                name="correct-answer"
                value={form.correctAnswer}
                onChange={(event) => setForm({ ...form, correctAnswer: event.target.value })}
              >
                {optionLabels.map((label) => <option key={label}>{label}</option>)}
              </select>
              <span className="select-chevron" aria-hidden="true">⌄</span>
            </div>

            <button className="save-button" type="submit" disabled={!isFirebaseConfigured || isSaving}>
              {isSaving ? "Saving..." : "Save question"}
              {!isSaving && <span aria-hidden="true">→</span>}
            </button>
          </form>
        </div>

        <aside className="panel saved-panel" aria-labelledby="saved-title">
          <div className="panel-heading saved-heading">
            <div className="panel-icon list-icon" aria-hidden="true">☷</div>
            <div>
              <h2 id="saved-title">Saved questions</h2>
              <p>Your quiz collection, all in one place.</p>
            </div>
            <span className="question-count" aria-label={`${questions.length} questions`}>
              {questions.length}
            </span>
          </div>

          {!isFirebaseConfigured ? (
            <div className="empty-state">
              <span className="empty-illustration" aria-hidden="true">☁</span>
              <p>Connect Firebase to see your saved questions here.</p>
            </div>
          ) : isLoading ? (
            <div className="empty-state" role="status">
              <span className="loading-spinner" aria-hidden="true" />
              <p>Loading your questions...</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="empty-state">
              <span className="empty-illustration" aria-hidden="true">✎</span>
              <p>No questions yet. Your first one is just a few fields away.</p>
            </div>
          ) : (
            <ol className="question-list">
              {questions.map((question, index) => (
                <li className="question-card" key={question.id}>
                  <div className="question-card-top">
                    <span className="question-number">QUESTION {String(index + 1).padStart(2, "0")}</span>
                    <span className="answer-pill">{question.correctAnswer}</span>
                  </div>
                  <h3>{question.question}</h3>
                  <ul className="answer-options">
                    {question.options.map((option, optionIndex) => (
                      <li
                        key={`${question.id}-${optionIndex}`}
                        className={question.correctAnswer === optionLabels[optionIndex] ? "answer-correct" : ""}
                      >
                        <span>{String.fromCharCode(65 + optionIndex)}</span>
                        {option}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </section>

      <footer className="footer">
        <span>Made for curious minds.</span>
        <span className="footer-status"><span /> POWERED BY FIREBASE</span>
      </footer>
    </main>
  );
}
