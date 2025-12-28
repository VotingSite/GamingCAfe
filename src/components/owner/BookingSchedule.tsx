// @ts-nocheck
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Clock, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface Booking {
  id: string;
  start_time: string;
  end_time: string;
  slot_id: string;
  status: string;
  user_id: string;
}

interface SlotWithBookings {
  id: string;
  name: string;
  type: string;
  bookings: Booking[];
}

export function BookingSchedule({ userId }: { userId: string }) {
  const [date, setDate] = useState<Date>(new Date());
  const [slots, setSlots] = useState<SlotWithBookings[]>([]);
  const [loading, setLoading] = useState(true);
  const [cafeId, setCafeId] = useState<string | null>(null);

  useEffect(() => {
    fetchCafeId();
  }, [userId]);

  useEffect(() => {
    if (cafeId) {
      fetchSchedule();
    }
  }, [cafeId, date]);

  useEffect(() => {
    if (!cafeId) return;

    // Set up realtime subscription for bookings
    const channel = supabase
      .channel('schedule-bookings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `cafe_id=eq.${cafeId}`
        },
        () => {
          console.log('Booking changed, refreshing schedule...');
          fetchSchedule();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [cafeId, date]);

  const fetchCafeId = async () => {
    try {
      const { data: cafeData } = await supabase
        .from("cafes")
        .select("id")
        .eq("owner_id", userId)
        .maybeSingle();

      if (cafeData) {
        setCafeId(cafeData.id);
      }
    } catch (error) {
      console.error("Error fetching cafe:", error);
    }
  };

  const fetchSchedule = async () => {
    if (!cafeId) return;
    
    setLoading(true);
    try {
      const selectedDate = format(date, "yyyy-MM-dd");

      // Fetch all slots
      const { data: slotsData } = await supabase
        .from("slots")
        .select("id, name, type")
        .eq("cafe_id", cafeId)
        .order("name");

      // Fetch bookings for selected date
      const { data: bookingsData } = await supabase
        .from("bookings")
        .select("id, start_time, end_time, slot_id, status, user_id")
        .eq("cafe_id", cafeId)
        .eq("booking_date", selectedDate)
        .eq("status", "confirmed");

      // Combine slots with their bookings
      const slotsWithBookings = (slotsData || []).map(slot => ({
        ...slot,
        bookings: (bookingsData || []).filter(b => b.slot_id === slot.id)
      }));

      setSlots(slotsWithBookings);
    } catch (error) {
      console.error("Error fetching schedule:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (time: string) => {
    return time.slice(0, 5); // Convert "HH:MM:SS" to "HH:MM"
  };

  const getTypeColor = (type: string) => {
    if (type === "PC") return "text-neon-cyan";
    if (type === "PlayStation") return "text-neon-magenta";
    return "text-gold";
  };

  const getTypeBg = (type: string) => {
    if (type === "PC") return "bg-neon-cyan/10";
    if (type === "PlayStation") return "bg-neon-magenta/10";
    return "bg-gold/10";
  };

  if (loading && !cafeId) {
    return (
      <Card className="glass border-border">
        <CardContent className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-neon-cyan" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Booking Schedule</CardTitle>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[240px] justify-start text-left">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {format(date, "PPP")}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(newDate) => newDate && setDate(newDate)}
                initialFocus
                className={cn("p-3 pointer-events-auto")}
              />
            </PopoverContent>
          </Popover>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-neon-cyan" />
          </div>
        ) : slots.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No slots found. Add slots in the Slot Management section.
          </p>
        ) : (
          <div className="space-y-4">
            {slots.map((slot) => (
              <div
                key={slot.id}
                className={cn(
                  "rounded-lg border border-border p-4 space-y-3",
                  getTypeBg(slot.type)
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className={cn("font-semibold", getTypeColor(slot.type))}>
                      {slot.name}
                    </h3>
                    <Badge variant="outline">{slot.type}</Badge>
                  </div>
                  <Badge variant={slot.bookings.length > 0 ? "destructive" : "default"}>
                    {slot.bookings.length > 0 ? "Booked" : "Available"}
                  </Badge>
                </div>

                {slot.bookings.length === 0 ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>No bookings for this date</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {slot.bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex items-center justify-between glass rounded-lg p-3 border border-border"
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gold" />
                          <span className="font-medium">
                            {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                          </span>
                        </div>
                        <Badge variant="destructive" className="text-xs">
                          Booked
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}