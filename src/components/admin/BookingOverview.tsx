import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Loader2, Calendar as CalendarIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface BookingData {
  id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: string;
  cafe_name: string;
  slot_name: string;
  user_email: string;
}

export default function BookingOverview() {
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, [selectedDate]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const dateStr = format(selectedDate, "yyyy-MM-dd");

      const { data: bookingsData } = await supabase
        .from("bookings")
        .select("*")
        .eq("booking_date", dateStr)
        .order("start_time", { ascending: true });

      if (!bookingsData) return;

      const bookingsWithDetails = await Promise.all(
        bookingsData.map(async (booking) => {
          const { data: cafeData } = await supabase
            .from("cafes")
            .select("name")
            .eq("id", booking.cafe_id)
            .maybeSingle();

          const { data: slotData } = await supabase
            .from("slots")
            .select("name")
            .eq("id", booking.slot_id)
            .maybeSingle();

          const { data: userData } = await supabase
            .from("profiles")
            .select("email")
            .eq("id", booking.user_id)
            .maybeSingle();

          return {
            id: booking.id,
            booking_date: booking.booking_date,
            start_time: booking.start_time,
            end_time: booking.end_time,
            status: booking.status,
            cafe_name: cafeData?.name || "Unknown",
            slot_name: slotData?.name || "Unknown",
            user_email: userData?.email || "Unknown",
          };
        })
      );

      setBookings(bookingsWithDetails);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast({
        title: "Error",
        description: "Failed to load bookings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Set up real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel("bookings-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
        },
        () => {
          fetchBookings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedDate]);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, x: -20 },
    show: { opacity: 1, x: 0 },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <div className="grid gap-6 md:grid-cols-3">
        <motion.div variants={item} className="md:col-span-1">
          <Card className="glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5 text-neon-cyan" />
                Select Date
              </CardTitle>
              <CardDescription>View bookings for specific dates</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border"
              />
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item} className="md:col-span-2">
          <Card className="glass">
            <CardHeader>
              <CardTitle>Bookings for {format(selectedDate, "MMMM d, yyyy")}</CardTitle>
              <CardDescription>Real-time booking schedule</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center p-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center p-12 text-muted-foreground">
                  No bookings for this date
                </div>
              ) : (
                <motion.div
                  variants={container}
                  initial="hidden"
                  animate="show"
                  className="space-y-3"
                >
                  {bookings.map((booking) => (
                    <motion.div
                      key={booking.id}
                      variants={item}
                      className="p-4 border-animated rounded-lg hover:glow-cyan transition-all"
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <p className="font-semibold text-lg">{booking.cafe_name}</p>
                          <p className="text-sm text-neon-magenta">{booking.slot_name}</p>
                          <p className="text-sm text-muted-foreground">{booking.user_email}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="text-sm font-mono text-neon-cyan">
                            {booking.start_time.slice(0, 5)} - {booking.end_time.slice(0, 5)}
                          </p>
                          <Badge variant={booking.status === "confirmed" ? "default" : "secondary"}>
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
