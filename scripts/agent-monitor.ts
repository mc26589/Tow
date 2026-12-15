import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";
import * as fs from "fs";

dotenv.config({ path: ".env.local" });

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const VERCEL_TOKEN = process.env.VERCEL_TOKEN;
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID || "prj_Z3EjZfxuCOb3xVSDleCa91OwuDS0";
const VERCEL_TEAM_ID = process.env.VERCEL_TEAM_ID || "team_aJ5bT6NYMCUMZCYDGFB4Vm9S";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://grar-haifa.vercel.app").replace(/\/$/, "");

if (!VERCEL_TOKEN) {
    console.error("Missing VERCEL_TOKEN environment variable. Exiting.");
    process.exit(1);
}

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

const TRANSIENT_ERROR_PATTERNS = [
    /next\/font/i,
    /fonts\.gstatic\.com/i,
    /fonts\.googleapis\.com/i,
    /ETIMEDOUT/i,
    /ECONNRESET/i,
    /EAI_AGAIN/i,
    /socket hang up/i,
    /502 Bad Gateway/i,
    /503 Service Unavailable/i,
    /504 Gateway Timeout/i,
    /network timeout/i,
];

function appendSummary(markdown: string) {
    const summaryFile = process.env.GITHUB_STEP_SUMMARY;
    if (summaryFile) {
        try {
            fs.appendFileSync(summaryFile, `${markdown}\n`, "utf8");
        } catch {
            // ignore summary write errors outside CI
        }
    }
}

async function checkSiteHealth(): Promise<{ ok: boolean; status: number | string }> {
    for (let attempt = 1; attempt <= 2; attempt++) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 15000);
            const res = await fetch(SITE_URL, { method: "GET", signal: controller.signal });
            clearTimeout(timer);
            if (res.ok) return { ok: true, status: res.status };
            if (attempt === 2) return { ok: false, status: res.status };
        } catch (err: any) {
            if (attempt === 2) return { ok: false, status: err?.message || "network error" };
        }
        await new Promise((r) => setTimeout(r, 3000));
    }
    return { ok: false, status: "unknown" };
}

async function analyzeLogsWithGemini(logsText: string): Promise<{
    cause: string;
    fix_strategy: string;
    requires_human: boolean;
}> {
    const isKnownTransient = TRANSIENT_ERROR_PATTERNS.some((re) => re.test(logsText));
    if (isKnownTransient) {
        return {
            cause: "Transient external network/font fetch failure during Vercel build.",
            fix_strategy: "Trigger a clean redeploy without build cache.",
            requires_human: false,
        };
    }

    if (!genAI) {
        return {
            cause: "GEMINI_API_KEY not configured; cannot analyze build logs automatically.",
            fix_strategy: "Inspect Vercel build logs manually.",
            requires_human: true,
        };
    }

    const candidates = Array.from(
        new Set([process.env.GEMINI_MODEL || "gemini-2.5-flash", "gemini-3.1-flash-lite-preview"])
    );
    const prompt = `
You are an expert DevOps engineer. A Vercel deployment just failed.
Analyze these build logs, identify the exact cause of the failure, and determine whether a clean redeploy without cache can resolve it (transient infra/network/registry/font flake) or if it is a deterministic code/config error requiring a human fix.

Logs (tail):
${logsText.slice(-2500)}

Return a concise JSON object:
{
  "cause": "The error cause",
  "fix_strategy": "Explanation of fix",
  "requires_human": boolean
}
`;

    for (const modelName of candidates) {
        try {
            const model = genAI.getGenerativeModel({
                model: modelName,
                generationConfig: { responseMimeType: "application/json" },
            });
            const raw = await model.generateContent(prompt);
            const text = raw.response.text().replace(/```json/g, "").replace(/```/g, "").trim();
            const parsed = JSON.parse(text);
            return {
                cause: String(parsed.cause || "Unknown build failure"),
                fix_strategy: String(parsed.fix_strategy || "Inspect Vercel build logs"),
                requires_human: Boolean(parsed.requires_human),
            };
        } catch (err: any) {
            console.warn(`Gemini model ${modelName} failed (${err?.message || err}); trying fallback...`);
        }
    }

    return {
        cause: "Build failed and AI log analysis was temporarily unavailable.",
        fix_strategy: "Inspect Vercel deployment logs.",
        requires_human: true,
    };
}

async function fetchVercelJson(url: string, init?: RequestInit) {
    const res = await fetch(url, {
        ...init,
        headers: {
            Authorization: `Bearer ${VERCEL_TOKEN}`,
            ...(init?.headers || {}),
        },
    });
    if (!res.ok) {
        throw new Error(`Vercel API ${res.status} (${url.split("?")[0]}): ${await res.text()}`);
    }
    return res.json();
}

async function checkVercelDeployments() {
    console.log("Checking Vercel production health & deployments...");

    try {
        const health = await checkSiteHealth();
        console.log(`Live site (${SITE_URL}) health: ${health.ok ? "OK" : "DOWN"} (${health.status})`);

        const teamQuery = VERCEL_TEAM_ID ? `&teamId=${encodeURIComponent(VERCEL_TEAM_ID)}` : "";
        const data: any = await fetchVercelJson(
            `https://api.vercel.com/v6/deployments?projectId=${encodeURIComponent(VERCEL_PROJECT_ID)}&target=production&limit=5${teamQuery}`
        );

        const deployments: any[] = data.deployments || [];
        if (deployments.length === 0) {
            console.log("No production deployments found.");
            if (!health.ok) process.exit(1);
            return;
        }

        const latest = deployments[0];
        const deploymentId = latest.uid || latest.id;
        const commitSha = latest.meta?.githubCommitSha || "";
        const createdMs = Number(latest.created || Date.now());
        const ageHours = (Date.now() - createdMs) / (1000 * 60 * 60);

        console.log(`Latest production deployment ${deploymentId} state=${latest.state} age=${ageHours.toFixed(1)}h`);

        if (latest.state !== "ERROR") {
            console.log("Latest production deployment is healthy/in-progress.");
            appendSummary(`### Vercel Monitor\n- Live site: **${health.ok ? "OK" : "DOWN"}** (${health.status})\n- Latest production deployment: \`${deploymentId}\` (**${latest.state}**)`);
            if (!health.ok) {
                console.error(`Live site ${SITE_URL} returned ${health.status}!`);
                process.exit(1);
            }
            return;
        }

        // Latest production deployment is in ERROR state.
        const attemptsForSameCommit = commitSha
            ? deployments.filter((d) => d.meta?.githubCommitSha === commitSha && d.state === "ERROR").length
            : 1;

        const logsData: any = await fetchVercelJson(
            `https://api.vercel.com/v2/deployments/${encodeURIComponent(deploymentId)}/events?builds=1${teamQuery}`
        );
        const logsArray = Array.isArray(logsData) ? logsData : [];
        const logsText = logsArray
            .map((d: any) => d?.payload?.text || d?.text || "")
            .filter(Boolean)
            .join("\n");

        const analysis = await analyzeLogsWithGemini(logsText);
        console.log("AI Analysis:", analysis);

        appendSummary([
            `### Vercel Monitor Alert`,
            `- Live site (${SITE_URL}): **${health.ok ? "UP" : "DOWN"}** (${health.status})`,
            `- Failed deployment: \`${deploymentId}\` (age: ${ageHours.toFixed(1)}h, commit: \`${commitSha.slice(0, 7) || "unknown"}\`)`,
            `- Cause: ${analysis.cause}`,
            `- Strategy: ${analysis.fix_strategy}`,
        ].join("\n"));

        if (!analysis.requires_human && attemptsForSameCommit < 2) {
            console.log("Triggering one clean production redeploy without cache...");
            const redeployUrl = `https://api.vercel.com/v13/deployments?forceNew=1${teamQuery}`;
            const redeployData: any = await fetchVercelJson(redeployUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: latest.name || "tow",
                    deploymentId,
                    target: "production",
                    project: VERCEL_PROJECT_ID,
                }),
            });
            console.log(`Triggered fresh redeploy: ${redeployData?.id || redeployData?.uid || "created"}`);
            return;
        }

        // Avoid spamming repeated daily failure emails for an already-reported old build when production is still serving 200 OK.
        if (health.ok && ageHours >= 24) {
            console.log(
                `::warning::Latest production build (${deploymentId}) failed ${ageHours.toFixed(1)}h ago (${analysis.cause}), but live site is still UP (${health.status}). Skipping duplicate failure alert.`
            );
            return;
        }

        console.error(
            `Production deployment ${deploymentId} requires human intervention (live site ${health.ok ? "UP" : "DOWN"}): ${analysis.cause}`
        );
        process.exit(1);
    } catch (error) {
        console.error("Monitor agent encountered an error:", error);
        process.exit(1);
    }
}

checkVercelDeployments();
