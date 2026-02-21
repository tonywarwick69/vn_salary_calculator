import { db } from "./db";
import { calculations, type InsertCalculation, type Calculation } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  saveCalculation(data: InsertCalculation): Promise<Calculation>;
  getHistory(): Promise<Calculation[]>;
}

export class DatabaseStorage implements IStorage {
  async saveCalculation(data: InsertCalculation): Promise<Calculation> {
    const result = await db.insert(calculations).values(data);
    // Get the last inserted record by querying it back
    const inserted = await db.select().from(calculations).orderBy(desc(calculations.createdAt)).limit(1);
    return inserted[0];
  }

  async getHistory(): Promise<Calculation[]> {
    return await db.select().from(calculations).orderBy(desc(calculations.createdAt)).limit(50);
  }
}

export const storage = new DatabaseStorage();