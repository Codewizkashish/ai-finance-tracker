"use client";

import { ScrollReveal, FloatingElement } from "./AnimationUtils";
import { PhoneMockup } from "./PhoneMockup";
import { AnimatedChart } from "./AnimatedChart";
import { motion } from "framer-motion";

export function ProductShowcase() {
  return (
    <section className="py-24 px-5 lg:px-8 bg-gradient-to-b from-stone-50 via-white to-teal-50 overflow-hidden">
      <div className="mx-auto max-w-7xl">
        {/* Dashboard Analytics Section */}
        <div className="mb-32">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <ScrollReveal direction="left">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold text-stone-950 mb-6">
                  Real-Time Spending Analytics
                </h2>
                <p className="text-lg text-stone-600 mb-8 leading-relaxed">
                  Watch your six-month spending trends come alive. See exactly where your money goes
                  with beautiful, interactive charts powered by real-time data.
                </p>
                <ul className="space-y-4">
                  {[
                    "Six-month trend visualization",
                    "Category breakdown analysis",
                    "Month-over-month comparison",
                  ].map((item) => (
                    <motion.li
                      key={item}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5 }}
                      viewport={{ once: true }}
                      className="flex items-center gap-3 text-stone-700"
                    >
                      <span className="w-6 h-6 bg-teal-600 rounded-full flex items-center justify-center text-white text-sm">
                        ✓
                      </span>
                      {item}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right" delay={0.2}>
              <FloatingElement>
                <PhoneMockup className="transform -rotate-6">
                  <div className="p-6 h-full flex flex-col bg-gradient-to-b from-stone-50 to-white">
                    <div className="mb-4">
                      <p className="text-xs text-stone-500">May spending</p>
                      <p className="text-2xl font-bold text-stone-950">₹3,507</p>
                      <p className="text-xs text-teal-600">↓ ₹100 from April</p>
                    </div>
                    <AnimatedChart />
                  </div>
                </PhoneMockup>
              </FloatingElement>
            </ScrollReveal>
          </div>
        </div>

        {/* Recurring Expense Section */}
        <div>
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <ScrollReveal direction="right" delay={0.1}>
              <FloatingElement delay={0.5}>
                <PhoneMockup className="transform rotate-6">
                  <div className="p-6 h-full flex flex-col bg-gradient-to-b from-blue-50 to-white">
                    <div className="mb-6">
                      <p className="text-sm font-semibold text-stone-950 mb-4">
                        Recurring Spend
                      </p>
                      <div className="space-y-3">
                        {[
                          { name: "Spotify", amount: "₹399", count: "3x" },
                          { name: "Netflix", amount: "₹599", count: "2x" },
                          { name: "Gym", amount: "₹1,200", count: "4x" },
                        ].map((item) => (
                          <div
                            key={item.name}
                            className="flex justify-between items-center p-3 bg-stone-100 rounded-lg"
                          >
                            <span className="font-semibold text-sm text-stone-950">
                              {item.name}
                            </span>
                            <span className="text-xs bg-amber-100 text-amber-900 px-2 py-1 rounded">
                              {item.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </PhoneMockup>
              </FloatingElement>
            </ScrollReveal>

            <ScrollReveal direction="left" delay={0.2}>
              <div>
                <h2 className="text-4xl md:text-5xl font-bold text-stone-950 mb-6">
                  Spot Subscriptions You Forgot
                </h2>
                <p className="text-lg text-stone-600 mb-8 leading-relaxed">
                  Our AI detects recurring merchants and subscriptions automatically.
                  Find money leaks and cancel subscriptions you don't use anymore.
                </p>
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-amber-400 p-6 rounded-lg">
                  <p className="text-sm font-semibold text-amber-900 mb-2">
                    💡 Insight
                  </p>
                  <p className="text-amber-800">
                    Average user saves ₹2,400/month by cancelling forgotten subscriptions.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
