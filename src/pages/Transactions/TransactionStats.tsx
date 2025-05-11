
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line 
} from "recharts";

interface TransactionStats {
  totalTransactions: number;
  statusStats: {
    pending: number;
    completed: number;
    flagged: number;
    rejected: number;
  };
  riskDistribution: {
    name: string;
    count: number;
  }[];
  dailyVolume: {
    date: string;
    count: number;
    amount: number;
  }[];
}

const fetchTransactionStats = async (): Promise<TransactionStats> => {
  const response = await fetch("/api/transactions/stats", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });
  
  if (!response.ok) {
    throw new Error("Failed to fetch transaction statistics");
  }
  
  return response.json();
};

const COLORS = ["#10B981", "#F59E0B", "#EF4444", "#6366F1"];
const RISK_COLORS = ["#10B981", "#F59E0B", "#F97316", "#EF4444"];

const TransactionStats = () => {
  const { toast } = useToast();
  
  const {
    data: stats,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["transactionStats"],
    queryFn: fetchTransactionStats,
  });

  if (isError) {
    toast({
      title: "Error",
      description: `Failed to load statistics: ${(error as Error).message}`,
      variant: "destructive",
    });
  }

  // Format status data for pie chart
  const getStatusData = () => {
    if (!stats) return [];
    
    return [
      { name: "Completed", value: stats.statusStats.completed || 0 },
      { name: "Pending", value: stats.statusStats.pending || 0 },
      { name: "Flagged", value: stats.statusStats.flagged || 0 },
      { name: "Rejected", value: stats.statusStats.rejected || 0 },
    ];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-6 pt-32 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-aml-900">Transaction Analytics</h1>
          <p className="text-gray-600">
            Overview and statistics of all financial transactions
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-aml-600"></div>
          </div>
        ) : stats ? (
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold">{stats.totalTransactions.toLocaleString()}</div>
                  <p className="text-sm text-gray-500 mt-1">Total Transactions</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-green-600">
                    {stats.statusStats.completed?.toLocaleString() || 0}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Completed</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-amber-600">
                    {stats.statusStats.flagged?.toLocaleString() || 0}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Flagged</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-blue-600">
                    {stats.statusStats.pending?.toLocaleString() || 0}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Pending</p>
                </CardContent>
              </Card>
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Status Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Transaction Status Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={getStatusData()}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {getStatusData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => value.toLocaleString()} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              {/* Risk Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Risk Level Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={stats.riskDistribution}
                        margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="name" 
                          angle={-45} 
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis />
                        <Tooltip formatter={(value) => value.toLocaleString()} />
                        <Bar dataKey="count">
                          {stats.riskDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={RISK_COLORS[index % RISK_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Daily Volume */}
            <Card>
              <CardHeader>
                <CardTitle>Transaction Volume (Last 30 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={stats.dailyVolume}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="amount"
                        stroke="#3B82F6"
                        activeDot={{ r: 8 }}
                        name="Total Amount"
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="count"
                        stroke="#10B981"
                        name="Transaction Count"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <p>No statistics available</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default TransactionStats;
