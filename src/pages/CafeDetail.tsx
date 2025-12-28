// @ts-nocheck
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Navbar } from "@/components/landing/Navbar";
import { SlotGrid } from "@/components/cafes/SlotGrid";
import { BookingModal } from "@/components/cafes/BookingModal";
import { MapPin, Clock, Phone, Star, Loader2 } from "lucide-react";
import { supabaseFrom } from "@/lib/supabase-helpers";

interface Cafe {
  id: string;
  name: string;
  address: string;
  image_url?: string;
  rating?: number;
  reviews_count?: number;
  hours?: string;
  contact?: string;
  description?: string;
}

const CafeDetail = () => {
  const { id } = useParams();
  const [selectedSlot, setSelectedSlot] = useState<any>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCafe();
  }, [id]);

  const fetchCafe = async () => {
    try {
      const { data, error } = await supabaseFrom("cafes")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setCafe(data);
    } catch (error) {
      console.error("Error fetching cafe:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-neon-cyan" />
      </div>
    );
  }

  if (!cafe) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-2xl text-muted-foreground">Café not found</p>
      </div>
    );
  }

  const handleSlotSelect = (slot: any) => {
    setSelectedSlot(slot);
    setIsBookingOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-background relative"
    >
      <div className="fixed inset-0 bg-gradient-to-br from-background via-background-elevated to-background pointer-events-none" />
      
      <Navbar />

      <main className="relative z-10 pt-24">
        {/* Hero Image */}
        <motion.section
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="relative h-[400px] overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background z-10" />
          <img
            src={cafe.image_url || "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80"}
            alt={cafe.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan/10 to-neon-magenta/10 mix-blend-overlay" />
        </motion.section>

        <div className="container mx-auto px-4 -mt-20 relative z-20">
          {/* Cafe Info Panel */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="glass-strong rounded-2xl p-8 mb-12 border-animated"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h1 className="text-4xl md:text-5xl font-display font-bold mb-4 text-gradient-neon">
                  {cafe.name}
                </h1>
                <div className="space-y-2 text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-neon-cyan" />
                    <span>{cafe.address}</span>
                  </div>
                  {cafe.hours && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-neon-cyan" />
                      <span>{cafe.hours}</span>
                    </div>
                  )}
                  {cafe.contact && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-5 w-5 text-neon-cyan" />
                      <span>{cafe.contact}</span>
                    </div>
                  )}
                </div>
              </div>

              {cafe.rating && (
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2 bg-gold/20 px-4 py-2 rounded-lg border border-gold/50">
                    <Star className="h-5 w-5 text-gold fill-gold" />
                    <span className="text-2xl font-bold text-gold">{cafe.rating}</span>
                  </div>
                  {cafe.reviews_count && (
                    <p className="text-sm text-muted-foreground">{cafe.reviews_count} reviews</p>
                  )}
                </div>
              )}
            </div>
          </motion.div>

          {/* Slot Grid Section */}
          <motion.section
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="pb-20"
          >
            <div className="mb-8">
              <h2 className="text-3xl font-display font-bold mb-2 text-gradient-neon">
                Available Gaming Stations
              </h2>
              <p className="text-muted-foreground">
                Real-time availability • Click any station to book
              </p>
            </div>

            <SlotGrid cafeId={cafe.id} onSlotSelect={handleSlotSelect} />
          </motion.section>
        </div>
      </main>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        slot={selectedSlot}
        cafe={cafe}
      />
    </motion.div>
  );
};

export default CafeDetail;
