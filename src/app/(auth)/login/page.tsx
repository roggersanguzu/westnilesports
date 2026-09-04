/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
export default function Login() {
  return (
    <main className="auth-page">
      <section className="auth-brand">
        <Link href="/">
          <img src="/images/west-nile-sports-logo.png" alt="West Nile Sports" />
        </Link>
        <div>
          <span>WELCOME BACK</span>
          <h1>
            Your teams.
            <br />
            Your region.
            <br />
            Your account.
          </h1>
          <p>
            Sign in for personalised stories, score alerts, predictions and
            supporter features.
          </p>
        </div>
      </section>
      <section className="auth-panel">
        <div>
          <span>MEMBER ACCESS</span>
          <h2>Sign in</h2>
          <Suspense>
            <AuthForm mode="login" />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
