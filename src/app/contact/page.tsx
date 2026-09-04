"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";

export default function ContactPage() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  async function submit(formData: FormData) {
    setState("sending");
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(formData)),
    });
    setState(response.ok ? "sent" : "error");
  }
  return (
    <main className="contact-page">
      <nav>
        <Link href="/">
          <ArrowLeft /> Return home
        </Link>
        <div id="preference-slot" aria-label="Theme and language controls" />
      </nav>
      <div className="contact-wrap">
        <section>
          <span>WEST NILE SPORTS NEWSROOM</span>
          <h1>Contact our team</h1>
          <p>
            Send a news tip, fixture correction, partnership enquiry or
            community sports notice. Our newsroom reviews every message.
          </p>
          <div>
            <b>News tips</b>
            <small>
              Share verified information, results and upcoming fixtures.
            </small>
          </div>
          <div>
            <b>Corrections</b>
            <small>
              Accuracy matters. Tell us when a published detail needs review.
            </small>
          </div>
          <div>
            <b>Contributors</b>
            <small>
              Apply to report sports from your district or competition.
            </small>
          </div>
        </section>
        {state === "sent" ? (
          <div className="contact-success">
            <CheckCircle2 />
            <h2>Message received</h2>
            <p>The newsroom will review your submission.</p>
            <Link href="/">Return to West Nile Sports</Link>
          </div>
        ) : (
          <form action={submit}>
            <label>
              Name
              <input name="name" required minLength={2} />
            </label>
            <label>
              Email
              <input name="email" type="email" required />
            </label>
            <label>
              Subject
              <input name="subject" required minLength={3} />
            </label>
            <label>
              Message
              <textarea name="message" required minLength={10} rows={7} />
            </label>
            {state === "error" && (
              <p className="form-error">
                The message could not be sent. Confirm MongoDB is configured and
                try again.
              </p>
            )}
            <button disabled={state === "sending"}>
              {state === "sending" ? "Sending message" : "Send to newsroom"}{" "}
              <Send />
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
