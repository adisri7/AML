
import { 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  FileCheck 
} from "lucide-react";

const steps = [
  {
    icon: <Search className="h-8 w-8 text-white" />,
    title: "Data Collection & Analysis",
    description:
      "Our system continuously collects and analyzes transaction data across multiple channels to establish behavioral patterns.",
    iconBg: "bg-aml-500"
  },
  {
    icon: <ShieldCheck className="h-8 w-8 text-white" />,
    title: "Risk Assessment",
    description:
      "Advanced algorithms evaluate customer and transaction risk based on multiple factors, creating comprehensive risk profiles.",
    iconBg: "bg-aml-600"
  },
  {
    icon: <AlertTriangle className="h-8 w-8 text-white" />,
    title: "Alert Generation",
    description:
      "When suspicious activities are detected, the system generates smart alerts prioritized by risk severity.",
    iconBg: "bg-aml-700"
  },
  {
    icon: <FileCheck className="h-8 w-8 text-white" />,
    title: "Case Management & Reporting",
    description:
      "Streamlined investigation workflows and automated regulatory reporting ensure thorough documentation and compliance.",
    iconBg: "bg-aml-800"
  }
];

const ProcessSection = () => {
  return (
    <section id="how-it-works" className="section-padding bg-white">
      <div className="container mx-auto container-padding">
        <div className="text-center mb-16">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Our comprehensive approach to AML compliance combines advanced technology with regulatory expertise
          </p>
        </div>

        <div className="relative">
          {/* Connection line */}
          <div className="hidden lg:block absolute left-1/2 top-16 bottom-16 w-1 bg-aml-100 -translate-x-1/2"></div>

          <div className="space-y-16 lg:space-y-40 relative">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`flex flex-col ${
                  index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                } items-center gap-8 lg:gap-16`}
              >
                <div className="lg:w-1/2 space-y-4">
                  <h3 className="text-2xl font-bold text-aml-900">{step.title}</h3>
                  <p className="text-gray-600 max-w-lg">{step.description}</p>
                </div>

                <div className="lg:w-1/2 flex justify-center">
                  <div className={`${step.iconBg} w-16 h-16 rounded-full flex items-center justify-center shadow-lg z-10`}>
                    {step.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
