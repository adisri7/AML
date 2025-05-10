
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart2, Users, FileCheck, Bell, Lock, ShieldCheck } from "lucide-react";

const Index = () => {
  const modules = [
    {
      title: "Dashboard",
      description: "Overview of AML metrics and key performance indicators",
      icon: <BarChart2 className="h-8 w-8 text-aml-600" />,
      path: "/dashboard",
    },
    {
      title: "Transactions",
      description: "Monitor and analyze financial transactions",
      icon: <Users className="h-8 w-8 text-aml-600" />,
      path: "/transactions",
    },
    {
      title: "KYC",
      description: "Manage customer verification and documentation",
      icon: <FileCheck className="h-8 w-8 text-aml-600" />,
      path: "/kyc",
    },
    {
      title: "Alerts",
      description: "Review and process suspicious activity alerts",
      icon: <Bell className="h-8 w-8 text-aml-600" />,
      path: "/alerts",
    },
    {
      title: "Auth",
      description: "User authentication and account management",
      icon: <Lock className="h-8 w-8 text-aml-600" />,
      path: "/auth",
    },
    {
      title: "Admin",
      description: "System configuration and user management",
      icon: <ShieldCheck className="h-8 w-8 text-aml-600" />,
      path: "/admin",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <section className="pt-32 pb-16 md:pt-40 md:pb-24 bg-gradient-to-br from-white via-blue-50 to-blue-100">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-aml-900 leading-tight mb-6">
              Advanced AML Compliance{" "}
              <span className="text-aml-600">Made Simple</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-8">
              Protect your business with our AI-powered anti-money laundering solution. Detect, prevent, and report suspicious activities with ease.
            </p>
            <Button asChild className="bg-aml-600 hover:bg-aml-700 text-white text-lg px-8 py-6">
              <Link to="/auth/login">
                Get Started
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Complete AML Solution</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our comprehensive platform includes everything you need for AML compliance
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {modules.map((module, index) => (
              <div 
                key={index} 
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-100"
              >
                <div className="p-3 rounded-lg bg-aml-50 inline-flex mb-4">
                  {module.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2 text-aml-900">{module.title}</h3>
                <p className="text-gray-600 mb-4">{module.description}</p>
                <Button 
                  asChild 
                  variant="outline" 
                  className="group border-aml-500 text-aml-700 hover:bg-aml-50"
                >
                  <Link to={module.path}>
                    Explore
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
