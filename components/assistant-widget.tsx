"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";

type Message = {
  role: "agent" | "customer";
  text: string;
};

const welcomeMessage: Message = {
  role: "agent",
  text: "Hi, welcome to Luxe Studio. I can help choose services, check prices, find appointment slots, confirm bookings, cancel or reschedule visits, and pass complex requests to the salon team.\n\nTry: I want a haircut tomorrow evening"
};

const tasks = ["Book appointments", "Check prices", "Suggest services", "Cancel bookings", "Reschedule visits", "Share timings"];

const quickPrompts = [
  ["Book haircut", "I want a haircut tomorrow evening"],
  ["What can you do?", "What can you do?"],
  ["Prices", "What are your service prices?"],
  ["Hair advice", "My hair is dry and frizzy"],
  ["Hours", "What time are you open?"]
];

export function AssistantWidget({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open, loading]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      const control = document.getElementById("assistant-open-state") as HTMLInputElement | null;
      if (control) control.checked = false;
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function syncOpenState(event: ChangeEvent<HTMLInputElement>) {
    setOpen(event.currentTarget.checked);
  }

  function openAssistant() {
    setOpen(true);
    const control = document.getElementById("assistant-open-state") as HTMLInputElement | null;
    if (control) control.checked = true;
  }

  async function sendMessage(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    openAssistant();
    setInput("");
    setLoading(true);
    setMessages((current) => [...current, { role: "customer", text: message }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      const data = (await response.json()) as { reply?: string };
      setMessages((current) => [...current, { role: "agent", text: data.reply || "I could not respond right now." }]);
    } catch {
      setMessages((current) => [...current, { role: "agent", text: "I could not reach the salon assistant. Please check the server." }]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage(input);
  }

  return (
    <aside className={`assistant-widget ${open ? "is-open" : ""}`} aria-label="AI booking assistant">
      <input id="assistant-open-state" className="assistant-state" type="checkbox" checked={open} onChange={syncOpenState} />

      <label className="assistant-toggle" htmlFor="assistant-open-state" role="button" tabIndex={0} aria-expanded={open} aria-controls="salon-assistant-panel">
        <span className="assistant-mark">AI</span>
        <span className="assistant-toggle-copy">
          <strong>Ask assistant</strong>
          <small>Booking concierge</small>
        </span>
      </label>

      <section id="salon-assistant-panel" className={`assistant-panel ${open ? "open" : ""}`} aria-hidden={!open}>
        <header className="assistant-header">
          <div>
            <h2>Luxe Assistant</h2>
            <p>Services, pricing, timings, bookings</p>
          </div>
          <label className="assistant-close" htmlFor="assistant-open-state" aria-label="Close assistant" role="button" tabIndex={0}>
            x
          </label>
        </header>

        <div className="assistant-capabilities" aria-label="Assistant tasks">
          {tasks.map((task) => (
            <span key={task}>{task}</span>
          ))}
        </div>

        <div className="messages">
          {!signedIn ? (
            <div className="assistant-gate">
              <strong>Sign in to use the booking concierge.</strong>
              <p>Your appointments will be connected to your mobile number and shown in your customer dashboard.</p>
              <a href="/sign-in">Sign in with phone</a>
            </div>
          ) : null}
          {messages.map((message, index) => (
            <div className={`message ${message.role}`} key={`${message.role}-${index}`}>
              {message.text}
            </div>
          ))}
          {loading ? (
            <div className="message agent typing" aria-live="polite">
              <span />
              <span />
              <span />
            </div>
          ) : null}
          <div ref={messagesEndRef} />
        </div>

        {signedIn ? (
          <>
            <div className="quick-prompts">
              {quickPrompts.map(([label, prompt]) => (
                <button type="button" key={label} onClick={() => sendMessage(prompt)}>
                  {label}
                </button>
              ))}
            </div>

            <form className="composer" onSubmit={onSubmit}>
              <input value={input} onChange={(event) => setInput(event.target.value)} disabled={loading} placeholder="Ask about services or bookings" />
              <button type="submit" disabled={loading}>
                Send
              </button>
            </form>
          </>
        ) : (
          <div className="composer assistant-locked">
            <a href="/sign-in">Sign in to continue</a>
          </div>
        )}
      </section>
    </aside>
  );
}
