import "server-only";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
type Cache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};
const globalMongo = globalThis as typeof globalThis & { mongooseCache?: Cache };
const cache = globalMongo.mongooseCache ?? { conn: null, promise: null };
globalMongo.mongooseCache = cache;

async function atlasSeedUri(source: string) {
  const match = source.match(/^mongodb\+srv:\/\/([^@]+)@([^/?]+)(\/[^?]*)?(\?.*)?$/);
  if (!match) throw new Error("Invalid MongoDB SRV URI");
  const [, credentials, hostname, path = "", query = ""] = match;
  const lookup = async (name: string, type: "SRV" | "TXT") => {
    return Promise.any(["https://dns.google/resolve", "https://cloudflare-dns.com/dns-query"].map(async endpoint => {
      const response = await fetch(`${endpoint}?name=${encodeURIComponent(name)}&type=${type}`, { headers: {accept:"application/dns-json"}, cache: "no-store", signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw new Error("Atlas DNS fallback unavailable");
      const result = await response.json() as { Status: number; Answer?: { data: string }[] };
      if(result.Status !== 0 || (type === "SRV" && !result.Answer?.length)) throw new Error("Atlas DNS record unavailable");
      return result;
    }));
  };
  const [srv, txt] = await Promise.all([lookup(`_mongodb._tcp.${hostname}`, "SRV"), lookup(hostname, "TXT")]);
  if (srv.Status !== 0 || !srv.Answer?.length) throw new Error("Atlas SRV record unavailable");
  const hosts = srv.Answer.map(({ data }) => { const parts=data.trim().split(/\s+/); const target=parts[3]?.replace(/\.$/,""); if(!target?.endsWith(`.${hostname.split(".").slice(1).join(".")}`)) throw new Error("Unexpected Atlas DNS target"); return `${target}:${parts[2]}`; }).join(",");
  const params = new URLSearchParams(query.replace(/^\?/, ""));
  for (const pair of (txt.Answer?.[0]?.data || "").replace(/^"|"$/g, "").split("&")) { const [key,value]=pair.split("="); if(key&&value&&!params.has(key)) params.set(key,value); }
  params.set("tls", "true");
  return `mongodb://${credentials}@${hosts}${path || `/${process.env.MONGODB_DB || "westnilesports"}`}?${params}`;
}

export async function connectMongo() {
  if (cache.conn?.connection.readyState === 1) return cache.conn;
  if (!uri) throw new Error("MONGODB_URI is not configured");
  if (cache.conn) { cache.conn = null; cache.promise = null; }
  // Share the entire connection attempt, including DNS fallback, across requests.
  // Individual callers must never disconnect a connection another caller is opening.
  cache.promise ??= (async () => {
    const options = {
      dbName: process.env.MONGODB_DB || "westnilesports",
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    };
    try {
      return await mongoose.connect(uri, options);
    } catch (error) {
      if (!(error instanceof Error) || !/querySrv.*ECONNREFUSED|querySrv.*ETIMEOUT/i.test(error.message) || !uri.startsWith("mongodb+srv://")) throw error;
      await mongoose.disconnect();
      return await mongoose.connect(await atlasSeedUri(uri), options);
    }
  })().then(connection => {
    cache.conn = connection;
    return connection;
  }).catch(error => {
    cache.promise = null;
    cache.conn = null;
    throw error;
  });
  return cache.promise;
}
