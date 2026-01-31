"use client";

import { CafeProvider } from "./dashboard/CafeContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return <CafeProvider>{children}</CafeProvider>;
}
