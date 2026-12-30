import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elio Marchetti | designer",
  description: "Elio Marchetti is a designer and creative developer in Paris who makes websites with a little weather in them.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
