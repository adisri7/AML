import { useState, useEffect } from "react";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Search, Filter, AlertTriangle, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { alertsAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface Alert {
  _id: string;
  alertType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  status: 'new' | 'under_investigation' | 'false_positive' | 'confirmed' | 'reported';
  createdAt: string;
  transactionId?: {
    _id: string;
    amount: number;
    currency: string;
    timestamp: string;
  };
  userId?: {
    _id: string;
    fullName: string;
    email: string;
  };
}

interface AlertsResponse {
  data: {
    alerts: Alert[];
    totalPages: number;
    currentPage: number;
    totalAlerts: number;
  };
}

const AlertsList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const { toast } = useToast();

  const { data, isLoading, error } = useQuery<AlertsResponse>({
    queryKey: ['alerts', filterStatus],
    queryFn: async () => {
      const response = await alertsAPI.getAlerts({ 
        status: filterStatus !== 'all' ? filterStatus : undefined,
        limit: 50
      });
      console.log('Alerts API Response:', response.data);
      return response.data;
    }
  });

  useEffect(() => {
    if (error) {
      console.error('Alerts Error:', error);
      toast({
        title: "Error",
        description: "Failed to load alerts",
        variant: "destructive"
      });
    }
  }, [error, toast]);

  const getSeverityBadge = (severity: Alert['severity']) => {
    switch (severity) {
      case "high":
      case "critical":
        return <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">High</span>;
      case "medium":
        return <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full">Medium</span>;
      case "low":
        return <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Low</span>;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: Alert['status']) => {
    switch (status) {
      case "new":
        return <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">New</span>;
      case "under_investigation":
        return <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Investigating</span>;
      case "false_positive":
        return <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">False Positive</span>;
      case "confirmed":
        return <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">Confirmed</span>;
      case "reported":
        return <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Reported</span>;
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  console.log('Current Data:', data);

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 pt-8 pb-16">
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
              <option value="new">New</option>
              <option value="under_investigation">Investigating</option>
              <option value="false_positive">False Positive</option>
              <option value="confirmed">Confirmed</option>
              <option value="reported">Reported</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-aml-600"></div>
          </div>
        ) : data?.data?.alerts?.length > 0 ? (
          <div className="space-y-4">
            {data.data.alerts.map((alert: Alert) => (
              <Card key={alert._id} className="overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-2 rounded-full bg-red-50">
                        <AlertTriangle className={`h-6 w-6 ${
                          alert.severity === 'high' || alert.severity === 'critical' ? 'text-red-500' :
                          alert.severity === 'medium' ? 'text-amber-500' : 'text-blue-500'
                        }`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{alert.alertType.replace(/_/g, ' ').toUpperCase()}</h3>
                        <p className="text-gray-600 mt-1">{alert.description}</p>
                        {alert.transactionId && (
                          <p className="text-sm text-gray-500 mt-1">
                            Transaction: {formatAmount(alert.transactionId.amount, alert.transactionId.currency)}
                          </p>
                        )}
                        <div className="flex gap-2 mt-2">
                          {getSeverityBadge(alert.severity)}
                          {getStatusBadge(alert.status)}
                          <span className="text-xs text-gray-500">{formatDate(alert.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Dismiss
                      </Button>
                      <Button asChild className="bg-aml-600 hover:bg-aml-700" size="sm">
                        <Link to={`/alerts/${alert._id}`}>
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
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No alerts found</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default AlertsList;
