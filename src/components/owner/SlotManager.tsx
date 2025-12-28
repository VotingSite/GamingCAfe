// @ts-nocheck
import { useEffect, useState } from "react";
import { supabase, supabaseFrom } from "@/lib/supabase-helpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Edit, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Slot {
  id: string;
  name: string;
  type: string;
  hourly_rate: number;
  status: string;
  specs: any;
  bookedCount?: number;
  availableCount?: number;
}

export function SlotManager({ userId }: { userId: string }) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [cafeId, setCafeId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "PC",
    hourly_rate: 10,
    status: "available",
  });

  useEffect(() => {
    fetchSlots();
  }, [userId]);

  const fetchSlots = async () => {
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

      setCafeId(cafeData.id);

      const { data, error } = await supabase
        .from("slots")
        .select("*")
        .eq("cafe_id", cafeData.id)
        .order("name");

      if (error) throw error;
      
      // Fetch booking counts for each slot
      const slotsWithBookings = await Promise.all(
        (data || []).map(async (slot) => {
          const { data: bookings } = await supabase
            .from("bookings")
            .select("id, status")
            .eq("slot_id", slot.id)
            .eq("status", "confirmed");
          
          return {
            ...slot,
            bookedCount: bookings?.length || 0,
          };
        })
      );
      
      setSlots(slotsWithBookings);
    } catch (error) {
      console.error("Error fetching slots:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setAdding(true);
    try {
      // Refetch café to get latest cafeId
      const { data: cafeData } = await supabase
        .from("cafes")
        .select("id")
        .eq("owner_id", userId)
        .maybeSingle();

      if (!cafeData) {
        toast.error("Please create a café profile first");
        setAdding(false);
        return;
      }

      const slotData = {
        cafe_id: cafeData.id,
        ...formData,
      };

      if (editingId) {
        const { error } = await supabase
          .from("slots")
          .update(slotData)
          .eq("id", editingId);

        if (error) throw error;
        toast.success("Slot updated successfully");
        setEditingId(null);
      } else {
        const { error } = await supabase
          .from("slots")
          .insert([slotData]);

        if (error) throw error;
        toast.success("Slot added successfully");
      }

      setFormData({
        name: "",
        type: "PC",
        hourly_rate: 10,
        status: "available",
      });
      setCafeId(cafeData.id);
      fetchSlots();
    } catch (error: any) {
      toast.error(error.message || "Failed to save slot");
    } finally {
      setAdding(false);
    }
  };

  const handleEdit = (slot: Slot) => {
    setFormData({
      name: slot.name,
      type: slot.type,
      hourly_rate: Number(slot.hourly_rate),
      status: slot.status,
    });
    setEditingId(slot.id);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from("slots")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Slot removed successfully");
      fetchSlots();
    } catch (error: any) {
      toast.error(error.message || "Failed to remove slot");
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      name: "",
      type: "PC",
      hourly_rate: 10,
      status: "available",
    });
  };

  if (loading) {
    return (
      <Card className="glass border-border">
        <CardContent className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-neon-cyan" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass border-border">
      <CardHeader>
        <CardTitle>Slot Management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add/Edit Slot Form */}
        <form onSubmit={handleSubmit} className="glass rounded-lg p-4 border border-border space-y-4">
          <h3 className="font-semibold">
            {editingId ? "Edit Slot" : "Add New Slot"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="slot-name">Slot Name *</Label>
              <Input
                id="slot-name"
                placeholder="e.g., Slot A1"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slot-type">Type *</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger id="slot-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PC">PC</SelectItem>
                  <SelectItem value="PlayStation">PlayStation</SelectItem>
                  <SelectItem value="VIP Room">VIP Room</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hourly-rate">Hourly Rate ($) *</Label>
              <Input
                id="hourly-rate"
                type="number"
                min="1"
                step="0.01"
                value={formData.hourly_rate}
                onChange={(e) => setFormData({ ...formData, hourly_rate: Number(e.target.value) })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slot-status">Status *</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger id="slot-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="booked">Booked</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={adding}
              variant="neon-glow"
            >
              {adding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : editingId ? (
                <>
                  <Edit className="mr-2 h-4 w-4" />
                  Update Slot
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Slot
                </>
              )}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelEdit}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>

        {/* Slots List */}
        <div className="space-y-3">
          <h3 className="font-semibold">Current Slots</h3>
          {slots.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No slots added yet. Create your first slot above.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {slots.map((slot) => (
                <div
                  key={slot.id}
                  className="glass rounded-lg p-4 border border-border space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold">{slot.name}</h4>
                      <p className="text-sm text-muted-foreground">{slot.type}</p>
                    </div>
                    <Badge
                      variant={slot.status === "available" ? "default" : "secondary"}
                    >
                      {slot.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-gold" />
                    <span className="text-gold font-semibold">
                      ${slot.hourly_rate}/hour
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm pt-1">
                    <span className="text-muted-foreground">
                      Bookings: <span className="text-foreground font-medium">{slot.bookedCount || 0}</span>
                    </span>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(slot)}
                      className="flex-1"
                    >
                      <Edit className="mr-2 h-3 w-3" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(slot.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
