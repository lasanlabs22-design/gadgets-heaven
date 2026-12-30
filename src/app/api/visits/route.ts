import { connection } from "next/server";
import { visits } from "@/lib/visits";

const answer = async (isNew: boolean) => {
  const count = await visits(isNew);
  return Response.json({ count }, { status: count === undefined ? 503 : 200, headers: { "Cache-Control": "no-store" } });
};
export async function GET() { await connection(); return answer(false); }
export async function POST() { return answer(true); }
