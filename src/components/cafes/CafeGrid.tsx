// @ts-nocheck
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { CafeCard } from "./CafeCard";
import { supabaseFrom } from "@/lib/supabase-helpers";
import { Loader2 } from "lucide-react";

interface CafeGridProps {
  searchQuery: string;
  activeFilters: string[];
}

interface Cafe {
  id: string;
  name: string;
  address: string;
  image_url?: string;
  rating?: number;
  reviews_count?: number;
  hours?: string;
  description?: string;
}

export const CafeGrid = ({ searchQuery, activeFilters }: CafeGridProps) => {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCafes();
  }, []);

  const fetchCafes = async () => {
    try {
      const { data, error } = await supabaseFrom("cafes")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCafes(data || []);
    } catch (error) {
      console.error("Error fetching cafes:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCafes = cafes.filter(cafe => {
    const matchesSearch = cafe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         cafe.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-12 w-12 animate-spin text-neon-cyan" />
      </div>
    );
  }

  if (cafes.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-xl text-muted-foreground mb-4">No gaming cafés found yet.</p>
        <p className="text-sm text-muted-foreground">Be the first to add your café!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {filteredCafes.map((cafe, index) => (
        <motion.div
          key={cafe.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.5 }}
        >
          <CafeCard cafe={cafe} />
        </motion.div>
      ))}
      {filteredCafes.length === 0 && (
        <div className="col-span-full text-center py-12">
          <p className="text-muted-foreground">No cafés match your search.</p>
        </div>
      )}
    </div>
  );
};
