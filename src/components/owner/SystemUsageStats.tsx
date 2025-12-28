import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Monitor, Gamepad2, Wrench, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { SystemUsageStatsSkeleton } from "@/components/ui/skeleton-loaders";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Slot {
  id: string;
  name: string;
  type: string;
  status: string;
  hourly_rate: number;
}

interface SystemStats {
  totalPCs: number;
  totalPS: number;
  activePCs: number;
  activePS: number;
  availablePCs: number;
  availablePS: number;
  maintenancePCs: number;
  maintenancePS: number;
}

export function SystemUsageStats({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(true);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [activeBookings, setActiveBookings] = useState<string[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    slotId: string;
    slotName: string;
    newStatus: string;
  }>({ open: false, slotId: "", slotName: "", newStatus: "" });
  const channelRef = useRef<any>(null);

  const fetchSystemData = useCallback(async () => {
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

      const { data: slotsData } = await supabase
        .from("slots")
        .select("*")
        .eq("cafe_id", cafeData.id);

      if (slotsData) {
        setSlots(slotsData);

        const now = new Date();
        const currentTime = now.toTimeString().slice(0, 5);
        const currentDate = now.toISOString().split('T')[0];

        const { data: bookingsData } = await supabase
          .from("bookings")
          .select("slot_id")
          .eq("cafe_id", cafeData.id)
          .eq("booking_date", currentDate)
          .eq("status", "confirmed")
          .lte("start_time", currentTime)
          .gte("end_time", currentTime);

        const activeSlotIds = bookingsData?.map(b => b.slot_id) || [];
        setActiveBookings(activeSlotIds);

        const pcs = slotsData.filter(s => s.type === "PC");
        const ps = slotsData.filter(s => s.type === "PlayStation");

        setStats({
          totalPCs: pcs.length,
          totalPS: ps.length,
          activePCs: pcs.filter(s => activeSlotIds.includes(s.id)).length,
          activePS: ps.filter(s => activeSlotIds.includes(s.id)).length,
          availablePCs: pcs.filter(s => s.status === "available" && !activeSlotIds.includes(s.id)).length,
          availablePS: ps.filter(s => s.status === "available" && !activeSlotIds.includes(s.id)).length,
          maintenancePCs: pcs.filter(s => s.status === "maintenance").length,
          maintenancePS: ps.filter(s => s.status === "maintenance").length,
        });
      }
    } catch (error) {
      console.error("Error fetching system data:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchSystemData();
    
    const channel = supabase
      .channel('system-stats-optimized')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'slots' }, () => {
        fetchSystemData();
      })
      .subscribe();
    
    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [fetchSystemData]);

  const handleStatusChange = async () => {
    const { slotId, newStatus } = confirmDialog;
    
    try {
      const { error } = await supabase
        .from("slots")
        .update({ status: newStatus })
        .eq("id", slotId);

      if (error) throw error;
      
      toast.success(`Slot status changed to ${newStatus}`);
      fetchSystemData();
    } catch (error: any) {
      toast.error(error.message || "Failed to update status");
    } finally {
      setConfirmDialog({ open: false, slotId: "", slotName: "", newStatus: "" });
    }
  };

  const openStatusDialog = (slot: Slot, newStatus: string) => {
    setConfirmDialog({
      open: true,
      slotId: slot.id,
      slotName: slot.name,
      newStatus,
    });
  };

  const getStatusColor = useCallback((slot: Slot) => {
    if (slot.status === "maintenance") return "border-orange-500/50 bg-orange-500/10";
    if (activeBookings.includes(slot.id)) return "border-red-500/50 bg-red-500/10";
    return "border-neon-green/50 bg-neon-green/10";
  }, [activeBookings]);

  const getStatusIcon = useCallback((slot: Slot) => {
    if (slot.status === "maintenance") return <Wrench className="h-4 w-4 text-orange-500" />;
    if (activeBookings.includes(slot.id)) return <XCircle className="h-4 w-4 text-red-500" />;
    return <CheckCircle className="h-4 w-4 text-neon-green" />;
  }, [activeBookings]);

  const getStatusText = useCallback((slot: Slot) => {
    if (slot.status === "maintenance") return "Maintenance";
    if (activeBookings.includes(slot.id)) return "In Use";
    return "Available";
  }, [activeBookings]);

  const containerVariants = useMemo(() => ({
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.03 } }
  }), []);

  const itemVariants = useMemo(() => ({
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.15 } }
  }), []);

  if (loading) return <SystemUsageStatsSkeleton />;

  if (!stats) {
    return (
      <Card className="glass border-border">
        <CardContent className="py-8 text-center text-muted-foreground">
          No café found. Please create your café profile first.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="glass border-border overflow-hidden">
        <CardHeader className="border-b border-border/50">
          <CardTitle className="flex items-center gap-2 text-gradient-neon">
            <Monitor className="h-6 w-6 text-neon-cyan" />
            System Usage Statistics
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="glass rounded-xl p-4 border border-neon-cyan/30"
            >
              <div className="flex items-center gap-2 mb-2">
                <Monitor className="h-5 w-5 text-neon-cyan" />
                <span className="text-sm text-muted-foreground">Total PCs</span>
              </div>
              <p className="text-3xl font-bold text-neon-cyan">{stats.totalPCs}</p>
              <div className="mt-2 flex gap-2 text-xs">
                <span className="text-neon-green">🟢 {stats.availablePCs}</span>
                <span className="text-red-500">🔴 {stats.activePCs}</span>
                <span className="text-orange-500">🟠 {stats.maintenancePCs}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.05 }}
              className="glass rounded-xl p-4 border border-neon-magenta/30"
            >
              <div className="flex items-center gap-2 mb-2">
                <Gamepad2 className="h-5 w-5 text-neon-magenta" />
                <span className="text-sm text-muted-foreground">PlayStation</span>
              </div>
              <p className="text-3xl font-bold text-neon-magenta">{stats.totalPS}</p>
              <div className="mt-2 flex gap-2 text-xs">
                <span className="text-neon-green">🟢 {stats.availablePS}</span>
                <span className="text-red-500">🔴 {stats.activePS}</span>
                <span className="text-orange-500">🟠 {stats.maintenancePS}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.1 }}
              className="glass rounded-xl p-4 border border-neon-green/30"
            >
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-neon-green" />
                <span className="text-sm text-muted-foreground">Available</span>
              </div>
              <p className="text-3xl font-bold text-neon-green">
                {stats.availablePCs + stats.availablePS}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.15 }}
              className="glass rounded-xl p-4 border border-red-500/30"
            >
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="h-5 w-5 text-red-500" />
                <span className="text-sm text-muted-foreground">In Use</span>
              </div>
              <p className="text-3xl font-bold text-red-500">
                {stats.activePCs + stats.activePS}
              </p>
            </motion.div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-gold" />
              Manage System Status
            </h3>
            
            {slots.filter(s => s.type === "PC").length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Monitor className="h-4 w-4" /> PC Stations
                </p>
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3"
                >
                  <AnimatePresence>
                    {slots.filter(s => s.type === "PC").map((slot) => (
                      <motion.div
                        key={slot.id}
                        variants={itemVariants}
                        layout
                        className={`relative rounded-xl p-3 border-2 transition-colors duration-200 ${getStatusColor(slot)}`}
                      >
                        <div className="relative">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-sm">{slot.name}</span>
                            {getStatusIcon(slot)}
                          </div>
                          <Badge variant="outline" className="text-xs mb-2">
                            {getStatusText(slot)}
                          </Badge>
                          <div className="flex gap-1 mt-2">
                            {slot.status !== "maintenance" && !activeBookings.includes(slot.id) && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-xs h-7 px-2 text-orange-500 hover:text-orange-400 hover:bg-orange-500/10"
                                onClick={() => openStatusDialog(slot, "maintenance")}
                              >
                                <Wrench className="h-3 w-3 mr-1" />
                                Maintain
                              </Button>
                            )}
                            {slot.status === "maintenance" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-xs h-7 px-2 text-neon-green hover:text-neon-green hover:bg-neon-green/10"
                                onClick={() => openStatusDialog(slot, "available")}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Activate
                              </Button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </div>
            )}

            {slots.filter(s => s.type === "PlayStation").length > 0 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Gamepad2 className="h-4 w-4" /> PlayStation Stations
                </p>
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3"
                >
                  <AnimatePresence>
                    {slots.filter(s => s.type === "PlayStation").map((slot) => (
                      <motion.div
                        key={slot.id}
                        variants={itemVariants}
                        layout
                        className={`relative rounded-xl p-3 border-2 transition-colors duration-200 ${getStatusColor(slot)}`}
                      >
                        <div className="relative">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-sm">{slot.name}</span>
                            {getStatusIcon(slot)}
                          </div>
                          <Badge variant="outline" className="text-xs mb-2">
                            {getStatusText(slot)}
                          </Badge>
                          <div className="flex gap-1 mt-2">
                            {slot.status !== "maintenance" && !activeBookings.includes(slot.id) && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-xs h-7 px-2 text-orange-500 hover:text-orange-400 hover:bg-orange-500/10"
                                onClick={() => openStatusDialog(slot, "maintenance")}
                              >
                                <Wrench className="h-3 w-3 mr-1" />
                                Maintain
                              </Button>
                            )}
                            {slot.status === "maintenance" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-xs h-7 px-2 text-neon-green hover:text-neon-green hover:bg-neon-green/10"
                                onClick={() => openStatusDialog(slot, "available")}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Activate
                              </Button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </div>
            )}

            {slots.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No systems added yet. Add slots in Café Settings.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-sm pt-4 border-t border-border/50">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-neon-green" />
              <span className="text-muted-foreground">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-muted-foreground">In Use</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500" />
              <span className="text-muted-foreground">Maintenance</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={confirmDialog.open} onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent className="glass border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Status Change</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to change "{confirmDialog.slotName}" to{" "}
              <span className={confirmDialog.newStatus === "maintenance" ? "text-orange-500" : "text-neon-green"}>
                {confirmDialog.newStatus}
              </span>?
              {confirmDialog.newStatus === "maintenance" && (
                <span className="block mt-2 text-sm">
                  This system will not be available for booking while in maintenance mode.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleStatusChange}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}