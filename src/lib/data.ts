// ============================================
// Static data for SEO generation
// Used by generateStaticParams and components
// ============================================

export const CITIES = [
    { slug: "haifa", name_he: "חיפה" },
    { slug: "krayot", name_he: "הקריות" },
    { slug: "kiryat-ata", name_he: "קרית אתא" },
    { slug: "kiryat-motzkin", name_he: "קרית מוצקין" },
    { slug: "kiryat-bialik", name_he: "קרית ביאליק" },
    { slug: "kiryat-yam", name_he: "קרית ים" },
    { slug: "kiryat-haim", name_he: "קרית חיים" },
    { slug: "kiryat-shmuel", name_he: "קרית שמואל" },
    { slug: "yokneam", name_he: "יקנעם" },
    { slug: "kiryat-tivon", name_he: "קרית טבעון" },
    { slug: "rekhasim", name_he: "רכסים" },
    { slug: "akko", name_he: "עכו" },
    { slug: "nesher", name_he: "נשר" },
    { slug: "tirat-carmel", name_he: "טירת כרמל" },
] as const;

export const VEHICLES = [
    // Core specialized vehicle categories (consolidated to prevent pSEO cannibalization)
    { slug: "electric", name_he: "רכב חשמלי", category: "general" as const },
    { slug: "commercial", name_he: "רכב מסחרי", category: "general" as const },
    { slug: "suv", name_he: "ג'יפ / 4X4", category: "general" as const },
] as const;

export const BUSINESS_INFO = {
    name: "גרר מאיר",
    googleBusinessName: "גרר מאיר-בחיפה והקריות",
    phone: "972547972505",
    displayPhone: "054-797-2505",
    whatsappBase: "https://wa.me/972547972505",
    googleBusinessUrl: "https://maps.app.goo.gl/LoaaQ5Vk8NeCjeok6",
    googleMapsPlaceUrl:
        "https://www.google.com/maps/place/%D7%92%D7%A8%D7%A8+%D7%9E%D7%90%D7%99%D7%A8-%D7%91%D7%97%D7%99%D7%A4%D7%94+%D7%95%D7%94%D7%A7%D7%A8%D7%99%D7%95%D7%AA/@32.7966189,35.0392105,11z/data=!4m6!3m5!1s0x151db79a76d12567:0x92f0b0a07691800e!8m2!3d32.7966189!4d35.0392106!16s%2Fg%2F11n843xmmx",
    googleRating: "5.0",
    googleReviewCount: 144,
    description: "גרר מאיר — שירותי גרירה וחילוץ מהירים ומקצועיים בחיפה, הקריות וצפון הארץ. הגעה מהירה, מחירים הוגנים, 24/7.",
    areas: "חיפה והקריות, טירת כרמל, נשר, עכו, יקנעם, קרית טבעון, רכסים",
    // Entity-triangulation links (GEO / Local SEO): cross-checked by Google and AI answer engines
    // against on-site NAP (Name, Address/Area, Phone) to verify the business entity.
    sameAs: [
        "https://maps.app.goo.gl/LoaaQ5Vk8NeCjeok6",
        "https://www.google.com/maps/place/%D7%92%D7%A8%D7%A8+%D7%9E%D7%90%D7%99%D7%A8-%D7%91%D7%97%D7%99%D7%A4%D7%94+%D7%95%D7%94%D7%A7%D7%A8%D7%99%D7%95%D7%AA/@32.7966189,35.0392105,11z/data=!4m6!3m5!1s0x151db79a76d12567:0x92f0b0a07691800e!8m2!3d32.7966189!4d35.0392106!16s%2Fg%2F11n843xmmx",
    ] as string[],
} as const;

export const OWNER_INFO = {
    name: "אביעד סטין",
    jobTitle: "בעלים ומנהל מקצועי",
    description: "מומחה לחילוץ וגרירה עם מעל 15 שנות ניסיון בשטח. מתמחה בחילוצי תאונות מורכבים וגרירת רכבים פרטיים ומסחריים.",
    experience: "15+ שנים",
    image: "/images/about-tow-truck-haifa.png",
} as const;

// Helper: find city/vehicle by slug
export function findCity(slug: string) {
    return CITIES.find((c) => c.slug === slug);
}

export function findVehicle(slug: string) {
    return VEHICLES.find((v) => v.slug === slug);
}

// Helper: generate WhatsApp link with pre-filled message
export function getWhatsAppLink(cityName?: string, vehicleName?: string) {
    let message = "היי, ";
    if (vehicleName && cityName) {
        message += `נתקעתי עם ה${vehicleName} שלי ב${cityName}, אפשר עזרה?`;
    } else if (cityName) {
        message += `נתקעתי ב${cityName}, אפשר עזרה?`;
    } else {
        message += "אני צריך שירותי גרירה, אפשר עזרה?";
    }
    return `${BUSINESS_INFO.whatsappBase}?text=${encodeURIComponent(message)}`;
}
