import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RadZero — Satellite AI Safety Dashboard",
  description:
    "Live satellite AI safety monitor: blocks radiation-corrupted steering commands and repairs memory in under 1 millisecond without rebooting.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0b111a] text-slate-200 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
