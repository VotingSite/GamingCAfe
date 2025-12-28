import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Calendar, Clock, MapPin, Ticket, Monitor, Gamepad2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Navbar } from "@/components/landing/Navbar";

interface Booking {
  id: string;
  booking_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  total_amount: number;
  status: string;
  slots: {
    name: string;
    type: string;
  };
  cafes: {
    name: string;
    address: string;
  };
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to view your bookings",
          variant: "destructive",
        });
        return;
      }

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          slots (name, type),
          cafes (name, address)
        `)
        .eq('user_id', user.id)
        .eq('is_offline', false)
        .order('booking_date', { ascending: false })
        .order('start_time', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast({
        title: "Error",
        description: "Failed to fetch your bookings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getBookingStatus = (bookingDate: string, startTime: string, endTime: string) => {
    const now = new Date();
    const bookingStart = new Date(`${bookingDate}T${startTime}`);
    const bookingEnd = new Date(`${bookingDate}T${endTime}`);
    
    if (now > bookingEnd) {
      return { label: "Completed", variant: "secondary" as const, glow: false };
    } else if (now >= bookingStart && now <= bookingEnd) {
      return { label: "Active", variant: "default" as const, glow: true };
    } else {
      return { label: "Upcoming", variant: "outline" as const, glow: false };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neon-cyan" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-display font-bold mb-2 text-gradient-neon">
            My Bookings
          </h1>
          <p className="text-muted-foreground">
            View your gaming session history and upcoming bookings
          </p>
        </motion.div>

        {bookings.length === 0 ? (
          <Card className="glass-strong border-2 border-neon-cyan/30">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Ticket className="h-16 w-16 text-muted-foreground mb-4" />
              <p className="text-xl font-semibold mb-2">No bookings yet</p>
              <p className="text-muted-foreground">
                Book your first gaming session to get started!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => {
              const status = getBookingStatus(booking.booking_date, booking.start_time, booking.end_time);
              
              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className={`glass-strong border-2 ${
                    status.glow 
                      ? 'border-green-500/50 shadow-[0_0_20px_rgba(34,197,94,0.3)]' 
                      : 'border-neon-cyan/30'
                  } overflow-hidden`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">
                            {booking.cafes.name}
                          </CardTitle>
                          <Badge variant={status.variant} className="mb-2">
                            {status.label}
                          </Badge>
                        </div>
                        
                        {/* Booking Ticket Visual */}
                        <div className={`glass rounded-lg p-3 ${
                          status.glow ? 'border-2 border-green-500/50' : 'border border-border/50'
                        }`}>
                          <div className="flex flex-col items-center">
                            {booking.slots.type === "PC" ? (
                              <Monitor className="h-8 w-8 text-neon-cyan mb-1" />
                            ) : (
                              <Gamepad2 className="h-8 w-8 text-neon-magenta mb-1" />
                            )}
                            <span className="text-xs font-mono font-bold text-foreground">
                              {booking.slots.name}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-3">
                      {/* Booking ID */}
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Booking ID</p>
                        <p className="text-sm font-mono font-bold text-neon-cyan">
                          {booking.booking_id}
                        </p>
                      </div>

                      {/* Slot Info */}
                      <div className="flex items-center gap-2 text-sm">
                        {booking.slots.type === "PC" ? (
                          <Monitor className="h-4 w-4 text-neon-cyan" />
                        ) : (
                          <Gamepad2 className="h-4 w-4 text-neon-magenta" />
                        )}
                        <span className="font-semibold">{booking.slots.name}</span>
                        <span className="text-muted-foreground">• {booking.slots.type}</span>
                      </div>

                      {/* Date */}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4 text-neon-cyan" />
                        {format(new Date(booking.booking_date), 'EEE, MMM d, yyyy')}
                      </div>

                      {/* Time */}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4 text-neon-cyan" />
                        {booking.start_time.slice(0, 5)} - {booking.end_time.slice(0, 5)}
                      </div>

                      {/* Location */}
                      <div className="flex items-start gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 text-neon-cyan mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2">{booking.cafes.address}</span>
                      </div>

                      {/* Price */}
                      <div className="pt-3 mt-3 border-t border-border/50">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Total Paid</span>
                          <span className="text-lg font-bold text-neon-cyan">
                            ₹{booking.total_amount}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
