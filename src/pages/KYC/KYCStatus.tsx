import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { kycAPI } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle, XCircle, Clock } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface KYCStatus {
  status: 'pending' | 'approved' | 'rejected';
  userId: string;
  fullName: string;
  email: string;
  dateOfBirth?: string;
  nationality?: string;
  idType?: string;
  idNumber?: string;
  address?: string;
  verificationDate?: string;
  verificationNotes?: string;
  idDocumentUrl?: string;
  addressProofUrl?: string;
  selfieUrl?: string;
}

const KYCStatus = () => {
  const [status, setStatus] = useState<KYCStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchKYCStatus();
    }
  }, [user]);

  const fetchKYCStatus = async () => {
    if (!user) return;
    
    try {
      const response = await kycAPI.getKYCStatus(user.id);
      setStatus(response.data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch KYC status",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (status?.status) {
      case 'approved':
        return <CheckCircle className="h-8 w-8 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-8 w-8 text-red-500" />;
      case 'pending':
        return <Clock className="h-8 w-8 text-amber-500" />;
      default:
        return <AlertCircle className="h-8 w-8 text-gray-500" />;
    }
  };

  const getStatusColor = () => {
    switch (status?.status) {
      case 'approved':
        return 'bg-green-50 text-green-700';
      case 'rejected':
        return 'bg-red-50 text-red-700';
      case 'pending':
        return 'bg-amber-50 text-amber-700';
      default:
        return 'bg-gray-50 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-aml-600"></div>
      </div>
    );
  }

  if (!status) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No KYC Submission</h3>
          <p className="mt-2 text-sm text-gray-500">
            You haven't submitted your KYC documents yet.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-start gap-4">
        {getStatusIcon()}
        <div className="flex-1">
          <h3 className="text-lg font-medium text-gray-900">KYC Status</h3>
          <div className={`mt-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor()}`}>
            {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
          </div>
          <div className="mt-4 space-y-2 text-sm text-gray-500">
            <p>Submitted: {new Date(status.submittedAt).toLocaleDateString()}</p>
            {status.verifiedAt && (
              <p>Verified: {new Date(status.verifiedAt).toLocaleDateString()}</p>
            )}
            {status.verificationNotes && (
              <div className="mt-4 p-3 bg-gray-50 rounded-md">
                <p className="font-medium text-gray-700">Verification Notes:</p>
                <p className="mt-1">{status.verificationNotes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default KYCStatus; 