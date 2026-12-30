import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "META ADS | Publisher", description: "Publisher earnings and link analytics" };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
