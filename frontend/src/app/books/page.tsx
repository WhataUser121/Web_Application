"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { getMeOptions, listItemsOptions } from "../../client/@tanstack/react-query.gen";

export default function BooksPage() {
  const router = useRouter();
  const me = useQuery(getMeOptions());
  const items = useQuery(listItemsOptions());

  useEffect(() => { if (me.isError) router.replace("/"); }, [me.isError, router]);

  return <main className="min-h-screen bg-[#2148C0] px-6 py-12 text-white"><section className="mx-auto max-w-3xl"><p className="text-sm text-blue-100">Personal book database</p><h1 className="mt-2 text-4xl font-semibold">{me.data?.name ?? "Loading..."}</h1><div className="mt-10 rounded-2xl bg-white p-6 text-slate-900 shadow-xl"><h2 className="text-2xl font-semibold">Books</h2>{items.isPending && <p className="mt-4">불러오는 중...</p>}{items.isError && <p className="mt-4 text-red-600">도서 목록을 불러오지 못했습니다.</p>}<ul className="mt-4 space-y-2">{items.data?.map((item) => <li className="rounded bg-slate-100 px-4 py-3" key={item.id}>{item.name}</li>)}</ul></div></section></main>;
}
