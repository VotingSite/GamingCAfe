import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const tiers = [
  {
    name: "Starter",
    price: "49",
    description: "Perfect for small cafés",
    features: [
      "Up to 10 gaming stations",
      "Basic booking system",
      "Email support",
      "Monthly analytics",
    ],
    cta: "Start Trial",
    variant: "outline" as const,
  },
  {
    name: "Pro",
    price: "99",
    description: "Most popular for growing cafés",
    features: [
      "Unlimited gaming stations",
      "Advanced booking & pricing",
      "Priority support",
      "Real-time analytics",
      "Custom branding",
      "API access",
    ],
    cta: "Start Trial",
    variant: "neon-glow" as const,
    popular: true,
  },
  {
    name: "Elite",
    price: "199",
    description: "For large café chains",
    features: [
      "Everything in Pro",
      "Multi-location management",
      "Dedicated account manager",
      "Custom integrations",
      "White-label solution",
      "SLA guarantee",
    ],
    cta: "Book Demo",
    variant: "premium" as const,
  },
];

export const Pricing = () => {
  return (
    <section className="py-32 relative overflow-hidden">
      {/* Layered Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background-elevated to-background" />
      
      {/* RGB Orbs */}
      <div className="absolute top-[20%] left-[5%] w-[600px] h-[600px] bg-neon-cyan/10 rounded-full blur-[150px]" />
      <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-neon-magenta/10 rounded-full blur-[140px]" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <h2 className="font-display text-5xl lg:text-7xl font-black mb-6 tracking-tight">
            Power Up with{" "}
            <span className="text-gradient-rgb animate-[shimmer_3s_linear_infinite]">
              Pro Plans
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto font-light">
            Choose your level. Scale your gaming empire.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {tiers.map((tier, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50, rotateX: -15 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.15, type: "spring" }}
              whileHover={{ y: -12, scale: 1.02 }}
              className="relative group"
              style={{ transformStyle: "preserve-3d" }}
            >
              {tier.popular && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.5 + index * 0.15 }}
                  className="absolute -top-5 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full bg-gradient-to-r from-neon-cyan via-neon-magenta to-neon-cyan text-xs font-black tracking-wider shadow-[0_0_30px_hsl(var(--neon-cyan)/0.6)] bg-[length:200%_100%] animate-[border-flow_3s_linear_infinite]"
                >
                  ⚡ MOST POPULAR
                </motion.div>
              )}

              <div
                className={`glass-ultra rounded-[2rem] p-10 h-full relative overflow-hidden ${
                  tier.popular
                    ? "border-2 border-neon-cyan shadow-[0_0_60px_hsl(var(--neon-cyan)/0.4)] hover:shadow-[0_0_80px_hsl(var(--neon-cyan)/0.6)]"
                    : "border-2 border-border/50 hover:border-neon-cyan/60"
                } transition-all duration-500`}
              >
                {/* Holographic Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/5 via-transparent to-neon-magenta/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                {/* Header - Enhanced */}
                <div className="mb-8 relative z-10">
                  <h3 className="font-display text-3xl font-black mb-3 tracking-tight group-hover:text-gradient-neon transition-all">
                    {tier.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6 font-medium">
                    {tier.description}
                  </p>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-6xl font-black text-gradient-rgb animate-[shimmer_3s_linear_infinite]">
                      ${tier.price}
                    </span>
                    <span className="text-muted-foreground text-lg font-semibold">/mo</span>
                  </div>
                </div>

                {/* Features - Enhanced */}
                <ul className="space-y-4 mb-10 relative z-10">
                  {tier.features.map((feature, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + i * 0.1 }}
                      className="flex items-start gap-3 group/item"
                    >
                      <div className="relative">
                        <Check className="h-5 w-5 text-neon-cyan flex-shrink-0 mt-0.5 group-hover/item:text-neon-cyan-glow transition-colors" />
                        <div className="absolute inset-0 blur-md bg-neon-cyan opacity-0 group-hover/item:opacity-50 transition-opacity" />
                      </div>
                      <span className="text-sm text-foreground font-medium leading-relaxed">{feature}</span>
                    </motion.li>
                  ))}
                </ul>

                {/* CTA - Enhanced */}
                <Button
                  variant={tier.variant}
                  size="lg"
                  className="w-full font-black text-base h-14 relative z-10 hover:scale-105 transition-all"
                >
                  {tier.cta}
                </Button>

                {/* Bottom Accent */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
