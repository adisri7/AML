
import { 
  Shield, 
  LineChart, 
  Users, 
  AlertCircle, 
  Database, 
  FileText 
} from "lucide-react";

const features = [
  {
    icon: <Shield className="h-10 w-10 text-aml-600" />,
    title: "Real-time Monitoring",
    description:
      "Continuously monitor transactions and customer activity with our advanced AI system that identifies suspicious patterns in real-time.",
  },
  {
    icon: <LineChart className="h-10 w-10 text-aml-600" />,
    title: "Risk Assessment",
    description:
      "Automatically categorize customers based on risk profiles and adapt your compliance approach accordingly.",
  },
  {
    icon: <Users className="h-10 w-10 text-aml-600" />,
    title: "KYC Verification",
    description:
      "Streamline customer onboarding with automated identity verification that ensures compliance with global KYC regulations.",
  },
  {
    icon: <AlertCircle className="h-10 w-10 text-aml-600" />,
    title: "Alert Management",
    description:
      "Prioritize and manage alerts efficiently with our intuitive dashboard that reduces false positives.",
  },
  {
    icon: <Database className="h-10 w-10 text-aml-600" />,
    title: "Sanctions Screening",
    description:
      "Screen against global sanctions lists, PEP databases, and adverse media to identify high-risk individuals.",
  },
  {
    icon: <FileText className="h-10 w-10 text-aml-600" />,
    title: "Regulatory Reporting",
    description:
      "Generate and submit regulatory reports with ease, ensuring compliance with FinCEN, FATF, and other global standards.",
  },
];

const Features = () => {
  return (
    <section id="features" className="section-padding bg-white">
      <div className="container mx-auto container-padding">
        <h2 className="section-title">Comprehensive AML Solutions</h2>
        <p className="section-subtitle max-w-3xl mx-auto">
          Our platform combines advanced technologies with regulatory expertise to deliver a complete AML compliance solution.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 rounded-xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow group"
            >
              <div className="p-3 rounded-lg bg-aml-50 inline-flex mb-4 group-hover:bg-aml-100 transition-colors">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold mb-2 text-aml-900">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
