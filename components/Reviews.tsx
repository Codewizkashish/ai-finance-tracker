"use client";

import { ScrollReveal } from "./AnimationUtils";
import { motion } from "framer-motion";

export function Reviews() {
  const reviews = [
    {
      platform: "ProductHunt",
      rating: 5,
      count: 847,
      highlight: "Best finance automation tool of 2025",
      color: "from-orange-400 to-red-600",
    },
    {
      platform: "G2",
      rating: 4.9,
      count: 312,
      highlight: "Easy to use, powerful insights",
      color: "from-green-400 to-emerald-600",
    },
    {
      platform: "Trustpilot",
      rating: 5,
      count: 256,
      highlight: "Changed how I manage my budget",
      color: "from-blue-400 to-cyan-600",
    },
  ];

  return (
    <section id="reviews" className="py-24 px-5 lg:px-8 bg-gradient-to-b from-white to-stone-50">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal delay={0.1}>
          <h2 className="text-5xl md:text-6xl font-bold text-stone-950 text-center mb-24">
            Trusted by Thousands
          </h2>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((review, index) => (
            <ScrollReveal key={review.platform} delay={index * 0.15}>
              <motion.div
                className={`bg-gradient-to-br ${review.color} rounded-2xl p-8 text-white shadow-lg hover:shadow-2xl transition-shadow text-center flex flex-col justify-between min-h-[320px]`}
                whileHover={{ scale: 1.05, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <motion.div
                  className="flex justify-center gap-1 mb-4"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  {Array.from({ length: Math.floor(review.rating) }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="text-3xl"
                      initial={{ scale: 0, rotate: -180 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.1 * i }}
                    >
                      ⭐
                    </motion.span>
                  ))}
                </motion.div>

                <p className="text-4xl font-bold mb-2">{review.rating}</p>

                <p className="text-sm font-semibold mb-4 opacity-90">
                  {review.count.toLocaleString()} reviews on {review.platform}
                </p>

                <motion.p
                  className="text-lg font-semibold italic"
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  "{review.highlight}"
                </motion.p>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
