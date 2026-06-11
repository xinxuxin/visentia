import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Visentia Retina Workflow Copilot",
  description:
    "AI-assisted synthetic retina referral workflow prototype for intake, routing, prior-auth readiness, scheduling, and human review.",
  icons: {
    icon: "/icon.svg"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
