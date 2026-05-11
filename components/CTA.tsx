"use client";

import Link from "next/link";
import { ScrollReveal } from "./AnimationUtils";
import { motion } from "framer-motion";

export function CTA() {
  return (
    <section className="py-24 px-5 lg:px-8 bg-gradient-to-r from-teal-600 via-cyan-600 to-teal-600 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
      </div>

      <div className="mx-auto max-w-4xl text-center relative z-10">
        <ScrollReveal delay={0.1} direction="up">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Ready to Take Control?
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={0.2} direction="up">
          <p className="text-xl text-teal-50 mb-12 max-w-2xl mx-auto">
            Join thousands of users tracking their finances smarter with AI. Start free today—no credit card required.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.3} direction="up">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/sign-up"
              className="inline-block px-10 py-5 bg-white text-teal-700 font-bold rounded-lg hover:shadow-2xl transition-shadow text-lg"
            >
              Get Started Free
            </Link>
          </motion.div>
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
