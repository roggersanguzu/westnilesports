/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import AuthForm from "@/components/AuthForm";
export default function Join() {
  return (
    <main className="auth-page">
      <nav className="auth-nav"><Link href="/"><ArrowLeft /> Back to site</Link><div id="preference-slot" aria-label="Theme and language controls" /></nav>
      <section className="auth-brand join-brand">
        <Link href="/">
          <img src="/images/west-nile-sports-logo.png" alt="West Nile Sports" />
        </Link>
        <div>
          <span>JOIN THE COMMUNITY</span>
          <h1>Sport made personal.</h1>
          <p>
            Choose the teams and sports you care about. We will shape your feed
            around them.
          </p>
          <ul>
            <li>Personalised regional news</li>
            <li>Match and score alerts</li>
            <li>Fan predictions and badges</li>
            <li>Saved stories and no spoiler mode</li>
          </ul>
        </div>
      </section>
      <section className="auth-panel">
        <div>
          <span>FREE MEMBERSHIP</span>
          <h2>Create account</h2>
          <Suspense>
            <AuthForm mode="register" />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
