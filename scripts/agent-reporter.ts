import { GoogleGenerativeAI } from "@google/generative-ai";
import { execSync } from "child_process";
import * as dotenv from "dotenv";
import * as fs from "fs";

dotenv.config({ path: ".env.local" });

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const VERCEL_TOKEN = process.env.VERCEL_TOKEN;
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID || "prj_Z3EjZfxuCOb3xVSDleCa91OwuDS0";
const VERCEL_TEAM_ID = process.env.VERCEL_TEAM_ID || "team_aJ5bT6NYMCUMZCYDGFB4Vm9S";

if (!GEMINI_API_KEY) {
    console.error("Missing GEMINI_API_KEY");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

async function fetchWeeklyVercelStats(): Promise<string> {
    if (!VERCEL_TOKEN) {
        return "- Vercel API token not provided; deployment stats unavailable.";
    }

    try {
        const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const teamQuery = VERCEL_TEAM_ID ? `&teamId=${encodeURIComponent(VERCEL_TEAM_ID)}` : "";
        const url = `https://api.vercel.com/v6/deployments?projectId=${encodeURIComponent(VERCEL_PROJECT_ID)}&target=production&since=${since}&limit=50${teamQuery}`;
        const res = await fetch(url, {
            headers: { Authorization: `Bearer ${VERCEL_TOKEN}` },
        });

        if (!res.ok) {
            return `- Unable to fetch Vercel deployments (HTTP ${res.status}).`;
        }

        const data: any = await res.json();
        const deployments: any[] = data.deployments || [];
        const ready = deployments.filter((d) => d.state === "READY").length;
        const failed = deployments.filter((d) => d.state === "ERROR").length;
        const canceled = deployments.filter((d) => d.state === "CANCELED").length;
        const latest = deployments[0];

        return [
            `- Total production deployments (last 7 days): ${deployments.length} (${ready} Ready, ${failed} Failed, ${canceled} Canceled)`,
            `- Latest deployment status: ${latest ? `${latest.state} (${latest.meta?.githubCommitMessage || latest.uid})` : "None in last 7 days"}`,
        ].join("\n");
    } catch (err: any) {
        return `- Error querying Vercel API: ${err?.message || err}`;
    }
}

async function generateReport(prompt: string): Promise<string> {
    const candidates = Array.from(
        new Set([process.env.GEMINI_MODEL || "gemini-2.5-flash", "gemini-3.1-flash-lite-preview"])
    );

    let lastError: unknown;
    for (const modelName of candidates) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(prompt);
            return result.response.text();
        } catch (err) {
            lastError = err;
            console.warn(`Gemini model ${modelName} failed, trying fallback...`);
        }
    }
    throw lastError;
}

async function runExecutiveReporter() {
    console.log("Gathering data for Weekly Executive Summary...");

    try {
        const gitLogCommand = `git log --since="7 days ago" --pretty=format:"%h - %s (%cr) <%an>"`;
        let gitLogs = "";
        try {
            gitLogs = execSync(gitLogCommand, { encoding: "utf8" }).trim();
        } catch (e) {
            console.warn("Could not get git logs:", e);
        }

        const vercelStats = await fetchWeeklyVercelStats();

        const prompt = `
You are an expert Executive Assistant Agent for an auto-towing company's technical SEO operations.
Write a concise, factual Weekly Executive Summary report in Hebrew based ONLY on the data below. Do not invent metrics.

Activities from the past week (Git commits):
${gitLogs || "No commits recorded in the past 7 days."}

Vercel production deployment stats (real API data):
${vercelStats}

Produce a clean Markdown "דוח תקציר מנהלים":
1. פתיחה קצרה על מצב הפרויקט השבוע.
2. סיכום הפעולות שבוצעו (סוכני תוכן, תיקוני באגים, שיפורי SEO).
3. מצב פריסות ב-Vercel (על בסיס הנתונים האמיתיים בלבד).
4. המלצות קצרות לשבוע הבא.
`;

        const reportText = await generateReport(prompt);

        console.log("==== WEEKLY EXECUTIVE REPORT ====");
        console.log(reportText);
        console.log("=================================");

        const dateStr = new Date().toISOString().split("T")[0];
        const fileName = `דוח-שבועי-${dateStr}.md`;
        fs.writeFileSync(fileName, reportText, "utf8");
        console.log(`Report saved to ${fileName}.`);
    } catch (err) {
        console.error("Failed to generate executive report:", err);
        process.exit(1);
    }
}

runExecutiveReporter();
