
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { BarChart2, TrendingUp, AlertCircle, Users } from "lucide-react";

const Dashboard = () => {
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-6 pt-32 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-aml-900">Dashboard</h1>
          <p className="text-gray-600">Overview of your AML compliance metrics</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { title: "Active Alerts", value: "24", icon: <AlertCircle className="h-8 w-8 text-amber-500" />, change: "+12%" },
            { title: "Suspicious Activities", value: "7", icon: <AlertCircle className="h-8 w-8 text-red-500" />, change: "-3%" },
            { title: "KYC Pending", value: "15", icon: <Users className="h-8 w-8 text-blue-500" />, change: "+5%" },
            { title: "Risk Score", value: "Medium", icon: <TrendingUp className="h-8 w-8 text-purple-500" />, change: "Stable" },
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
            <div className="h-64 flex items-center justify-center">
              <div className="text-gray-400">Transaction chart will appear here</div>
            </div>
          </Card>
          <Card className="p-6 shadow-md h-80">
            <h3 className="font-semibold text-lg mb-4 text-aml-900">Alert Distribution</h3>
            <div className="h-64 flex items-center justify-center">
              <div className="text-gray-400">Alert distribution chart will appear here</div>
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
