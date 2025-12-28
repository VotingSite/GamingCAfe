import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Alex Chen",
    role: "Owner, Cyber Arena",
    avatar: "AC",
    content: "GameHub OS transformed our operations. Bookings are seamless, and revenue tracking is crystal clear.",
    rating: 5,
  },
  {
    name: "Sarah Martinez",
    role: "Manager, Pixel Palace",
    avatar: "SM",
    content: "The best investment we made this year. Our customers love the smooth booking experience.",
    rating: 5,
  },
  {
    name: "James Wilson",
    role: "Founder, Elite Esports Lounge",
    avatar: "JW",
    content: "Scaled from 1 to 5 locations effortlessly. The multi-café management is unbeatable.",
    rating: 5,
  },
];

export const Testimonials = () => {
  return (
    <section className="py-32 relative overflow-hidden">
      {/* Layered Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background-elevated via-background to-background-elevated" />
      
      {/* RGB Glow Effects */}
      <div className="absolute top-[30%] left-[15%] w-[500px] h-[500px] bg-neon-magenta/15 rounded-full blur-[140px] animate-float" />
      <div className="absolute bottom-[20%] right-[10%] w-[600px] h-[600px] bg-neon-cyan/10 rounded-full blur-[150px] animate-float" style={{ animationDelay: "2s" }} />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <h2 className="font-display text-5xl lg:text-7xl font-black mb-6 tracking-tight">
            Trusted by{" "}
            <span className="text-gradient-rgb animate-[shimmer_3s_linear_infinite]">
              Gaming Pros
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto font-light">
            Real stories from café owners who leveled up with GameHub OS
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40, rotateX: -10 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.15, type: "spring" }}
              whileHover={{ y: -10, scale: 1.03 }}
              className="glass-ultra rounded-[2rem] p-8 border-2 border-border/50 hover:border-neon-cyan/60 transition-all duration-500 group relative overflow-hidden"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Holographic Overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/5 via-transparent to-neon-magenta/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              {/* Rating - Enhanced */}
              <div className="flex gap-1 mb-6 relative z-10">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.7 + i * 0.1, type: "spring" }}
                  >
                    <Star className="h-6 w-6 fill-gold text-gold drop-shadow-[0_0_8px_hsl(var(--gold))]" />
                  </motion.div>
                ))}
              </div>

              {/* Content - Enhanced Typography */}
              <p className="text-foreground text-lg mb-8 leading-relaxed font-light relative z-10">
                "{testimonial.content}"
              </p>

              {/* Author - Enhanced */}
              <div className="flex items-center gap-4 relative z-10">
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-br from-neon-cyan via-neon-magenta to-gold rounded-full blur-md opacity-70 group-hover:opacity-100 transition-opacity" />
                  <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-neon-cyan to-neon-magenta flex items-center justify-center font-display font-black text-lg text-background shadow-lg">
                    {testimonial.avatar}
                  </div>
                </div>
                <div>
                  <div className="font-bold text-foreground text-lg">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">
                    {testimonial.role}
                  </div>
                </div>
              </div>

              {/* Bottom Accent */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-neon-magenta to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
