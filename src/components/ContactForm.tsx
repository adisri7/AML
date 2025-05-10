
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const ContactForm = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: "Demo request submitted",
        description: "Our team will contact you within 24 hours.",
        duration: 5000,
      });

      // Reset form
      const form = e.target as HTMLFormElement;
      form.reset();
    }, 1500);
  };

  return (
    <section className="section-padding bg-aml-900 text-white">
      <div className="container mx-auto container-padding">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to strengthen your AML compliance?
            </h2>
            <p className="text-lg text-blue-100 mb-8">
              Request a personalized demo and see how AMLShield can transform your compliance operations.
            </p>

            <div className="space-y-6">
              <div className="flex items-start">
                <div className="mt-1 mr-4 flex-shrink-0 w-5 h-5 rounded-full bg-aml-500 flex items-center justify-center">
                  <Check size={12} className="text-white" />
                </div>
                <p className="text-blue-100">Customized demonstration of features relevant to your business</p>
              </div>
              <div className="flex items-start">
                <div className="mt-1 mr-4 flex-shrink-0 w-5 h-5 rounded-full bg-aml-500 flex items-center justify-center">
                  <Check size={12} className="text-white" />
                </div>
                <p className="text-blue-100">Free consultation with our compliance experts</p>
              </div>
              <div className="flex items-start">
                <div className="mt-1 mr-4 flex-shrink-0 w-5 h-5 rounded-full bg-aml-500 flex items-center justify-center">
                  <Check size={12} className="text-white" />
                </div>
                <p className="text-blue-100">Risk assessment of your current AML practices</p>
              </div>
              <div className="flex items-start">
                <div className="mt-1 mr-4 flex-shrink-0 w-5 h-5 rounded-full bg-aml-500 flex items-center justify-center">
                  <Check size={12} className="text-white" />
                </div>
                <p className="text-blue-100">No commitment trial options available</p>
              </div>
            </div>
          </div>

          <div>
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-xl text-black">
              <h3 className="text-xl font-bold mb-6 text-aml-900">Request Your Demo</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="first-name">First Name</Label>
                    <Input id="first-name" placeholder="John" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last-name">Last Name</Label>
                    <Input id="last-name" placeholder="Doe" required />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Work Email</Label>
                  <Input id="email" type="email" placeholder="john@example.com" required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="company">Company Name</Label>
                  <Input id="company" placeholder="Acme Inc." required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="company-size">Company Size</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select company size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-50">1-50 employees</SelectItem>
                      <SelectItem value="51-200">51-200 employees</SelectItem>
                      <SelectItem value="201-500">201-500 employees</SelectItem>
                      <SelectItem value="501-1000">501-1000 employees</SelectItem>
                      <SelectItem value="1000+">1000+ employees</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="message">Additional Information</Label>
                  <Textarea id="message" placeholder="Tell us about your AML compliance needs..." />
                </div>
                
                <Button
                  className="w-full bg-aml-600 hover:bg-aml-700 text-white"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Request Demo"}
                </Button>
                
                <p className="text-xs text-gray-500 mt-4">
                  By submitting this form, you agree to our{" "}
                  <a href="#" className="text-aml-600 hover:underline">
                    Privacy Policy
                  </a>{" "}
                  and{" "}
                  <a href="#" className="text-aml-600 hover:underline">
                    Terms of Service
                  </a>
                  .
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
