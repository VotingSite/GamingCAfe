// @ts-nocheck
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Monitor, Headset, Cpu, HardDrive, Loader2 } from "lucide-react";
import { supabaseFrom } from "@/lib/supabase-helpers";

interface SlotGridProps {
  cafeId: string;
  onSlotSelect: (slot: any) => void;
}

interface Slot {
  id: string;
  name: string;
  type: string;
  status: string;
  hourly_rate: number;
  specs: any;
}

export const SlotGrid = ({ cafeId, onSlotSelect }: SlotGridProps) => {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSlots();
  }, [cafeId]);

  const fetchSlots = async () => {
    try {
      const { data, error } = await supabaseFrom("slots")
        .select("*")
        .eq("cafe_id", cafeId);

      if (error) throw error;
      setSlots(data || []);
    } catch (error) {
      console.error("Error fetching slots:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'available':
        return {
          border: 'border-neon-cyan',
          bg: 'bg-neon-cyan/10',
          glow: 'glow-cyan',
          text: 'text-neon-cyan',
          animation: 'animate-glow-pulse'
        };
      case 'booked':
        return {
          border: 'border-destructive/50',
          bg: 'bg-destructive/5',
          glow: '',
          text: 'text-destructive',
          animation: ''
        };
      case 'reserved':
        return {
          border: 'border-neon-magenta',
          bg: 'bg-neon-magenta/10',
          glow: 'glow-magenta',
          text: 'text-neon-magenta',
          animation: 'animate-pulse'
        };
      case 'maintenance':
        return {
          border: 'border-orange-500/50',
          bg: 'bg-orange-500/5',
          glow: '',
          text: 'text-orange-500',
          animation: ''
        };
      default:
        return {
          border: 'border-border',
          bg: 'bg-muted',
          glow: '',
          text: 'text-muted-foreground',
          animation: ''
        };
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-12 w-12 animate-spin text-neon-cyan" />
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-xl text-muted-foreground mb-4">No gaming stations found.</p>
        <p className="text-sm text-muted-foreground">Check back later for availability!</p>
      </div>
    );
  }

  // Filter out maintenance slots - they shouldn't be shown to users
  const availableSlots = slots.filter(s => s.status !== 'maintenance');

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {availableSlots.map((slot, index) => {
        const styles = getStatusStyles(slot.status);
        const isClickable = slot.status === 'available';

        return (
          <motion.div
            key={slot.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            whileHover={isClickable ? { scale: 1.05, y: -4 } : {}}
            onClick={() => isClickable && onSlotSelect(slot)}
            className={`
              glass-strong rounded-xl p-5 border-2 transition-all duration-300
              ${styles.border} ${styles.bg} ${styles.glow} ${styles.animation}
              ${isClickable ? 'cursor-pointer hover:shadow-lg' : 'cursor-not-allowed opacity-60'}
            `}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className={`text-lg font-display font-bold ${styles.text}`}>
                  {slot.name}
                </h3>
                <p className="text-sm text-muted-foreground capitalize">
                  {slot.type}
                </p>
              </div>
              
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${styles.bg} ${styles.text} border ${styles.border}`}>
                {slot.status}
              </div>
            </div>

            {/* Specs */}
            {slot.specs && (
              <div className="space-y-2 mb-4">
                {slot.specs.monitor && (
                  <div className="flex items-center gap-2 text-sm">
                    <Monitor className="h-4 w-4 text-neon-cyan" />
                    <span className="text-muted-foreground">{slot.specs.monitor}</span>
                  </div>
                )}
                {slot.specs.cpu && (
                  <div className="flex items-center gap-2 text-sm">
                    <Cpu className="h-4 w-4 text-neon-cyan" />
                    <span className="text-muted-foreground">{slot.specs.cpu}</span>
                  </div>
                )}
                {slot.specs.gpu && (
                  <div className="flex items-center gap-2 text-sm">
                    <HardDrive className="h-4 w-4 text-neon-cyan" />
                    <span className="text-muted-foreground">{slot.specs.gpu}</span>
                  </div>
                )}
                {slot.specs.vr && (
                  <div className="flex items-center gap-2 text-sm">
                    <Headset className="h-4 w-4 text-neon-magenta" />
                    <span className="text-neon-magenta font-medium">VR Ready</span>
                  </div>
                )}
              </div>
            )}

            {/* Price */}
            <div className="pt-3 border-t border-border/50">
              <div className="flex items-baseline gap-1">
                <span className={`text-2xl font-bold ${styles.text}`}>
                  ${slot.hourly_rate}
                </span>
                <span className="text-sm text-muted-foreground">/hour</span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
