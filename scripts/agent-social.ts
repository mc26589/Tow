import { GoogleGenerativeAI } from "@google/generative-ai";
import * as fs from "fs";
import * as path from "path";
import * as dotenv from 'dotenv';
import { getTrendingTopicForArticle } from './lib/trends-fetcher';
import { assertSafeToWrite } from './lib/validate-code';

dotenv.config({ path: '.env.local' });

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const FB_PAGE_ACCESS_TOKEN = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
const FB_PAGE_ID = process.env.FACEBOOK_PAGE_ID;

if (!GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY environment variable. Exiting.");
  process.exit(1);
}

console.log("Environment check:");
console.log("- GEMINI_API_KEY:", GEMINI_API_KEY ? "Present (masked)" : "MISSING");
console.log("- FACEBOOK_PAGE_ID:", FB_PAGE_ID ? FB_PAGE_ID : "MISSING");
console.log("- FACEBOOK_PAGE_ACCESS_TOKEN:", FB_PAGE_ACCESS_TOKEN ? "Present (masked)" : "MISSING");
console.log("- IS_DRY_RUN:", process.argv.includes('--dry-run'));

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const IS_DRY_RUN = process.argv.includes('--dry-run');

async function postToFacebook(message: string, link: string) {
  if (IS_DRY_RUN) {
    console.log("[Dry Run] Would post to Facebook:");
    console.log(`Message: ${message}`);
    console.log(`Link: ${link}`);
    return;
  }

  if (!FB_PAGE_ACCESS_TOKEN || !FB_PAGE_ID) {
    console.warn("Missing Facebook credentials. Skipping post.");
    return;
  }

  // Basic validation: Page tokens usually start with EAA...
  if (!FB_PAGE_ACCESS_TOKEN.startsWith('EAA') && !FB_PAGE_ACCESS_TOKEN.startsWith('EA')) {
    console.warn("Warning: FACEBOOK_PAGE_ACCESS_TOKEN does not look like a standard Page Access Token (usually starts with EAA..).");
    console.log(`Token starts with: ${FB_PAGE_ACCESS_TOKEN.substring(0, 4)}... (Length: ${FB_PAGE_ACCESS_TOKEN.length})`);
  }

  try {
    const url = `https://graph.facebook.com/v19.0/${FB_PAGE_ID}/feed`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        link,
        access_token: FB_PAGE_ACCESS_TOKEN
      })
    });

    const result = await response.json();
    if (result.error) {
      console.error("Facebook API Error Details:");
      console.error("- Message:", result.error.message);
      console.error("- Type:", result.error.type);
      console.error("- Code:", result.error.code);
      console.error("- Trace ID:", result.error.fbtrace_id);
      
      if (result.error.code === 190) {
        console.warn("\n[Hint] Error 190 usually means the token is invalid, expired, or malformed.");
        console.warn("Please ensure you copied the 'Page Access Token' from the Meta for Developers dashboard, NOT the App Secret or a Client Token.");
        console.warn("A valid Page Access Token usually starts with 'EAA...'.");
      }
    } else {
      console.log("Successfully posted to Facebook Page! Post ID:", result.id);
    }
  } catch (error) {
    console.error("Failed to post to Facebook:", error);
  }
}

async function runSocialSEOAgency() {
  const modelCandidates = Array.from(
    new Set([process.env.GEMINI_MODEL || "gemini-2.5-flash", "gemini-3.1-flash-lite-preview"])
  );

  console.log("Analyzing existing content...");

  // Read existing guides to avoid duplicate topics
  const guidesPath = path.join(process.cwd(), "src", "lib", "guides.ts");
  let existingTitles: string[] = [];
  try {
    const guidesContent = fs.readFileSync(guidesPath, "utf-8");
    existingTitles = Array.from(guidesContent.matchAll(/["']?title["']?\s*:\s*"((?:[^"\\]|\\.)*)"/g)).map(m =>
      m[1].replace(/\\"/g, '"')
    );
  } catch (e) {
    console.warn("Could not read guides.ts for existing titles.");
  }

  // Fetch Google Trends for topic inspiration
  console.log("📈 Fetching Google Trends for topic inspiration...");
  const trendResult = await getTrendingTopicForArticle(existingTitles);
  const trendHint = trendResult
    ? `\n\nטרנד חם מגוגל שכדאי לכתוב עליו: "${trendResult.topic}" (מילות מפתח: ${trendResult.keywords.join(', ')})`
    : '';

  const existingTitlesList = existingTitles.slice(-10).join('\n- ');

  const categories = [
    "טיפים לנהגים", "אבחון תקלות", "תחזוקה",
    "בטיחות בדרכים", "רכב חשמלי", "שירותי גרירה"
  ];

  const prompt = `
אתה סוכן SEO ומומחה תוכן לגרר מאיר בחיפה והקריות. 
המטרה שלך היא להפיק שני דברים:
1. מאמר SEO חדש לבלוג באתר.
2. פוסט שיווקי ומניע לפעולה לדף הפייסבוק שלנו שיקשר למאמר.
${trendHint}

נושאים שכבר כתובים באתר (אסור לחזור עליהם!):
- ${existingTitlesList}

קטגוריות אפשריות: ${categories.join(', ')}
(בחר קטגוריה שלא חזרה הרבה פעמים)

המאמר צריך להיות עד 350 מילים, בסגנון אנושי, מועיל ואמפתי לנהגים שנתקעו.
הוסף הקשר מקומי — שכונות בחיפה, כבישים מוכרים, מזג אוויר.

דגשים חשובים לפוסט בפייסבוק:
- הפוסט צריך להיות קליל, לכלול אימוג'ים.
- חובה לכלול הנעה לפעולה (CTA) חזקה שקוראת לאנשים להיכנס לאתר.
- חובה להשתמש במחרוזת [LINK] במקום שבו אתה רוצה שהקישור לאתר יופיע.
- אסור בהחלט לכלול מספרי טלפון בפוסט. אנחנו רוצים שאנשים יכנסו לאתר.

הפק מבנה JSON (ללא Markdown) המכיל:
{
  "slug": "english-url-slug",
  "title": "כותרת המאמר",
  "description": "תיאור SEO קצר",
  "category": "אחת מהקטגוריות למעלה",
  "article_content": "תוכן המאמר ב-HTML (h2, h3, p)",
  "fb_post_message": "תוכן הפוסט לפייסבוק הכולל את [LINK]",
  "fb_image_prompt": "מתאר תמונה ריאליסטי ודרמטי לפוסט בפייסבוק (באנגלית)",
  "author": "המוסכניק הוירטואלי - גרר מאיר"
}
`;

  try {
    let responseText = "";
    let lastErr: unknown;
    for (const modelName of modelCandidates) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: { responseMimeType: "application/json" }
        });
        const result = await model.generateContent(prompt);
        responseText = result.response.text();
        break;
      } catch (err) {
        lastErr = err;
        console.warn(`Gemini model ${modelName} failed, trying fallback...`);
      }
    }
    if (!responseText) throw lastErr || new Error("All Gemini models failed");

    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.warn("Standard JSON.parse failed, attempting robust extraction...");
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          data = JSON.parse(jsonMatch[0]);
        } catch (innerError) {
          console.error("Robust extraction also failed.");
          console.error("Raw Response:", responseText);
          throw innerError;
        }
      } else {
        console.error("No JSON-like structure found in response.");
        console.error("Raw Response:", responseText);
        throw parseError;
      }
    }

    const date = new Date().toISOString().split("T")[0];
    
    const newGuide = {
      slug: data.slug,
      title: data.title,
      description: data.description,
      category: data.category,
      publishDate: date,
      readTime: "3 דקות",
      author: data.author,
      content: data.article_content
    };

    const articleLink = `https://grar-haifa.vercel.app/guides/${newGuide.slug}`;
    const fbMessage = data.fb_post_message.replace(/\[LINK\]/g, articleLink);

    console.log("\nGenerated Content:");
    console.log("- Title:", newGuide.title);
    console.log("- Slug:", newGuide.slug);
    console.log("- Link:", articleLink);
    console.log("- FB Message:", fbMessage);
    console.log("- FB Image Prompt:", data.fb_image_prompt);

    if (!IS_DRY_RUN) {
      const guidesPath = path.join(process.cwd(), "src", "lib", "guides.ts");
      let guidesFileContent = fs.readFileSync(guidesPath, "utf-8");

      const insertIndex = guidesFileContent.lastIndexOf("];");
      if (insertIndex !== -1) {
        // Prevent duplicate slugs
        const existingSlugs = Array.from(guidesFileContent.matchAll(/["']?slug["']?\s*:\s*"([^"]+)"/g)).map(m => m[1]);
        const slugSet = new Set(existingSlugs);
        if (slugSet.has(newGuide.slug)) {
          const suffix = Date.now().toString().slice(-6);
          console.warn(`Slug "${newGuide.slug}" already exists, appending suffix: ${suffix}`);
          newGuide.slug = `${newGuide.slug}-${suffix}`;
        }

        const prefix = guidesFileContent.trim().endsWith("[];") ? "" : ",";
        const newGuideCode = JSON.stringify(newGuide, null, 4);
        
        guidesFileContent =
          guidesFileContent.slice(0, insertIndex) +
          prefix + "\n" + newGuideCode + "\n" +
          guidesFileContent.slice(insertIndex);

        // Guardrail: JSON.stringify above already escapes quotes safely,
        // but validate the full file anyway as a last line of defense
        // against the unescaped-גרשיים bug that broke production on
        // 2026-09-03 (in case this code path changes in the future).
        const check = assertSafeToWrite(guidesFileContent, guidesPath);
        if (!check.ok) {
          console.error(`Refusing to write unsafe code to ${guidesPath}:\n${check.reason}`);
        } else {
          fs.writeFileSync(guidesPath, guidesFileContent);
          console.log(`Added new guide: ${newGuide.title}`);
        }
      }
    } else {
      console.log("[Dry Run] Would add guide:", newGuide.title);
    }

        // Post to Facebook
        await postToFacebook(fbMessage, articleLink);

  } catch (error) {
    console.error("Operation failed:", error);
  }
}

runSocialSEOAgency();

