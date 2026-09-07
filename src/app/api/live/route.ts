import { connectMongo } from "@/lib/mongodb";
import { Match } from "@/models/Match";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = async () => {
        if (closed) return;
        try {
          await connectMongo();
          const matches = await Match.find({
            startsAt: { $gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
            $or: [
              { competition: /Uganda|FUFA|West Nile|Arua|Koboko|Nebbi|Moyo|Yumbe|Adjumani|Maracha|Pakwach|Terego|District|Schools/i },
              { "source.name": /FUFA|Uganda Football|KCCA|West Nile Sports|Newsroom/i },
            ],
          })
            .sort({ status: 1, startsAt: 1 })
            .limit(12)
            .lean();
          const payload = matches.map((match) => ({
            id: match._id.toString(),
            sport: match.sport,
            league: match.competition,
            state: match.status === "FINAL" || (match.status === "SCHEDULED" && new Date(match.startsAt).getTime() < Date.now()) ? "PASSED" : match.status === "SCHEDULED" ? "UPCOMING" : match.status,
            clock:
              match.clock ||
              new Date(match.startsAt).toLocaleTimeString("en-UG", {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Africa/Kampala",
              }),
            home: match.homeTeam,
            away: match.awayTeam,
            a: match.homeTeam.slice(0, 2).toUpperCase(),
            b: match.awayTeam.slice(0, 2).toUpperCase(),
            sa: match.homeScore?.toString() || "",
            sb: match.awayScore?.toString() || "",
            source: match.source.name,
          }));
          controller.enqueue(
            encoder.encode(
              `event: matches\ndata: ${JSON.stringify(payload)}\n\n`,
            ),
          );
        } catch {
          controller.enqueue(
            encoder.encode(
              `event: heartbeat\ndata: {"time":"${new Date().toISOString()}","mode":"editorial-fallback"}\n\n`,
            ),
          );
        }
      };
      await send();
      const timer = setInterval(send, 15000);
      request.signal.addEventListener("abort", () => {
        closed = true;
        clearInterval(timer);
        try {
          controller.close();
        } catch {}
      });
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
