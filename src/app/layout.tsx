import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpendSmart: AI expense tracker",
  description: "Track income and expenses and get simple AI insights into your spending.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
