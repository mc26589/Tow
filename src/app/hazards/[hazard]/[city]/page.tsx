import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BUSINESS_INFO, findCity } from "@/lib/data";
import { HAZARDS, findHazard, getPseoWhatsAppLink } from "@/lib/data-pseo";
import { generateFAQs } from "@/lib/seo-content";
import { JsonLd } from "@/components/json-ld";
import { FAQSection } from "@/components/faq-section";

const ALLOWED_HAZARD_CITIES = ["haifa", "krayot"] as const;

export async function generateStaticParams() {
    const params: { hazard: string; city: string }[] = [];
    for (const citySlug of ALLOWED_HAZARD_CITIES) {
        for (const hazard of HAZARDS) {
            params.push({ hazard: hazard.slug, city: citySlug });
        }
    }
    return params;
}

interface PageProps {
    params: Promise<{ hazard: string; city: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { city: citySlug, hazard: hazardSlug } = await params;
    const city = findCity(citySlug);
    const hazard = findHazard(hazardSlug);

    const isAllowedCity = ALLOWED_HAZARD_CITIES.includes(citySlug as (typeof ALLOWED_HAZARD_CITIES)[number]);
    if (!city || !hazard || !isAllowedCity) return {};

    const title = `${hazard.name_he} ב${city.name_he} 24/7 | הגעה ב-25 דק' ⭐`;
    const description = `צריכים ${hazard.name_he} ב${city.name_he}? ${hazard.description} הגעה תוך 25–30 דק' (4.9★), ציוד ייעודי ללא נזק ומחיר סופי בטלפון: ${BUSINESS_INFO.displayPhone}`;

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
            canonical: `/hazards/${hazard.slug}/${city.slug}`,
        },
    };
}

export default async function HazardPage({ params }: PageProps) {
    const { city: citySlug, hazard: hazardSlug } = await params;
    const city = findCity(citySlug);
    const hazard = findHazard(hazardSlug);

    const isAllowedCity = ALLOWED_HAZARD_CITIES.includes(citySlug as (typeof ALLOWED_HAZARD_CITIES)[number]);
    if (!city || !hazard || !isAllowedCity) {
        notFound();
    }

    const whatsappMessage = `מבקש עזרה דחופה - ${hazard.name_he} ב${city.name_he}. יש לכם ציוד מתאים?`;
    const whatsappLink = getPseoWhatsAppLink(whatsappMessage);
    const faqs = generateFAQs(city.name_he, "רכב");

    return (
        <>
            <JsonLd
                cityName={city.name_he}
                citySlug={city.slug}
                faqs={faqs}
                breadcrumbs={[
                    { name: "עמוד הבית", item: "/" },
                    { name: city.slug === "krayot" ? "גרר בקריות" : `גרר ב${city.name_he}`, item: `/${city.slug}` },
                    { name: `${hazard.name_he} ב${city.name_he}`, item: `/hazards/${hazard.slug}/${city.slug}` },
                ]}
            />

            <section className="bg-slate-50 py-14 md:py-24">
                <div className="max-w-4xl mx-auto px-4 text-center">

                    <h1 className="font-rubik font-extrabold text-3xl md:text-5xl leading-tight mb-4 text-slate-900">
                        {hazard.name_he} <span className="text-trust-blue-600">ב{city.name_he}</span>
                    </h1>

                    <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-semibold">
                        {hazard.description} הצוות של גרר מפרץ אקספרס מגיע עם הכלים הנכונים לחלץ אתכם בבטחה וללא נזקים נוספים.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 max-w-xl mx-auto">
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center justify-center gap-3 font-semibold text-slate-700">
                            <span className="text-2xl">🔧</span> ציוד הרמה טקטי
                        </div>
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center justify-center gap-3 font-semibold text-slate-700">
                            <span className="text-2xl">⏱️</span> חילוץ בתוך 30 דקות
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <a
                            href={`tel:+${BUSINESS_INFO.phone}`}
                            className="flex items-center gap-2 bg-alert-500 text-white rounded-full 
                         px-8 py-4 font-bold text-lg hover:bg-alert-600 
                         transition-colors w-full sm:w-auto justify-center shadow-lg shadow-alert-500/30"
                        >
                            חייגו להזמנת צוות חילוץ
                        </a>
                        <a
                            href={whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 bg-white text-slate-700 rounded-full px-8 py-4
                         font-bold border hover:bg-slate-50 transition-colors
                         w-full sm:w-auto justify-center shadow-sm"
                        >
                            שליחת מיקום בוואטסאפ
                        </a>
                    </div>
                </div>
            </section>

            <FAQSection faqs={faqs} city={city.name_he} vehicle="רכב" />
        </>
    );
}
