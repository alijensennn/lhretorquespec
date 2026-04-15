"use client";

import { useState } from "react";
import { useTorqueSpecs } from "@/app/hooks/use-torque-specs";

const exampleQuestions = [
  "What torque spec should I use for the upper control arm bolt?",
  "Recommend the closest battery-related bolt spec in the current database.",
  "What is the best available spec for a brake caliper mount bolt?",
];

export default function AdvisorPage() {
  const { specs, isLoaded } = useTorqueSpecs();
  const [question, setQuestion] = useState(exampleQuestions[0]);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"openai" | "fallback" | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion) {
      setError("Enter a bolt-spec question before asking the advisor.");
      setAnswer("");
      setMode("");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/spec-advisor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: trimmedQuestion,
          specs,
        }),
      });

      const payload = (await response.json()) as {
        answer?: string;
        error?: string;
        mode?: "openai" | "fallback";
      };

      if (!response.ok || !payload.answer) {
        throw new Error(
          payload.error ?? "The advisor could not generate a recommendation."
        );
      }

      setAnswer(payload.answer);
      setMode(payload.mode ?? "");
    } catch (submissionError) {
      setAnswer("");
      setMode("");
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "The advisor could not generate a recommendation."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
          AI Advisor
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Bolt Spec Recommendation Assistant
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Ask for the best available torque spec based on the records currently
          in this browser. The advisor only works from your saved torque-spec
          table and will tell you when there is not a confident match.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm"
        >
          <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            Ask for a recommended torque spec
            <textarea
              className="min-h-40 rounded-md border border-slate-300 bg-white p-3 text-slate-900 placeholder:text-slate-500"
              value={question}
              onChange={event => setQuestion(event.target.value)}
              placeholder="Example: What torque spec should I use for the steering rack mounting bolt?"
            />
          </label>

          <div className="mt-4 flex flex-wrap gap-2">
            {exampleQuestions.map(example => (
              <button
                key={example}
                type="button"
                onClick={() => setQuestion(example)}
                className="rounded-full border border-slate-300 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100"
              >
                {example}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting || !isLoaded}
              className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? "Thinking..." : "Ask advisor"}
            </button>
            <span className="text-sm text-slate-600">
              {isLoaded
                ? `Using ${specs.length} saved specs from this browser.`
                : "Loading saved specs from this browser..."}
            </span>
          </div>
        </form>

        <aside className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">How it works</h2>
          <div className="mt-3 space-y-3 text-sm text-slate-600">
            <p>The AI sees the torque specs currently saved in this browser.</p>
            <p>
              It recommends from that list only, instead of inventing values
              outside your database.
            </p>
            <p>
              Add `OPENAI_API_KEY` to enable the real OpenAI-backed advisor, or
              use the built-in local fallback matcher without a key.
            </p>
          </div>
        </aside>
      </div>

      <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Recommendation</h2>

        {mode ? (
          <p className="mt-3 text-sm text-slate-500">
            Mode: {mode === "openai" ? "OpenAI advisor" : "Local fallback matcher"}
          </p>
        ) : null}

        {error ? (
          <p className="mt-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        {answer ? (
          <pre className="mt-3 whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
            {answer}
          </pre>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            Ask a question to receive a recommended spec and confidence note.
          </p>
        )}
      </div>
    </div>
  );
}
