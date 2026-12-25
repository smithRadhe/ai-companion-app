import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Companion — Your AI conversations",
  description: "A private space for conversations with your AI companions.",
  applicationName: "Companion"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
