import type { Metadata } from "next";
import { StoreProvider } from "@/lib/store";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "家纺产品AI智能电商辅助平台",
  description: "AI驱动的家纺电商全链路辅助平台 — 从白底图到全平台上架素材，一站式解决",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen flex flex-col">
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
        </StoreProvider>
      </body>
    </html>
  );
}
