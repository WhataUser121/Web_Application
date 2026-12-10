"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Search, Bell } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { BookLogo } from "../../../../components/auth-background";
import {
  getBookDetailOptions,
  getSavedUserBookOptions,
  getSavedUserBookQueryKey,
  saveUserBookMutation,
} from "../../../../client/@tanstack/react-query.gen";

const NO_REVIEW = "리뷰 없음";

function Header() {
  return (
    <header className="mx-auto flex max-w-[1100px] items-center justify-between px-6 py-7 text-[#2148C0]">
      <Link href="/" aria-label="Home">
        <BookLogo className="h-[39px] w-[51px]" />
      </Link>
      <nav className="hidden items-center gap-10 text-base font-semibold md:flex">
        <Link href="/">Home</Link>
        <Link href="/books">Books</Link>
        <span>Support</span>
        <span>My</span>
      </nav>
      <div className="flex gap-5">
        <Search className="h-5 w-5" strokeWidth={2} />
        <Bell className="h-5 w-5" strokeWidth={2} />
      </div>
    </header>
  );
}

function Star({
  value,
  index,
  idPrefix,
}: {
  value: number;
  index: number;
  idPrefix: string;
}) {
  const fill = Math.max(0, Math.min(1, value - index));
  const id = `star-${idPrefix}-${index}`;
  return (
    <svg className="h-8 w-8 shrink-0" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <rect width={40 * fill} height="40" />
        </clipPath>
      </defs>
      <path
        d="m20 3 4.9 10 11.1 1.6-8 7.8 1.9 11.1L20 28.3 10.1 33.5 12 22.4 4 14.6 15.1 13 20 3Z"
        fill="white"
        stroke="black"
        strokeWidth="1.4"
      />
      <path
        d="m20 3 4.9 10 11.1 1.6-8 7.8 1.9 11.1L20 28.3 10.1 33.5 12 22.4 4 14.6 15.1 13 20 3Z"
        fill="#FFC700"
        clipPath={`url(#${id})`}
      />
      <circle cx="20" cy="2.5" r="1.8" fill="white" stroke="black" />
      <circle cx="37" cy="14" r="1.8" fill="white" stroke="black" />
      <circle cx="31" cy="34" r="1.8" fill="white" stroke="black" />
      <circle cx="9" cy="34" r="1.8" fill="white" stroke="black" />
      <circle cx="3" cy="14" r="1.8" fill="white" stroke="black" />
    </svg>
  );
}

function Stars({
  value,
  interactive = false,
  onChange,
}: {
  value: number;
  interactive?: boolean;
  onChange?: (value: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const idPrefix = useId().replace(/:/g, "");
  function setFromPointer(clientX: number) {
    if (!ref.current || !onChange) return;
    const { left, width } = ref.current.getBoundingClientRect();
    onChange(
      Math.max(0, Math.min(5, Math.round(((clientX - left) / width) * 10) / 2)),
    );
  }
  return (
    <div
      ref={ref}
      className={`select-none flex gap-1 ${interactive ? "touch-none cursor-pointer" : ""}`}
      onPointerDown={(event) => {
        if (interactive) {
          event.currentTarget.setPointerCapture(event.pointerId);
          setFromPointer(event.clientX);
        }
      }}
      onPointerMove={(event) => {
        if (
          interactive &&
          event.currentTarget.hasPointerCapture(event.pointerId)
        )
          setFromPointer(event.clientX);
      }}
      onPointerUp={(event) => {
        if (
          interactive &&
          event.currentTarget.hasPointerCapture(event.pointerId)
        ) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      }}
      onPointerCancel={(event) => {
        if (
          interactive &&
          event.currentTarget.hasPointerCapture(event.pointerId)
        ) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      }}
    >
      {[0, 1, 2, 3, 4].map((index) => (
        <Star key={index} value={value} index={index} idPrefix={idPrefix} />
      ))}
    </div>
  );
}

function ReviewBox({
  review,
  onChange,
}: {
  review: string;
  onChange: (value: string) => void;
}) {
  const [mode, setMode] = useState<"empty" | "edit" | "view">(
    review === "리뷰 없음" ? "empty" : "view",
  );
  const [expanded, setExpanded] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (mode === "edit" && textarea.current) {
      textarea.current.style.height = "auto";
      textarea.current.style.height = `${Math.max(192, textarea.current.scrollHeight)}px`;
    }
  }, [mode, review]);
  if (mode === "empty")
    return (
      <section className="flex h-[192px] w-full flex-col items-center justify-center rounded-[10px] bg-white text-sm text-[#212121] shadow-[0_4px_35px_rgba(121,209,213,0.45)]">
        <p>아직 등록된 리뷰가 없습니다 !</p>
        <button
          className="mt-3 text-[11px] font-bold text-[#274FC7] underline"
          onClick={() => setMode("edit")}
        >
          리뷰 등록하기
        </button>
      </section>
    );
  if (mode === "edit")
    return (
      <section className="w-full rounded-[10px] bg-white p-5 text-[#212121] shadow-[0_4px_35px_rgba(121,209,213,0.45)]">
        <textarea
          ref={textarea}
          maxLength={2000}
          autoFocus
          className="min-h-[152px] w-full bg-white resize-none outline-none"
          value={review === "리뷰 없음" ? "" : review}
          onChange={(event) => onChange(event.target.value)}
        />
        <div className="flex justify-end gap-4 text-[11px] font-bold text-[#274FC7]">
          <span>{review === "리뷰 없음" ? 0 : review.length} / 2,000</span>
          <button
            className="underline"
            onClick={() => {
              onChange(review || "리뷰 없음");
              setMode(review ? "view" : "empty");
            }}
          >
            등록 완료
          </button>
          <button
            className="underline"
            onClick={() => setMode(review === "리뷰 없음" ? "empty" : "view")}
          >
            취소
          </button>
        </div>
      </section>
    );
  return (
    <section
      className={`relative w-full rounded-[10px] bg-white p-5 text-sm text-[#212121] shadow-[0_4px_35px_rgba(121,209,213,0.45)] ${expanded ? "" : "h-[192px] overflow-hidden"}`}
    >
      <p className="whitespace-pre-wrap">{review}</p>
      {!expanded && review.length > 350 && (
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent pt-10 text-center">
          <button
            className="text-[11px] font-bold text-[#274FC7] underline"
            onClick={() => setExpanded(true)}
          >
            더보기
          </button>
        </div>
      )}
      {expanded && (
        <div className="mt-5 flex justify-end gap-4 text-[11px] font-bold text-[#274FC7]">
          <button className="underline" onClick={() => setExpanded(false)}>
            접기
          </button>
          <button className="underline" onClick={() => setMode("edit")}>
            수정하기
          </button>
        </div>
      )}
    </section>
  );
}

function ControlledReviewBox({
  review,
  savedReview,
  mode,
  onChange,
  onModeChange,
  onCommit,
}: {
  review: string;
  savedReview: string;
  mode: "empty" | "edit" | "view";
  onChange: (value: string) => void;
  onModeChange: (mode: "empty" | "edit" | "view") => void;
  onCommit: (review: string) => void;
}) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (mode === "edit" && textarea.current) {
      textarea.current.style.height = "auto";
      textarea.current.style.height = `${Math.max(192, textarea.current.scrollHeight)}px`;
    }
  }, [mode, review]);
  if (mode === "empty")
    return (
      <section className="flex h-[192px] w-full flex-col items-center justify-center rounded-[10px] bg-white text-sm text-[#212121] shadow-[0_4px_35px_rgba(121,209,213,0.45)]">
        <p>아직 등록된 리뷰가 없습니다 !</p>
        <button
          className="mt-3 text-[11px] font-bold text-[#274FC7] underline"
          onClick={() => onModeChange("edit")}
        >
          리뷰 등록하기
        </button>
      </section>
    );
  if (mode === "edit")
    return (
      <section className="w-full rounded-[10px] bg-white p-5 text-[#212121] shadow-[0_4px_35px_rgba(121,209,213,0.45)]">
        <textarea
          ref={textarea}
          maxLength={2000}
          autoFocus
          className="min-h-[152px] w-full bg-white resize-none outline-none"
          value={review === NO_REVIEW ? "" : review}
          onChange={(event) => onChange(event.target.value)}
        />
        <div className="flex justify-end gap-4 text-[11px] font-bold text-[#274FC7]">
          <span>{review === NO_REVIEW ? 0 : review.length} / 2,000</span>
          <button
            className="underline"
            onClick={() => {
              const committed = review.trim() || NO_REVIEW;
              onChange(committed);
              onModeChange(committed === NO_REVIEW ? "empty" : "view");
              onCommit(committed);
            }}
          >
            등록완료
          </button>
          <button
            className="underline"
            onClick={() => {
              onChange(savedReview);
              onModeChange(savedReview === NO_REVIEW ? "empty" : "view");
            }}
          >
            취소
          </button>
        </div>
      </section>
    );
  return (
    <section
      className={`relative w-full rounded-[10px] bg-white p-5 text-sm text-[#212121] shadow-[0_4px_35px_rgba(121,209,213,0.45)] ${review.length > 350 ? "h-[192px] overflow-hidden" : "min-h-[192px]"}`}
    >
      <p className="whitespace-pre-wrap">{review}</p>
      {review.length > 350 && (
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent pt-10 text-center">
          <button
            className="text-[11px] font-bold text-[#274FC7] underline"
            onClick={(event) => {
              event.currentTarget.parentElement?.parentElement?.classList.remove(
                "h-[192px]",
                "overflow-hidden",
              );
            }}
          >
            더보기
          </button>
        </div>
      )}
      <button
        className="absolute bottom-5 right-5 text-[11px] font-bold text-[#274FC7] underline"
        onClick={() => onModeChange("edit")}
      >
        수정하기
      </button>
    </section>
  );
}

function ControlledReviewBoxV2({
  review,
  savedReview,
  mode,
  onChange,
  onModeChange,
  onCommit,
}: {
  review: string;
  savedReview: string;
  mode: "empty" | "edit" | "view";
  onChange: (value: string) => void;
  onModeChange: (mode: "empty" | "edit" | "view") => void;
  onCommit: (review: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (mode === "edit" && textarea.current) {
      textarea.current.style.height = "auto";
      textarea.current.style.height = `${Math.max(192, textarea.current.scrollHeight)}px`;
    }
  }, [mode, review]);
  if (mode === "empty")
    return (
      <section className="flex h-[192px] w-full flex-col items-center justify-center rounded-[10px] bg-white text-sm text-[#212121] shadow-[0_4px_35px_rgba(121,209,213,0.45)]">
        <p>아직 등록된 리뷰가 없습니다 !</p>
        <button
          className="mt-3 text-[11px] font-bold text-[#274FC7] underline"
          onClick={() => onModeChange("edit")}
        >
          리뷰 등록하기
        </button>
      </section>
    );
  if (mode === "edit")
    return (
      <section className="w-full rounded-[10px] bg-white p-5 text-[#212121] shadow-[0_4px_35px_rgba(121,209,213,0.45)]">
        <textarea
          ref={textarea}
          maxLength={2000}
          autoFocus
          className="min-h-[152px] w-full bg-white resize-none outline-none"
          value={review === NO_REVIEW ? "" : review}
          onChange={(event) => onChange(event.target.value)}
        />
        <div className="flex justify-end gap-4 text-[11px] font-bold text-[#274FC7]">
          <span>{review === NO_REVIEW ? 0 : review.length} / 2,000</span>
          <button
            className="underline"
            onClick={() => {
              const committed = review.trim() || NO_REVIEW;
              onChange(committed);
              onModeChange(committed === NO_REVIEW ? "empty" : "view");
              onCommit(committed);
            }}
          >
            등록완료
          </button>
          <button
            className="underline"
            onClick={() => {
              onChange(savedReview);
              onModeChange(savedReview === NO_REVIEW ? "empty" : "view");
            }}
          >
            취소
          </button>
        </div>
      </section>
    );
  return (
    <section
      className={`relative w-full rounded-[10px] bg-white p-5 text-sm text-[#212121] shadow-[0_4px_35px_rgba(121,209,213,0.45)] ${expanded || review.length <= 350 ? "min-h-[192px]" : "h-[192px] overflow-hidden"}`}
    >
      <p className="whitespace-pre-wrap">{review}</p>
      {!expanded && review.length > 350 && (
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent pt-10 text-center">
          <button
            className="text-[11px] font-bold text-[#274FC7] underline"
            onClick={() => setExpanded(true)}
          >
            더보기
          </button>
        </div>
      )}
      {expanded && review.length > 350 && (
        <button
          className="absolute bottom-5 left-5 text-[11px] font-bold text-[#274FC7] underline"
          onClick={() => setExpanded(false)}
        >
          접기
        </button>
      )}
      <button
        className="absolute bottom-5 right-5 text-[11px] font-bold text-[#274FC7] underline"
        onClick={() => onModeChange("edit")}
      >
        수정하기
      </button>
    </section>
  );
}

export default function BookDetailPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const queryClient = useQueryClient();
  const detail = useQuery(getBookDetailOptions({ path: { book_id: bookId } }));
  const saved = useQuery({
    ...getSavedUserBookOptions({ path: { book_id: bookId } }),
    retry: false,
  });
  const [rating, setRating] = useState(0);
  const [savedReview, setSavedReview] = useState(NO_REVIEW);
  const [reviewMode, setReviewMode] = useState<"empty" | "edit" | "view">(
    "empty",
  );
  const [review, setReview] = useState("리뷰 없음");
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (saved.data) {
      setRating(saved.data.user_rating ?? 0);
      setReview(saved.data.user_review ?? "리뷰 없음");
    }
  }, [saved.data]);
  useEffect(() => {
    const loadedReview = saved.data?.user_review || NO_REVIEW;
    setSavedReview(loadedReview);
    setReview(loadedReview);
    setReviewMode(loadedReview === NO_REVIEW ? "empty" : "view");
  }, [saved.data]);
  const save = useMutation({
    ...saveUserBookMutation(),
    onSuccess: (data) => {
      setRating(data.user_rating ?? 0);
      setReview(data.user_review ?? "리뷰 없음");
      setMessage("개인 도서 DB에 저장되었습니다!");
      queryClient.setQueryData(
        getSavedUserBookQueryKey({ path: { book_id: bookId } }),
        data,
      );
      queryClient.invalidateQueries({
        queryKey: getSavedUserBookOptions({ path: { book_id: bookId } })
          .queryKey,
      });
    },
  });
  const isSavedInDb = Boolean(saved.data) || save.isSuccess;
  const book = detail.data;
  const communityRating = book
    ? Math.round(
        (book.star_score > 5 ? book.star_score / 2 : book.star_score) * 2,
      ) / 2
    : 0;
  return (
    <main className="min-h-screen bg-[#FAF8F5] text-black">
      <Header />
      <div className="mx-auto max-w-[479px] px-2 pb-16">
        <Link className="text-sm text-[#2148C0] underline" href="/books">
          ← 목록으로
        </Link>
        {detail.isPending && (
          <p className="mt-10">도서 정보를 불러오는 중...</p>
        )}
        {detail.isError && (
          <p className="mt-10 text-red-600">
            도서 상세 정보를 불러오지 못했습니다.
          </p>
        )}
        {book && (
          <article className="mt-8 flex flex-col items-center">
            <img
              className="h-[191px] w-[124px] border-[3px] border-black object-cover shadow-[-6px_6px_0px_#000000]"
              src={book.cover}
              alt={`${book.title} 표지`}
              referrerPolicy="no-referrer"
            />
            <h1 className="mt-8 text-center text-[36px] font-extrabold leading-tight">
              {book.title}
            </h1>
            <div className="mt-5 w-full space-y-2 text-sm">
              <p>
                <span className="text-[#212121]">Author </span>
                <strong>{book.author}</strong>
              </p>
              <p>
                <span className="text-[#212121]">Publisher </span>
                <span className="rounded-[4px] bg-[#FBD4E4] px-2 py-1 text-xs font-bold text-[#212121]">
                  {book.publisher}
                </span>
              </p>
            </div>
            <div className="mt-7 w-full">
              <h2 className="text-lg font-bold">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-[18.2px] text-[#212121]">
                {book.book_introduction || "줄거리가 없습니다."}
              </p>
            </div>
            <div className="mt-7 w-full space-y-3">
              <div>
                <p className="mb-1 text-sm font-bold">User Rating</p>
                <div className="flex items-center gap-2">
                  <Stars value={communityRating} />
                  <small>{communityRating.toFixed(1)} / 5.0</small>
                </div>
              </div>
              <div>
                <p className="mb-1 text-sm font-bold">Your Rating</p>
                <div className="flex items-center gap-2">
                  <Stars value={rating} interactive onChange={setRating} />
                  <small>{rating.toFixed(1)} / 5.0</small>
                </div>
              </div>
            </div>
            <div className="mt-7 w-full">
              <h2 className="mb-2 text-lg font-bold">Your Review</h2>
              <ControlledReviewBoxV2
                review={review}
                savedReview={savedReview}
                mode={reviewMode}
                onChange={setReview}
                onModeChange={setReviewMode}
                onCommit={(committed) => {
                  setSavedReview(committed);
                  if (saved.data) {
                    save.mutate({
                      body: {
                        book_id: book.book_id,
                        title: book.title,
                        author: book.author,
                        publisher: book.publisher,
                        cover: book.cover,
                        book_introduction: book.book_introduction,
                        star_score: book.star_score,
                        user_rating: rating,
                        user_review: committed,
                      },
                    });
                  }
                }}
              />
            </div>
            <button
              disabled={save.isPending}
              className="mt-7 inline-flex h-[36px] w-fit items-center justify-center whitespace-nowrap rounded-[6px] bg-[#274FC7] px-6 text-sm font-semibold text-white disabled:opacity-60"
              onClick={() =>
                save.mutate({
                  body: {
                    book_id: book.book_id,
                    title: book.title,
                    author: book.author,
                    publisher: book.publisher,
                    cover: book.cover,
                    book_introduction: book.book_introduction,
                    star_score: book.star_score,
                    user_rating: rating,
                    user_review: review || "리뷰 없음",
                  },
                })
              }
            >
              {save.isPending
                ? "저장 중..."
                : isSavedInDb
                  ? "이미 DB에 담겨있습니다"
                  : "DB에 담기"}
            </button>
            {message && (
              <p className="mt-3 text-sm font-semibold text-[#274FC7]">
                {message}
              </p>
            )}
            {save.isError && (
              <p className="mt-3 text-sm text-red-600">저장에 실패했습니다.</p>
            )}
          </article>
        )}
      </div>
    </main>
  );
}
