import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, XCircle, Monitor, Gamepad2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface CafeData {
  id: string;
  name: string;
  address: string;
  verified: boolean;
  status: string;
  owner_email: string;
  total_bookings: number;
  pc_count: number;
  ps_count: number;
}

export default function CafeManagement() {
  const [cafes, setCafes] = useState<CafeData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCafes();
  }, []);

  const fetchCafes = async () => {
    try {
      const { data: cafesData } = await supabase
        .from("cafes")
        .select("*");

      if (!cafesData) return;

      const cafesWithStats = await Promise.all(
        cafesData.map(async (cafe) => {
          // Get owner email
          const { data: ownerData } = await supabase
            .from("profiles")
            .select("email")
            .eq("id", cafe.owner_id)
            .maybeSingle();

          // Get booking count
          const { data: bookings } = await supabase
            .from("bookings")
            .select("id")
            .eq("cafe_id", cafe.id);

          // Get equipment counts
          const { data: slots } = await supabase
            .from("slots")
            .select("type")
            .eq("cafe_id", cafe.id);

          const pc_count = slots?.filter(s => s.type === "pc").length || 0;
          const ps_count = slots?.filter(s => s.type === "playstation").length || 0;

          return {
            id: cafe.id,
            name: cafe.name,
            address: cafe.address,
            verified: cafe.verified || false,
            status: cafe.status || "active",
            owner_email: ownerData?.email || "Unknown",
            total_bookings: bookings?.length || 0,
            pc_count,
            ps_count,
          };
        })
      );

      setCafes(cafesWithStats);
    } catch (error) {
      console.error("Error fetching cafes:", error);
      toast({
        title: "Error",
        description: "Failed to load cafés",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleVerification = async (cafeId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("cafes")
        .update({ verified: !currentStatus })
        .eq("id", cafeId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Café ${!currentStatus ? "verified" : "unverified"} successfully`,
      });

      fetchCafes();
    } catch (error) {
      console.error("Error updating café:", error);
      toast({
        title: "Error",
        description: "Failed to update café",
        variant: "destructive",
      });
    }
  };

  const toggleStatus = async (cafeId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      const { error } = await supabase
        .from("cafes")
        .update({ status: newStatus })
        .eq("id", cafeId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Café ${newStatus === "active" ? "activated" : "deactivated"} successfully`,
      });

      fetchCafes();
    } catch (error) {
      console.error("Error updating café:", error);
      toast({
        title: "Error",
        description: "Failed to update café",
        variant: "destructive",
      });
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div variants={item} className="grid gap-4 md:grid-cols-3">
        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cafés</CardTitle>
            <Monitor className="h-4 w-4 text-neon-cyan" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gradient-neon">{cafes.length}</div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verified Cafés</CardTitle>
            <CheckCircle className="h-4 w-4 text-neon-magenta" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gradient-neon">
              {cafes.filter(c => c.verified).length}
            </div>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Cafés</CardTitle>
            <Gamepad2 className="h-4 w-4 text-gold-light" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gradient-neon">
              {cafes.filter(c => c.status === "active").length}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card className="glass">
          <CardHeader>
            <CardTitle>All Gaming Cafés</CardTitle>
            <CardDescription>Manage café verification and status</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Café Name</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Equipment</TableHead>
                  <TableHead className="text-right">Bookings</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Verified</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cafes.map((cafe) => (
                  <TableRow key={cafe.id}>
                    <TableCell className="font-medium">{cafe.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{cafe.owner_email}</TableCell>
                    <TableCell>
                      <div className="flex gap-2 text-sm">
                        <span className="text-neon-cyan">{cafe.pc_count} PCs</span>
                        <span className="text-neon-magenta">{cafe.ps_count} PS</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{cafe.total_bookings}</TableCell>
                    <TableCell>
                      <Badge variant={cafe.status === "active" ? "default" : "secondary"}>
                        {cafe.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {cafe.verified ? (
                        <CheckCircle className="h-5 w-5 text-neon-cyan" />
                      ) : (
                        <XCircle className="h-5 w-5 text-muted-foreground" />
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleVerification(cafe.id, cafe.verified)}
                      >
                        {cafe.verified ? "Unverify" : "Verify"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleStatus(cafe.id, cafe.status)}
                      >
                        {cafe.status === "active" ? "Deactivate" : "Activate"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
