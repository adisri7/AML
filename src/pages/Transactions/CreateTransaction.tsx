
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";

const transactionSchema = z.object({
  receiverId: z.string().min(1, "Receiver is required"),
  amount: z.number().min(0.01, "Amount must be greater than 0"),
  currency: z.string().default("USD"),
  description: z.string().optional(),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

const CreateTransaction = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [receivers, setReceivers] = useState<{id: string, name: string}[]>([]);
  const [receiverSearchQuery, setReceiverSearchQuery] = useState("");
  
  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      receiverId: "",
      amount: 0,
      currency: "USD",
      description: "",
    },
  });
  
  // Search for users
  const searchUsers = async (query: string) => {
    if (query.length < 2) {
      setReceivers([]);
      return;
    }

    try {
      const response = await fetch(`/api/users/search?q=${query}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to search users");
      }

      const data = await response.json();
      setReceivers(data.users);
    } catch (error) {
      toast({
        title: "Error",
        description: (error as Error).message,
        variant: "destructive",
      });
    }
  };

  const onSubmit = async (values: TransactionFormValues) => {
    try {
      setIsLoading(true);
      
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create transaction");
      }

      const data = await response.json();
      
      toast({
        title: "Transaction Created",
        description: `Transaction was ${data.requiresReview ? "flagged for review" : "completed successfully"}`,
      });
      
      // Navigate to the transaction details page
      navigate(`/transactions/${data.transaction._id}`);
    } catch (error) {
      toast({
        title: "Transaction Failed",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-6 pt-32 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-aml-900">Create Transaction</h1>
          <p className="text-gray-600">Send money to another user</p>
        </div>

        <div className="max-w-2xl mx-auto">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Transaction Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="receiver-search">Search Receiver</Label>
                      <Input
                        id="receiver-search"
                        placeholder="Search by name or email"
                        value={receiverSearchQuery}
                        onChange={(e) => {
                          setReceiverSearchQuery(e.target.value);
                          searchUsers(e.target.value);
                        }}
                        className="mb-2"
                      />
                      
                      {receivers.length > 0 && (
                        <div className="border rounded-md max-h-60 overflow-y-auto mb-4">
                          <ul className="divide-y">
                            {receivers.map((user) => (
                              <li 
                                key={user.id} 
                                className="p-3 hover:bg-gray-50 cursor-pointer"
                                onClick={() => {
                                  form.setValue("receiverId", user.id);
                                  setReceiverSearchQuery(user.name);
                                  setReceivers([]);
                                }}
                              >
                                {user.name}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="receiverId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Receiver ID</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Amount</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                min="0.01"
                                onChange={(e) => field.onChange(parseFloat(e.target.value))}
                                value={field.value}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="currency"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Currency</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select currency" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="USD">USD</SelectItem>
                                <SelectItem value="EUR">EUR</SelectItem>
                                <SelectItem value="GBP">GBP</SelectItem>
                                <SelectItem value="JPY">JPY</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (optional)</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <span className="flex items-center">
                          <span className="animate-spin h-4 w-4 mr-2 border-2 border-b-transparent rounded-full"></span>
                          Processing...
                        </span>
                      ) : (
                        "Create Transaction"
                      )}
                    </Button>
                    
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => navigate("/transactions")}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CreateTransaction;
