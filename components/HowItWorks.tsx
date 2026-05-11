"use client";

import { ScrollReveal } from "./AnimationUtils";
import { motion } from "framer-motion";

export function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Add Expenses",
      description: "Log your spending in seconds with amount, merchant, and category.",
      gradient: "from-teal-400 to-cyan-600",
    },
    {
      number: "02",
      title: "AI Categorizes",
      description: "Google Gemini automatically classifies transactions into the right bucket.",
      gradient: "from-blue-400 to-purple-600",
    },
    {
      number: "03",
      title: "See Insights",
      description: "Track patterns, recurring payments, and six-month trends at a glance.",
      gradient: "from-purple-400 to-pink-600",
    },
    {
      number: "04",
      title: "Stay on Budget",
      description: "Set category limits and get alerts when you're approaching your target.",
      gradient: "from-pink-400 to-rose-600",
    },
  ];

  return (
    <section id="how-it-works" className="py-24 px-5 lg:px-8 bg-gradient-to-b from-white to-stone-50 overflow-hidden">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal delay={0.1}>
          <h2 className="text-5xl md:text-6xl font-bold text-stone-950 text-center mb-24">
            Four Simple Steps
          </h2>
        </ScrollReveal>

        <div className="space-y-16">
          {steps.map((step, index) => (
            <ScrollReveal
              key={step.number}
              delay={index * 0.15}
              direction={index % 2 === 0 ? "left" : "right"}
            >
              <motion.div
                className={`flex items-center gap-8 lg:gap-16 ${
                  index % 2 === 1 ? "lg:flex-row-reverse" : ""
                }`}
                whileHover={{ x: index % 2 === 0 ? 10 : -10 }}
                transition={{ duration: 0.3 }}
              >
                {/* Gradient Numbered Circle */}
                <div className="flex-shrink-0">
                  <div
                    className={`w-24 h-24 lg:w-32 lg:h-32 bg-gradient-to-br ${step.gradient} rounded-full flex items-center justify-center shadow-lg`}
                  >
                    <span className="text-4xl lg:text-5xl font-bold text-white">
                      {step.number}
                    </span>
                  </div>
                </div>

                {/* Text Content */}
                <div className="flex-1">
                  <h3 className="text-2xl lg:text-3xl font-bold text-stone-950 mb-4">
                    {step.title}
                  </h3>
                  <p className="text-lg text-stone-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
