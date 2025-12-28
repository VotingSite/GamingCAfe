import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/landing/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Store, Gamepad2 } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { CafeProfile } from "@/components/owner/CafeProfile";
import { EquipmentManager } from "@/components/owner/EquipmentManager";
import { SlotManager } from "@/components/owner/SlotManager";
import { BookingManager } from "@/components/owner/BookingManager";
import { BookingSchedule } from "@/components/owner/BookingSchedule";
import { OfflineBooking } from "@/components/owner/OfflineBooking";
import { PhoneVerification } from "@/components/owner/PhoneVerification";
import { RevenueAnalytics } from "@/components/owner/RevenueAnalytics";
import { SystemUsageStats } from "@/components/owner/SystemUsageStats";
import { RecentActivityLog } from "@/components/owner/RecentActivityLog";

export default function OwnerDashboard() {
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [hasCafe, setHasCafe] = useState(false);
  const [checkingCafe, setCheckingCafe] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkOwnerAccess();
  }, []);

  const checkOwnerAccess = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error("Please sign in to access the dashboard");
        navigate("/auth");
        return;
      }

      setUserId(session.user.id);

      const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "owner")
        .single();

      if (roleError || !roleData) {
        toast.error("Access denied. Owner account required.");
        navigate("/");
        return;
      }

      setIsOwner(true);
      
      // Check if owner has a cafe
      const { data: cafeData } = await supabase
        .from("cafes")
        .select("id")
        .eq("owner_id", session.user.id)
        .maybeSingle();
      
      setHasCafe(!!cafeData);
      setCheckingCafe(false);
    } catch (error) {
      console.error("Error checking access:", error);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const handleCafeCreated = () => {
    setHasCafe(true);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-neon-cyan" />
      </div>
    );
  }

  if (!isOwner) {
    return null;
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 py-8 pt-24"
      >
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gradient-neon mb-2">
              Owner Dashboard
            </h1>
            <p className="text-muted-foreground">
              Manage your gaming café and track performance
            </p>
          </div>
          <Button onClick={handleSignOut} variant="outline">
            Sign Out
          </Button>
        </div>

        {userId && (
          <>
            {!hasCafe && !checkingCafe ? (
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-8"
              >
                <motion.div variants={itemVariants}>
                  <Card className="glass border-neon-cyan/30 border-2">
                    <CardHeader className="text-center">
                      <div className="flex justify-center mb-4">
                        <div className="relative">
                          <Store className="h-16 w-16 text-neon-cyan" />
                          <div className="absolute inset-0 blur-xl bg-neon-cyan/30" />
                        </div>
                      </div>
                      <CardTitle className="text-2xl text-gradient-neon">Welcome to GameHub OS!</CardTitle>
                      <CardDescription className="text-lg">
                        Let's get started by setting up your gaming café profile.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2 justify-center text-muted-foreground mb-6">
                        <Gamepad2 className="h-5 w-5" />
                        <span>Complete the form below to start managing your café</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
                <motion.div variants={itemVariants}>
                  <CafeProfile userId={userId} onCafeCreated={handleCafeCreated} />
                </motion.div>
              </motion.div>
            ) : (
              <Tabs defaultValue="analytics" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3 lg:w-auto">
                  <TabsTrigger value="analytics">Revenue & Analytics</TabsTrigger>
                  <TabsTrigger value="bookings">Booking Management</TabsTrigger>
                  <TabsTrigger value="settings">Café Settings</TabsTrigger>
                </TabsList>

                <TabsContent value="analytics" className="space-y-6">
                  <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-6"
                  >
                    <motion.div variants={itemVariants}>
                      <RevenueAnalytics userId={userId} />
                    </motion.div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <motion.div variants={itemVariants}>
                        <SystemUsageStats userId={userId} />
                      </motion.div>
                      <motion.div variants={itemVariants}>
                        <RecentActivityLog userId={userId} />
                      </motion.div>
                    </div>
                  </motion.div>
                </TabsContent>

                <TabsContent value="bookings" className="space-y-6">
                  <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <motion.div variants={itemVariants}>
                        <PhoneVerification userId={userId} />
                      </motion.div>
                      <motion.div variants={itemVariants}>
                        <OfflineBooking userId={userId} />
                      </motion.div>
                    </div>
                    <motion.div variants={itemVariants}>
                      <BookingSchedule userId={userId} />
                    </motion.div>
                    <motion.div variants={itemVariants}>
                      <BookingManager userId={userId} />
                    </motion.div>
                  </motion.div>
                </TabsContent>

                <TabsContent value="settings" className="space-y-6">
                  <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-6"
                  >
                    <motion.div variants={itemVariants}>
                      <CafeProfile userId={userId} onCafeCreated={handleCafeCreated} />
                    </motion.div>
                    <motion.div variants={itemVariants}>
                      <EquipmentManager userId={userId} />
                    </motion.div>
                    <motion.div variants={itemVariants}>
                      <SlotManager userId={userId} />
                    </motion.div>
                  </motion.div>
                </TabsContent>
              </Tabs>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
