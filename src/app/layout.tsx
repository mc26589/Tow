import type { Metadata } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/react";
import { WhatsAppCTA } from "@/components/whatsapp-cta";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { AgentTools } from "@/components/agent-tools";

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://grar-haifa.vercel.app'),
    title: {
        default: "גרר בחיפה והקריות 24/7 — הגעה ב-25 דק' | מ-150 ₪ • 054-797-2505",
        template: "%s | גרר מפרץ אקספרס",
    },
    description:
        "נתקעתם בחיפה, בקריות או בצפון? ניידת גרר פנויה יוצאת אליכם תוך 25 דק' (4.9★). מחיר סופי בטלפון החל מ-150 ₪ ללא הפתעות — גם בלילה ובשבת: 054-797-2505",

    openGraph: {
        type: "website",
        locale: "he_IL",
        siteName: "גרר מפרץ אקספרס",
        images: [
            {
                url: "/images/about-tow-truck-haifa.png",
                width: 1200,
                height: 630,
                alt: "גרר מפרץ אקספרס - שירותי גרירה וחילוץ בחיפה והקריות",
            },
        ],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="he" dir="rtl">
            <body className="font-heebo antialiased bg-white text-slate-900">
                <Header />
                <main className="min-h-screen pb-safe-cta">{children}</main>
                <Footer />
                <WhatsAppCTA />
                <Analytics />
                <AgentTools />
            </body>
        </html>
    );
}
