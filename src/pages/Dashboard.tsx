import { useState, useEffect } from "react";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { BarChart2, TrendingUp, AlertCircle, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { transactionsAPI, alertsAPI, kycAPI } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface AlertStats {
  total: number;
  new: number;
  investigating: number;
  reported: number;
  falsePositive: number;
  confirmed: number;
  statusStats: Record<string, number>;
  typeStats: Record<string, number>;
  severityStats: Record<string, number>;
  recentAlerts: number;
  dailyCounts: Array<{
    date: string;
    count: number;
  }>;
}

const Dashboard = () => {
  const { user } = useAuth();
  const isAdminOrCompliance = user?.role === 'admin' || user?.role === 'compliance_officer';

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => transactionsAPI.getTransactions({ limit: 100 }),
  });

  const { data: alerts, isLoading: alertsLoading } = useQuery({
    queryKey: ["alerts"],
    queryFn: () => alertsAPI.getAlerts({ limit: 100 }),
    enabled: isAdminOrCompliance,
  });

  const { data: alertStats, isLoading: alertStatsLoading } = useQuery<AlertStats>({
    queryKey: ["alertStats"],
    queryFn: async () => {
      const response = await alertsAPI.getAlertStats();
      return response.data;
    },
    enabled: isAdminOrCompliance,
  });

  const { data: kycData, isLoading: kycLoading } = useQuery({
    queryKey: ["kyc"],
    queryFn: () => kycAPI.getPendingVerifications(),
    enabled: isAdminOrCompliance,
  });

  const getTransactionData = () => {
    if (!transactions?.data?.transactions) return [];
    
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => ({
      date,
      amount: transactions.data.transactions
        .filter(t => t.timestamp.startsWith(date))
        .reduce((sum, t) => sum + t.amount, 0),
    }));
  };

  const getAlertDistribution = () => {
    if (!alertStats?.severityStats) return [];
    
    // Map severity levels to consistent order and format
    const severityOrder = ['low', 'medium', 'high', 'critical'];
    return severityOrder
      .map(severity => ({
        name: severity.charAt(0).toUpperCase() + severity.slice(1),
        value: alertStats.severityStats[severity] || 0
      }))
      .filter(item => item.value > 0); // Only show severities with alerts
  };

  // Define colors for each severity level
  const SEVERITY_COLORS = {
    low: '#0088FE',      // Blue
    medium: '#00C49F',   // Green
    high: '#FFBB28',     // Yellow
    critical: '#FF8042'  // Orange
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 pt-8 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-aml-900">Dashboard</h1>
          <p className="text-gray-600">Overview of your AML compliance metrics</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            {
              title: "Active Alerts",
              value: isAdminOrCompliance ? (alertStats?.new || 0) : "N/A",
              icon: <AlertCircle className="h-8 w-8 text-amber-500" />,
              change: isAdminOrCompliance ? "+12%" : "N/A",
            },
            {
              title: "Suspicious Activities",
              value: transactions?.data?.transactions?.filter(t => t.riskScore > 0.7).length || 0,
              icon: <AlertCircle className="h-8 w-8 text-red-500" />,
              change: "-3%",
            },
            {
              title: "KYC Pending",
              value: isAdminOrCompliance ? (kycData?.data?.length || 0) : "N/A",
              icon: <Users className="h-8 w-8 text-blue-500" />,
              change: isAdminOrCompliance ? "+5%" : "N/A",
            },
            {
              title: "Risk Score",
              value: "Medium",
              icon: <TrendingUp className="h-8 w-8 text-purple-500" />,
              change: "Stable",
            },
          ].map((stat, index) => (
            <Card key={index} className="p-6 shadow-md">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-gray-600 text-sm mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-aml-900">{stat.value}</p>
                </div>
                <div className="p-3 rounded-full bg-gray-100">{stat.icon}</div>
              </div>
              <div className="text-sm text-gray-500">
                <span>{stat.change}</span> from last month
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 shadow-md h-80">
            <h3 className="font-semibold text-lg mb-4 text-aml-900">Transaction Overview</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={getTransactionData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="amount" stroke="#8884d8" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {isAdminOrCompliance && (
            <Card className="p-6 shadow-md h-80">
              <h3 className="font-semibold text-lg mb-4 text-aml-900">Alert Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getAlertDistribution()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {getAlertDistribution().map((entry) => (
                        <Cell 
                          key={`cell-${entry.name}`} 
                          fill={SEVERITY_COLORS[entry.name.toLowerCase()]} 
                        />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value, name) => [`${value} alerts`, name]}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        padding: '8px'
                      }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      formatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
