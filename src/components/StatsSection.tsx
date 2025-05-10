
import { Card } from "@/components/ui/card";

const stats = [
  {
    value: "99.8%",
    label: "Detection Rate",
    description: "Suspicious activity detection accuracy"
  },
  {
    value: "60%",
    label: "Time Saved",
    description: "Reduction in compliance processing time"
  },
  {
    value: "85%",
    label: "False Positive Reduction",
    description: "Compared to traditional rule-based systems"
  },
  {
    value: "500+",
    label: "Institutions",
    description: "Financial organizations relying on our platform"
  }
];

const StatsSection = () => {
  return (
    <section className="section-padding bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto container-padding">
        <div className="text-center mb-12">
          <h2 className="section-title">Proven Results</h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Our AML solution delivers measurable impact for financial institutions worldwide
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card 
              key={index} 
              className="p-6 border-none shadow-lg hover:shadow-xl transition-shadow text-center bg-white"
            >
              <p className="text-4xl md:text-5xl font-bold text-aml-600 mb-2">{stat.value}</p>
              <h3 className="text-lg font-semibold text-aml-900 mb-1">{stat.label}</h3>
              <p className="text-sm text-gray-600">{stat.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
