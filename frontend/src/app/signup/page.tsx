"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { AuthBackground, BookLogo } from "../../components/auth-background";
import { checkEmailOptions, signupMutation } from "../../client/@tanstack/react-query.gen";

function formatDate(value: string) {
  return value ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`)) : "";
}

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailChecked, setEmailChecked] = useState(false);
  const [emailAvailable, setEmailAvailable] = useState(false);
  const [message, setMessage] = useState("");
  const emailQuery = useQuery({ ...checkEmailOptions({ query: { email } }), enabled: false });
  const signup = useMutation(signupMutation());

  async function checkEmail() {
    if (!email.includes("@")) { setMessage("이메일 형식을 확인해 주세요."); return; }
    const result = await emailQuery.refetch();
    setEmailChecked(true);
    setEmailAvailable(result.data?.available === true);
    setMessage(result.data?.message ?? "이메일 확인에 실패했습니다.");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    signup.mutate({ body: { name, birth_date: birthDate, email, password } }, { onSuccess: () => router.push("/") });
  }

  return (
    <AuthBackground>
      <div className="px-6 py-8 sm:px-10">
        <Link href="/" aria-label="Go to login"><BookLogo className="h-12 w-16 text-white" /></Link>
        <section className="mx-auto mt-10 w-full max-w-[400px] pb-10">
          <h1 className="text-4xl font-semibold">Sign up</h1>
          <p className="mt-2 text-sm text-blue-100">Create your personal book database account</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block"><span className="mb-2 block text-sm text-blue-100">Your Name</span><input className="w-full rounded border border-blue-200/70 bg-[#173a9f]/70 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-white/60" value={name} onChange={(event) => setName(event.target.value)} required /></label>
            <label className="block"><span className="mb-2 block text-sm text-blue-100">Date of Birth</span><span className="relative block"><input className="w-full rounded border border-blue-200/70 bg-[#173a9f]/70 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-white/60" type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} required /><span className="pointer-events-none absolute right-4 top-3 text-blue-100">{formatDate(birthDate) || "Select date"}</span></span></label>
            <div><span className="mb-2 block text-sm text-blue-100">Email</span><div className="flex gap-2"><input className="min-w-0 flex-1 rounded border border-blue-200/70 bg-[#173a9f]/70 px-4 py-3 text-white outline-none focus:ring-2 focus:ring-white/60" type="email" value={email} onChange={(event) => { setEmail(event.target.value); setEmailChecked(false); setEmailAvailable(false); }} required /><button className="rounded border border-white px-3 text-xs font-semibold hover:bg-white/10" type="button" onClick={checkEmail} disabled={emailQuery.isFetching}>중복 확인</button></div>{emailChecked && <p className={`mt-2 text-sm ${emailAvailable ? "text-emerald-200" : "text-red-200"}`}>{emailQuery.data?.message}</p>}</div>
            <label className="block"><span className="mb-2 block text-sm text-blue-100">Password</span><span className="relative block"><input className="w-full rounded border border-blue-200/70 bg-[#173a9f]/70 px-4 py-3 pr-12 text-white outline-none focus:ring-2 focus:ring-white/60" type={showPassword ? "text" : "password"} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /><button className="absolute right-3 top-3 text-blue-100" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label="Toggle password visibility">◉</button></span></label>
            {signup.isError && <p className="text-sm text-red-200">회원가입에 실패했습니다. 입력값을 확인해 주세요.</p>}
            {message && !emailChecked && <p className="text-sm text-red-200">{message}</p>}
            <button className="w-full rounded bg-[#367AFF] py-3 font-bold shadow-md transition hover:bg-[#4b88ff] disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={!emailChecked || !emailAvailable || signup.isPending}>{signup.isPending ? "Creating account..." : "Sign up"}</button>
          </form>
          <div className="my-7 flex items-center gap-3 text-xs text-blue-100"><span className="h-px flex-1 bg-white/30" /><span>or</span><span className="h-px flex-1 bg-white/30" /></div>
          <button className="flex w-full items-center justify-center gap-3 rounded bg-white py-3 font-semibold text-slate-700" type="button"><span className="text-lg font-bold text-[#4285F4]">G</span>Continue with Google</button>
          <p className="mt-6 text-center text-sm text-blue-100">Already have an account? <Link className="font-semibold text-white underline underline-offset-4" href="/">Sign in</Link></p>
        </section>
      </div>
    </AuthBackground>
  );
}
