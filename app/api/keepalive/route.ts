import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

// Вызывается Vercel Cron раз в день, чтобы бесплатный проект Supabase не уходил на паузу.
// Делаем настоящее чтение строки (не HEAD-запрос): так Supabase видит активность,
// а если база недоступна — отвечаем 500, а не ложным ok.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const { data, error, status } = await getSupabaseAdmin()
      .from("children")
      .select("id")
      .limit(1);
    if (error || !Array.isArray(data)) {
      return NextResponse.json(
        { ok: false, status, error: error?.message || error?.code || "no data" },
        { status: 500 },
      );
    }
    return NextResponse.json({ ok: true, rows: data.length, at: new Date().toISOString() });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
