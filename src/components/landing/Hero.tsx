import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Play, Sparkles } from "lucide-react";
import heroDashboard from "@/assets/hero-dashboard.png";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";

export const Hero = () => {
  const navigate = useNavigate();
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsSignedIn(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setIsSignedIn(!!session);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleBookSlot = () => {
    if (isSignedIn) {
      navigate('/cafes');
    } else {
      navigate('/auth');
    }
  };
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-32 pb-20 particle-field">
      {/* RTX Cinematic Background System */}
      <div className="absolute inset-0 bg-gradient-cinematic pointer-events-none" />
      
      {/* Ray-Traced Light Sources */}
      <div className="absolute top-[10%] left-[5%] w-[600px] h-[600px] bg-neon-green/15 rounded-full blur-[180px] animate-float" />
      <div className="absolute bottom-[15%] right-[10%] w-[700px] h-[700px] bg-rtx-purple/12 rounded-full blur-[160px] animate-float" style={{ animationDelay: "2s" }} />
      <div className="absolute top-[40%] left-[60%] w-[500px] h-[500px] bg-neon-cyan/10 rounded-full blur-[140px] animate-float" style={{ animationDelay: "4s" }} />
      <div className="absolute top-[70%] left-[20%] w-[400px] h-[400px] bg-gold/8 rounded-full blur-[120px] animate-float" style={{ animationDelay: "3s" }} />
      
      {/* RTX Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--neon-green)/0.03)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--neon-green)/0.03)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)]" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Text Content - Enhanced Typography & Spacing */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="text-center lg:text-left space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, type: "spring" }}
              className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full glass-rtx border border-neon-green/30 hover:border-neon-green/60 transition-all duration-500 group cursor-pointer hover:shadow-[0_0_30px_hsl(var(--neon-green)/0.2)]"
            >
              <div className="relative">
                <Sparkles className="h-4 w-4 text-neon-green group-hover:text-neon-green-glow transition-colors" />
                <div className="absolute inset-0 blur-lg bg-neon-green opacity-40 group-hover:opacity-80 transition-opacity" />
              </div>
              <span className="text-sm font-semibold tracking-wide text-foreground">
                RTX-Powered Gaming Café Platform
              </span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-6xl lg:text-8xl font-black mb-6 leading-[0.9] tracking-tighter"
            >
              Level Up Your{" "}
              <span className="relative inline-block">
                <span className="text-gradient-rtx">
                  Gaming Café
                </span>
                <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-rtx blur-sm opacity-80" />
              </span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="text-xl lg:text-2xl text-muted-foreground leading-relaxed max-w-xl mx-auto lg:mx-0 font-light"
            >
              Smart slot management, real-time bookings, and powerful analytics.
              <span className="text-foreground font-medium"> All in one holographic dashboard.</span>
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start"
            >
              <Button
                variant="neon-glow"
                size="lg"
                className="text-lg h-14 px-10 font-bold hover:scale-110 transition-all duration-300"
                onClick={handleBookSlot}
              >
                Book Slot
              </Button>
              
              <Button 
                variant="glass-premium" 
                size="lg"
                className="text-lg h-14 px-10 font-semibold group"
                onClick={() => navigate('/cafes')}
              >
                Explore Cafés
              </Button>
            </motion.div>

            {/* Stats - Gaming Style */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.7 }}
              className="grid grid-cols-3 gap-6 mt-16 pt-8 border-t border-border/50"
            >
              {[
                { value: "1.2K+", label: "Active Cafés", color: "neon-green" },
                { value: "250K+", label: "Monthly Sessions", color: "neon-cyan" },
                { value: "99.99%", label: "Uptime SLA", color: "gold" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 + i * 0.1, type: "spring" }}
                  whileHover={{ y: -5, scale: 1.05 }}
                  className="text-center lg:text-left group"
                >
                  <div className={`font-display text-4xl lg:text-5xl font-black mb-2 text-${stat.color} group-hover:text-${stat.color}-glow transition-colors`}>
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium tracking-wide uppercase">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Dashboard Image - 3D Floating Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotateY: -15, z: -100 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0, z: 0 }}
            transition={{ duration: 1.4, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative group perspective-1000"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* RTX Ray-Traced Glow System */}
            <div className="absolute -inset-12 bg-gradient-to-r from-neon-green/25 via-neon-cyan/20 to-rtx-purple/25 rounded-[3rem] blur-[120px] opacity-40 group-hover:opacity-90 transition-all duration-700 animate-pulse-glow" />
            <div className="absolute -inset-8 bg-gradient-to-br from-neon-green/15 to-rtx-purple/15 rounded-[2.5rem] blur-[80px] opacity-30 group-hover:opacity-70 transition-opacity duration-500" />
            
            {/* Main Dashboard Card - RTX Volumetric Glass */}
            <div className="relative glass-rtx rounded-[2rem] p-4 border-2 border-neon-green/25 group-hover:border-neon-green/70 transition-all duration-700 overflow-hidden shadow-volumetric">
              {/* RTX Animated Border Flow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                <div className="absolute inset-0 bg-gradient-rtx animate-[border-flow_3s_linear_infinite] blur-xl" />
              </div>
              
              {/* Image Container with RTX Reflections */}
              <div className="relative rounded-[1.5rem] overflow-hidden shadow-[0_0_60px_hsl(var(--neon-green)/0.15)] reflective-surface">
                <motion.img
                  src={heroDashboard}
                  alt="GameHub OS Dashboard - Premium Gaming Café Management"
                  className="w-full h-auto"
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
                
                {/* RTX Holographic Overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-neon-green/8 via-transparent to-rtx-purple/8 opacity-0 group-hover:opacity-100 transition-opacity duration-700 mix-blend-screen" />
                
                {/* Scanline Effect */}
                <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,hsl(var(--neon-green)/0.02)_50%)] bg-[length:100%_4px] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              {/* RTX Corner LED Accents */}
              <div className="absolute top-4 right-4 w-4 h-4 rounded-full bg-neon-green blur-sm animate-pulse shadow-[0_0_30px_hsl(var(--neon-green))]" />
              <div className="absolute top-4 left-4 w-3 h-3 rounded-full bg-neon-cyan blur-sm animate-pulse shadow-[0_0_25px_hsl(var(--neon-cyan))]" style={{ animationDelay: "0.5s" }} />
              <div className="absolute bottom-4 right-4 w-3 h-3 rounded-full bg-rtx-purple blur-sm animate-pulse shadow-[0_0_25px_hsl(var(--rtx-purple))]" style={{ animationDelay: "1s" }} />
              <div className="absolute bottom-4 left-4 w-4 h-4 rounded-full bg-gold blur-sm animate-pulse shadow-[0_0_30px_hsl(var(--gold))]" style={{ animationDelay: "1.5s" }} />
            </div>

            {/* Floating Stats Cards - Gaming HUD Style */}
            <motion.div
              initial={{ opacity: 0, x: -40, rotateY: -15 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              transition={{ duration: 1, delay: 1, type: "spring" }}
              whileHover={{ scale: 1.05, x: -5 }}
              className="absolute -left-10 top-[20%] glass-rtx rounded-2xl p-5 border border-neon-green/50 shadow-[0_0_40px_hsl(var(--neon-green)/0.3)] hidden lg:block backdrop-blur-2xl hover:border-neon-green transition-all hover:shadow-[0_0_60px_hsl(var(--neon-green)/0.4)]"
            >
              <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wider font-semibold">Live Sessions</div>
              <div className="font-display text-3xl font-black text-neon-green mb-1 glow-green">1,247</div>
              <div className="text-xs text-foreground font-medium flex items-center gap-1">
                <span className="text-neon-green">↑ 18%</span> vs yesterday
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40, rotateY: 15 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              transition={{ duration: 1, delay: 1.2, type: "spring" }}
              whileHover={{ scale: 1.05, x: 5 }}
              className="absolute -right-10 bottom-[25%] glass-rtx rounded-2xl p-5 border border-rtx-purple/50 shadow-[0_0_40px_hsl(var(--rtx-purple)/0.3)] hidden lg:block backdrop-blur-2xl hover:border-rtx-purple transition-all hover:shadow-[0_0_60px_hsl(var(--rtx-purple)/0.4)]"
            >
              <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wider font-semibold">Today's Revenue</div>
              <div className="font-display text-3xl font-black text-gradient-rtx mb-1">$4.8K</div>
              <div className="text-xs text-foreground font-medium flex items-center gap-1">
                <span className="text-rtx-purple">↑ 32%</span> this week
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.4, type: "spring" }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="absolute -bottom-6 left-1/2 -translate-x-1/2 glass-ultra rounded-xl px-6 py-3 border border-gold/50 shadow-[0_0_30px_hsl(var(--gold)/0.3)] hidden lg:block backdrop-blur-2xl hover:border-gold transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-gold animate-pulse shadow-[0_0_10px_hsl(var(--gold))]" />
                <span className="text-sm font-semibold text-gold">Real-Time Updates</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
