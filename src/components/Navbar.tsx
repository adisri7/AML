
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed w-full z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/90 backdrop-blur-md shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <span className="text-2xl font-bold text-aml-900">AML</span>
              <span className="text-2xl font-bold text-aml-500">Shield</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/dashboard" className="text-sm font-medium text-gray-700 hover:text-aml-600 transition-colors">
              Dashboard
            </Link>
            <Link to="/transactions" className="text-sm font-medium text-gray-700 hover:text-aml-600 transition-colors">
              Transactions
            </Link>
            <Link to="/kyc" className="text-sm font-medium text-gray-700 hover:text-aml-600 transition-colors">
              KYC
            </Link>
            <Link to="/alerts" className="text-sm font-medium text-gray-700 hover:text-aml-600 transition-colors">
              Alerts
            </Link>
            <Button variant="outline" asChild className="border-aml-500 text-aml-700 hover:bg-aml-50">
              <Link to="/auth/login">Login</Link>
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <nav className="md:hidden py-4 border-t">
            <div className="flex flex-col space-y-4">
              <Link
                to="/dashboard"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/transactions"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Transactions
              </Link>
              <Link
                to="/kyc"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                KYC
              </Link>
              <Link
                to="/alerts"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Alerts
              </Link>
              <div className="flex flex-col space-y-2 pt-2 border-t">
                <Button variant="outline" asChild className="w-full border-aml-500 text-aml-700 hover:bg-aml-50">
                  <Link to="/auth/login">Login</Link>
                </Button>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Navbar;
