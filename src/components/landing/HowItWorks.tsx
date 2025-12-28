import { motion } from "framer-motion";
import { Upload, Settings, TrendingUp } from "lucide-react";

const steps = [
  {
    icon: Upload,
    title: "Onboard",
    description: "Add your café, photos, and slots in minutes.",
    color: "neon-cyan",
  },
  {
    icon: Settings,
    title: "Manage Smartly",
    description: "Handle bookings, pricing, and analytics from one hub.",
    color: "neon-magenta",
  },
  {
    icon: TrendingUp,
    title: "Grow Fast",
    description: "Get discovered by gamers nearby.",
    color: "gold",
  },
];

export const HowItWorks = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-background to-background-elevated" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-display text-4xl lg:text-5xl font-bold mb-4">
            How It <span className="text-gradient-neon">Works</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Three simple steps to transform your gaming café management
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                whileHover={{ y: -12, scale: 1.03 }}
                className="relative group"
              >
                {/* Card with Premium Glass Effect */}
                <div className="glass-ultra rounded-3xl p-10 h-full border border-border/60 hover:border-neon-cyan/70 transition-all duration-500 relative overflow-hidden">
                  {/* Animated Background Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/10 via-neon-magenta/10 to-gold/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  
                  {/* Step Number - Floating 3D Badge */}
                  <div className="absolute -top-6 -left-6 w-16 h-16 rounded-2xl glass-strong border-2 border-neon-cyan/80 flex items-center justify-center font-display font-black text-2xl text-neon-cyan group-hover:text-neon-cyan-glow group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-[0_0_30px_hsl(var(--neon-cyan)/0.3)]">
                    {index + 1}
                  </div>

                  {/* Icon with Enhanced 3D Effect */}
                  <div className="mb-8 relative z-10">
                    <div className="relative inline-block">
                      <div className="w-20 h-20 rounded-3xl glass-strong flex items-center justify-center group-hover:scale-125 group-hover:rotate-6 transition-all duration-500 border-2 border-neon-cyan/40 group-hover:border-neon-cyan/80">
                        <Icon className="h-10 w-10 text-neon-cyan group-hover:text-neon-cyan-glow transition-colors duration-300" />
                      </div>
                      {/* Multi-Layer Glow */}
                      <div className="absolute inset-0 blur-3xl bg-neon-cyan/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl animate-pulse" />
                      <div className="absolute inset-0 blur-xl bg-neon-magenta/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-3xl" />
                    </div>
                  </div>

                  {/* Content with Enhanced Typography */}
                  <div className="relative z-10">
                    <h3 className="font-display text-3xl font-black mb-4 group-hover:text-gradient-neon transition-all duration-300 tracking-tight">
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground text-base leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Holographic Bottom Accent */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-neon-cyan via-50% via-neon-magenta to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  {/* Corner Glow Effects */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-neon-cyan/10 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-neon-magenta/10 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </div>

                {/* Connecting Line - Animated RGB Flow */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-neon-cyan via-neon-magenta to-gold opacity-40 group-hover:opacity-100 transition-opacity duration-500">
                    <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan to-neon-magenta blur-sm animate-pulse" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
