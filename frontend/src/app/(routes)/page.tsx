"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { AuthBackground, BookLogo } from "../../components/auth-background";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        setError("이메일 또는 비밀번호를 확인해 주세요.");
        return;
      }
      router.push("/books");
    } catch {
      setError("로그인 요청에 실패했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthBackground>
      <section className="flex min-h-screen items-center justify-center px-6">
        <div className="w-full max-w-[340px]">
          <BookLogo className="mx-auto mb-12 h-20 w-28 text-white" />
          <form onSubmit={submit} className="space-y-4">
            <label className="flex items-center gap-3 rounded border border-white/90 px-4 py-3 focus-within:ring-2 focus-within:ring-white/60">
              <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="3" />
                <path d="M5 20c.8-3.3 3-5 7-5s6.2 1.7 7 5" />
              </svg>
              <input
                className="w-full bg-transparent text-sm tracking-[.18em] outline-none placeholder:text-white"
                placeholder="USERNAME"
                type="email"
                autoComplete="email"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            </label>
            <label className="flex items-center gap-3 rounded border border-white/90 px-4 py-3 focus-within:ring-2 focus-within:ring-white/60">
              <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <rect x="5" y="10" width="14" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              <input
                className="w-full bg-transparent text-sm tracking-[.18em] outline-none placeholder:text-white"
                placeholder="PASSWORD"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {error && <p className="text-sm text-red-200">{error}</p>}
            <button
              className="w-full rounded bg-white py-3 font-bold tracking-[.18em] text-[#2148C0] shadow-md transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "LOGGING IN..." : "LOGIN"}
            </button>
          </form>
          <div className="mt-8 flex items-center justify-between text-sm text-blue-100">
            <span>Forgot password?</span>
            <Link
              className="font-semibold text-white underline underline-offset-4"
              href="/signup"
            >
              Sign up
            </Link>
          </div>
        </div>
      </section>
    </AuthBackground>
  );
}
