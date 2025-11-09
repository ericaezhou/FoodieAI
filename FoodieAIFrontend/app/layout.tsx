import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FoodieAI - Restaurant Discovery & Reservation",
  description: "Your AI agent specialized for restaurant discovery and reservation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
