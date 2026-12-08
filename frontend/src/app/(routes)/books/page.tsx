"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { AuthBackground, BookLogo } from "../../../components/auth-background";
import {
  getMeOptions,
  searchBooksOptions,
} from "../../../client/@tanstack/react-query.gen";

function SearchIcon() {
  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

function Header() {
  return (
    <header className="mx-auto flex max-w-[1100px] items-center justify-between px-6 py-7">
      <Link href="/" aria-label="Home">
        <BookLogo className="h-[39px] w-[51px] text-white" />
      </Link>
      <nav className="hidden items-center gap-10 text-xl font-semibold md:flex">
        <Link href="/">Home</Link>
        <Link
          className="underline decoration-2 underline-offset-8"
          href="/books"
        >
          Books
        </Link>
        <span>Support</span>
        <span>My</span>
      </nav>
      <div className="flex gap-5">
        <SearchIcon />
        <svg
          className="h-6 w-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-label="Notifications"
        >
          <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" />
        </svg>
      </div>
    </header>
  );
}

export default function BooksPage() {
  const router = useRouter();
  const me = useQuery(getMeOptions());
  const [input, setInput] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const search = useQuery({
    ...searchBooksOptions({ query: { query: submittedQuery || "book" } }),
    enabled: Boolean(submittedQuery),
  });

  useEffect(() => {
    if (me.isError) router.replace("/");
  }, [me.isError, router]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (input.trim()) setSubmittedQuery(input.trim());
  }

  const hasResults = Boolean(submittedQuery);
  return (
    <AuthBackground>
      <Header />
      <section
        className={`mx-auto flex max-w-[710px] flex-col px-6 transition-all ${hasResults ? "pt-2" : "min-h-[calc(100vh-130px)] justify-center pb-20"}`}
      >
        <div className="mb-5 text-center md:text-left">
          <p className="text-sm text-blue-100">
            {me.data
              ? `${me.data.name}님의 개인 도서 DB`
              : "Personal book database"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Find your next book</h1>
        </div>
        <form
          onSubmit={submit}
          className="flex h-[57px] items-center gap-3 rounded-[7px] bg-white px-4 text-[#232323] shadow-[0_4px_14px_rgba(229,229,229,0.25)]"
        >
          <SearchIcon />
          <input
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#8d8d8d]"
            placeholder="책 이름 검색"
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button
            className="h-[37px] w-[142px] rounded-[4px] bg-[#68C5CC] font-bold text-white"
            type="submit"
          >
            Search
          </button>
        </form>
        {hasResults && (
          <div className="mt-5 h-[340px] overflow-y-auto rounded-[10px] bg-white p-2 text-[#232323] shadow-[0_4px_35px_rgba(121,209,213,0.45)]">
            {search.isPending && (
              <p className="p-4 text-sm text-slate-500">검색 중...</p>
            )}
            {search.isError && (
              <p className="p-4 text-sm text-red-600">검색에 실패했습니다.</p>
            )}
            {!search.isPending &&
              !search.isError &&
              search.data?.items.map((book) => (
                <button
                  className="flex w-full items-center gap-4 rounded-lg px-4 py-3 text-left transition hover:bg-[#BCFCFF]"
                  key={book.book_id}
                  type="button"
                  onClick={() => router.push(`/books/${book.book_id}`)}
                >
                  <img
                    className="h-14 w-10 shrink-0 rounded object-cover shadow-sm"
                    src={book.cover}
                    alt={`${book.title} 표지`}
                  />
                  <span className="min-w-0 flex-1">
                    <strong className="block truncate">{book.title}</strong>
                    <small className="block truncate text-slate-500">
                      {book.author} · {book.publisher}
                    </small>
                  </span>
                </button>
              ))}
            {!search.isPending &&
              !search.isError &&
              search.data?.items.length === 0 && (
                <p className="p-4 text-sm text-slate-500">
                  검색 결과가 없습니다.
                </p>
              )}
          </div>
        )}
      </section>
    </AuthBackground>
  );
}
