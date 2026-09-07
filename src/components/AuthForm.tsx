"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check, Eye, EyeOff } from "lucide-react";
export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const search = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [sports, setSports] = useState<string[]>(["Football"]);
  async function submit(formData: FormData) {
    setLoading(true);
    setError("");
    const payload = Object.fromEntries(formData);
    const response = await fetch(
      `/api/auth/${mode === "login" ? "login" : "register"}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload, sports }),
      },
    );
    const body = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(body.error || "Something went wrong");
      return;
    }
    const next = search.get("next");
    const dashboards: Record<string, string> = {
      SUPER_ADMIN: "/superadmin",
      ADMIN: "/admin",
      CONTRIBUTOR: "/contributor",
      FAN: "/account",
    };
    const dashboard = dashboards[body.user.role] || "/account";
    router.push(body.user.mustChangePassword && body.user.role !== "FAN" ? `${dashboard}?view=security&temporary=1` : next || dashboard);
    router.refresh();
  }
  return (
    <form action={submit} className="auth-form">
      {mode === "register" && (
        <label>
          Full name
          <input
            required
            name="name"
            autoComplete="name"
            placeholder="Your full name"
          />
        </label>
      )}
      <label>
        Email address
        <input
          required
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
        />
      </label>
      <label>
        Password
        <div className="password-input">
          <input
            required
            name="password"
            type={show ? "text" : "password"}
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
            minLength={8}
            placeholder={
              mode === "register" ? "At least 8 characters" : "Your 8+ character password"
            }
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label="Show password"
          >
            {show ? <EyeOff /> : <Eye />}
          </button>
        </div>
      </label>
      {mode === "register" && (
        <fieldset>
          <legend>Choose your sports</legend>
          <div>
            {[
              "Football",
              "Volleyball",
              "Basketball",
              "Athletics",
              "Rugby",
              "Netball",
            ].map((s) => (
              <button
                type="button"
                className={sports.includes(s) ? "selected" : ""}
                onClick={() =>
                  setSports((v) =>
                    v.includes(s) ? v.filter((x) => x !== s) : [...v, s],
                  )
                }
                key={s}
              >
                {sports.includes(s) && <Check />}
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {error && <p className="auth-error">{error}</p>}
      <button className="auth-submit" disabled={loading}>
        {loading
          ? "Please wait"
          : mode === "login"
            ? "Sign in"
            : "Create account"}
        <ArrowRight />
      </button>
      <p>
        {mode === "login"
          ? "New to West Nile Sports?"
          : "Already have an account?"}{" "}
        <Link href={mode === "login" ? "/join" : "/login"}>
          {mode === "login" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </form>
  );
}
