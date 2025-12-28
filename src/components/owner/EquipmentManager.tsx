// @ts-nocheck
import { useEffect, useState } from "react";
import { supabase, supabaseFrom } from "@/lib/supabase-helpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Monitor, Gamepad } from "lucide-react";

interface Equipment {
  id: string;
  type: string;
  quantity: number;
  specs: any;
}

export function EquipmentManager({ userId }: { userId: string }) {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [cafeId, setCafeId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newType, setNewType] = useState<"pc" | "playstation">("pc");
  const [newQuantity, setNewQuantity] = useState(1);

  useEffect(() => {
    fetchEquipment();
  }, [userId]);

  const fetchEquipment = async () => {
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
        .from("equipment")
        .select("*")
        .eq("cafe_id", cafeData.id);

      if (error) throw error;
      setEquipment(data || []);
    } catch (error) {
      console.error("Error fetching equipment:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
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

      const { error } = await supabase
        .from("equipment")
        .insert([{
          cafe_id: cafeData.id,
          type: newType,
          quantity: newQuantity,
        }]);

      if (error) throw error;
      toast.success(`${newType} added successfully`);
      setNewQuantity(1);
      setCafeId(cafeData.id);
      fetchEquipment();
    } catch (error: any) {
      toast.error(error.message || "Failed to add equipment");
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from("equipment")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Equipment removed successfully");
      fetchEquipment();
    } catch (error: any) {
      toast.error(error.message || "Failed to remove equipment");
    }
  };

  const handleUpdate = async (id: string, quantity: number) => {
    try {
      const { error } = await supabase
        .from("equipment")
        .update({ quantity })
        .eq("id", id);

      if (error) throw error;
      toast.success("Quantity updated");
      fetchEquipment();
    } catch (error: any) {
      toast.error(error.message || "Failed to update quantity");
    }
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
        <CardTitle>Equipment Management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add New Equipment */}
        <div className="glass rounded-lg p-4 border border-border space-y-4">
          <h3 className="font-semibold">Add Equipment</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={newType === "pc" ? "neon-glow" : "outline"}
                  onClick={() => setNewType("pc")}
                  className="flex-1"
                >
                  <Monitor className="mr-2 h-4 w-4" />
                  PC
                </Button>
                <Button
                  type="button"
                  variant={newType === "playstation" ? "neon-glow" : "outline"}
                  onClick={() => setNewType("playstation")}
                  className="flex-1"
                >
                  <Gamepad className="mr-2 h-4 w-4" />
                  PlayStation
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={newQuantity}
                onChange={(e) => setNewQuantity(Number(e.target.value))}
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleAdd}
                disabled={adding}
                variant="neon-outline"
                className="w-full"
              >
                {adding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Add
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Equipment List */}
        <div className="space-y-3">
          <h3 className="font-semibold">Current Equipment</h3>
          {equipment.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No equipment added yet. Add your first equipment above.
            </p>
          ) : (
            <div className="space-y-2">
              {equipment.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between glass rounded-lg p-4 border border-border"
                >
                  <div className="flex items-center gap-3">
                    {item.type.toLowerCase() === "pc" ? (
                      <Monitor className="h-5 w-5 text-neon-cyan" />
                    ) : (
                      <Gamepad className="h-5 w-5 text-neon-magenta" />
                    )}
                    <div>
                      <div className="font-medium capitalize">{item.type}</div>
                      <div className="text-sm text-muted-foreground">
                        Quantity: {item.quantity}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleUpdate(item.id, Number(e.target.value))}
                      className="w-20"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(item.id)}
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
