import type React from "react";
import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { SocketProvider } from "../contexts/SocketContext";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className="light mdl-js">
      <body className="font-sans antialiased">
        <SocketProvider>
          <Suspense fallback={null}>{children}</Suspense>
          <Analytics />
          <Toaster position="top-right" reverseOrder={false} />
        </SocketProvider>
      </body>
    </html>
  );
}
