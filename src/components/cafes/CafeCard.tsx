import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { MapPin, Star, Gamepad2, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

interface CafeCardProps {
  cafe: {
    id: string;
    name: string;
    image_url?: string;
    address: string;
    rating?: number;
    reviews_count?: number;
    hours?: string;
    description?: string;
  };
}

export const CafeCard = ({ cafe }: CafeCardProps) => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleViewCafe = () => {
    if (!isAuthenticated) {
      navigate("/auth");
    } else {
      navigate(`/cafes/${cafe.id}`);
    }
  };
  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className="glass rounded-xl overflow-hidden border border-border/50 hover:border-neon-cyan/50 transition-all duration-300 group"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-background-elevated">
        {cafe.image_url ? (
          <motion.img
            src={cafe.image_url}
            alt={cafe.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Gamepad2 className="h-20 w-20 text-neon-cyan/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60" />
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        <div>
          <h3 className="text-xl font-display font-bold mb-2 text-gradient-neon group-hover:scale-105 transition-transform origin-left">
            {cafe.name}
          </h3>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <MapPin className="h-4 w-4 text-neon-cyan" />
            <span className="line-clamp-1">{cafe.address}</span>
          </div>

          <div className="flex items-center justify-between">
            {cafe.rating && cafe.reviews_count ? (
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 text-gold fill-gold" />
                <span className="font-semibold text-gold">{cafe.rating}</span>
                <span className="text-sm text-muted-foreground">({cafe.reviews_count})</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="h-4 w-4" />
                <span>New café</span>
              </div>
            )}
            
            {cafe.hours && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                {cafe.hours}
              </div>
            )}
          </div>
        </div>

        <Button
          onClick={handleViewCafe}
          variant="neon-glow"
          className="w-full group-hover:shadow-[0_0_30px_hsl(var(--neon-cyan)/0.6)]"
        >
          <Gamepad2 className="h-4 w-4" />
          View Café
        </Button>
      </div>
    </motion.div>
  );
};
