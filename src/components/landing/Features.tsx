import { motion } from "framer-motion";
import {
  Clock,
  DollarSign,
  CreditCard,
  BarChart3,
  Users,
  Shield,
} from "lucide-react";

const features = [
  {
    icon: Clock,
    title: "Real-Time Slots",
    description: "Live availability updates and instant booking confirmations.",
  },
  {
    icon: DollarSign,
    title: "Dynamic Pricing",
    description: "Optimize revenue with smart pricing based on demand.",
  },
  {
    icon: CreditCard,
    title: "Stripe Payouts",
    description: "Fast, secure payments directly to your account.",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Track performance with detailed reports and insights.",
  },
  {
    icon: Users,
    title: "Customer Management",
    description: "Build loyalty with profiles, history, and rewards.",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description: "Bank-grade encryption and data protection.",
  },
];

export const Features = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-background" />
      
      {/* Decorative Elements */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-neon-cyan/10 rounded-full blur-[100px]" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-neon-magenta/10 rounded-full blur-[100px]" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl lg:text-5xl font-bold mb-4">
            Everything You <span className="text-gradient-neon">Need</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Powerful features designed for modern gaming cafés
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.03 }}
                className="group relative"
              >
                <div className="glass-strong rounded-2xl p-8 h-full border border-border/50 hover:border-neon-cyan/60 transition-all duration-500 relative overflow-hidden">
                  {/* Hover Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/5 to-neon-magenta/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  {/* Icon with 3D Effect */}
                  <div className="mb-6 relative z-10">
                    <div className="relative inline-block">
                      <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center group-hover:scale-110 transition-all duration-500 border border-neon-cyan/30 group-hover:border-neon-cyan/60">
                        <Icon className="h-8 w-8 text-neon-cyan group-hover:text-neon-cyan-glow transition-colors duration-300" />
                      </div>
                      {/* Glow Effect */}
                      <div className="absolute inset-0 blur-2xl bg-neon-cyan/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="relative z-10">
                    <h3 className="font-display text-xl font-bold mb-3 group-hover:text-neon-cyan transition-colors duration-300">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  {/* Bottom Accent Line */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
