// @ts-nocheck
import { useEffect, useState } from "react";
import { supabase, supabaseFrom } from "@/lib/supabase-helpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, Gamepad, Calendar, DollarSign } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface StatsData {
  totalPCs: number;
  totalPS: number;
  availablePCs: number;
  availablePS: number;
  bookedPCs: number;
  bookedPS: number;
  totalSlots: number;
  bookedSlots: number;
  dailyRevenue: number;
  weeklyRevenue: number;
}

export function DashboardStats({ userId }: { userId: string }) {
  const [stats, setStats] = useState<StatsData>({
    totalPCs: 0,
    totalPS: 0,
    availablePCs: 0,
    availablePS: 0,
    bookedPCs: 0,
    bookedPS: 0,
    totalSlots: 0,
    bookedSlots: 0,
    dailyRevenue: 0,
    weeklyRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [cafeId, setCafeId] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, [userId]);

  useEffect(() => {
    if (!cafeId) return;

    // Set up realtime subscription for bookings
    const channel = supabase
      .channel('bookings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `cafe_id=eq.${cafeId}`
        },
        () => {
          console.log('Booking changed, refreshing stats...');
          fetchStats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [cafeId]);

  const fetchStats = async () => {
    try {
      // Get cafe_id for the owner
      const { data: cafeData } = await supabase
        .from("cafes")
        .select("id")
        .eq("owner_id", userId)
        .single();

      if (!cafeData) {
        setLoading(false);
        return;
      }

      const cafeId = cafeData.id;
      setCafeId(cafeId);

      // Fetch all slots with their types
      const { data: allSlots } = await supabase
        .from("slots")
        .select("id, type")
        .eq("cafe_id", cafeId);

      const totalPCs = allSlots?.filter(s => s.type === "PC").length || 0;
      const totalPS = allSlots?.filter(s => s.type === "PlayStation").length || 0;
      const totalSlots = allSlots?.length || 0;

      // Fetch current bookings (today's active bookings)
      const today = new Date().toISOString().split("T")[0];
      const { data: currentBookings } = await supabase
        .from("bookings")
        .select("slot_id, slots(type)")
        .eq("cafe_id", cafeId)
        .eq("booking_date", today)
        .eq("status", "confirmed");

      // Count booked PCs and PlayStations
      const bookedPCs = currentBookings?.filter(b => b.slots?.type === "PC").length || 0;
      const bookedPS = currentBookings?.filter(b => b.slots?.type === "PlayStation").length || 0;

      // Calculate available
      const availablePCs = totalPCs - bookedPCs;
      const availablePS = totalPS - bookedPS;

      // Fetch all bookings for revenue
      const { data: bookings } = await supabase
        .from("bookings")
        .select("total_amount, booking_date, status")
        .eq("cafe_id", cafeId)
        .eq("status", "confirmed");

      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

      const bookedSlots = bookings?.length || 0;
      const dailyRevenue = bookings?.filter(b => b.booking_date === today).reduce((sum, b) => sum + Number(b.total_amount), 0) || 0;
      const weeklyRevenue = bookings?.filter(b => b.booking_date >= weekAgo).reduce((sum, b) => sum + Number(b.total_amount), 0) || 0;

      setStats({
        totalPCs,
        totalPS,
        availablePCs,
        availablePS,
        bookedPCs,
        bookedPS,
        totalSlots,
        bookedSlots,
        dailyRevenue,
        weeklyRevenue,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const availabilityCards = [
    {
      title: "PC Stations",
      icon: Monitor,
      total: stats.totalPCs,
      available: stats.availablePCs,
      booked: stats.bookedPCs,
      color: "text-neon-cyan",
      bgColor: "bg-neon-cyan/10"
    },
    {
      title: "PlayStation Stations",
      icon: Gamepad,
      total: stats.totalPS,
      available: stats.availablePS,
      booked: stats.bookedPS,
      color: "text-neon-magenta",
      bgColor: "bg-neon-magenta/10"
    },
  ];

  const statsCards = [
    { title: "Total Slots", value: stats.totalSlots, icon: Calendar, color: "text-gold" },
    { title: "Booked Slots", value: stats.bookedSlots, icon: Calendar, color: "text-green-500" },
  ];

  const revenueData = [
    { name: "Daily", revenue: stats.dailyRevenue },
    { name: "Weekly", revenue: stats.weeklyRevenue },
  ];

  const equipmentData = [
    { name: "PCs", value: stats.totalPCs },
    { name: "PlayStations", value: stats.totalPS },
  ];

  const COLORS = ["hsl(var(--neon-cyan))", "hsl(var(--neon-magenta))"];

  if (loading) {
    return <div>Loading stats...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Availability Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {availabilityCards.map((item) => (
          <Card key={item.title} className="glass border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${item.bgColor}`}>
                  <item.icon className={`h-6 w-6 ${item.color}`} />
                </div>
                <CardTitle className="text-lg">{item.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Available</span>
                  <span className="font-bold text-lg text-green-500">
                    {item.available} / {item.total}
                  </span>
                </div>
                <div className="flex gap-1">
                  {Array.from({ length: item.total }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-2 flex-1 rounded-full transition-colors ${
                        i < item.booked ? "bg-red-500" : "bg-green-500"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
                <div>
                  <p className="text-xs text-muted-foreground">Available</p>
                  <p className="text-xl font-bold text-green-500">{item.available}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Booked</p>
                  <p className="text-xl font-bold text-red-500">{item.booked}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {statsCards.map((stat) => (
          <Card key={stat.title} className="glass border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-gold" />
              Revenue Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--foreground))" />
                <YAxis stroke="hsl(var(--foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))" 
                  }} 
                />
                <Bar dataKey="revenue" fill="hsl(var(--gold))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass border-border">
          <CardHeader>
            <CardTitle>Equipment Distribution</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={equipmentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {equipmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
