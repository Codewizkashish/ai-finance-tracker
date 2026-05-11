"use client";

import { ScrollReveal, TiltCard } from "./AnimationUtils";
import { motion } from "framer-motion";

export function Testimonials() {
  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Product Manager",
      company: "TechCorp",
      quote:
        "I used to spend hours manually categorizing expenses. Now our AI does it in seconds. It's been a game-changer for my budget tracking.",
      image: "SC",
      color: "from-teal-400 to-cyan-600",
    },
    {
      name: "Rajesh Patel",
      role: "Freelancer",
      company: "Self-employed",
      quote:
        "The recurring expense detection helped me spot subscriptions I forgot about. I cancelled three and saved ₹1,200 a month!",
      image: "RP",
      color: "from-blue-400 to-purple-600",
    },
    {
      name: "Priya Sharma",
      role: "Finance Analyst",
      company: "StartupXYZ",
      quote:
        "The six-month trends and AI insights make it so easy to understand my spending patterns. Highly recommended.",
      image: "PS",
      color: "from-purple-400 to-pink-600",
    },
  ];

  return (
    <section id="testimonials" className="py-24 px-5 lg:px-8 bg-gradient-to-b from-white via-stone-50 to-white">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal delay={0.1}>
          <h2 className="text-5xl md:text-6xl font-bold text-stone-950 text-center mb-24">
            Loved by Real Users
          </h2>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <ScrollReveal
              key={testimonial.name}
              delay={index * 0.15}
              direction={index % 2 === 0 ? "left" : "right"}
            >
              <TiltCard tilt={index === 1 ? 0 : index === 0 ? -3 : 3}>
                <motion.div
                  className="bg-white rounded-2xl border border-stone-200 p-6 shadow-lg hover:shadow-2xl transition-shadow h-full flex flex-col min-h-[300px]"
                  whileHover={{ y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.div
                    className="flex items-center gap-3 mb-4"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div
                      className={`w-14 h-14 bg-gradient-to-br ${testimonial.color} rounded-full flex items-center justify-center text-white font-bold shadow-lg`}
                    >
                      {testimonial.image}
                    </div>
                    <div>
                      <p className="font-bold text-stone-950">{testimonial.name}</p>
                      <p className="text-xs text-stone-500">{testimonial.role}</p>
                    </div>
                  </motion.div>

                  <p className="text-stone-700 italic mb-4 flex-1 leading-relaxed text-sm">
                    &quot;{testimonial.quote}&quot;
                  </p>

                  <motion.p
                    className="text-sm font-semibold text-teal-600"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    — {testimonial.company}
                  </motion.p>
                </motion.div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
