import { useState, useEffect } from "react";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { FileCheck, Upload, Search, Filter, Eye, Check, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { toast } from "react-hot-toast";
import { kycAPI } from "@/lib/api";

interface KYCData {
  _id: string;
  userId: string;
  userFullName: string;
  userEmail: string;
  idType: string;
  idNumber: string;
  dateOfBirth: string;
  nationality: string;
  address: string;
  createdAt: string;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  verificationNotes?: string;
  idDocumentUrl: string;
  addressProofUrl: string;
  selfieUrl: string;
}

const KYCManagement = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  const [kycData, setKycData] = useState<{
    pending: KYCData[];
    verified: KYCData[];
    rejected: KYCData[];
  }>({
    pending: [],
    verified: [],
    rejected: []
  });
  const [loading, setLoading] = useState(true);
  const [selectedKYC, setSelectedKYC] = useState<KYCData | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    fetchKYCData();
  }, [activeTab]);

  const fetchKYCData = async () => {
    try {
      setLoading(true);
      const response = await kycAPI.getAllVerifications();
      const allVerifications = response.data;
      
      setKycData({
        pending: allVerifications.filter(k => k.verificationStatus === 'pending'),
        verified: allVerifications.filter(k => k.verificationStatus === 'approved'),
        rejected: allVerifications.filter(k => k.verificationStatus === 'rejected')
      });
    } catch (error) {
      toast.error("Failed to fetch KYC data");
      console.error("Error fetching KYC data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (kycId: string) => {
    try {
      await kycAPI.verifyKYC(kycId, {
        status: 'approved'
      });
      toast.success("KYC approved successfully");
      fetchKYCData();
    } catch (error) {
      toast.error("Failed to approve KYC");
      console.error("Error approving KYC:", error);
    }
  };

  const handleReject = async (kycId: string) => {
    if (!rejectionReason) {
      toast.error("Please provide a rejection reason");
      return;
    }
    try {
      await kycAPI.verifyKYC(kycId, {
        status: 'rejected',
        notes: rejectionReason
      });
      toast.success("KYC rejected successfully");
      setRejectionReason("");
      setSelectedKYC(null);
      fetchKYCData();
    } catch (error) {
      toast.error("Failed to reject KYC");
      console.error("Error rejecting KYC:", error);
    }
  };

  const viewDocument = async (url: string) => {
    try {
      const response = await kycAPI.getDocument(url);
      const blob = new Blob([response.data]);
      const fileUrl = window.URL.createObjectURL(blob);
      window.open(fileUrl);
    } catch (error) {
      toast.error("Failed to view document");
      console.error("Error viewing document:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 pt-8 pb-16">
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
                onClick={() => setActiveTab("approved")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "approved"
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

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-aml-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeTab === "pending" && kycData.pending.map((item) => (
              <Card key={item._id} className="overflow-hidden">
                <div className="p-6">
                  <h3 className="font-semibold text-lg">{item.userFullName}</h3>
                  <div className="text-sm text-gray-500 mt-1">Email: {item.userEmail}</div>
                  <div className="text-sm text-gray-500">ID Type: {item.idType}</div>
                  <div className="text-sm text-gray-500">ID Number: {item.idNumber}</div>
                  <div className="text-sm text-gray-500">Nationality: {item.nationality}</div>
                  <div className="mt-4 flex flex-col gap-2">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => viewDocument(item.idDocumentUrl)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View ID Document
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => viewDocument(item.addressProofUrl)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Address Proof
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => viewDocument(item.selfieUrl)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Selfie
                    </Button>
                    <div className="flex gap-2 mt-2">
                      <Button 
                        className="bg-green-600 hover:bg-green-700 flex-1"
                        onClick={() => handleApprove(item._id)}
                      >
                        <Check className="mr-2 h-4 w-4" />
                        Approve
                      </Button>
                      <Button 
                        variant="outline" 
                        className="flex-1"
                        onClick={() => setSelectedKYC(item)}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {activeTab === "approved" && kycData.verified.map((item) => (
              <Card key={item._id} className="overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-lg">{item.userFullName}</h3>
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Verified</span>
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Email: {item.userEmail}</div>
                  <div className="text-sm text-gray-500">ID Type: {item.idType}</div>
                  <div className="text-sm text-gray-500">Verified: {new Date(item.createdAt).toLocaleDateString()}</div>
                  <div className="mt-4 flex flex-col gap-2">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => viewDocument(item.idDocumentUrl)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View ID Document
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => viewDocument(item.addressProofUrl)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Address Proof
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => viewDocument(item.selfieUrl)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Selfie
                    </Button>
                  </div>
                </div>
              </Card>
            ))}

            {activeTab === "rejected" && kycData.rejected.map((item) => (
              <Card key={item._id} className="overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-lg">{item.userFullName}</h3>
                    <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">Rejected</span>
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Email: {item.userEmail}</div>
                  <div className="text-sm text-gray-500">ID Type: {item.idType}</div>
                  <div className="text-sm text-gray-500">Rejected: {new Date(item.createdAt).toLocaleDateString()}</div>
                  <div className="mt-2 p-2 bg-red-50 text-red-700 text-sm rounded">
                    Reason: {item.verificationNotes}
                  </div>
                  <div className="mt-4 flex flex-col gap-2">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => viewDocument(item.idDocumentUrl)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View ID Document
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => viewDocument(item.addressProofUrl)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Address Proof
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => viewDocument(item.selfieUrl)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Selfie
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Rejection Modal */}
        {selectedKYC && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-semibold mb-4">Reject KYC Verification</h3>
              <p className="text-sm text-gray-600 mb-4">
                Please provide a reason for rejecting the KYC verification for {selectedKYC.userFullName}
              </p>
              <textarea
                className="w-full p-2 border rounded-md mb-4"
                rows={4}
                placeholder="Enter rejection reason..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedKYC(null);
                    setRejectionReason("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() => handleReject(selectedKYC._id)}
                >
                  Reject
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default KYCManagement;
