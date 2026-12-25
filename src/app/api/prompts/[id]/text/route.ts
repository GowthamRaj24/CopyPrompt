import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { publicPublishedWhere } from "@/lib/prompt-visibility";
import { db } from "@/server/lib/db";
import { prompts } from "@/server/models/prompt.model";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Full prompt text for a published public prompt. Card previews only
 * carry the first 280 characters, so card copy buttons fetch the whole
 * prompt here before writing it to the clipboard.
 */
export async function GET(_req: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!UUID.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const [row] = await db
    .select({ text: prompts.promptText })
    .from(prompts)
    .where(and(eq(prompts.id, id), publicPublishedWhere()))
    .limit(1);
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return new NextResponse(row.text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
    },
  });
}
