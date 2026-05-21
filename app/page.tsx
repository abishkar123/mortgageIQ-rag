"use client";

import { useMemo, useState } from "react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};

const STARTER_QUESTIONS = [
  "What is the difference between fixed and variable rate?",
  "Can I get a loan if I'm self-employed?",
  "What is an offset account?",
  "What documents do I need to apply?",
  "What is a construction loan?",
  "Can I port my loan to a new property?"
];

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const hasConversation = messages.length > 0;

  const starterGrid = useMemo(
    () =>
      STARTER_QUESTIONS.map((question) => (
        <button key={question} className="starter-card" onClick={() => setInput(question)}>
          {question}
        </button>
      )),
    []
  );

  async function sendQuestion(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) {
      return;
    }

    setLoading(true);
    setMessages((current) => [...current, { role: "user", content: trimmed }]);
    setInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed })
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = (await response.json()) as { answer: string; sources?: string[] };
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.answer, sources: data.sources ?? [] }
      ]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: `I couldn't answer that right now. ${message}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <section className="hero">
        <p className="eyebrow">Mortgage House Australia</p>
        <h1>MortgageIQ</h1>
        <p className="lede">Ask about home loans, rates, eligibility, and product types using the Mortgage House knowledge base.</p>
      </section>

      {!hasConversation ? <section className="starter-grid">{starterGrid}</section> : null}

      <section className="chat-panel" aria-live="polite">
        {messages.map((message, index) => (
          <article key={`${message.role}-${index}`} className={`message ${message.role}`}>
            <div>{message.content}</div>
            {message.sources?.length ? (
              <div className="chips">
                {message.sources.map((source) => (
                  <a key={source} className="chip" href={source} target="_blank" rel="noreferrer">
                    {source.split("/").filter(Boolean).pop()}
                  </a>
                ))}
              </div>
            ) : null}
          </article>
        ))}
        {loading ? <div className="message assistant">Searching Mortgage House knowledge base...</div> : null}
      </section>

      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          void sendQuestion(input);
        }}
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about home loans, rates, or eligibility..."
        />
        <button type="submit">Send</button>
      </form>

      <p className="disclaimer">This is a demo assistant. Always confirm loan details with a Mortgage House broker.</p>
    </main>
  );
}

