import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post(api.salary.calculate.path, async (req, res) => {
    try {
      const bodySchema = api.salary.calculate.input.extend({
        grossSalary: z.coerce.number().min(0),
        dependents: z.coerce.number().min(0).default(0),
        insuranceBaseSalary: z.coerce.number().min(0),
      });
      const input = bodySchema.parse(req.body);
      
      const bhxh = input.insuranceBaseSalary * 0.08;
      const bhyt = input.insuranceBaseSalary * 0.015;
      const bhtn = input.insuranceBaseSalary * 0.01;
      const totalInsurance = bhxh + bhyt + bhtn;
      
      const incomeBeforeTax = input.grossSalary - totalInsurance;
      
      const personalDeduction = 15500000;
      const dependentsDeduction = input.dependents * 6200000;
      const totalDeductions = personalDeduction + dependentsDeduction;
      
      let taxableIncome = 0;
      let tax = 0;
      const taxBreakdown = [];
      
      if (!input.isResident) {
        // Non-resident: 20% on taxable income
        taxableIncome = Math.max(0, incomeBeforeTax);
        tax = taxableIncome * 0.20;
        taxBreakdown.push({ level: 1, max: null, rate: 20, amount: tax });
      } else if (!input.isContractOver3Months) {
        // Contract < 3 months: 10% on Gross
        taxableIncome = input.grossSalary; 
        tax = input.grossSalary * 0.10;
        taxBreakdown.push({ level: 1, max: null, rate: 10, amount: tax });
      } else {
        // Resident >= 3 months
        taxableIncome = Math.max(0, incomeBeforeTax - totalDeductions);
        
        let remainingTaxable = taxableIncome;
        
        const brackets = [
          { max: 10000000, rate: 0.05 },
          { max: 30000000, rate: 0.10 },
          { max: 60000000, rate: 0.20 },
          { max: 100000000, rate: 0.30 },
          { max: Infinity, rate: 0.35 }
        ];
        
        let previousMax = 0;
        for (let i = 0; i < brackets.length; i++) {
          const bracket = brackets[i];
          const bracketSize = bracket.max - previousMax;
          
          if (remainingTaxable > 0) {
            const amountInBracket = Math.min(remainingTaxable, bracketSize);
            const taxAmount = amountInBracket * bracket.rate;
            tax += taxAmount;
            
            taxBreakdown.push({
              level: i + 1,
              max: bracket.max === Infinity ? null : bracket.max,
              rate: bracket.rate * 100,
              amount: taxAmount
            });
            
            remainingTaxable -= amountInBracket;
          }
          previousMax = bracket.max;
        }
      }
      
      const netSalary = input.grossSalary - totalInsurance - tax;
      
      const responseData = {
        grossSalary: input.grossSalary,
        insurance: { bhxh, bhyt, bhtn, total: totalInsurance },
        incomeBeforeTax,
        deductions: {
          personal: personalDeduction,
          dependents: dependentsDeduction,
          total: totalDeductions
        },
        taxableIncome,
        tax,
        taxBreakdown,
        netSalary
      };
      
      let historyId;
      if (input.saveHistory) {
        const saved = await storage.saveCalculation({
          grossSalary: input.grossSalary,
          dependents: input.dependents,
          isResident: input.isResident,
          isContractOver3Months: input.isContractOver3Months,
          insuranceBaseSalary: input.insuranceBaseSalary,
          netSalary,
          tax,
          totalInsurance,
          details: responseData
        });
        historyId = saved.id;
      }
      
      res.status(200).json({ ...responseData, historyId });
      
    } catch (err) {
      console.error("Error in /api/calculate:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.')
        });
      }
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      res.status(500).json({ message: errorMessage });
    }
  });

  app.get(api.salary.history.path, async (req, res) => {
    const history = await storage.getHistory();
    res.json(history);
  });

  return httpServer;
}