import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SessionProvider } from "@/components/providers/session-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://runbookcopilot.app"),
  title: {
    default: "RunBook Co-Pilot — AI DevOps On-Call Assistant",
    template: "%s | RunBook Co-Pilot",
  },
  description:
    "RunBook Co-Pilot ingests runbooks, incidents, dashboards, and deployments so SRE teams can investigate and remediate faster with AI.",
  keywords: [
    "runbook copilot",
    "devops ai",
    "incident response platform",
    "sre automation",
    "postmortem generator",
    "ai on-call assistant",
  ],
  authors: [{ name: "RunBook Co-Pilot" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "RunBook Co-Pilot — AI DevOps On-Call Assistant",
    description:
      "AI-powered incident investigation, remediation guidance, and postmortem automation for modern reliability teams.",
    url: "https://runbookcopilot.app",
    siteName: "RunBook Co-Pilot",
    images: [
      {
        url: "/og-cover.png",
        width: 1200,
        height: 630,
        alt: "RunBook Co-Pilot Landing Page",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RunBook Co-Pilot",
    description:
      "Shorten incident timelines with an AI co-pilot built for DevOps and SRE teams.",
    images: ["/og-cover.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <SessionProvider session={session}>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
