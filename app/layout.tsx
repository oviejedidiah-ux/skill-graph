import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "SkillGraph — Tech Career Explorer",
  description:
    "Explore tech skills, roles, and career paths powered by a graph database.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[var(--border)] py-4 text-center text-xs text-[var(--text-muted)]">
          SkillGraph · Powered by{" "}
          <a
            href="https://console.cognodb.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:underline"
          >
            CognoDB
          </a>{" "}
          graph database
        </footer>
      </body>
    </html>
  );
}
