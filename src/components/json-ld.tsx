import { BUSINESS_INFO, OWNER_INFO } from '@/lib/data';
import { FAQItem } from '@/lib/seo-content';

interface JsonLdProps {
    cityName?: string;
    citySlug?: string;
    vehicleName?: string;
    vehicleSlug?: string;
    faqs?: FAQItem[];
    isHomePage?: boolean;
    breadcrumbs?: { name: string; item: string }[];
    guide?: {
        title: string;
        description: string;
        publishDate: string;
        slug: string;
        author: string;
    };
}

export function JsonLd({ cityName, citySlug, vehicleName, vehicleSlug, faqs, isHomePage, breadcrumbs, guide }: JsonLdProps) {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://grar-haifa.vercel.app";

    const person = {
        "@context": "https://schema.org",
        "@type": "Person",
        "@id": `${baseUrl}/#owner`,
        "name": OWNER_INFO.name,
        "jobTitle": OWNER_INFO.jobTitle,
        "description": OWNER_INFO.description,
        "image": `${baseUrl}${OWNER_INFO.image}`,
        "knowsAbout": ["Towing", "Vehicle Recovery", "Emergency Services", "Haifa"]
    };

    const localBusiness = {
        "@context": "https://schema.org",
        // EmergencyService added alongside AutoRepair so AI engines matching "דחוף/חירום" (urgent/emergency)
        // queries can resolve this entity correctly, per the 24/7 emergency-dispatch nature of the service.
        "@type": ["LocalBusiness", "AutoRepair", "EmergencyService"],
        "@id": `${baseUrl}/#business`,
        name: BUSINESS_INFO.name,
        alternateName: [BUSINESS_INFO.googleBusinessName, "גרר מאיר - שירותי גרירה"],
        description: vehicleName && cityName
            ? `שירותי גרירה מקצועיים ל${vehicleName} ב${cityName}. הגעה מהירה תוך 30 דקות, מחירים הוגנים, 24/7.`
            : "גרר מאיר — שירותי גרירה מהירים ומקצועיים בחיפה, הקריות ואזור הצפון. 24/7.",
        telephone: `+${BUSINESS_INFO.phone}`,
        url: baseUrl,
        hasMap: BUSINESS_INFO.googleBusinessUrl,
        image: `${baseUrl}/logo.png`,
        priceRange: "$$",
        ...(BUSINESS_INFO.sameAs && BUSINESS_INFO.sameAs.length > 0 ? { sameAs: BUSINESS_INFO.sameAs } : {}),
        founder: { "@id": `${baseUrl}/#owner` },
        knowsAbout: ["גרירת רכב", "חילוץ רכב", "שירותי דרכים", "גרר חיפה", "גרר קריות", "פנצ'ר", "מנהרות הכרמל", "חילוץ מחניון תת קרקעי"],
        openingHoursSpecification: {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
            ],
            opens: "00:00",
            closes: "23:59",
        },
        areaServed: cityName
            ? {
                "@type": "City",
                name: cityName,
            }
            : {
                "@type": "GeoCircle",
                geoMidpoint: {
                    "@type": "GeoCoordinates",
                    latitude: 32.7966189,
                    longitude: 35.0392106,
                },
                geoRadius: "30000",
            },
        address: {
            "@type": "PostalAddress",
            addressLocality: cityName || "חיפה",
            addressRegion: "צפון",
            addressCountry: "IL",
        },
        aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: BUSINESS_INFO.googleRating,
            reviewCount: String(BUSINESS_INFO.googleReviewCount),
        },
        hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "שירותי גרירה מקצועיים לחילוץ מהיר",
            itemListElement: [
                {
                    "@type": "Offer",
                    itemOffered: {
                        "@type": "Service",
                        name: vehicleName
                            ? `גרירת ${vehicleName} ב${cityName || "צפון"}`
                            : "שירותי גרירה כלליים",
                        serviceType: "Vehicle Towing and Recovery",
                        areaServed: cityName ? { "@type": "City", name: cityName } : undefined,
                    },
                },
                {
                    "@type": "Offer",
                    itemOffered: {
                        "@type": "Service",
                        name: "חילוץ רכבים חשמליים",
                        description: "שירות גרירה מותאם בהרמה מלאה (Flatbed) למניעת נזק לסוללה ומערכת ההנעה החשמלית",
                    }
                },
                {
                    "@type": "Offer",
                    itemOffered: {
                        "@type": "Service",
                        name: "גרירת רכב פרטי",
                        serviceType: "Private Car Towing",
                    }
                },
                {
                    "@type": "Offer",
                    itemOffered: {
                        "@type": "Service",
                        name: "חילוץ דרך וחילוץ רכב תקוע",
                        serviceType: "Roadside Recovery",
                    }
                },
                {
                    "@type": "Offer",
                    itemOffered: {
                        "@type": "Service",
                        name: "טיפול בפנצ'ר בדרך",
                        serviceType: "Flat Tire Assistance",
                    }
                },
            ],
        },
        potentialAction: {
            "@type": "ReserveAction",
            target: {
                "@type": "EntryPoint",
                urlTemplate: `${baseUrl}/#contact`,
                actionPlatform: [
                    "http://schema.org/DesktopWebPlatform",
                    "http://schema.org/MobileWebPlatform"
                ]
            },
            result: {
                "@type": "Reservation",
                name: "הזמנת שירותי גרירה וחילוץ"
            }
        }
    };

    const schemas: any[] = [person, localBusiness];

    if (guide) {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": guide.title,
            "description": guide.description,
            "datePublished": guide.publishDate,
            "dateModified": guide.publishDate,
            "inLanguage": "he",
            "image": `${baseUrl}/images/about-tow-truck-haifa.png`,
            "author": { "@id": `${baseUrl}/#owner` },
            "publisher": { "@id": `${baseUrl}/#business` },
            "url": `${baseUrl}/guides/${guide.slug}`,
            "mainEntityOfPage": {
                "@type": "WebPage",
                "@id": `${baseUrl}/guides/${guide.slug}`
            }
        });

        if (!breadcrumbs) {
            schemas.push({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": "עמוד הבית",
                        "item": baseUrl
                    },
                    {
                        "@type": "ListItem",
                        "position": 2,
                        "name": "מדריכים וטיפים",
                        "item": `${baseUrl}/guides`
                    },
                    {
                        "@type": "ListItem",
                        "position": 3,
                        "name": guide.title,
                        "item": `${baseUrl}/guides/${guide.slug}`
                    }
                ]
            });
        }
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": breadcrumbs.map((crumb, index) => ({
                "@type": "ListItem",
                "position": index + 1,
                "name": crumb.name,
                "item": crumb.item.startsWith("http") ? crumb.item : `${baseUrl}${crumb.item}`
            }))
        });
    }

    // 3. FAQPage Schema (if faqs are provided)
    const faqSchema = faqs && faqs.length > 0 ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map((faq) => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer
            }
        }))
    } : null;

    if (isHomePage) {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": BUSINESS_INFO.name,
            "alternateName": [BUSINESS_INFO.googleBusinessName, "גרר מאיר - שירותי גרירה", "גרר חיפה", "גרר בחיפה והקריות"],
            "url": baseUrl,
            "sameAs": BUSINESS_INFO.sameAs,
            "inLanguage": "he",
        });
    }

    if (citySlug && vehicleSlug && cityName && vehicleName) {
        schemas.push({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {
                    "@type": "ListItem",
                    "position": 1,
                    "name": "עמוד הבית",
                    "item": baseUrl
                },
                {
                    "@type": "ListItem",
                    "position": 2,
                    "name": citySlug === "krayot" ? "גרר בקריות" : `גרר ב${cityName}`,
                    "item": `${baseUrl}/${citySlug}`
                },
                {
                    "@type": "ListItem",
                    "position": 3,
                    "name": `גרר ל${vehicleName} ב${cityName}`,
                    "item": `${baseUrl}/${citySlug}/${vehicleSlug}`
                }
            ]
        });
    }

    if (faqSchema) {
        schemas.push(faqSchema);
    }

    return (
        <script
            id="json-ld"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
                __html: JSON.stringify(schemas)
            }}
        />
    );
}
