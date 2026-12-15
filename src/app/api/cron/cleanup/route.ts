import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { sendMessage } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
    try {
        // Security check for Cron Secret
        const authHeader = req.headers.get("authorization");
        if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return new Response("Unauthorized", { status: 401 });
        }

        // Fetch jobs older than 15 minutes that are still 'open'
        const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();

        const { data: expiredJobs, error } = await supabase
            .from("jobs")
            .select("*")
            .eq("status", "open")
            .lt("created_at", fifteenMinsAgo);

        if (error) {
            console.error("Cron fetch error:", error);
            return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 500 });
        }

        if (!expiredJobs || expiredJobs.length === 0) {
            return NextResponse.json({ success: true, message: "No expired jobs found." });
        }

        let deletedCount = 0;
        let failedCount = 0;

        for (const job of expiredJobs) {
            try {
                // Send apology message to the waiting customer
                await sendMessage(job.customer_phone, "אנו מצטערים, לא מצאנו נהג פנוי כרגע באזורך. נשמח לעמוד לשירותך בפעם הבאה.");

                // Delete the expired job from the database
                const { error: deleteError } = await supabase.from("jobs").delete().eq("id", job.id);
                if (deleteError) {
                    console.error(`Failed deleting expired job ${job.id}:`, deleteError);
                    failedCount++;
                    continue;
                }
                deletedCount++;
                console.log(`Deleted expired job ${job.id} for phone ${job.customer_phone}`);
            } catch (jobErr) {
                console.error(`Failed processing expired job ${job.id}:`, jobErr);
                failedCount++;
            }
        }

        return NextResponse.json({ success: true, deleted: deletedCount, failed: failedCount });
    } catch (e) {
        console.error("Cron route error:", e);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
