"use client";

import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";

import { listItemsOptions } from "../../client/@tanstack/react-query.gen";

export default function HomePage() {
  const items = useQuery(listItemsOptions());
  const [username, setUsername] = useState("demo");
  const [password, setPassword] = useState("demo-password");
  const [message, setMessage] = useState("");

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    setMessage(response.ok ? "로그인 성공" : "로그인 실패");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setMessage("로그아웃 완료");
  }

  return (
    <main style={{ maxWidth: 640, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Sample dashboard</h1>
      <form onSubmit={login} style={{ display: "grid", gap: 8, maxWidth: 320 }}>
        <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="username" />
        <input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="password" type="password" />
        <button type="submit">로그인</button>
        <button type="button" onClick={logout}>로그아웃</button>
      </form>
      <p>{message}</p>
      <h2>Items</h2>
      {items.isPending && <p>불러오는 중...</p>}
      {items.isError && <p>Items 요청 실패</p>}
      <ul>{items.data?.map((item) => <li key={item.id}>{item.name}</li>)}</ul>
    </main>
  );
}
