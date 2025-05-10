
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, User, Calendar, DollarSign, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";

const TransactionDetails = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);

  // Mock transaction data
  const [transaction, setTransaction] = useState({
    id: Number(id),
    customer: "Alice Johnson",
    customerId: "CUS-2058",
    amount: 12500,
    date: "2025-05-08T14:32:00",
    type: "Wire Transfer",
    status: "Completed",
    risk: "Medium",
    source: "Bank of America",
    destination: "Chase Bank",
    reference: "REF-89023",
    notes: "Regular monthly transfer for business expenses"
  });

  useEffect(() => {
    // Simulate API fetch
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [id]);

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
          <p className="text-gray-600">Transaction #{id}</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-aml-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="col-span-2 p-6 shadow-md">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <FileText className="mr-2 h-5 w-5 text-aml-600" />
                Transaction Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Transaction ID</p>
                    <p className="font-medium">{transaction.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Amount</p>
                    <p className="font-medium">${transaction.amount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date & Time</p>
                    <p className="font-medium">
                      {new Date(transaction.date).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Type</p>
                    <p className="font-medium">{transaction.type}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="font-medium">{transaction.status}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Source</p>
                    <p className="font-medium">{transaction.source}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Destination</p>
                    <p className="font-medium">{transaction.destination}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Reference</p>
                    <p className="font-medium">{transaction.reference}</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <p className="text-sm text-gray-500">Notes</p>
                <p className="mt-1 p-3 bg-gray-50 rounded-md">{transaction.notes}</p>
              </div>
            </Card>
            
            <Card className="p-6 shadow-md">
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <User className="mr-2 h-5 w-5 text-aml-600" />
                  Customer Information
                </h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Customer Name</p>
                    <p className="font-medium">{transaction.customer}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Customer ID</p>
                    <p className="font-medium">{transaction.customerId}</p>
                  </div>
                </div>
                <Button asChild variant="outline" className="mt-4 w-full">
                  <Link to={`/kyc?customerId=${transaction.customerId}`}>
                    View Customer Profile
                  </Link>
                </Button>
              </div>
              
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <AlertTriangle className="mr-2 h-5 w-5 text-aml-600" />
                  Risk Assessment
                </h2>
                <div className="p-4 rounded-md bg-amber-50 border border-amber-200">
                  <p className="font-semibold text-amber-700">Medium Risk</p>
                  <p className="text-sm text-amber-700 mt-1">
                    This transaction has been flagged for unusual amount compared to customer history.
                  </p>
                </div>
                <Button className="mt-4 w-full bg-aml-600 hover:bg-aml-700">
                  Generate Report
                </Button>
              </div>
            </Card>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default TransactionDetails;
