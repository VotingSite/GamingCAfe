import { motion } from "framer-motion";
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { TimeSlotGrid } from "./TimeSlotGrid";
import { format } from "date-fns";
import { Clock } from "lucide-react";

interface DateTimePickerProps {
  slot: any;
  cafe: any;
  onConfirm: (data: any) => void;
}

export const DateTimePicker = ({ slot, cafe, onConfirm }: DateTimePickerProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);

  const handleTimeSlotsChange = (slots: string[]) => {
    setSelectedSlots(slots);
  };

  const calculateDuration = () => {
    return selectedSlots.length;
  };

  const duration = calculateDuration();
  const bookingCharge = 10;
  const slotCharges = duration * slot.hourly_rate;
  const totalAmount = slotCharges + bookingCharge;

  const handleConfirm = () => {
    if (selectedSlots.length === 0) return;
    
    // Calculate start and end time from selected slots
    const sortedSlots = [...selectedSlots].sort();
    const startTime = sortedSlots[0];
    const lastSlotHour = parseInt(sortedSlots[sortedSlots.length - 1].split(':')[0]);
    const endTime = `${(lastSlotHour + 1).toString().padStart(2, '0')}:00:00`;
    
    onConfirm({
      date: selectedDate,
      startTime,
      endTime,
      duration,
      bookingCharge,
      slotCharges,
      totalAmount,
      selectedSlots
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div>
        <h3 className="text-2xl font-display font-bold text-gradient-neon mb-2">
          Select Date & Time
        </h3>
        <p className="text-muted-foreground">
          Choose your gaming session at {cafe.name}
        </p>
      </div>

      {/* Slot Info */}
      <div className="glass rounded-xl p-4 border border-neon-cyan/30">
        <h4 className="font-semibold text-neon-cyan mb-2">{slot.name}</h4>
        <p className="text-sm text-muted-foreground capitalize">{slot.type}</p>
        <p className="text-lg font-bold text-foreground mt-2">₹{slot.hourly_rate}/hour</p>
      </div>

      {/* Date Picker */}
      <div>
        <label className="block text-sm font-medium mb-2">Select Date</label>
        <div className="flex justify-center">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
            className="rounded-xl border border-border bg-background/50"
          />
        </div>
      </div>

      {/* Time Slots */}
      <div>
        <label className="block text-lg font-semibold mb-4 text-neon-cyan flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Select Your Gaming Hours
        </label>
        <TimeSlotGrid
          slotId={slot.id}
          selectedDate={selectedDate}
          onTimeSlotsChange={handleTimeSlotsChange}
          selectedSlots={selectedSlots}
        />
      </div>

      {/* Price Summary */}
      {duration > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-xl p-4 border border-neon-cyan/30 space-y-2"
        >
          <h4 className="font-semibold text-neon-cyan mb-3">Booking Summary</h4>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Date:</span>
            <span className="font-medium">{format(selectedDate, 'PPP')}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Time:</span>
            <span className="font-medium">
              {selectedSlots.length > 0 && `${selectedSlots[0].slice(0, 5)} - ${(parseInt(selectedSlots[selectedSlots.length - 1].split(':')[0]) + 1).toString().padStart(2, '0')}:00`}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Duration:</span>
            <span className="font-medium">{duration} hour{duration > 1 ? 's' : ''}</span>
          </div>
          <div className="border-t border-border/50 pt-2 mt-2 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Slot charges:</span>
              <span>₹{slotCharges}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Booking charge:</span>
              <span>₹{bookingCharge}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t border-border/50 pt-2">
              <span className="text-neon-cyan">Total:</span>
              <span className="text-neon-cyan">₹{totalAmount}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Action Button */}
      <Button
        onClick={handleConfirm}
        disabled={selectedSlots.length === 0}
        className="w-full bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90 text-background font-semibold py-6"
      >
        Continue to Payment
      </Button>
    </motion.div>
  );
};
