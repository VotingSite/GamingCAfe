// @ts-nocheck
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Loader2, Info } from "lucide-react";
import { supabaseFrom } from "@/lib/supabase-helpers";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface TimeSlotGridProps {
  slotId: string;
  selectedDate: Date;
  onTimeSlotsChange: (selectedSlots: string[]) => void;
  selectedSlots: string[];
}

interface Booking {
  start_time: string;
  end_time: string;
  booking_date: string;
}

export const TimeSlotGrid = ({ 
  slotId, 
  selectedDate, 
  onTimeSlotsChange,
  selectedSlots 
}: TimeSlotGridProps) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredSlot, setHoveredSlot] = useState<string | null>(null);

  // Generate hourly time slots from 9 AM to 11 PM
  const timeSlots = Array.from({ length: 14 }, (_, i) => {
    const hour = i + 9;
    return {
      value: `${hour.toString().padStart(2, '0')}:00:00`,
      display: `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`,
      hour24: hour
    };
  });

  useEffect(() => {
    fetchBookings();
    const cleanup = subscribeToBookings();
    return cleanup;
  }, [slotId, selectedDate]);

  const fetchBookings = async () => {
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const { data, error } = await supabaseFrom("bookings")
        .select("start_time, end_time, booking_date")
        .eq("slot_id", slotId)
        .eq("booking_date", dateStr)
        .eq("status", "confirmed");

      if (error) throw error;
      setBookings((data as any) || []);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToBookings = () => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const channel = supabase
      .channel(`bookings-${slotId}-${dateStr}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `slot_id=eq.${slotId}`
        },
        () => {
          fetchBookings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const isTimeSlotBooked = (timeSlot: string) => {
    return bookings.some(booking => {
      const bookingStart = booking.start_time;
      const bookingEnd = booking.end_time;
      return timeSlot >= bookingStart && timeSlot < bookingEnd;
    });
  };

  const isTimeSlotSelected = (timeSlot: string) => {
    return selectedSlots.includes(timeSlot);
  };

  const handleTimeSlotClick = (clickedTime: string) => {
    if (isTimeSlotBooked(clickedTime)) return;

    const isAlreadySelected = selectedSlots.includes(clickedTime);
    
    if (isAlreadySelected) {
      // Deselect the slot
      onTimeSlotsChange(selectedSlots.filter(slot => slot !== clickedTime));
    } else {
      // Select the slot
      onTimeSlotsChange([...selectedSlots, clickedTime].sort());
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-neon-cyan" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Selection Instructions */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-lg p-3 border border-neon-cyan/20 flex items-start gap-2"
      >
        <Info className="h-5 w-5 text-neon-cyan flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="text-foreground font-medium mb-1">
            Select Your Time Slots
          </p>
          <p className="text-muted-foreground text-xs">
            Click to select hours • Click again to deselect • Each slot = 1 hour
          </p>
        </div>
      </motion.div>

      {/* Time slots grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {timeSlots.map((slot, index) => {
          const isBooked = isTimeSlotBooked(slot.value);
          const isSelected = isTimeSlotSelected(slot.value);
          const isClickable = !isBooked;
          const isHovered = hoveredSlot === slot.value;

          return (
            <motion.button
              key={slot.value}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              whileHover={isClickable ? { scale: 1.05, y: -2 } : {}}
              whileTap={isClickable ? { scale: 0.95 } : {}}
              onClick={() => handleTimeSlotClick(slot.value)}
              onMouseEnter={() => setHoveredSlot(slot.value)}
              onMouseLeave={() => setHoveredSlot(null)}
              disabled={isBooked}
              className={cn(
                "relative p-4 rounded-xl font-medium text-sm transition-all duration-300 flex flex-col items-center gap-2 min-h-[100px]",
                isBooked && "bg-destructive/10 border-2 border-destructive/30 text-destructive cursor-not-allowed opacity-50",
                !isBooked && !isSelected && "bg-background/50 border-2 border-border/50 text-foreground hover:border-neon-cyan/50 hover:bg-neon-cyan/5 cursor-pointer",
                isSelected && "bg-gradient-to-br from-neon-cyan/20 to-neon-magenta/20 border-2 border-neon-cyan text-neon-cyan glow-cyan",
              )}
            >
              {/* Status Icon */}
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: isSelected ? [1, 1.2, 1] : 1 }}
                transition={{ duration: 0.3 }}
                className="text-3xl"
              >
                {isBooked ? '🔴' : isSelected ? '✅' : '⚪'}
              </motion.div>
              
              {/* Time */}
              <div className="flex flex-col items-center">
                <span className="font-bold text-lg">{slot.display.split(' ')[0]}</span>
                <span className="text-xs opacity-70">{slot.display.split(' ')[1]}</span>
              </div>

              {/* Selected badge */}
              {isSelected && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="absolute -top-2 -right-2 bg-neon-cyan text-background rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold"
                >
                  {selectedSlots.indexOf(slot.value) + 1}
                </motion.div>
              )}

              {/* Hover tooltip */}
              <AnimatePresence>
                {isHovered && isClickable && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-background border border-neon-cyan rounded-lg px-2 py-1 text-[10px] whitespace-nowrap shadow-lg z-10"
                  >
                    {isSelected ? 'Click to remove' : 'Click to select'}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Legend & Selected count */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-neon-cyan/20 border border-neon-cyan" />
            <span>Selected</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-background/50 border border-border" />
            <span>Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-destructive/20 border border-destructive" />
            <span>Booked</span>
          </div>
        </div>
        
        {selectedSlots.length > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="glass-strong rounded-full px-4 py-2 border border-neon-cyan/30"
          >
            <span className="text-sm font-semibold text-neon-cyan">
              {selectedSlots.length} hour{selectedSlots.length !== 1 ? 's' : ''} selected
            </span>
          </motion.div>
        )}
      </div>
    </div>
  );
};
