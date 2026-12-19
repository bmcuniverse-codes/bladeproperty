import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PropertyHub | Find a place to call home",
  description: "Discover apartments, student housing and homes for sale across the United States.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
