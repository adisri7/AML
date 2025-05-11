import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { alertsAPI } from "@/lib/api";
import { Bell, AlertTriangle, Shield, AlertCircle } from "lucide-react";

interface Alert {
  _id: string;
  type: 'transaction' | 'kyc' | 'security' | 'system';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  createdAt: string;
  read: boolean;
}

const AlertNotification = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    fetchAlerts();
    // Set up polling for new alerts
    const interval = setInterval(fetchAlerts, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await alertsAPI.getAlerts({ limit: 5 });
      const newAlerts = response.data.alerts;
      setAlerts(newAlerts);
      setUnreadCount(newAlerts.filter(alert => !alert.read).length);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'transaction':
        return <AlertCircle className="h-5 w-5 text-blue-500" />;
      case 'kyc':
        return <Shield className="h-5 w-5 text-amber-500" />;
      case 'security':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'system':
        return <Bell className="h-5 w-5 text-purple-500" />;
    }
  };

  const getSeverityColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'low':
        return 'bg-blue-50 text-blue-700';
      case 'medium':
        return 'bg-amber-50 text-amber-700';
      case 'high':
        return 'bg-orange-50 text-orange-700';
      case 'critical':
        return 'bg-red-50 text-red-700';
    }
  };

  const markAsRead = async (alertId: string) => {
    try {
      await alertsAPI.updateAlert(alertId, { read: true });
      setAlerts(alerts.map(alert => 
        alert._id === alertId ? { ...alert, read: true } : alert
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to mark alert as read",
      });
    }
  };

  return (
    <div className="relative">
      <button className="relative p-2 hover:bg-gray-100 rounded-full">
        <Bell className="h-6 w-6 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-500 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg overflow-hidden z-50">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold">Notifications</h3>
        </div>
        
        <div className="max-h-96 overflow-y-auto">
          {alerts.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No new notifications
            </div>
          ) : (
            alerts.map(alert => (
              <div
                key={alert._id}
                className={`p-4 border-b hover:bg-gray-50 cursor-pointer ${
                  !alert.read ? 'bg-blue-50' : ''
                }`}
                onClick={() => markAsRead(alert._id)}
              >
                <div className="flex items-start gap-3">
                  {getAlertIcon(alert.type)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${getSeverityColor(alert.severity)}`}>
                        {alert.severity.charAt(0).toUpperCase() + alert.severity.slice(1)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(alert.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-700">{alert.message}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertNotification; 