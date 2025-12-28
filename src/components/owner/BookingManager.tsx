// @ts-nocheck
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Calendar, Clock, User, DollarSign, Loader2, Filter, Monitor, Gamepad2, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BookingManagerProps {
  userId: string;
}

interface Booking {
  id: string;
  booking_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  total_amount: number;
  status: string;
  slot_id: string;
  is_offline: boolean;
  customer_name: string | null;
  customer_phone: string | null;
  slots: {
    name: string;
    type: string;
  };
  profiles: {
    name: string;
    email: string;
  };
}

export const BookingManager = ({ userId }: BookingManagerProps) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cafeId, setCafeId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [onlineCount, setOnlineCount] = useState(0);
  const [offlineCount, setOfflineCount] = useState(0);

  useEffect(() => {
    fetchCafeAndBookings();
    subscribeToBookings();
  }, [userId, filterStatus, dateFilter]);

  const fetchCafeAndBookings = async () => {
    try {
      // Get cafe ID for this owner
      const { data: cafeData } = await supabase
        .from("cafes")
        .select("id")
        .eq("owner_id", userId)
        .maybeSingle();

      if (!cafeData) {
        console.log("No cafe found for owner");
        setLoading(false);
        return;
      }

      console.log("Cafe ID:", cafeData.id);
      setCafeId(cafeData.id);

      // Fetch bookings for this cafe
      let query = supabase
        .from("bookings")
        .select(`
          *,
          slots!inner (name, type)
        `)
        .eq("cafe_id", cafeData.id)
        .order("booking_date", { ascending: false })
        .order("start_time", { ascending: false });

      if (filterStatus !== "all") {
        query = query.eq("status", filterStatus);
      }

      // Apply date filter
      const today = new Date().toISOString().split('T')[0];
      if (dateFilter === "today") {
        query = query.eq("booking_date", today);
      } else if (dateFilter === "upcoming") {
        query = query.gte("booking_date", today);
      } else if (dateFilter === "completed") {
        query = query.lt("booking_date", today);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching bookings:", error);
        throw error;
      }
      
      console.log("Fetched bookings:", data);
      
      // Fetch user profiles separately for each booking
      if (data && data.length > 0) {
        const bookingsWithProfiles = await Promise.all(
          data.map(async (booking) => {
            if (!booking.is_offline) {
              const { data: profileData } = await supabase
                .from("profiles")
                .select("name, email")
                .eq("id", booking.user_id)
                .maybeSingle();
              
              return {
                ...booking,
                profiles: profileData || { name: null, email: null }
              };
            }
            return {
              ...booking,
              profiles: { name: booking.customer_name, email: null }
            };
          })
        );
        
        setBookings(bookingsWithProfiles);
        
        // Count online vs offline
        const online = bookingsWithProfiles.filter(b => !b.is_offline).length;
        const offline = bookingsWithProfiles.filter(b => b.is_offline).length;
        setOnlineCount(online);
        setOfflineCount(offline);
      } else {
        setBookings([]);
        setOnlineCount(0);
        setOfflineCount(0);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToBookings = () => {
    const channel = supabase
      .channel('owner-bookings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings'
        },
        () => {
          fetchCafeAndBookings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan';
      case 'cancelled':
        return 'bg-destructive/20 text-destructive border-destructive';
      case 'completed':
        return 'bg-green-500/20 text-green-500 border-green-500';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const isBookingActive = (bookingDate: string, startTime: string, endTime: string) => {
    const now = new Date();
    const bookingStart = new Date(`${bookingDate}T${startTime}`);
    const bookingEnd = new Date(`${bookingDate}T${endTime}`);
    return now >= bookingStart && now <= bookingEnd;
  };

  const handleEndBookingEarly = async (bookingId: string) => {
    try {
      const now = new Date();
      const newEndTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:00`;

      const { error } = await supabase
        .from("bookings")
        .update({ end_time: newEndTime, status: "completed" })
        .eq("id", bookingId);

      if (error) throw error;

      toast.success("Booking ended early");
      fetchCafeAndBookings();
    } catch (error) {
      console.error("Error ending booking:", error);
      toast.error("Failed to end booking");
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

  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-2xl font-display text-gradient-neon flex items-center gap-2">
              <Calendar className="h-6 w-6" />
              Booking Management
            </CardTitle>
            {/* Booking Counts */}
            <div className="flex gap-4 mt-2 text-sm">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-neon-cyan" />
                <span className="text-muted-foreground">Online: <span className="text-neon-cyan font-bold">{onlineCount}</span></span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-neon-magenta" />
                <span className="text-muted-foreground">Offline: <span className="text-neon-magenta font-bold">{offlineCount}</span></span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-[140px] glass">
                <SelectValue placeholder="Filter by date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="upcoming">Upcoming</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px] glass">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {bookings.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No bookings found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((booking, index) => {
              const isActive = isBookingActive(booking.booking_date, booking.start_time, booking.end_time);
              
              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`glass-strong rounded-lg p-4 border ${
                    isActive 
                      ? 'border-green-500/50 shadow-[0_0_20px_rgba(34,197,94,0.3)]' 
                      : 'border-border/50'
                  } hover:border-neon-cyan/50 transition-all`}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          {/* Slot Type Icon */}
                          <div className={`p-2 rounded-lg ${
                            booking.slots?.type === "PC" 
                              ? "bg-neon-cyan/20" 
                              : "bg-neon-magenta/20"
                          }`}>
                            {booking.slots?.type === "PC" ? (
                              <Monitor className="h-5 w-5 text-neon-cyan" />
                            ) : (
                              <Gamepad2 className="h-5 w-5 text-neon-magenta" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-semibold text-foreground flex items-center gap-2 flex-wrap">
                              {booking.slots?.name || 'Unknown Slot'}
                              <Badge variant="outline" className={`text-xs ${getStatusColor(booking.status)}`}>
                                {booking.status}
                              </Badge>
                              {booking.is_offline && (
                                <Badge variant="outline" className="text-xs bg-amber-500/20 text-amber-400 border-amber-500/50">
                                  Offline
                                </Badge>
                              )}
                              {isActive && (
                                <Badge variant="outline" className="text-xs bg-green-500/20 text-green-400 border-green-500/50">
                                  🟢 Active Now
                                </Badge>
                              )}
                            </h4>
                            <p className="text-sm text-muted-foreground capitalize">
                              {booking.slots?.type || 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right md:hidden">
                          <div className="text-xl font-bold text-neon-cyan">
                            ₹{booking.total_amount}
                          </div>
                        </div>
                      </div>

                      {/* Booking ID */}
                      {booking.booking_id && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">Booking ID: </span>
                          <span className="font-mono font-bold text-neon-cyan">{booking.booking_id}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div className="hidden md:flex items-center gap-2 text-muted-foreground">
                          <DollarSign className="h-4 w-4 text-neon-cyan" />
                          <span className="font-semibold text-neon-cyan">₹{booking.total_amount}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <User className="h-4 w-4 text-neon-cyan" />
                          <span>
                            {booking.is_offline 
                              ? booking.customer_name || 'Walk-in'
                              : booking.profiles?.name || booking.profiles?.email || 'Unknown'}
                          </span>
                          {booking.customer_phone && (
                            <span className="text-xs">({booking.customer_phone})</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-4 w-4 text-neon-cyan" />
                          <span>{format(new Date(booking.booking_date), 'PPP')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="h-4 w-4 text-neon-cyan" />
                          <span>
                            {booking.start_time.slice(0, 5)} - {booking.end_time.slice(0, 5)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* End Early Button for Active Bookings */}
                    {isActive && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEndBookingEarly(booking.id)}
                        className="border-amber-500/50 text-amber-500 hover:bg-amber-500/10"
                      >
                        End Early
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
