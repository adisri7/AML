
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="pt-32 pb-16 md:pt-40 md:pb-24 bg-gradient-to-br from-white via-blue-50 to-blue-100">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-fade-in">
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-aml-900 leading-tight">
                Advanced AML Compliance{" "}
                <span className="text-aml-600">Made Simple</span>
              </h1>
              <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-lg">
                Protect your business with our AI-powered anti-money laundering solution. Detect, prevent, and report suspicious activities with ease.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild className="bg-aml-600 hover:bg-aml-700 text-white text-lg px-8 py-6">
                <Link to="/auth/login">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="group border-aml-500 text-aml-700 hover:bg-aml-50 text-lg px-8 py-6">
                <Link to="/dashboard">
                  Learn More
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-aml-600 flex items-center justify-center text-white text-xs">
                  TF
                </div>
                <div className="w-8 h-8 rounded-full bg-aml-500 flex items-center justify-center text-white text-xs">
                  CB
                </div>
                <div className="w-8 h-8 rounded-full bg-aml-400 flex items-center justify-center text-white text-xs">
                  MN
                </div>
              </div>
              <span>Trusted by 500+ financial institutions</span>
            </div>
          </div>
          <div className="relative hidden lg:block animate-fade-in">
            <div className="absolute -top-16 -left-16 w-64 h-64 bg-aml-100 rounded-full filter blur-3xl opacity-60"></div>
            <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-blue-100 rounded-full filter blur-3xl opacity-60"></div>
            <div className="relative bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
              <div className="bg-aml-800 h-12 flex items-center px-4">
                <div className="flex space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div className="h-8 bg-aml-100 rounded w-3/4"></div>
                  <div className="h-24 bg-aml-50 rounded"></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="h-4 bg-aml-100 rounded mb-2 w-2/3"></div>
                      <div className="h-8 bg-green-100 rounded"></div>
                    </div>
                    <div>
                      <div className="h-4 bg-aml-100 rounded mb-2 w-2/3"></div>
                      <div className="h-8 bg-red-100 rounded"></div>
                    </div>
                  </div>
                  <div className="h-32 bg-aml-50 rounded"></div>
                  <div className="h-8 bg-aml-600 rounded-md"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
