import { NextResponse } from "next/server";
import { verifyConnectivity } from "@/lib/neo4j";

export async function GET() {
  try {
    const connected = await verifyConnectivity();
    if (connected) {
      return NextResponse.json({ status: "ok", database: "connected" });
    } else {
      return NextResponse.json(
        { status: "error", database: "unreachable" },
        { status: 503 }
      );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { status: "error", message },
      { status: 503 }
    );
  }
}
