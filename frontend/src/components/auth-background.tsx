import type { ReactNode } from "react";

export function BookLogo({ className = "h-20 w-28" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 112 80" fill="none" aria-label="Book database">
      <path d="M56 18C43 8 25 9 10 16v48c16-7 33-8 46 2V18Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M56 18c13-10 31-9 46-2v48c-16-7-33-8-46 2V18Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      <path d="M56 18v48M21 25c10-2 21 0 29 5M91 25c-10-2-21 0-29 5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function AuthBackground({ children }: { children: ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#2148C0] text-white">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 720c180-160 370-90 510 180H0V720Z" fill="#264ECA" />
        <circle cx="40" cy="900" r="320" fill="none" stroke="#244BC5" strokeWidth="46" />
        <circle cx="40" cy="900" r="230" fill="none" stroke="#274FC7" strokeWidth="42" />
        <path d="M970 0c210 120 170 245 430 245v655H980c-70-160 120-260-10-420-130-160-180-340 0-480Z" fill="#264ECA" />
      </svg>
      <div className="relative z-10">{children}</div>
    </main>
  );
}
