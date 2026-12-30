import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CITIES, findCity, BUSINESS_INFO } from "@/lib/data";
import { NEIGHBORHOODS, findNeighborhood, getPseoWhatsAppLink } from "@/lib/data-pseo";
import { generateFAQs } from "@/lib/seo-content";
import { JsonLd } from "@/components/json-ld";
import { FAQSection } from "@/components/faq-section";

export async function generateStaticParams() {
    const params: { city: string; neighborhood: string }[] = [];
    for (const city of CITIES) {
        const cityNeighborhoods = NEIGHBORHOODS.filter((n) => n.city_slug === city.slug);
        for (const neighborhood of cityNeighborhoods) {
            params.push({ city: city.slug, neighborhood: neighborhood.slug });
        }
    }
    return params;
}

interface PageProps {
    params: Promise<{ city: string; neighborhood: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { city: citySlug, neighborhood: neighborhoodSlug } = await params;
    const city = findCity(citySlug);
    const neighborhood = findNeighborhood(neighborhoodSlug);

    if (!city || !neighborhood) return {};

    const title = `גרר ב${neighborhood.name_he}, ${city.name_he} 24/7 — הגעה ב-20 דק' | מ-150 ₪`;
    const description = `נתקעתם ב${neighborhood.name_he} (${city.name_he})? ניידת גרר פנויה בקרבת מקום מגיעה תוך 20–25 דק' (4.9★). מחיר סופי בטלפון החל מ-150 ₪ ללא הפתעות: ${BUSINESS_INFO.displayPhone}`;

    return {
        title: {
            absolute: title,
        },
        description,
        openGraph: {
            title,
            description,
            type: "website",
            locale: "he_IL",
        },
        alternates: {
            canonical: `/locations/${city.slug}/${neighborhood.slug}`,
        },
    };
}

export default async function NeighborhoodPage({ params }: PageProps) {
    const { city: citySlug, neighborhood: neighborhoodSlug } = await params;
    const city = findCity(citySlug);
    const neighborhood = findNeighborhood(neighborhoodSlug);

    if (!city || !neighborhood) {
        notFound();
    }

    const whatsappMessage = `היי, נתקעתי ב${neighborhood.name_he} (${city.name_he}), אפשר חילוץ/גרר?`;
    const whatsappLink = getPseoWhatsAppLink(whatsappMessage);
    const faqs = generateFAQs(neighborhood.name_he, "רכב");
    const siblingNeighborhoods = NEIGHBORHOODS.filter(
        (n) => n.city_slug === city.slug && n.slug !== neighborhood.slug
    ).slice(0, 6);

    return (
        <>
            <JsonLd
                cityName={city.name_he}
                citySlug={city.slug}
                faqs={faqs}
                breadcrumbs={[
                    { name: "עמוד הבית", item: "/" },
                    { name: city.slug === "krayot" ? "גרר בקריות" : `גרר ב${city.name_he}`, item: `/${city.slug}` },
                    { name: `גרר ב${neighborhood.name_he}`, item: `/locations/${city.slug}/${neighborhood.slug}` },
                ]}
            />

            <section className="gradient-trust text-white py-14 md:py-20">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full 
                          px-4 py-1.5 mb-5 text-sm font-medium">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        גרר פנוי קרוב ל{neighborhood.name_he}
                    </div>

                    <h1 className="font-rubik font-extrabold text-3xl md:text-5xl leading-tight mb-4">
                        גרירה וחילוץ ב{neighborhood.name_he}
                        <br />
                        <span className="text-alert-300">הגעה סופר-מהירה בשכונה</span>
                    </h1>

                    <p className="text-lg text-blue-100 max-w-xl mx-auto mb-8 leading-relaxed">
                        גרר מאיר מציע שירותי גרירה ב{neighborhood.name_he} ({city.name_he}). הזנקת צוות קרוב אליך לחילוץ מהיר ובטוח.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <a
                            href={`tel:+${BUSINESS_INFO.phone}`}
                            className="flex items-center gap-2 gradient-alert text-slate-950 rounded-full px-8 py-4
                         font-rubik font-black text-lg shadow-lg hover:opacity-95 transition-opacity
                         w-full sm:w-auto justify-center focus-ring"
                        >
                            📞 חייגו עכשיו: {BUSINESS_INFO.displayPhone}
                        </a>
                        <a
                            href={whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 bg-whatsapp text-white rounded-full px-8 py-4
                         font-bold text-lg shadow-lg hover:bg-green-600 transition-colors
                         w-full sm:w-auto justify-center focus-ring"
                        >
                            שלחו WhatsApp — גרר ב{neighborhood.name_he}
                        </a>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-6 mt-8 text-sm text-blue-100 font-medium">
                        <span>⚡ הגעה ב-20–25 דק&apos;</span>
                        <span>💰 החל מ-150 ₪</span>
                        <a
                            href={BUSINESS_INFO.googleBusinessUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white underline decoration-blue-200/60 underline-offset-4 transition-colors"
                        >
                            ⭐ {BUSINESS_INFO.googleRating}/5 בגוגל ({BUSINESS_INFO.googleReviewCount} ביקורות)
                        </a>
                    </div>
                </div>
            </section>

            {/* Local Services & Pricing Snapshot */}
            <section className="py-14 bg-white">
                <div className="max-w-4xl mx-auto px-4 space-y-8">
                    <div className="text-center space-y-2">
                        <h2 className="font-rubik font-bold text-2xl md:text-3xl text-slate-900">
                            שירותי גרירה וחילוץ ב{neighborhood.name_he} ({city.name_he})
                        </h2>
                        <p className="text-slate-600 max-w-2xl mx-auto">
                            ניידת הגרר שלנו עובדת קבוע באזור {neighborhood.name_he} ומעניקה שירותי חילוץ 24/7 לרכבים פרטיים, חשמליים ומסחריים — כולל חניונים צפופים, תקלות מנוע והעברה ישירה למוסך.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="rounded-2xl border border-slate-200 p-5 bg-slate-50">
                            <p className="text-sm font-bold text-trust-blue-700 mb-1">גרירה מקומית</p>
                            <p className="font-rubik font-black text-2xl text-slate-900">150–300 ₪</p>
                            <p className="text-xs text-slate-600 mt-1">בתוך {city.name_he} והסביבה בשעות היום</p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 p-5 bg-slate-50">
                            <p className="text-sm font-bold text-trust-blue-700 mb-1">רכב חשמלי / SUV</p>
                            <p className="font-rubik font-black text-2xl text-slate-900">250–400 ₪</p>
                            <p className="text-xs text-slate-600 mt-1">הרמה מלאה (Flatbed) ללא גרירת גלגלים</p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 p-5 bg-slate-50">
                            <p className="text-sm font-bold text-trust-blue-700 mb-1">חניון תת-קרקעי</p>
                            <p className="font-rubik font-black text-2xl text-slate-900">300–450 ₪</p>
                            <p className="text-xs text-slate-600 mt-1">ציוד נמוך-קומה וגלגליות לחילוץ בטוח</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <Link
                            href={`/${city.slug}`}
                            className="bg-trust-blue-50 text-trust-blue-800 border border-trust-blue-100 hover:bg-trust-blue-100 rounded-full px-5 py-2 text-sm font-bold transition-colors"
                        >
                            ← כל שירותי גרר ב{city.name_he}
                        </Link>
                        <Link
                            href="/milon/towing-cost"
                            className="bg-slate-100 text-slate-800 hover:bg-slate-200 rounded-full px-5 py-2 text-sm font-bold transition-colors"
                        >
                            🧮 מחירון ומחשבון גרירה 2026
                        </Link>
                    </div>

                    {siblingNeighborhoods.length > 0 && (
                        <div className="pt-6 border-t border-slate-100 text-center">
                            <p className="text-sm font-bold text-slate-700 mb-3">
                                שכונות סמוכות נוספות ב{city.name_he}:
                            </p>
                            <div className="flex flex-wrap justify-center gap-2">
                                {siblingNeighborhoods.map((sib) => (
                                    <Link
                                        key={sib.slug}
                                        href={`/locations/${sib.city_slug}/${sib.slug}`}
                                        className="bg-white border border-slate-200 text-slate-700 hover:border-trust-blue-400 hover:text-trust-blue-700 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors"
                                    >
                                        גרר ב{sib.name_he}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <FAQSection faqs={faqs} city={neighborhood.name_he} vehicle="רכבים" />
        </>
    );
}