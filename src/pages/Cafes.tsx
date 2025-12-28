import { motion } from "framer-motion";
import { useState } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { CafeGrid } from "@/components/cafes/CafeGrid";
import { Search, MapPin, Gamepad2, Headset, Trophy, Clock, DollarSign } from "lucide-react";
import { Input } from "@/components/ui/input";

const filters = [
  { id: "location", label: "Location", icon: MapPin },
  { id: "games", label: "Games", icon: Gamepad2 },
  { id: "vr", label: "VR", icon: Headset },
  { id: "tournament", label: "Tournament Ready", icon: Trophy },
  { id: "availability", label: "Available Now", icon: Clock },
  { id: "price", label: "Price", icon: DollarSign },
];

const Cafes = () => {
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleFilter = (filterId: string) => {
    setActiveFilters(prev =>
      prev.includes(filterId)
        ? prev.filter(f => f !== filterId)
        : [...prev, filterId]
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-background relative"
    >
      {/* Background gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-background via-background-elevated to-background pointer-events-none" />
      
      <Navbar />

      <main className="relative z-10 container mx-auto px-4 pt-32 pb-20">
        {/* Hero Search Section */}
        <motion.section
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-12 text-center"
        >
          <h1 className="text-5xl md:text-6xl font-display font-bold mb-6 text-gradient-neon">
            Find Your Gaming Hub
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Discover premium gaming cafés near you
          </p>

          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neon-cyan" />
            <Input
              type="text"
              placeholder="Search cafés near you..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-14 text-lg glass-strong border-neon-cyan/20 focus:border-neon-cyan transition-colors"
            />
          </div>
        </motion.section>

        {/* Filter Bar */}
        <motion.section
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mb-12"
        >
          <div className="flex flex-wrap gap-3 justify-center">
            {filters.map((filter, index) => {
              const Icon = filter.icon;
              const isActive = activeFilters.includes(filter.id);
              
              return (
                <motion.button
                  key={filter.id}
                  onClick={() => toggleFilter(filter.id)}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.5 + index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`
                    px-6 py-3 rounded-lg font-medium transition-all duration-300
                    flex items-center gap-2
                    ${isActive
                      ? 'bg-neon-cyan/20 text-neon-cyan border-2 border-neon-cyan glow-cyan'
                      : 'glass border border-border/50 text-foreground hover:border-neon-cyan/50'
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  {filter.label}
                </motion.button>
              );
            })}
          </div>
        </motion.section>

        {/* Cafe Grid */}
        <motion.section
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <CafeGrid searchQuery={searchQuery} activeFilters={activeFilters} />
        </motion.section>
      </main>
    </motion.div>
  );
};

export default Cafes;
