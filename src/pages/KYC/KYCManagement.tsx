
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { FileCheck, Upload, Search, Filter } from "lucide-react";
import { Card } from "@/components/ui/card";

const KYCManagement = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  
  // Mock KYC data
  const kycData = {
    pending: [
      { id: 1, customer: "John Smith", submissionDate: "2025-05-05", documentType: "Passport" },
      { id: 2, customer: "Sarah Johnson", submissionDate: "2025-05-04", documentType: "Driver's License" },
      { id: 3, customer: "Michael Brown", submissionDate: "2025-05-03", documentType: "ID Card" },
    ],
    verified: [
      { id: 4, customer: "Emily Davis", verifiedDate: "2025-05-01", documentType: "Passport" },
      { id: 5, customer: "David Wilson", verifiedDate: "2025-04-29", documentType: "Driver's License" },
    ],
    rejected: [
      { id: 6, customer: "Lisa Thompson", rejectedDate: "2025-05-02", documentType: "ID Card", reason: "Document expired" },
    ]
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-6 pt-32 pb-16">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-aml-900">KYC Management</h1>
            <p className="text-gray-600">Verify customer identity documents</p>
          </div>
          
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search customers..."
                className="pl-10 pr-4 py-2 border rounded-md w-full md:w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button className="bg-aml-600 hover:bg-aml-700">
              <Upload className="mr-2 h-4 w-4" />
              New Upload
            </Button>
          </div>
        </div>

        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab("pending")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "pending"
                    ? "border-aml-600 text-aml-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Pending ({kycData.pending.length})
              </button>
              <button
                onClick={() => setActiveTab("verified")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "verified"
                    ? "border-aml-600 text-aml-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Verified ({kycData.verified.length})
              </button>
              <button
                onClick={() => setActiveTab("rejected")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "rejected"
                    ? "border-aml-600 text-aml-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Rejected ({kycData.rejected.length})
              </button>
            </nav>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeTab === "pending" && kycData.pending.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="p-6">
                <h3 className="font-semibold text-lg">{item.customer}</h3>
                <div className="text-sm text-gray-500 mt-1">Document: {item.documentType}</div>
                <div className="text-sm text-gray-500">Submitted: {item.submissionDate}</div>
                <div className="mt-4 flex gap-2">
                  <Button className="bg-green-600 hover:bg-green-700 flex-1">Approve</Button>
                  <Button variant="outline" className="flex-1">Reject</Button>
                </div>
              </div>
            </Card>
          ))}

          {activeTab === "verified" && kycData.verified.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-lg">{item.customer}</h3>
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Verified</span>
                </div>
                <div className="text-sm text-gray-500 mt-1">Document: {item.documentType}</div>
                <div className="text-sm text-gray-500">Verified: {item.verifiedDate}</div>
                <Button variant="outline" className="mt-4 w-full">View Details</Button>
              </div>
            </Card>
          ))}

          {activeTab === "rejected" && kycData.rejected.map((item) => (
            <Card key={item.id} className="overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-lg">{item.customer}</h3>
                  <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">Rejected</span>
                </div>
                <div className="text-sm text-gray-500 mt-1">Document: {item.documentType}</div>
                <div className="text-sm text-gray-500">Rejected: {item.rejectedDate}</div>
                <div className="mt-2 p-2 bg-red-50 text-red-700 text-sm rounded">
                  Reason: {item.reason}
                </div>
                <Button className="mt-4 w-full bg-aml-600 hover:bg-aml-700">Request New Document</Button>
              </div>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default KYCManagement;
