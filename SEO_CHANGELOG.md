# יומן בקרה ושינויי SEO אוטונומי — גרר מפרץ אקספרס

## מחזור אופטימיזציה אוטונומי — 2026-12-05 15:23 UTC

- **נתוני GSC (4 ימים אחרונים 2026-11-29..2026-12-02):** 1 קליקים, 96 חשיפות, CTR 1.04%, מיקום ממוצע 40.22
- **בסיס השוואה (28 ימים 2026-11-01..2026-11-28):** 7 קליקים, 533 חשיפות, CTR 1.31%, מיקום ממוצע 28.14
- **עמודים ששודרגו (5):** /guides/libra-car-insurance-haifa-tow, /guides/tashlum-test-larchev-haifa-krayot, /guides/strange-engine-noises-when-to-call-tow, /guides/haifa-emergency-towing-guide, /guides/stuck-on-the-road-haifa-safety-guide
- **עמודים חדשים שנוצרו (2):** /guides/hybrid-battery-failure-towing-haifa, /guides/gerar-shefaram-towing-guide
- **דילוג צינון 12 יום (0):** ללא

### פירוט שינויי אופטימיזציה:
- `/guides/libra-car-insurance-haifa-tow` [striking_distance]: ליברה גרר בחיפה והקריות: מענה מהיר ב-25 דק' — Optimized title and description for high impressions on libra queries, added HTML section answering top queries, added FAQs, and internal linking.
- `/guides/tashlum-test-larchev-haifa-krayot` [striking_distance]: אגרת טסט וגרירה למכון רישוי בחיפה והקריות — Targeted test-related queries in Haifa and Krayot, added H2 content, FAQ, and internal linking.
- `/guides/strange-engine-noises-when-to-call-tow` [striking_distance]: רעשים מהמנוע: מתי להזמין גרר בחיפה והקריות — Optimized for engine noise queries, structured H2, added FAQ, and internal link.
- `/guides/haifa-emergency-towing-guide` [low_ctr]: גרר בחיפה והקריות 24/7 | הגעה ב-25 דק' | 054-917-4414 — Low CTR position 1-5 optimization. Enhanced title and description with high-urgency keywords, 24/7 availability, arrival time, and phone number.
- `/guides/stuck-on-the-road-haifa-safety-guide` [low_ctr]: תקיעה בכביש בחיפה והקריות 24/7 | גרר מהיר 054-917-4414 — Low CTR position 1-5 optimization. Rewritten title and description for maximum click-through rate, highlighting safety, 24/7 availability, fast arrival, and direct phone.

### מדריכים חדשים מבוססי דאטה:
- `/guides/hybrid-battery-failure-towing-haifa`: סוללה ליאריס וקורולה היברידית: תקלות וגרירה — כיסוי שאילתות GSC עבור סוללה ליאריס וקורולה היברידית, עם דגש על מניעת נזק למערכת ההנעה, זמנים, מחירון וקישוריות פנימית חזקה.
- `/guides/gerar-shefaram-towing-guide`: גרר בשפרעם והסביבה 24/7: חילוץ וגרירת רכבים — כיסוי חיפוש מקומי מדויק עבור 'גרר שפרעם' עם דגש על זמני הגעה, מחירים, בטיחות ושיתוף פעולה עם תשתית האתר הקיימת.

---
## שלב א': בקרה ראשונית, צמצום pSEO ואיחוד הפניות 301 — 2026-11-14

### ממצאים עיקריים מה-Search Console ומהריפוזיטורי
- **ניפוח pSEO וקניבליזציה:** הוגשו 720 כתובות ב-`sitemap.xml` (מתוכן 0 אינדוקסים רשומים במדווח ה-Sitemap), בעוד שעמודים דלים ומשוכפלים התחרו זה בזה (171 תיקיות תחת `src/app/areas/haifa-general/`, מטריצות `/destination/*`, `/b2b/*`, שילובי `city × 20 vehicles`, שכפולי ערים בנורות אזהרה ומפגעים, ו-80 מדריכים חופפים ב-`src/lib/guides.ts`).
- **אופנועים וגרוטאות:** תוקנה טענה סותרת ב-`src/app/facts/page.tsx` לגבי גרירת אופנועים, והוסרו עמודי סקראפ/פירוק.
- **חשיפות קיימות:** אשכול גיר אוטומטי התחלק על פני מספר מדריכים; שאילתות חמות עם פוטנציאל גבוה (`ליברה גרר` במיקום 10.11, `5w30` עם 35 חשיפות, `הכנה לטסט שנתי חיפה וקריות`, `נדלקה נורת חום מנוע`, `רכבים חשמליים בצפון`) דרשו מיקוד, כותרות חדות, סכמת `FAQPage` וקישורים פנימיים.

### תיקונים שבוצעו בשלב א'
- **איחוד מוניציפלי וכלי רכב (`src/lib/data.ts`, `src/lib/data-pseo.ts`):**
  - נוספה העיר `טירת כרמל` (`tirat-carmel`) ושכונותיה (`galim`, `nof-yam`) + שכונת `צ'ק פוסט` (`check-post`) בחיפה.
  - מטריצת הרכבים צומצמה מ-20 ל-3 קטגוריות מובחנות (`electric`, `commercial`, `suv`).
- **הסרת כפילויות והגדרת הפניות 301 (`next.config.mjs`):**
  - נמחקו תיקיות `src/app/destination`, `src/app/b2b`, ו-`src/app/areas/haifa-general`.
  - נורות אזהרה צומצמו לעמודי ליבה תחת `haifa`; מפגעים צומצמו ל-`haifa` ו-`krayot`.
  - `src/lib/guides.ts` אוחד מ-80 ל-20 מדריכי עומק קנוניים עם סכמת `FAQPage` ורכיב שאלות נפוצות.
  - הוגדרו הפניות `301` קבועות ב-`next.config.mjs` עבור כל עמודי `destination`, `b2b`, דגמי הרכב שהוסרו, ערים משוכפלות, `areas/haifa-general/*`, ו-60 כתובות המדריכים שאוחדו.
- **Canonical ו-Sitemap נקי:**
  - נוקה `src/app/sitemap.ts` כך שיכיל אך ורק כתובות קנוניות בסטטוס `200 OK` (ללא הפניות וללא סריקת Supabase/קבצי bloat).
  - אומתו תגיות `alternates.canonical` עצמיות בכל דפי האתר.

---

## שלב ב': מנוע אוטונומי מחזורי אחת ל-4 ימים
- הוקם סקריפט `scripts/autonomous-seo-cycle.ts` + זרימת GitHub Actions `.github/workflows/seo-4day-cycle.yml` (`0 6 */4 * *`).
- הוקמה טבלת `public.seo_cycles_log` ב-Supabase לאכיפת תקופת צינון של 12 יום לכל עמוד ותיעוד תוצאות ה-Build Gate.

