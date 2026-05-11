"use client";

import { useState } from "react";
import { ScrollReveal } from "./AnimationUtils";
import { motion, AnimatePresence } from "framer-motion";

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  const faqs = [
    {
      question: "Is my data safe?",
      answer:
        "Yes. We use MongoDB Atlas with enterprise-grade encryption, secure authentication, and strict data privacy policies. All data is encrypted in transit and at rest.",
    },
    {
      question: "Can I import my bank statements?",
      answer:
        "Absolutely. You can upload CSV files with your transactions. We support the standard format: amount, description, merchant, spentAt, note. Our AI will auto-categorize each one.",
    },
    {
      question: "How does the AI categorization work?",
      answer:
        "We use Google Gemini to analyze your transaction description and merchant name, then classify it into one of 8 categories. If Gemini is unavailable, we fall back to keyword matching.",
    },
    {
      question: "Can I set different budgets per category?",
      answer:
        "Yes. You can set monthly budget limits for Food, Travel, Shopping, Bills, Health, Education, and Entertainment. The dashboard shows real-time tracking against each budget.",
    },
    {
      question: "Is there a free plan?",
      answer:
        "We offer a free tier with unlimited expense tracking, AI categorization, and basic insights. Premium plans unlock advanced analytics and priority support.",
    },
    {
      question: "Can I export my data?",
      answer:
        "Yes. You can export your entire transaction history as CSV at any time. Your data is always yours.",
    },
  ];

  return (
    <section id="faq" className="py-24 px-5 lg:px-8 bg-gradient-to-b from-stone-50 to-white">
      <div className="mx-auto max-w-3xl">
        <ScrollReveal delay={0.1}>
          <h2 className="text-5xl md:text-6xl font-bold text-stone-950 text-center mb-24">
            Frequently Asked Questions
          </h2>
        </ScrollReveal>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <ScrollReveal key={index} delay={index * 0.08}>
              <motion.div
                className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                layout
              >
                <motion.button
                  onClick={() => setOpen(open === index ? null : index)}
                  className="w-full px-6 py-5 text-left font-semibold text-stone-950 hover:bg-stone-50 transition flex justify-between items-center"
                  layout
                >
                  {faq.question}
                  <motion.span
                    animate={{ rotate: open === index ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-2xl flex-shrink-0"
                  >
                    ▼
                  </motion.span>
                </motion.button>

                <AnimatePresence>
                  {open === index && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 text-stone-700 leading-relaxed">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
