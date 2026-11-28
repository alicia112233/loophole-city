import { NextResponse } from "next/server";
import { db } from "@/lib/server";

/**
 * Hit daily by the "supabase-keepalive" Vercel Schedule in vercel.json. A real query against the database
 * counts as activity, so Supabase does not pause the free-tier project.
 */
export async function GET(req: Request) {
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { count, error } = await db().from("towns").select("id", { count: "exact", head: true });
    if (error) {
        console.error("keepalive failed", error);
        return NextResponse.json({ ok: false }, { status: 500 });
    }
    return NextResponse.json({ ok: true, towns: count, at: new Date().toISOString() });
}