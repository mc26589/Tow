import { supabase } from "@/lib/supabase";
import { BUSINESS_INFO } from "@/lib/data";
import type { Review } from "@/lib/types";

// Star rating component
function Stars({ rating }: { rating: number }) {
    return (
        <div className="flex gap-0.5" aria-label={`דירוג ${rating} מתוך 5`}>
            {[1, 2, 3, 4, 5].map((i) => (
                <svg
                    key={i}
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill={i <= rating ? "#f59e0b" : "#e2e8f0"}
                    className={i <= rating ? "star-filled drop-shadow-sm" : "star-empty"}
                    aria-hidden="true"
                >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
            ))}
        </div>
    );
}

// Single review card
function ReviewCard({ review }: { review: Review }) {
    return (
        <div className="bg-white rounded-2xl border-2 border-slate-100 p-6 shadow-sm card-hover hover:border-trust-blue-200 transition-all">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h4 className="font-rubik font-bold text-lg text-slate-900">{review.author}</h4>
                </div>
                <Stars rating={review.rating} />
            </div>
            <p className="text-base font-medium text-slate-700 leading-relaxed">&quot;{review.body}&quot;</p>
        </div>
    );
}

interface ReviewsSectionProps {
    cityId?: string;
}

export async function ReviewsSection({ cityId }: ReviewsSectionProps) {
    // Fetch reviews from Supabase (optionally filter by city)
    let query = supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8);

    if (cityId) {
        query = query.eq("city_id", cityId);
    }

    const { data: reviews } = await query;

    if (!reviews || reviews.length === 0) {
        return (
            <section className="py-12 bg-slate-50" id="reviews">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <h2 className="font-rubik font-black text-2xl md:text-3xl text-slate-900 mb-3 tracking-tight">
                        ⭐ ביקורות מאומתות של {BUSINESS_INFO.name} בגוגל
                    </h2>
                    <p className="text-slate-600 text-base md:text-lg font-medium mb-5">
                        דירוג {BUSINESS_INFO.googleRating}/5 מ-{BUSINESS_INFO.googleReviewCount} לקוחות מרוצים בחיפה, הקריות והצפון
                    </p>
                    <a
                        href={BUSINESS_INFO.googleBusinessUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-trust-blue-400
                         text-slate-800 hover:text-trust-blue-700 rounded-full px-6 py-3 text-sm font-bold shadow-sm transition-all"
                    >
                        <span>צפו בכל הביקורות בפרופיל Google עסקים של {BUSINESS_INFO.name}</span>
                        <span dir="ltr" aria-hidden="true">↗</span>
                    </a>
                </div>
            </section>
        );
    }

    return (
        <section className="py-16 bg-slate-50" id="reviews">
            <div className="max-w-6xl mx-auto px-4">
                <div className="text-center mb-12">
                    <h2 className="font-rubik font-black text-3xl md:text-4xl text-slate-900 mb-3 tracking-tight">
                        💬 מה הלקוחות שלנו אומרים
                    </h2>
                    <p className="text-slate-600 text-lg font-medium mb-4">
                        מאות לקוחות מרוצים בצפון הארץ שקיבלו שירות מעל ומעבר מ{BUSINESS_INFO.name}
                    </p>
                    <a
                        href={BUSINESS_INFO.googleBusinessUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-trust-blue-400
                         text-slate-800 hover:text-trust-blue-700 rounded-full px-5 py-2 text-sm font-bold shadow-sm transition-all"
                    >
                        <span aria-hidden="true">⭐</span>
                        <span>
                            דירוג {BUSINESS_INFO.googleRating}/5 מ-{BUSINESS_INFO.googleReviewCount} ביקורות מאומתות בגוגל — צפו בפרופיל {BUSINESS_INFO.name}
                        </span>
                        <span dir="ltr" aria-hidden="true">↗</span>
                    </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {reviews.map((review: Review) => (
                        <ReviewCard key={review.id} review={review} />
                    ))}
                </div>
            </div>
        </section>
    );
}
