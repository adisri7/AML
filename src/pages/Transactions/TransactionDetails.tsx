
import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, User, Calendar, Check, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

// Define Transaction type
interface Transaction {
  _id: string;
  transactionId: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  receiverId: string;
  receiverName: string;
  receiverEmail: string;
  amount: number;
  currency: string;
  timestamp: string;
  status: string;
  riskScore: number;
  blockchainHash?: string;
  metadata?: {
    mlConfidence?: number;
    unusualTime?: boolean;
    unusualPattern?: boolean;
    frequencyAnomaly?: boolean;
  };
}

interface Alert {
  _id: string;
  message: string;
  severity: string;
  timestamp: string;
}

const fetchTransactionById = async (id: string): Promise<Transaction> => {
  const response = await fetch(`/api/transactions/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });
  
  if (!response.ok) {
    throw new Error("Failed to fetch transaction details");
  }
  
  return response.json();
};

const verifyBlockchainIntegrity = async (id: string): Promise<any> => {
  const response = await fetch(`/api/transactions/${id}/verify-blockchain`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });
  
  if (!response.ok) {
    throw new Error("Failed to verify blockchain integrity");
  }
  
  return response.json();
};

const TransactionDetails = () => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [verifying, setVerifying] = useState(false);

  const {
    data: transaction,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["transaction", id],
    queryFn: () => fetchTransactionById(id),
    enabled: !!id,
  });

  const handleVerifyBlockchain = async () => {
    if (!transaction?.blockchainHash) {
      toast({
        title: "Verification Error",
        description: "This transaction is not recorded on the blockchain",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setVerifying(true);
      const result = await verifyBlockchainIntegrity(id);
      
      toast({
        title: result.verified ? "Verification Successful" : "Verification Failed",
        description: result.message,
        variant: result.verified ? "default" : "destructive",
      });
    } catch (error) {
      toast({
        title: "Verification Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setVerifying(false);
    }
  };

  const getRiskBadgeClass = (risk: number) => {
    if (risk < 0.3) return "bg-green-100 text-green-700";
    if (risk < 0.6) return "bg-amber-100 text-amber-700";
    if (risk < 0.8) return "bg-orange-100 text-orange-700";
    return "bg-red-100 text-red-700";
  };

  const getRiskLabel = (risk: number) => {
    if (risk < 0.3) return "Low";
    if (risk < 0.6) return "Medium";
    if (risk < 0.8) return "High";
    return "Critical";
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-blue-100 text-blue-700";
      case "flagged":
        return "bg-amber-100 text-amber-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (isError) {
    toast({
      title: "Error",
      description: `Failed to load transaction: ${(error as Error).message}`,
      variant: "destructive",
    });
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-6 pt-32 pb-16">
        <div className="mb-8">
          <Button asChild variant="outline" className="mb-4">
            <Link to="/transactions">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Transactions
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-aml-900">Transaction Details</h1>
          <p className="text-gray-600">
            {transaction?.transactionId ? `Transaction ID: ${transaction.transactionId}` : 'Loading transaction...'}
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-aml-600"></div>
          </div>
        ) : transaction ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="col-span-2 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="mr-2 h-5 w-5 text-aml-600" />
                  Transaction Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Transaction ID</p>
                      <p className="font-medium">{transaction.transactionId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Amount</p>
                      <p className="font-medium">
                        {transaction.amount.toLocaleString()} {transaction.currency}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Date & Time</p>
                      <p className="font-medium">
                        {new Date(transaction.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <p className="font-medium">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeClass(transaction.status)}`}>
                          {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Risk Score</p>
                      <p className="font-medium">
                        <span className={`px-2 py-1 text-xs rounded-full ${getRiskBadgeClass(transaction.riskScore)}`}>
                          {getRiskLabel(transaction.riskScore)} ({transaction.riskScore.toFixed(2)})
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Blockchain Hash</p>
                      <p className="font-medium text-xs break-all">
                        {transaction.blockchainHash || "Not recorded on blockchain"}
                      </p>
                    </div>
                    {transaction.blockchainHash && (
                      <div className="pt-2">
                        <Button 
                          onClick={handleVerifyBlockchain}
                          disabled={verifying}
                          className="w-full"
                        >
                          {verifying ? (
                            <span className="flex items-center">
                              <span className="animate-spin h-4 w-4 mr-2 border-2 border-b-transparent rounded-full"></span>
                              Verifying...
                            </span>
                          ) : (
                            "Verify Blockchain Integrity"
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                
                {transaction.metadata && (
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold mb-2">Risk Factors</h3>
                    <div className="space-y-2">
                      {transaction.metadata.unusualTime && (
                        <div className="flex items-center">
                          <span className="h-2 w-2 rounded-full bg-amber-500 mr-2"></span>
                          <p className="text-sm">Unusual transaction time</p>
                        </div>
                      )}
                      {transaction.metadata.unusualPattern && (
                        <div className="flex items-center">
                          <span className="h-2 w-2 rounded-full bg-amber-500 mr-2"></span>
                          <p className="text-sm">Unusual transaction pattern</p>
                        </div>
                      )}
                      {transaction.metadata.frequencyAnomaly && (
                        <div className="flex items-center">
                          <span className="h-2 w-2 rounded-full bg-amber-500 mr-2"></span>
                          <p className="text-sm">Frequency anomaly detected</p>
                        </div>
                      )}
                      {transaction.metadata.mlConfidence && (
                        <div className="mt-2">
                          <p className="text-sm">
                            <span className="font-medium">ML Confidence:</span> {(transaction.metadata.mlConfidence * 100).toFixed(1)}%
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            <div className="space-y-6">
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="mr-2 h-5 w-5 text-aml-600" />
                    Sender Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium">{transaction.senderName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{transaction.senderEmail}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">ID</p>
                    <p className="font-medium text-xs break-all">{transaction.senderId}</p>
                  </div>
                  <Button 
                    asChild 
                    variant="outline" 
                    className="w-full"
                  >
                    <Link to={`/kyc?userId=${transaction.senderId}`}>
                      View Sender Profile
                    </Link>
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="mr-2 h-5 w-5 text-aml-600" />
                    Receiver Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium">{transaction.receiverName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{transaction.receiverEmail}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">ID</p>
                    <p className="font-medium text-xs break-all">{transaction.receiverId}</p>
                  </div>
                  <Button 
                    asChild 
                    variant="outline" 
                    className="w-full"
                  >
                    <Link to={`/kyc?userId=${transaction.receiverId}`}>
                      View Receiver Profile
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <p className="text-gray-500">Transaction not found</p>
            <Button 
              asChild 
              className="mt-4"
            >
              <Link to="/transactions">
                Return to Transactions
              </Link>
            </Button>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default TransactionDetails;
