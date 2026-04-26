import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AIChatPopup } from "@/components/ai-chat-popup";
import { FloatingNavbar } from "@/components/floating-navbar";
import { PipelineProvider } from "@/lib/pipeline-context";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Talent Scout Agent",
  description: "AI-powered talent scouting and engagement dashboard for recruiters.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full app-shell text-white">
        <PipelineProvider>
          <FloatingNavbar />
          <div className="relative z-10 flex min-h-full flex-col">{children}</div>
          <AIChatPopup />
        </PipelineProvider>
      </body>
    </html>
  );
}
