import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Calendar, Clock, User, Wrench, XCircle, CheckCircle, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { RecentActivityLogSkeleton } from "@/components/ui/skeleton-loaders";

interface ActivityItem {
  id: string;
  type: "online_booking" | "offline_booking" | "slot_added" | "slot_removed" | "maintenance_on" | "maintenance_off" | "booking_cancelled" | "booking_completed";
  title: string;
  description: string;
  timestamp: string;
}

export function RecentActivityLog({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const channelRef = useRef<any>(null);

  const fetchActivities = useCallback(async () => {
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

      const { data: bookings } = await supabase
        .from("bookings")
        .select("*")
        .eq("cafe_id", cafeData.id)
        .order("created_at", { ascending: false })
        .limit(10);

      const bookingActivities: ActivityItem[] = (bookings || []).map(b => ({
        id: `booking-${b.id}`,
        type: b.is_offline ? "offline_booking" : "online_booking",
        title: b.is_offline ? "Offline Booking" : "Online Booking",
        description: `${b.customer_name || "Customer"} - ${b.booking_date}`,
        timestamp: b.created_at || new Date().toISOString(),
      }));

      setActivities(bookingActivities.slice(0, 15));
    } catch (error) {
      console.error("Error fetching activities:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchActivities();
    
    const setupRealtime = async () => {
      const { data: cafeData } = await supabase
        .from("cafes")
        .select("id")
        .eq("owner_id", userId)
        .maybeSingle();

      if (cafeData) {
        channelRef.current = supabase
          .channel('activity-log-optimized')
          .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'bookings',
            filter: `cafe_id=eq.${cafeData.id}`
          }, (payload) => {
            const booking = payload.new as any;
            const newActivity: ActivityItem = {
              id: `booking-${booking.id}-${Date.now()}`,
              type: booking.is_offline ? "offline_booking" : "online_booking",
              title: booking.is_offline ? "New Offline Booking" : "New Online Booking",
              description: `${booking.customer_name || "Customer"} booked for ${booking.booking_date}`,
              timestamp: booking.created_at || new Date().toISOString(),
            };
            setActivities(prev => [newActivity, ...prev].slice(0, 15));
          })
          .subscribe();
      }
    };

    setupRealtime();
    
    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [userId, fetchActivities]);

  const getActivityIcon = useCallback((type: ActivityItem["type"]) => {
    const icons = {
      online_booking: <User className="h-4 w-4" />,
      offline_booking: <Calendar className="h-4 w-4" />,
      slot_added: <Plus className="h-4 w-4" />,
      slot_removed: <XCircle className="h-4 w-4" />,
      maintenance_on: <Wrench className="h-4 w-4" />,
      maintenance_off: <CheckCircle className="h-4 w-4" />,
      booking_cancelled: <XCircle className="h-4 w-4" />,
      booking_completed: <CheckCircle className="h-4 w-4" />,
    };
    return icons[type] || <Activity className="h-4 w-4" />;
  }, []);

  const getActivityColor = useCallback((type: ActivityItem["type"]) => {
    const colors = {
      online_booking: "bg-neon-cyan/20 text-neon-cyan border-neon-cyan/30",
      offline_booking: "bg-neon-magenta/20 text-neon-magenta border-neon-magenta/30",
      slot_added: "bg-neon-green/20 text-neon-green border-neon-green/30",
      slot_removed: "bg-red-500/20 text-red-500 border-red-500/30",
      maintenance_on: "bg-orange-500/20 text-orange-500 border-orange-500/30",
      maintenance_off: "bg-neon-green/20 text-neon-green border-neon-green/30",
      booking_cancelled: "bg-red-500/20 text-red-500 border-red-500/30",
      booking_completed: "bg-gold/20 text-gold border-gold/30",
    };
    return colors[type] || "bg-muted text-muted-foreground border-border";
  }, []);

  const getActivityBadgeText = useCallback((type: ActivityItem["type"]) => {
    const texts = {
      online_booking: "Online",
      offline_booking: "Offline",
      slot_added: "Added",
      slot_removed: "Removed",
      maintenance_on: "Maintenance",
      maintenance_off: "Activated",
      booking_cancelled: "Cancelled",
      booking_completed: "Completed",
    };
    return texts[type] || "Activity";
  }, []);

  const itemVariants = useMemo(() => ({
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.15 } },
    exit: { opacity: 0, x: 10, transition: { duration: 0.1 } }
  }), []);

  if (loading) return <RecentActivityLogSkeleton />;

  return (
    <Card className="glass border-border overflow-hidden">
      <CardHeader className="border-b border-border/50">
        <CardTitle className="flex items-center gap-2 text-gradient-neon">
          <Activity className="h-6 w-6 text-neon-magenta" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[400px] overflow-y-auto">
          {activities.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recent activity</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {activities.map((activity) => (
                <motion.div
                  key={activity.id}
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                  className="border-b border-border/30 last:border-b-0"
                >
                  <div className="p-4 hover:bg-white/5 transition-colors duration-150">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${getActivityColor(activity.type)}`}>
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-sm">{activity.title}</h4>
                          <Badge variant="outline" className={`text-xs ${getActivityColor(activity.type)}`}>
                            {getActivityBadgeText(activity.type)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
                        <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
