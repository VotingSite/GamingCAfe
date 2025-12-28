import { useEffect, useState, useMemo, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, Calendar, Monitor, Gamepad2 } from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, subDays, startOfWeek, endOfWeek, isToday } from "date-fns";
import { RevenueAnalyticsSkeleton } from "@/components/ui/skeleton-loaders";

interface RevenueData {
  dailyEarnings: number;
  weeklyData: { day: string; amount: number }[];
  monthlyData: { week: string; amount: number }[];
  topRevenueDay: { date: string; amount: number };
  pcRevenue: number;
  psRevenue: number;
  avgRevenuePerBooking: number;
  totalBookings: number;
}

export function RevenueAnalytics({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RevenueData | null>(null);

  const fetchRevenueData = useCallback(async () => {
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
        .select(`*, slots!inner(type)`)
        .eq("cafe_id", cafeData.id)
        .in("status", ["confirmed", "completed"]);

      if (!bookings || bookings.length === 0) {
        setData({
          dailyEarnings: 0,
          weeklyData: [],
          monthlyData: [],
          topRevenueDay: { date: "N/A", amount: 0 },
          pcRevenue: 0,
          psRevenue: 0,
          avgRevenuePerBooking: 0,
          totalBookings: 0,
        });
        setLoading(false);
        return;
      }

      const today = new Date();
      
      const dailyEarnings = bookings
        .filter(b => isToday(new Date(b.booking_date)))
        .reduce((sum, b) => sum + Number(b.total_amount), 0);

      const weeklyData = [];
      for (let i = 6; i >= 0; i--) {
        const date = subDays(today, i);
        const dayBookings = bookings.filter(b => 
          format(new Date(b.booking_date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
        );
        weeklyData.push({
          day: format(date, 'EEE'),
          amount: dayBookings.reduce((sum, b) => sum + Number(b.total_amount), 0),
        });
      }

      const monthlyData = [];
      for (let i = 3; i >= 0; i--) {
        const weekStart = startOfWeek(subDays(today, i * 7));
        const weekEnd = endOfWeek(subDays(today, i * 7));
        const weekBookings = bookings.filter(b => {
          const bookingDate = new Date(b.booking_date);
          return bookingDate >= weekStart && bookingDate <= weekEnd;
        });
        monthlyData.push({
          week: `Week ${4 - i}`,
          amount: weekBookings.reduce((sum, b) => sum + Number(b.total_amount), 0),
        });
      }

      const revenueByDay: Record<string, number> = {};
      bookings.forEach(b => {
        revenueByDay[b.booking_date] = (revenueByDay[b.booking_date] || 0) + Number(b.total_amount);
      });
      const topDay = Object.entries(revenueByDay).sort((a, b) => b[1] - a[1])[0];
      const topRevenueDay = topDay 
        ? { date: format(new Date(topDay[0]), 'MMM dd, yyyy'), amount: topDay[1] }
        : { date: "N/A", amount: 0 };

      const pcRevenue = bookings
        .filter(b => (b.slots as any)?.type === "PC")
        .reduce((sum, b) => sum + Number(b.total_amount), 0);
      
      const psRevenue = bookings
        .filter(b => (b.slots as any)?.type === "PlayStation")
        .reduce((sum, b) => sum + Number(b.total_amount), 0);

      const totalRevenue = bookings.reduce((sum, b) => sum + Number(b.total_amount), 0);
      const avgRevenuePerBooking = bookings.length > 0 ? totalRevenue / bookings.length : 0;

      setData({
        dailyEarnings,
        weeklyData,
        monthlyData,
        topRevenueDay,
        pcRevenue,
        psRevenue,
        avgRevenuePerBooking,
        totalBookings: bookings.length,
      });
    } catch (error) {
      console.error("Error fetching revenue data:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchRevenueData();
  }, [fetchRevenueData]);

  const containerVariants = useMemo(() => ({
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
  }), []);

  const itemVariants = useMemo(() => ({
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2 } }
  }), []);

  if (loading) return <RevenueAnalyticsSkeleton />;

  if (!data) {
    return (
      <Card className="glass border-border">
        <CardContent className="py-8 text-center text-muted-foreground">
          No café found. Please create your café profile first.
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <Card className="glass border-border overflow-hidden">
        <CardHeader className="border-b border-border/50">
          <CardTitle className="flex items-center gap-2 text-gradient-neon">
            <DollarSign className="h-6 w-6 text-neon-green" />
            Revenue & Earnings
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div variants={itemVariants}>
              <div className="glass rounded-xl p-4 border border-neon-green/30 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-neon-green/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative">
                  <p className="text-sm text-muted-foreground">Today's Earnings</p>
                  <p className="text-3xl font-bold text-neon-green mt-1">₹{data.dailyEarnings.toFixed(0)}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{format(new Date(), 'MMM dd, yyyy')}</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <div className="glass rounded-xl p-4 border border-neon-cyan/30 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative">
                  <p className="text-sm text-muted-foreground">Top Revenue Day</p>
                  <p className="text-3xl font-bold text-neon-cyan mt-1">₹{data.topRevenueDay.amount.toFixed(0)}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                    <TrendingUp className="h-3 w-3" />
                    <span>{data.topRevenueDay.date}</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <div className="glass rounded-xl p-4 border border-gold/30 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-gold/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative">
                  <p className="text-sm text-muted-foreground">Total Bookings</p>
                  <p className="text-3xl font-bold text-gold mt-1">{data.totalBookings}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                    <span>All time bookings</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <div className="glass rounded-xl p-4 border border-neon-magenta/30 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-neon-magenta/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative">
                  <p className="text-sm text-muted-foreground">Avg per Booking</p>
                  <p className="text-3xl font-bold text-neon-magenta mt-1">₹{data.avgRevenuePerBooking.toFixed(0)}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                    <span>Average revenue</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div variants={itemVariants}>
              <div className="glass rounded-xl p-4 border border-border">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-neon-cyan" />
                  Weekly Earnings
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={data.weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(0,255,255,0.3)', borderRadius: '8px' }}
                      formatter={(value: number) => [`₹${value}`, 'Revenue']}
                    />
                    <Line type="monotone" dataKey="amount" stroke="#00ffff" strokeWidth={3} dot={{ fill: '#00ffff', strokeWidth: 2 }} activeDot={{ r: 6, fill: '#00ffff', stroke: '#fff' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <div className="glass rounded-xl p-4 border border-border">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-neon-magenta" />
                  Monthly Overview
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={data.monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="week" stroke="rgba(255,255,255,0.5)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,0,255,0.3)', borderRadius: '8px' }}
                      formatter={(value: number) => [`₹${value}`, 'Revenue']}
                    />
                    <Bar dataKey="amount" fill="url(#barGradient)" radius={[4, 4, 0, 0]} />
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ff00ff" />
                        <stop offset="100%" stopColor="#8b00ff" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          <motion.div variants={itemVariants}>
            <div className="glass rounded-xl p-4 border border-border">
              <h3 className="font-semibold mb-4">Bookings Breakdown</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-4 p-4 rounded-lg bg-neon-cyan/5 border border-neon-cyan/20">
                  <div className="p-3 rounded-full bg-neon-cyan/20">
                    <Monitor className="h-6 w-6 text-neon-cyan" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">PC Revenue</p>
                    <p className="text-2xl font-bold text-neon-cyan">₹{data.pcRevenue.toFixed(0)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-lg bg-neon-magenta/5 border border-neon-magenta/20">
                  <div className="p-3 rounded-full bg-neon-magenta/20">
                    <Gamepad2 className="h-6 w-6 text-neon-magenta" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">PlayStation Revenue</p>
                    <p className="text-2xl font-bold text-neon-magenta">₹{data.psRevenue.toFixed(0)}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}