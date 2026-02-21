import { mysqlTable, text, int, boolean, timestamp, json, decimal } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const calculations = mysqlTable("calculations", {
  id: int("id").primaryKey().autoincrement(),
  grossSalary: decimal("gross_salary", { precision: 18, scale: 2 }).notNull(),
  dependents: int("dependents").notNull().default(0),
  isResident: boolean("is_resident").notNull().default(true),
  isContractOver3Months: boolean("is_contract_over_3_months").notNull().default(true),
  insuranceBaseSalary: decimal("insurance_base_salary", { precision: 18, scale: 2 }).notNull(),
  netSalary: decimal("net_salary", { precision: 18, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 18, scale: 2 }).notNull(),
  totalInsurance: decimal("total_insurance", { precision: 18, scale: 2 }).notNull(),
  details: json("details").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCalculationSchema = createInsertSchema(calculations).omit({ id: true, createdAt: true });

export type Calculation = typeof calculations.$inferSelect;
export type InsertCalculation = z.infer<typeof insertCalculationSchema>;

export const calculateRequestSchema = z.object({
  grossSalary: z.number().min(0),
  dependents: z.number().min(0).default(0),
  isResident: z.boolean().default(true),
  isContractOver3Months: z.boolean().default(true),
  insuranceBaseSalary: z.number().min(0),
  saveHistory: z.boolean().default(true)
});

export type CalculateRequest = z.infer<typeof calculateRequestSchema>;

export const taxBreakdownSchema = z.object({
  level: z.number(),
  max: z.number().nullable(),
  rate: z.number(),
  amount: z.number()
});

export const calculateResponseSchema = z.object({
  grossSalary: z.number(),
  insurance: z.object({
    bhxh: z.number(),
    bhyt: z.number(),
    bhtn: z.number(),
    total: z.number()
  }),
  incomeBeforeTax: z.number(),
  deductions: z.object({
    personal: z.number(),
    dependents: z.number(),
    total: z.number()
  }),
  taxableIncome: z.number(),
  tax: z.number(),
  taxBreakdown: z.array(taxBreakdownSchema),
  netSalary: z.number(),
  historyId: z.number().optional()
});

export type CalculateResponse = z.infer<typeof calculateResponseSchema>;
export type TaxBreakdown = z.infer<typeof taxBreakdownSchema>;