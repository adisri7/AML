
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const testimonials = [
  {
    quote:
      "AMLShield has transformed our compliance operations. The AI detection system has significantly reduced false positives while improving our ability to identify truly suspicious activities.",
    author: "Sarah Johnson",
    position: "Compliance Officer",
    company: "Global Financial Services",
    rating: 5,
  },
  {
    quote:
      "Implementation was seamless, and the customer support has been exceptional. Our regulatory reporting is now faster, more accurate, and requires less manual intervention.",
    author: "Michael Chen",
    position: "Chief Risk Officer",
    company: "Pacific Banking Group",
    rating: 5,
  },
  {
    quote:
      "The KYC verification tools have streamlined our onboarding process while ensuring we maintain the highest compliance standards. Our customers appreciate the smooth experience.",
    author: "Rachel Thompson",
    position: "Head of Operations",
    company: "Atlantic Credit Union",
    rating: 5,
  },
  {
    quote:
      "We've seen a 65% reduction in compliance-related costs since implementing AMLShield, plus our team can now focus on investigating real threats rather than chasing false alerts.",
    author: "David Rodriguez",
    position: "Director of Compliance",
    company: "Meridian Financial",
    rating: 5,
  },
];

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  return (
    <section id="testimonials" className="section-padding bg-gradient-to-b from-white to-blue-50">
      <div className="container mx-auto container-padding">
        <div className="text-center mb-16">
          <h2 className="section-title">What Our Clients Say</h2>
          <p className="section-subtitle max-w-2xl mx-auto">
            Trusted by financial institutions of all sizes across the globe
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          <Card className="p-10 border-none shadow-xl bg-white">
            <div className="flex mb-6">
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <Star
                    key={i}
                    size={20}
                    className="text-yellow-400 fill-yellow-400"
                  />
                ))}
            </div>
            
            <blockquote className="mb-8 text-xl italic text-gray-800">
              "{testimonials[activeIndex].quote}"
            </blockquote>
            
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-aml-900">
                  {testimonials[activeIndex].author}
                </div>
                <div className="text-sm text-gray-600">
                  {testimonials[activeIndex].position}, {testimonials[activeIndex].company}
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handlePrev}
                  className="rounded-full"
                >
                  <ArrowLeft size={18} />
                </Button>
                <Button
                  variant="outline" 
                  size="icon"
                  onClick={handleNext}
                  className="rounded-full"
                >
                  <ArrowRight size={18} />
                </Button>
              </div>
            </div>
          </Card>
          
          <div className="mt-6 flex justify-center space-x-2">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === activeIndex ? "bg-aml-600" : "bg-gray-300"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
