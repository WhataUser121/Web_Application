import type { ReactNode } from "react";

import { QueryProvider } from "../providers/query-provider";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body><QueryProvider>{children}</QueryProvider></body>
    </html>
  );
}
