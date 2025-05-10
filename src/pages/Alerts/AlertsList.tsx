
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Search, Filter, AlertTriangle, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";

const AlertsList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  
  // Mock alerts data
  const alerts = [
    { 
      id: 1, 
      title: "Large Transaction Alert",
      description: "Unusual transaction amount of $50,000 detected",
      severity: "high",
      date: "2025-05-09",
      status: "open"
    },
    { 
      id: 2, 
      title: "Suspicious Pattern",
      description: "Multiple small transactions in short time period",
      severity: "medium",
      date: "2025-05-08",
      status: "open"
    },
    { 
      id: 3, 
      title: "High-Risk Jurisdiction",
      description: "Transaction with entity in high-risk jurisdiction",
      severity: "medium",
      date: "2025-05-07",
      status: "investigating"
    },
    { 
      id: 4, 
      title: "Potential Structuring",
      description: "Series of transactions just under reporting threshold",
      severity: "high",
      date: "2025-05-06",
      status: "closed"
    },
  ];

  const filteredAlerts = filterStatus === "all" 
    ? alerts 
    : alerts.filter(alert => alert.status === filterStatus);

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case "high":
        return <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">High</span>;
      case "medium":
        return <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full">Medium</span>;
      case "low":
        return <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Low</span>;
      default:
        return null;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "open":
        return <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">Open</span>;
      case "investigating":
        return <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Investigating</span>;
      case "closed":
        return <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">Closed</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-6 pt-32 pb-16">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-aml-900">Alerts</h1>
            <p className="text-gray-600">Monitor and investigate suspicious activities</p>
          </div>
          
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search alerts..."
                className="pl-10 pr-4 py-2 border rounded-md w-full md:w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <select
              className="px-4 py-2 border rounded-md"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="investigating">Investigating</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredAlerts.map((alert) => (
            <Card key={alert.id} className="overflow-hidden">
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-full bg-red-50">
                      <AlertTriangle className={`h-6 w-6 ${
                        alert.severity === 'high' ? 'text-red-500' :
                        alert.severity === 'medium' ? 'text-amber-500' : 'text-blue-500'
                      }`} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{alert.title}</h3>
                      <p className="text-gray-600 mt-1">{alert.description}</p>
                      <div className="flex gap-2 mt-2">
                        {getSeverityBadge(alert.severity)}
                        {getStatusBadge(alert.status)}
                        <span className="text-xs text-gray-500">{alert.date}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Dismiss
                    </Button>
                    <Button asChild className="bg-aml-600 hover:bg-aml-700" size="sm">
                      <Link to={`/alerts/${alert.id}`}>
                        Investigate
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AlertsList;
