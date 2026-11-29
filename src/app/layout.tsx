import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Corporate Ladder | Hannaconnda",
  description:
    "Your first day in a very unserious office. Read the room, survive your inbox, and earn your first promotion.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
