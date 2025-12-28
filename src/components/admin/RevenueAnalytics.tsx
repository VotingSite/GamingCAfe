import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, DollarSign, Award, Download } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface RevenueData {
  daily: number;
  weekly: number;
  monthly: number;
  total: number;
  bookings_count: number;
}

interface TopCafe {
  name: string;
  bookings: number;
  revenue: number;
}

export default function RevenueAnalytics() {
  const [revenue, setRevenue] = useState<RevenueData>({ daily: 0, weekly: 0, monthly: 0, total: 0, bookings_count: 0 });
  const [topCafes, setTopCafes] = useState<TopCafe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const { data: bookings } = await supabase
        .from("bookings")
        .select("total_amount, created_at, cafe_id");

      if (!bookings) return;

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      const monthAgo = new Date(today);
      monthAgo.setMonth(monthAgo.getMonth() - 1);

      // Platform fee is ₹10 per booking
      const platformFee = 10;
      
      const daily = bookings.filter(b => new Date(b.created_at) >= today).length * platformFee;
      const weekly = bookings.filter(b => new Date(b.created_at) >= weekAgo).length * platformFee;
      const monthly = bookings.filter(b => new Date(b.created_at) >= monthAgo).length * platformFee;
      const total = bookings.length * platformFee;

      setRevenue({
        daily,
        weekly,
        monthly,
        total,
        bookings_count: bookings.length,
      });

      // Calculate top cafes
      const cafeStats = new Map<string, { bookings: number; revenue: number }>();
      
      for (const booking of bookings) {
        const stats = cafeStats.get(booking.cafe_id) || { bookings: 0, revenue: 0 };
        stats.bookings += 1;
        stats.revenue += platformFee;
        cafeStats.set(booking.cafe_id, stats);
      }

      // Get cafe names
      const cafeIds = Array.from(cafeStats.keys());
      const { data: cafes } = await supabase
        .from("cafes")
        .select("id, name")
        .in("id", cafeIds);

      const topCafesData = Array.from(cafeStats.entries())
        .map(([cafeId, stats]) => ({
          name: cafes?.find(c => c.id === cafeId)?.name || "Unknown",
          bookings: stats.bookings,
          revenue: stats.revenue,
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

      setTopCafes(topCafesData);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      toast({
        title: "Error",
        description: "Failed to load analytics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    const csv = [
      ["Metric", "Value"],
      ["Daily Revenue", `₹${revenue.daily}`],
      ["Weekly Revenue", `₹${revenue.weekly}`],
      ["Monthly Revenue", `₹${revenue.monthly}`],
      ["Total Revenue", `₹${revenue.total}`],
      ["Total Bookings", revenue.bookings_count.toString()],
      [""],
      ["Top Performing Cafés"],
      ["Café Name", "Bookings", "Revenue"],
      ...topCafes.map(cafe => [cafe.name, cafe.bookings.toString(), `₹${cafe.revenue}`]),
    ];

    const csvContent = csv.map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Success",
      description: "Report exported successfully",
    });
  };

  const chartData = [
    { name: "Daily", revenue: revenue.daily },
    { name: "Weekly", revenue: revenue.weekly },
    { name: "Monthly", revenue: revenue.monthly },
  ];

  const pieData = topCafes.map((cafe, index) => ({
    name: cafe.name,
    value: cafe.revenue,
    color: ["#00f5ff", "#ff00f7", "#ffd700", "#00ff9f", "#ff6b6b"][index],
  }));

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
      <motion.div variants={item} className="flex justify-end">
        <Button onClick={exportReport} variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </motion.div>

      <motion.div variants={item} className="grid gap-4 md:grid-cols-4">
        <Card className="glass glow-cyan">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-neon-cyan" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gradient-neon">₹{revenue.daily}</div>
            <p className="text-xs text-muted-foreground mt-1">Platform fees today</p>
          </CardContent>
        </Card>

        <Card className="glass glow-magenta">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-neon-magenta" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gradient-neon">₹{revenue.weekly}</div>
            <p className="text-xs text-muted-foreground mt-1">Last 7 days</p>
          </CardContent>
        </Card>

        <Card className="glass glow-gold">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <Award className="h-4 w-4 text-gold-light" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gradient-neon">₹{revenue.monthly}</div>
            <p className="text-xs text-muted-foreground mt-1">Last 30 days</p>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gradient-neon">₹{revenue.total}</div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        <motion.div variants={item}>
          <Card className="glass">
            <CardHeader>
              <CardTitle>Revenue Trends</CardTitle>
              <CardDescription>Platform fee revenue breakdown (₹10 per booking)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--foreground))" />
                  <YAxis stroke="hsl(var(--foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="revenue" fill="url(#colorGradient)" />
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--neon-cyan))" />
                      <stop offset="100%" stopColor="hsl(var(--neon-magenta))" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="glass">
            <CardHeader>
              <CardTitle>Top Performing Cafés</CardTitle>
              <CardDescription>Revenue distribution by café</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div variants={item}>
        <Card className="glass">
          <CardHeader>
            <CardTitle>Top Performing Cafés</CardTitle>
            <CardDescription>Ranking by total platform revenue generated</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCafes.map((cafe, index) => (
                <div key={cafe.name} className="flex items-center justify-between p-4 border-animated rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold text-gradient-gold">#{index + 1}</div>
                    <div>
                      <p className="font-semibold">{cafe.name}</p>
                      <p className="text-sm text-muted-foreground">{cafe.bookings} bookings</p>
                    </div>
                  </div>
                  <div className="text-xl font-bold text-gradient-neon">₹{cafe.revenue}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
