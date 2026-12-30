import Link from "next/link";
import { CITIES, BUSINESS_INFO } from "@/lib/data";

export function Footer() {
    return (
        <footer className="bg-slate-900 text-slate-300 pb-safe-cta">
            <div className="max-w-6xl mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {/* Brand + Description */}
                    <div>
                        <h3 className="font-rubik font-black text-2xl text-white mb-3 tracking-tight">
                            {BUSINESS_INFO.name}
                        </h3>
                        <p className="text-sm leading-relaxed text-slate-400">
                            {BUSINESS_INFO.description}
                        </p>
                        <div className="flex flex-col items-start gap-3 mt-4">
                            <a
                                href={`tel:+${BUSINESS_INFO.phone}`}
                                className="inline-flex items-center gap-2 text-alert-400 hover:text-alert-300 
                         font-bold text-lg hover:-translate-y-0.5 transition-all focus-ring rounded-sm px-1 -ml-1"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                </svg>
                                {BUSINESS_INFO.displayPhone}
                            </a>

                            <a
                                href={BUSINESS_INFO.googleBusinessUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700
                         text-slate-100 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all focus-ring"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="text-alert-400 shrink-0"
                                    aria-hidden="true"
                                >
                                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                    <circle cx="12" cy="10" r="3" />
                                </svg>
                                <span>גרר מאיר בגוגל עסקים · ⭐ {BUSINESS_INFO.googleRating} ({BUSINESS_INFO.googleReviewCount} ביקורות)</span>
                            </a>
                        </div>
                    </div>

                    {/* Service Areas */}
                    <div>
                        <h3 className="font-rubik font-bold text-white mb-3">אזורי שירות</h3>
                        <ul className="space-y-1.5 text-sm">
                            {CITIES.map((city) => (
                                <li key={city.slug}>
                                    <Link
                                        href={`/${city.slug}`}
                                        className="text-slate-400 hover:text-white transition-colors focus-ring rounded-sm px-1 py-0.5 inline-block -ml-1"
                                    >
                                        {city.slug === "krayot" ? "גרר בקריות" : `גרר ב${city.name_he}`}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Quick Info / Links */}
                    <div>
                        <h3 className="font-rubik font-bold text-white mb-3">מידע וקישורים</h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link href="/areas" className="text-alert-400 font-semibold hover:text-alert-300 transition-colors">
                                    → פריסת אזורי שירות יחודיים
                                </Link>
                            </li>
                            <li>
                                <Link href="/milon/towing-cost" className="text-slate-400 hover:text-white transition-colors">
                                    מחשבון עלויות גרירה
                                </Link>
                            </li>
                            <li>
                                <Link href="/about" className="text-slate-400 hover:text-white transition-colors">
                                    אודות החברה והצוות
                                </Link>
                            </li>
                            <li>
                                <Link href="/guides" className="text-slate-400 hover:text-white transition-colors">
                                    מרכז המידע: מדריכים וטיפים לבטיחות
                                </Link>
                            </li>
                            <li>
                                <Link href="/emergency-guide" className="text-slate-400 hover:text-white transition-colors">
                                    נתקעתי עכשיו — מדריך חירום
                                </Link>
                            </li>
                            <li>
                                <Link href="/facts" className="text-slate-400 hover:text-white transition-colors">
                                    עובדות מהירות על השירות
                                </Link>
                            </li>
                            <li>
                                <a
                                    href={BUSINESS_INFO.googleBusinessUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-slate-400 hover:text-white transition-colors"
                                >
                                    פרופיל העסק ב-Google Maps (גרר מאיר)
                                </a>
                            </li>
                            <li className="pt-2 border-t border-slate-800">
                                <span className="text-green-400">✓</span> זמינות 24 שעות, 7 ימים בשבוע
                            </li>
                            <li>
                                <span className="text-green-400">✓</span> 15+ שנות ניסיון מקצועי
                            </li>
                            <li>
                                <span className="text-green-400">✓</span> מחירים שקופים, ללא הפתעות
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Copyright Bar */}
                <div className="mt-10 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
                    <p>© {new Date().getFullYear()} גרר מאיר — שירותי גרירה מקצועיים. כל הזכויות שמורות.</p>
                </div>
            </div>
        </footer>
    );
}
