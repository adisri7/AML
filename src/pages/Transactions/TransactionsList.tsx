import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

// Define types for transaction data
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
}

interface TransactionsResponse {
  transactions: Transaction[];
  totalPages: number;
  currentPage: number;
  totalTransactions: number;
}

const fetchTransactions = async (
  page = 1,
  limit = 10,
  status?: string,
  startDate?: string,
  endDate?: string,
  minAmount?: number,
  maxAmount?: number,
  sortBy = "timestamp",
  sortOrder = "desc"
): Promise<TransactionsResponse> => {
  let url = `http://localhost:5000/api/transactions?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
  
  if (status) url += `&status=${status}`;
  if (startDate) url += `&startDate=${startDate}`;
  if (endDate) url += `&endDate=${endDate}`;
  if (minAmount) url += `&minAmount=${minAmount}`;
  if (maxAmount) url += `&maxAmount=${maxAmount}`;
  
  console.log('Fetching transactions from:', url);
  
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });
    
    if (response.status === 401) {
      throw new Error("Please log in to view transactions");
    }
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('Server response:', response.status, errorData);
      throw new Error(`Failed to fetch transactions: ${response.status} ${errorData}`);
    }
    
    const data = await response.json();
    console.log('Received transactions:', data);
    return data;
  } catch (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }
};

const TransactionsList = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [status, setStatus] = useState<string | undefined>(undefined);
  const [startDate, setStartDate] = useState<string | undefined>(undefined);
  const [endDate, setEndDate] = useState<string | undefined>(undefined);
  const [minAmount, setMinAmount] = useState<number | undefined>(undefined);
  const [maxAmount, setMaxAmount] = useState<number | undefined>(undefined);
  const [sortBy, setSortBy] = useState("timestamp");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showFilters, setShowFilters] = useState(false);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["transactions", page, limit, status, startDate, endDate, minAmount, maxAmount, sortBy, sortOrder],
    queryFn: () => fetchTransactions(page, limit, status, startDate, endDate, minAmount, maxAmount, sortBy, sortOrder),
  });

  // Move error toast to useEffect to prevent render-time calls
  useEffect(() => {
    if (isError) {
      toast({
        title: "Error",
        description: `Failed to load transactions: ${(error as Error).message}`,
        variant: "destructive",
      });
    }
  }, [isError, error, toast]);

  const handleFilterChange = () => {
    setPage(1); // Reset to first page when filters change
    refetch();
  };

  const clearFilters = () => {
    setStatus(undefined);
    setStartDate(undefined);
    setEndDate(undefined);
    setMinAmount(undefined);
    setMaxAmount(undefined);
    setSortBy("timestamp");
    setSortOrder("desc");
    setPage(1);
    refetch();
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

  const filteredTransactions = data?.transactions.filter((transaction) => {
    const searchString = searchQuery.toLowerCase();
    return (
      transaction.transactionId?.toLowerCase().includes(searchString) ||
      transaction.senderName?.toLowerCase().includes(searchString) ||
      transaction.receiverName?.toLowerCase().includes(searchString) ||
      transaction.senderEmail?.toLowerCase().includes(searchString) ||
      transaction.receiverEmail?.toLowerCase().includes(searchString)
    );
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-6 pt-8 pb-16">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-aml-900">Transactions</h1>
            <p className="text-gray-600">View and analyze financial transactions</p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search transactions..."
                className="pl-10 pr-4 py-2 border rounded-md w-full md:w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button 
              variant="outline" 
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>
        </div>

        {showFilters && (
          <div className="bg-white p-4 rounded-lg shadow mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">Status</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Any status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="flagged">Flagged</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Date Range</label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  placeholder="Start Date"
                />
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  placeholder="End Date"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Amount Range</label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  value={minAmount || ""}
                  onChange={(e) => setMinAmount(parseFloat(e.target.value) || undefined)}
                  placeholder="Min Amount"
                />
                <Input
                  type="number"
                  value={maxAmount || ""}
                  onChange={(e) => setMaxAmount(parseFloat(e.target.value) || undefined)}
                  placeholder="Max Amount"
                />
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Sort By</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="timestamp">Date</SelectItem>
                  <SelectItem value="amount">Amount</SelectItem>
                  <SelectItem value="riskScore">Risk Score</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Sort Order</label>
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort order" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">Ascending</SelectItem>
                  <SelectItem value="desc">Descending</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end gap-2">
              <Button onClick={handleFilterChange} className="flex-1">Apply Filters</Button>
              <Button variant="outline" onClick={clearFilters}>Clear</Button>
            </div>
          </div>
        )}

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center items-center p-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-aml-600"></div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Sender</TableHead>
                      <TableHead>Receiver</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Risk Level</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions?.length ? (
                      filteredTransactions.map((transaction) => (
                        <TableRow key={transaction._id} className="hover:bg-gray-50">
                          <TableCell className="font-medium">{transaction.transactionId}</TableCell>
                          <TableCell>{transaction.senderName}</TableCell>
                          <TableCell>{transaction.receiverName}</TableCell>
                          <TableCell>
                            {transaction.amount.toLocaleString()} {transaction.currency}
                          </TableCell>
                          <TableCell>
                            {new Date(transaction.timestamp).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeClass(transaction.status)}`}>
                              {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 text-xs rounded-full ${getRiskBadgeClass(transaction.riskScore)}`}>
                              {getRiskLabel(transaction.riskScore)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button asChild variant="outline" size="sm">
                              <Link to={`/transactions/${transaction._id}`}>
                                View
                                <ArrowRight className="ml-1 h-3 w-3" />
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                          No transactions found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              
              {data && data.totalPages > 1 && (
                <div className="flex justify-between items-center p-4 border-t">
                  <div className="text-sm text-gray-500">
                    Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, data.totalTransactions)} of {data.totalTransactions} transactions
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setPage(page => Math.max(1, page - 1))}
                      disabled={page <= 1}
                    >
                      Previous
                    </Button>
                    <div className="text-sm">
                      Page {page} of {data.totalPages}
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setPage(page => Math.min(data.totalPages, page + 1))}
                      disabled={page >= data.totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TransactionsList;
