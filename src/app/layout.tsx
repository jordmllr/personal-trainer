import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Form — Personal Training",
  description: "A local-first adaptive training assistant.",
  applicationName: "Form",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/form-icon.svg",
    apple: "/form-icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Form",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
