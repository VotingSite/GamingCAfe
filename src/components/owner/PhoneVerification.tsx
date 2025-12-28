import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Search, User, Calendar, Clock, Monitor, Gamepad2, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { toast } from "sonner";

interface PhoneVerificationProps {
  userId: string;
}

interface BookingResult {
  id: string;
  booking_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: string;
  total_amount: number;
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
    phone_number: string;
  } | null;
}

export const PhoneVerification = ({ userId }: PhoneVerificationProps) => {
  const [cafeId, setCafeId] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<BookingResult[] | null>(null);
  const [searchPerformed, setSearchPerformed] = useState(false);

  useEffect(() => {
    fetchCafeId();
  }, [userId]);

  const fetchCafeId = async () => {
    const { data } = await supabase
      .from("cafes")
      .select("id")
      .eq("owner_id", userId)
      .maybeSingle();
    
    if (data) setCafeId(data.id);
  };

  const handleSearch = async () => {
    if (!phoneNumber.trim() || !cafeId) {
      toast.error("Please enter a phone number");
      return;
    }

    setSearching(true);
    setSearchPerformed(true);

    try {
      const today = format(new Date(), "yyyy-MM-dd");

      // Search for online bookings via profiles
      const { data: profileData } = await supabase
        .from("profiles")
        .select("id")
        .eq("phone_number", phoneNumber.trim())
        .maybeSingle();

      let bookings: BookingResult[] = [];

      // Get bookings from profile user
      if (profileData) {
        const { data: onlineBookings } = await supabase
          .from("bookings")
          .select(`
            *,
            slots (name, type)
          `)
          .eq("cafe_id", cafeId)
          .eq("user_id", profileData.id)
          .gte("booking_date", today)
          .order("booking_date", { ascending: true })
          .order("start_time", { ascending: true });

        if (onlineBookings) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("name, email, phone_number")
            .eq("id", profileData.id)
            .maybeSingle();

          bookings = onlineBookings.map((b) => ({
            ...b,
            profiles: profile,
          }));
        }
      }

      // Also search for offline bookings by customer_phone
      const { data: offlineBookings } = await supabase
        .from("bookings")
        .select(`
          *,
          slots (name, type)
        `)
        .eq("cafe_id", cafeId)
        .eq("customer_phone", phoneNumber.trim())
        .eq("is_offline", true)
        .gte("booking_date", today)
        .order("booking_date", { ascending: true })
        .order("start_time", { ascending: true });

      if (offlineBookings) {
        const offlineWithProfiles = offlineBookings.map((b) => ({
          ...b,
          profiles: null,
        }));
        bookings = [...bookings, ...offlineWithProfiles];
      }

      // Remove duplicates and sort
      const uniqueBookings = bookings.filter(
        (booking, index, self) =>
          index === self.findIndex((b) => b.id === booking.id)
      );

      setSearchResult(uniqueBookings);
    } catch (error) {
      console.error("Error searching bookings:", error);
      toast.error("Failed to search bookings");
    } finally {
      setSearching(false);
    }
  };

  const getBookingStatus = (bookingDate: string, startTime: string, endTime: string) => {
    const now = new Date();
    const bookingStart = new Date(`${bookingDate}T${startTime}`);
    const bookingEnd = new Date(`${bookingDate}T${endTime}`);

    if (now > bookingEnd) {
      return { label: "Completed", color: "bg-muted text-muted-foreground", icon: CheckCircle };
    } else if (now >= bookingStart && now <= bookingEnd) {
      return { label: "Active", color: "bg-green-500/20 text-green-400 border-green-500", icon: CheckCircle };
    } else {
      return { label: "Upcoming", color: "bg-neon-cyan/20 text-neon-cyan border-neon-cyan", icon: Clock };
    }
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
      handleSearch(); // Refresh results
    } catch (error) {
      console.error("Error ending booking:", error);
      toast.error("Failed to end booking");
    }
  };

  return (
    <Card className="glass border-border/50 overflow-hidden">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="text-2xl font-display text-gradient-neon flex items-center gap-2">
          <Phone className="h-6 w-6" />
          Verify Booking by Phone
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Enter customer's registered phone number to verify their booking
        </p>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        {/* Search Form */}
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter phone number (e.g., 9876543210)"
              className="glass text-lg"
              type="tel"
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Button
            onClick={handleSearch}
            disabled={searching || !phoneNumber.trim()}
            className="bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90"
          >
            {searching ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Search className="h-5 w-5 mr-2" />
                Search
              </>
            )}
          </Button>
        </div>

        {/* Search Results */}
        <AnimatePresence mode="wait">
          {searchPerformed && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {searchResult && searchResult.length > 0 ? (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    {searchResult.length} Booking{searchResult.length > 1 ? "s" : ""} Found
                  </h3>
                  
                  {searchResult.map((booking, index) => {
                    const status = getBookingStatus(
                      booking.booking_date,
                      booking.start_time,
                      booking.end_time
                    );
                    const StatusIcon = status.icon;

                    return (
                      <motion.div
                        key={booking.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`glass-strong rounded-xl p-5 border-2 ${
                          status.label === "Active"
                            ? "border-green-500/50 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                            : "border-border/50"
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="space-y-3 flex-1">
                            {/* Player Info */}
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-neon-cyan/20">
                                <User className="h-5 w-5 text-neon-cyan" />
                              </div>
                              <div>
                                <p className="font-semibold text-lg">
                                  {booking.is_offline
                                    ? booking.customer_name
                                    : booking.profiles?.name || "Unknown"}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {booking.is_offline ? "Walk-in Customer" : "Online Booking"}
                                </p>
                              </div>
                              <Badge variant="outline" className={status.color}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {status.label}
                              </Badge>
                            </div>

                            {/* Slot Info */}
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-neon-magenta/20">
                                {booking.slots?.type === "PC" ? (
                                  <Monitor className="h-5 w-5 text-neon-magenta" />
                                ) : (
                                  <Gamepad2 className="h-5 w-5 text-neon-magenta" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium">{booking.slots?.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {booking.slots?.type}
                                </p>
                              </div>
                            </div>

                            {/* Time Info */}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Calendar className="h-4 w-4 text-neon-cyan" />
                                {format(new Date(booking.booking_date), "EEE, MMM d, yyyy")}
                              </div>
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Clock className="h-4 w-4 text-neon-cyan" />
                                {booking.start_time.slice(0, 5)} - {booking.end_time.slice(0, 5)}
                              </div>
                            </div>

                            {/* Booking ID */}
                            <div className="text-sm">
                              <span className="text-muted-foreground">Booking ID: </span>
                              <span className="font-mono font-bold text-neon-cyan">
                                {booking.booking_id}
                              </span>
                            </div>
                          </div>

                          {/* Actions */}
                          {status.label === "Active" && (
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
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-strong rounded-xl p-8 text-center border-2 border-destructive/30"
                >
                  <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-destructive mb-2">
                    No Active Bookings Found
                  </h3>
                  <p className="text-muted-foreground">
                    No bookings found for this phone number at your café.
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};
