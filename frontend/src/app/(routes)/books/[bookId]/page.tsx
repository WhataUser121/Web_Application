"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  AuthBackground,
  BookLogo,
} from "../../../../components/auth-background";
import { getBookDetailOptions } from "../../../../client/@tanstack/react-query.gen";

export default function BookDetailPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const detail = useQuery(getBookDetailOptions({ path: { book_id: bookId } }));

  return (
    <AuthBackground>
      <header className="mx-auto flex max-w-[1100px] items-center px-6 py-7">
        <Link href="/books" aria-label="Back to books">
          <BookLogo className="h-[39px] w-[51px] text-white" />
        </Link>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-12">
        <Link className="text-sm text-blue-100 underline" href="/books">
          목록으로 돌아가기
        </Link>
        {detail.isPending && (
          <p className="mt-10">도서 정보를 불러오는 중...</p>
        )}
        {detail.isError && (
          <p className="mt-10 text-red-200">
            도서 상세 정보를 불러오지 못했습니다.
          </p>
        )}
        {detail.data && (
          <article className="mt-8 grid gap-8 rounded-2xl bg-white p-6 text-slate-900 shadow-xl md:grid-cols-[180px_1fr]">
            <img
              className="mx-auto max-h-64 w-44 rounded object-cover shadow"
              src={detail.data.cover}
              alt={`${detail.data.title} 표지`}
            />
            <div>
              <h1 className="text-2xl font-semibold">{detail.data.title}</h1>
              <dl className="mt-5 space-y-2 text-sm">
                <div>
                  <dt className="inline font-semibold">저자: </dt>
                  <dd className="inline">{detail.data.author}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">출판사: </dt>
                  <dd className="inline">{detail.data.publisher}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">평점: </dt>
                  <dd className="inline">{detail.data.star_score}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Yes24 상품 ID: </dt>
                  <dd className="inline">{detail.data.book_id}</dd>
                </div>
              </dl>
              <p className="mt-6 whitespace-pre-line text-sm leading-7 text-slate-600">
                {detail.data.book_introduction || "책 소개가 없습니다."}
              </p>
            </div>
          </article>
        )}
      </main>
    </AuthBackground>
  );
}
