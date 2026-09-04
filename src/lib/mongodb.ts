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

export async function connectMongo() {
  if (cache.conn) return cache.conn;
  if (!uri) throw new Error("MONGODB_URI is not configured");
  cache.promise ??= mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB || "westnilesports",
    bufferCommands: false,
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  });
  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (error) {
    cache.promise = null;
    cache.conn = null;
    throw error;
  }
}
