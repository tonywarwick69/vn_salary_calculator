import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { CalculateRequest, CalculateResponse } from "@shared/schema";

// POST /api/calculate
export function useCalculateSalary() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: CalculateRequest) => {
      // Validate input before sending using the schema from shared routes if needed, 
      // but zod parse is done on server. We trust the types here.
      const res = await fetch(api.salary.calculate.path, {
        method: api.salary.calculate.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to calculate salary');
      }
      
      return await res.json() as CalculateResponse;
    },
    onSuccess: (data) => {
      // If we saved history, invalidate the list
      if (data.historyId) {
        queryClient.invalidateQueries({ queryKey: [api.salary.history.path] });
      }
    }
  });
}

// GET /api/history
export function useSalaryHistory() {
  return useQuery({
    queryKey: [api.salary.history.path],
    queryFn: async () => {
      const res = await fetch(api.salary.history.path);
      if (!res.ok) throw new Error('Failed to fetch history');
      return await res.json();
    }
  });
}
