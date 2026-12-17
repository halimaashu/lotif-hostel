import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const globalForMongo = globalThis as unknown as {
  __lhebMongoClient?: MongoClient;
};

function getMongoDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is missing.");
  }
  if (!globalForMongo.__lhebMongoClient) {
    globalForMongo.__lhebMongoClient = new MongoClient(uri);
  }
  const dbName = process.env.MONGODB_DB_NAME || "latif_hostel";
  return {
    client: globalForMongo.__lhebMongoClient,
    db: globalForMongo.__lhebMongoClient.db(dbName),
  };
}

let cachedAuth: ReturnType<typeof createAuthInstance> | null = null;

function createAuthInstance() {
  const { client, db } = getMongoDb();

  return betterAuth({
    database: mongodbAdapter(db, {
      client,
      transaction: false,
    }),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
    },
    plugins: [
      admin({
        defaultRole: "student",
        adminRoles: ["admin"],
      }),
    ],
  });
}

export function getAuth() {
  if (!cachedAuth) {
    cachedAuth = createAuthInstance();
  }
  return cachedAuth;
}
