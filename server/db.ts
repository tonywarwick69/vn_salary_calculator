import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

const { createPool } = mysql;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Parse MySQL connection string: mysql://user:password@host:port/database
const url = new URL(process.env.DATABASE_URL);
const host = url.hostname;
const port = url.port ? parseInt(url.port) : 3306;
const user = url.username;
const password = url.password;
const database = url.pathname.slice(1);

export const pool = createPool({
  host,
  port,
  user,
  password,
  database,
});

export const db = drizzle(pool, { schema, mode: "default" });