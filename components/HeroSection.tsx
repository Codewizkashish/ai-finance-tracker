"use client";

import Link from "next/link";
import { ScrollReveal, FloatingElement } from "./AnimationUtils";
import { motion } from "framer-motion";

export function HeroSection() {
  return (
    <section className="pt-40 pb-32 px-5 lg:px-8 bg-gradient-to-b from-teal-50 via-cyan-50 to-white relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-20 -left-40 w-80 h-80 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-40 -right-40 w-80 h-80 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

      <div className="mx-auto max-w-5xl text-center relative z-10">
        <ScrollReveal delay={0.1}>
          <motion.h1
            className="text-6xl md:text-7xl lg:text-8xl font-bold text-stone-950 leading-tight mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Your Money,{" "}
            <span className="bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
              Perfectly Tracked
            </span>
          </motion.h1>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <p className="text-xl md:text-2xl text-stone-600 max-w-3xl mx-auto mb-12 leading-relaxed">
            AI-powered expense tracking that learns your spending patterns. Get instant
            categorization, recurring payment detection, and budgeting insights—all in one beautiful dashboard.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.3}>
          <div className="flex gap-4 justify-center flex-wrap mb-16">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/sign-up"
                className="px-8 py-4 bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-semibold rounded-lg hover:shadow-lg transition-shadow"
              >
                Start Free Today
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="#how-it-works"
                className="px-8 py-4 border-2 border-teal-600 text-teal-600 font-semibold rounded-lg hover:bg-teal-50 transition-colors"
              >
                See How It Works
              </Link>
            </motion.div>
          </div>
        </ScrollReveal>

        {/* Hero Image - Tilted */}
        <ScrollReveal delay={0.4} direction="up">
          <FloatingElement>
            <motion.div
              className="transform -rotate-2 rounded-2xl shadow-2xl overflow-hidden"
              whileHover={{ rotateZ: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="bg-gradient-to-b from-stone-100 to-stone-200 p-8 rounded-2xl">
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-teal-100 rounded-lg p-4 text-center">
                    <p className="text-xs text-stone-600">Total</p>
                    <p className="text-2xl font-bold text-teal-700">₹45.2K</p>
                  </div>
                  <div className="bg-blue-100 rounded-lg p-4 text-center">
                    <p className="text-xs text-stone-600">This Month</p>
                    <p className="text-2xl font-bold text-blue-700">₹3.5K</p>
                  </div>
                  <div className="bg-purple-100 rounded-lg p-4 text-center">
                    <p className="text-xs text-stone-600">Savings</p>
                    <p className="text-2xl font-bold text-purple-700">₹8.1K</p>
                  </div>
                </div>
                <div className="bg-stone-50 rounded-lg p-6 h-64 overflow-hidden border border-stone-300 shadow-sm hover:shadow-md transition-shadow">
                  <div className="space-y-2 h-full flex flex-col">
                    {/* Sample Transactions */}
                    <div className="text-xs text-stone-500 font-semibold mb-1">Recent Transactions</div>
                    {[
                      { name: "Starbucks Coffee", amount: "-₹450", color: "bg-amber-50" },
                      { name: "Grocery Mart", amount: "-₹1,200", color: "bg-green-50" },
                      { name: "Netflix Subscription", amount: "-₹199", color: "bg-red-50" },
                    ].map((tx, idx) => (
                      <motion.div
                        key={tx.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * idx, duration: 0.3 }}
                        className={`${tx.color} rounded-lg px-3 py-2 flex justify-between items-center text-sm`}
                      >
                        <span className="text-stone-700 font-medium">{tx.name}</span>
                        <span className="text-red-600 font-semibold">{tx.amount}</span>
                      </motion.div>
                    ))}
                    <div className="flex-1"></div>
                    <motion.div
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-xs text-teal-600 font-semibold text-center"
                    >
                       Live dashboard preview
                    </motion.div>
                  </div>
                </div>
              </div>
            </motion.div>
          </FloatingElement>
        </ScrollReveal>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </section>
  );
}
