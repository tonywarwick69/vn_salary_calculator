import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { calculateRequestSchema, type CalculateRequest, type CalculateResponse } from "@shared/schema";
import { useCalculateSalary, useSalaryHistory } from "@/hooks/use-salary";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { Loader2, Calculator as CalcIcon, History as HistoryIcon, ArrowRight, Wallet, ShieldCheck, PiggyBank } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Format currency helper
const formatVND = (amount: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

export default function Calculator() {
  const [result, setResult] = useState<CalculateResponse | null>(null);
  const { mutate: calculate, isPending } = useCalculateSalary();
  const [activeTab, setActiveTab] = useState("calculator");

  const form = useForm<CalculateRequest>({
    resolver: zodResolver(calculateRequestSchema),
    defaultValues: {
      grossSalary: 0,
      dependents: 0,
      isResident: true,
      isContractOver3Months: true,
      insuranceBaseSalary: 0,
      saveHistory: true,
    }
  });

  // Watch for "Same as Gross" logic
  const grossSalary = form.watch("grossSalary");
  const [useGrossForInsurance, setUseGrossForInsurance] = useState(true);

  useEffect(() => {
    if (useGrossForInsurance) {
      form.setValue("insuranceBaseSalary", grossSalary);
    }
  }, [grossSalary, useGrossForInsurance, form]);

  const onSubmit = (data: CalculateRequest) => {
    calculate(data, {
      onSuccess: (res) => {
        setResult(res);
        // Scroll to results on mobile
        const element = document.getElementById("results-section");
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50/50 dark:from-slate-950 dark:to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              <span className="text-primary">Vietnam</span> Salary
            </h1>
            <p className="text-muted-foreground mt-1 text-lg">
              Calculate Net Salary, PIT, and Insurance (2026 Rules)
            </p>
          </div>
          
          <div className="flex gap-2">
             <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="calculator" className="flex items-center gap-2">
                  <CalcIcon className="w-4 h-4" /> Calculator
                </TabsTrigger>
                <TabsTrigger value="history" className="flex items-center gap-2">
                  <HistoryIcon className="w-4 h-4" /> History
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </header>

        <main>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="calculator" className="mt-0">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* LEFT COLUMN: Input Form */}
                <div className="lg:col-span-5 xl:col-span-4">
                  <Card className="border-0 shadow-xl shadow-blue-900/5 overflow-hidden">
                    <div className="h-2 bg-gradient-to-r from-primary to-blue-400" />
                    <CardHeader>
                      <CardTitle>Salary Details</CardTitle>
                      <CardDescription>Enter your income details below</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                          <FormField
                            control={form.control}
                            name="grossSalary"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Gross Salary (Monthly)</FormLabel>
                                <FormControl>
                                  <CurrencyInput 
                                    value={field.value} 
                                    onValueChange={field.onChange} 
                                    placeholder="e.g. 30,000,000"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="dependents"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Dependents</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      {...field} 
                                      onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                                    />
                                  </FormControl>
                                  <FormDescription>Children, elderly parents...</FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <div className="space-y-4 pt-1">
                               <FormField
                                control={form.control}
                                name="isResident"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <div className="space-y-0.5">
                                      <FormLabel className="text-xs">Resident?</FormLabel>
                                    </div>
                                    <FormControl>
                                      <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                      />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                               <FormField
                                control={form.control}
                                name="isContractOver3Months"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <div className="space-y-0.5">
                                      <FormLabel className="text-xs">Contract &gt; 3mo?</FormLabel>
                                    </div>
                                    <FormControl>
                                      <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                      />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <FormLabel>Insurance Base Salary</FormLabel>
                              <div className="flex items-center space-x-2">
                                <Switch 
                                  id="auto-insurance" 
                                  checked={useGrossForInsurance}
                                  onCheckedChange={(checked) => {
                                    setUseGrossForInsurance(checked);
                                    if(checked) form.setValue("insuranceBaseSalary", grossSalary);
                                  }}
                                />
                                <label htmlFor="auto-insurance" className="text-xs text-muted-foreground cursor-pointer select-none">Same as Gross</label>
                              </div>
                            </div>
                            
                            {!useGrossForInsurance && (
                               <FormField
                                control={form.control}
                                name="insuranceBaseSalary"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <CurrencyInput 
                                        value={field.value} 
                                        onValueChange={field.onChange} 
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            )}
                          </div>

                          <Button 
                            type="submit" 
                            className="w-full text-lg h-12 shadow-lg shadow-primary/25 hover:shadow-xl transition-all"
                            disabled={isPending}
                          >
                            {isPending ? (
                              <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Calculating...
                              </>
                            ) : (
                              <>
                                Calculate Net Salary
                                <ArrowRight className="ml-2 h-5 w-5" />
                              </>
                            )}
                          </Button>
                        </form>
                      </Form>
                    </CardContent>
                  </Card>
                </div>

                {/* RIGHT COLUMN: Results */}
                <div className="lg:col-span-7 xl:col-span-8" id="results-section">
                  <AnimatePresence mode="wait">
                    {!result ? (
                      <EmptyState />
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4 }}
                        className="space-y-6"
                      >
                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <SummaryCard 
                            title="Gross Salary" 
                            amount={result.grossSalary} 
                            icon={Wallet}
                            color="text-gray-600"
                            bgColor="bg-gray-100 dark:bg-gray-800"
                          />
                          <SummaryCard 
                            title="Total Deductions" 
                            amount={result.insurance.total + result.tax} 
                            icon={ShieldCheck}
                            color="text-red-500"
                            bgColor="bg-red-50 dark:bg-red-900/20"
                            subtext={`Tax: ${formatVND(result.tax)}`}
                          />
                          <SummaryCard 
                            title="NET SALARY" 
                            amount={result.netSalary} 
                            icon={PiggyBank}
                            color="text-emerald-600"
                            bgColor="bg-emerald-50 dark:bg-emerald-900/20"
                            highlight
                          />
                        </div>

                        {/* Detailed Breakdown */}
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                           {/* Chart & Breakdown List */}
                           <Card className="h-full border-0 shadow-md">
                              <CardHeader>
                                <CardTitle>Income Distribution</CardTitle>
                              </CardHeader>
                              <CardContent>
                                <div className="h-[300px] w-full">
                                  <SalaryPieChart data={result} />
                                </div>
                                <div className="space-y-3 mt-4">
                                  <BreakdownRow label="Gross Income" value={result.grossSalary} isTotal />
                                  <BreakdownRow label="Social Insurance (8%)" value={-result.insurance.bhxh} />
                                  <BreakdownRow label="Health Insurance (1.5%)" value={-result.insurance.bhyt} />
                                  <BreakdownRow label="Unemployment Ins. (1%)" value={-result.insurance.bhtn} />
                                  <BreakdownRow label="Personal Income Tax" value={-result.tax} className="text-red-600 font-medium" />
                                  <Separator className="my-2" />
                                  <BreakdownRow label="NET Take Home" value={result.netSalary} isTotal className="text-emerald-600 text-lg" />
                                </div>
                              </CardContent>
                           </Card>

                           {/* Tax Calculation Details */}
                           <div className="space-y-6">
                              <Card className="border-0 shadow-md">
                                <CardHeader>
                                  <CardTitle>Tax Calculation Details</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg">
                                      <p className="text-muted-foreground">Income Before Tax</p>
                                      <p className="font-semibold text-base">{formatVND(result.incomeBeforeTax)}</p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-lg">
                                      <p className="text-muted-foreground">Taxable Income</p>
                                      <p className="font-semibold text-base">{formatVND(result.taxableIncome)}</p>
                                    </div>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Deductions</h4>
                                    <div className="flex justify-between text-sm">
                                      <span>Personal Relief</span>
                                      <span>{formatVND(result.deductions.personal)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span>Dependents ({form.getValues("dependents")})</span>
                                      <span>{formatVND(result.deductions.dependents)}</span>
                                    </div>
                                  </div>

                                  <div className="space-y-2 pt-2">
                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Tax Brackets</h4>
                                    <div className="border rounded-md overflow-hidden">
                                      <Table>
                                        <TableHeader>
                                          <TableRow className="bg-muted/50">
                                            <TableHead className="h-8">Level</TableHead>
                                            <TableHead className="h-8">Rate</TableHead>
                                            <TableHead className="h-8 text-right">Tax Amount</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {result.taxBreakdown.map((bracket) => (
                                            <TableRow key={bracket.level} className="hover:bg-muted/30">
                                              <TableCell className="py-2">Level {bracket.level}</TableCell>
                                              <TableCell className="py-2">{bracket.rate}%</TableCell>
                                              <TableCell className="py-2 text-right font-medium">{formatVND(bracket.amount)}</TableCell>
                                            </TableRow>
                                          ))}
                                          <TableRow className="bg-slate-50 dark:bg-slate-900 font-bold">
                                            <TableCell colSpan={2}>Total Tax</TableCell>
                                            <TableCell className="text-right text-red-600">{formatVND(result.tax)}</TableCell>
                                          </TableRow>
                                        </TableBody>
                                      </Table>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                           </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="history">
              <HistoryView />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="h-full flex flex-col items-center justify-center p-12 text-center bg-white/50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 min-h-[400px]">
      <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-6">
        <CalcIcon className="w-10 h-10 text-primary" />
      </div>
      <h3 className="text-2xl font-semibold mb-2">Ready to Calculate</h3>
      <p className="text-muted-foreground max-w-md">
        Enter your salary details on the left to see a comprehensive breakdown of your Net Salary, Insurance, and Personal Income Tax.
      </p>
    </div>
  );
}

function SummaryCard({ title, amount, icon: Icon, color, bgColor, subtext, highlight = false }: any) {
  return (
    <Card className={cn(
      "border-0 transition-all duration-200 hover:scale-[1.02]",
      highlight ? "ring-2 ring-emerald-500 shadow-emerald-100" : "shadow-sm"
    )}>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={cn("p-3 rounded-xl", bgColor)}>
            <Icon className={cn("w-6 h-6", color)} />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <h3 className={cn("text-2xl font-bold font-display", color)}>
              {formatVND(amount)}
            </h3>
            {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function BreakdownRow({ label, value, isTotal = false, className }: any) {
  return (
    <div className={cn("flex justify-between items-center py-1", isTotal && "font-bold border-t pt-2 mt-2")}>
      <span className={cn("text-sm", isTotal ? "text-foreground" : "text-muted-foreground")}>{label}</span>
      <span className={cn("font-mono font-medium", className)}>{formatVND(value)}</span>
    </div>
  );
}

function SalaryPieChart({ data }: { data: CalculateResponse }) {
  const chartData = [
    { name: 'Net Salary', value: data.netSalary, color: '#10b981' }, // Emerald 500
    { name: 'Tax', value: data.tax, color: '#ef4444' }, // Red 500
    { name: 'Insurance', value: data.insurance.total, color: '#3b82f6' }, // Blue 500
  ].filter(d => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          paddingAngle={5}
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <RechartsTooltip 
          formatter={(value: number) => formatVND(value)}
          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
        />
        <Legend verticalAlign="bottom" height={36}/>
      </PieChart>
    </ResponsiveContainer>
  );
}

function HistoryView() {
  const { data: history, isLoading } = useSalaryHistory();

  if (isLoading) return (
    <div className="flex justify-center p-12">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  if (!history || history.length === 0) return (
    <div className="text-center p-12 bg-white rounded-xl shadow-sm">
      <HistoryIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
      <h3 className="text-lg font-medium">No calculation history</h3>
      <p className="text-muted-foreground">Calculations you save will appear here.</p>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Calculation History</CardTitle>
        <CardDescription>Recent salary calculations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Gross Salary</TableHead>
                <TableHead>Dependents</TableHead>
                <TableHead>Tax Paid</TableHead>
                <TableHead className="text-right">Net Salary</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                  </TableCell>
                  <TableCell className="font-medium">{formatVND(item.grossSalary)}</TableCell>
                  <TableCell>{item.dependents}</TableCell>
                  <TableCell className="text-red-600">{formatVND(item.tax)}</TableCell>
                  <TableCell className="text-right font-bold text-emerald-600">{formatVND(item.netSalary)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
