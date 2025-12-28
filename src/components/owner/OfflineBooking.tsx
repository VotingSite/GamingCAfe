import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, User, Monitor, Gamepad2, Loader2, Plus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { format } from "date-fns";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface OfflineBookingProps {
  userId: string;
}

interface Slot {
  id: string;
  name: string;
  type: string;
  hourly_rate: number;
  status: string;
}

export const OfflineBooking = ({ userId }: OfflineBookingProps) => {
  const [cafeId, setCafeId] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [startHour, setStartHour] = useState<string>("");
  const [duration, setDuration] = useState<string>("1");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  
  const [existingBookings, setExistingBookings] = useState<any[]>([]);

  useEffect(() => {
    fetchCafeAndSlots();
  }, [userId]);

  useEffect(() => {
    if (cafeId && selectedSlot && selectedDate) {
      fetchExistingBookings();
    }
  }, [cafeId, selectedSlot, selectedDate]);

  const fetchCafeAndSlots = async () => {
    try {
      const { data: cafeData } = await supabase
        .from("cafes")
        .select("id")
        .eq("owner_id", userId)
        .maybeSingle();

      if (!cafeData) {
        setLoading(false);
        return;
      }

      setCafeId(cafeData.id);

      const { data: slotsData } = await supabase
        .from("slots")
        .select("*")
        .eq("cafe_id", cafeData.id)
        .eq("status", "available");

      setSlots(slotsData || []);
    } catch (error) {
      console.error("Error fetching cafe/slots:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchExistingBookings = async () => {
    if (!cafeId || !selectedSlot || !selectedDate) return;

    const { data } = await supabase
      .from("bookings")
      .select("start_time, end_time")
      .eq("slot_id", selectedSlot)
      .eq("booking_date", format(selectedDate, "yyyy-MM-dd"))
      .eq("status", "confirmed");

    setExistingBookings(data || []);
  };

  const isHourBooked = (hour: number) => {
    const hourStr = `${hour.toString().padStart(2, "0")}:00:00`;
    return existingBookings.some((booking) => {
      const startHour = parseInt(booking.start_time.split(":")[0]);
      const endHour = parseInt(booking.end_time.split(":")[0]);
      return hour >= startHour && hour < endHour;
    });
  };

  const availableHours = Array.from({ length: 15 }, (_, i) => i + 9).filter(
    (hour) => !isHourBooked(hour)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!cafeId || !selectedSlot || !startHour || !customerName) {
      toast.error("Please fill all required fields");
      return;
    }

    setSubmitting(true);

    try {
      const startTime = `${startHour.padStart(2, "0")}:00:00`;
      const endHour = parseInt(startHour) + parseInt(duration);
      const endTime = `${endHour.toString().padStart(2, "0")}:00:00`;

      // Check for conflicts
      const { data: conflicts } = await supabase
        .from("bookings")
        .select("id")
        .eq("slot_id", selectedSlot)
        .eq("booking_date", format(selectedDate, "yyyy-MM-dd"))
        .eq("status", "confirmed")
        .or(`and(start_time.lt.${endTime},end_time.gt.${startTime})`);

      if (conflicts && conflicts.length > 0) {
        toast.error("This time slot is already booked");
        setSubmitting(false);
        return;
      }

      const slot = slots.find((s) => s.id === selectedSlot);
      const totalAmount = (slot?.hourly_rate || 0) * parseInt(duration);

      const bookingId = `OFF-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      const { error } = await supabase.from("bookings").insert({
        booking_id: bookingId,
        cafe_id: cafeId,
        slot_id: selectedSlot,
        user_id: userId, // Owner's ID for offline bookings
        booking_date: format(selectedDate, "yyyy-MM-dd"),
        start_time: startTime,
        end_time: endTime,
        total_amount: totalAmount,
        status: "confirmed",
        is_offline: true,
        customer_name: customerName,
        customer_phone: customerPhone,
      });

      if (error) throw error;

      toast.success("Offline booking created successfully!");
      
      // Reset form
      setCustomerName("");
      setCustomerPhone("");
      setStartHour("");
      setDuration("1");
      fetchExistingBookings();
    } catch (error) {
      console.error("Error creating offline booking:", error);
      toast.error("Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Card className="glass border-border/50">
        <CardContent className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-neon-cyan" />
        </CardContent>
      </Card>
    );
  }

  if (!cafeId) {
    return (
      <Card className="glass border-border/50">
        <CardContent className="py-12 text-center text-muted-foreground">
          No café found. Please create your café profile first.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass border-border/50 overflow-hidden">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-2xl font-display text-gradient-neon flex items-center gap-2">
          <Plus className="h-6 w-6" />
          Offline Booking / Manual Slot Blocker
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Block slots for walk-in customers or maintenance
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Date Selection */}
            <div className="space-y-2">
              <Label>Select Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal glass",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Slot Selection */}
            <div className="space-y-2">
              <Label>Select PC/PlayStation *</Label>
              <Select value={selectedSlot} onValueChange={setSelectedSlot}>
                <SelectTrigger className="glass">
                  <SelectValue placeholder="Choose a slot" />
                </SelectTrigger>
                <SelectContent>
                  {slots.map((slot) => (
                    <SelectItem key={slot.id} value={slot.id}>
                      <div className="flex items-center gap-2">
                        {slot.type === "PC" ? (
                          <Monitor className="h-4 w-4 text-neon-cyan" />
                        ) : (
                          <Gamepad2 className="h-4 w-4 text-neon-magenta" />
                        )}
                        {slot.name} - ₹{slot.hourly_rate}/hr
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Start Time */}
            <div className="space-y-2">
              <Label>Start Time *</Label>
              <Select value={startHour} onValueChange={setStartHour}>
                <SelectTrigger className="glass">
                  <SelectValue placeholder="Select start time" />
                </SelectTrigger>
                <SelectContent>
                  {availableHours.map((hour) => (
                    <SelectItem key={hour} value={hour.toString()}>
                      {hour.toString().padStart(2, "0")}:00
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <Label>Duration (Hours) *</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger className="glass">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map((h) => (
                    <SelectItem key={h} value={h.toString()}>
                      {h} hour{h > 1 ? "s" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Customer Name */}
            <div className="space-y-2">
              <Label>Customer Name *</Label>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
                className="glass"
                required
              />
            </div>

            {/* Customer Phone */}
            <div className="space-y-2">
              <Label>Customer Phone (Optional)</Label>
              <Input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Enter phone number"
                className="glass"
                type="tel"
              />
            </div>
          </div>

          {/* Time Slot Preview */}
          {selectedSlot && selectedDate && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <Label>Slot Availability</Label>
              <div className="grid grid-cols-8 md:grid-cols-15 gap-2">
                {Array.from({ length: 15 }, (_, i) => i + 9).map((hour) => {
                  const booked = isHourBooked(hour);
                  return (
                    <motion.div
                      key={hour}
                      className={cn(
                        "p-2 rounded-lg text-center text-xs font-mono transition-all duration-300",
                        booked
                          ? "bg-destructive/20 text-destructive border border-destructive/50"
                          : "bg-green-500/20 text-green-400 border border-green-500/50"
                      )}
                      animate={{
                        boxShadow: booked
                          ? "0 0 10px rgba(239, 68, 68, 0.3)"
                          : "0 0 10px rgba(34, 197, 94, 0.3)",
                      }}
                    >
                      {hour}:00
                    </motion.div>
                  );
                })}
              </div>
              <div className="flex gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-green-500/50"></div>
                  Available
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-destructive/50"></div>
                  Booked
                </div>
              </div>
            </motion.div>
          )}

          <Button
            type="submit"
            disabled={submitting || !selectedSlot || !startHour || !customerName}
            className="w-full bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Booking...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Block Slot / Create Offline Booking
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
