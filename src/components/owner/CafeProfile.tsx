// @ts-nocheck
import { useEffect, useState } from "react";
import { supabase, supabaseFrom } from "@/lib/supabase-helpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";

interface CafeData {
  id: string;
  name: string;
  address: string;
  description: string;
  image_url: string;
  contact: string;
}

export function CafeProfile({ userId, onCafeCreated }: { userId: string; onCafeCreated?: () => void }) {
  const [cafe, setCafe] = useState<CafeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  useEffect(() => {
    fetchCafe();
  }, [userId]);

  const fetchCafe = async () => {
    try {
      const { data, error } = await supabase
        .from("cafes")
        .select("*")
        .eq("owner_id", userId)
        .single();

      if (error && error.code !== "PGRST116") {
        throw error;
      }

      if (data) {
        setCafe(data);
        setImagePreview(data.image_url || "");
      }
    } catch (error) {
      console.error("Error fetching cafe:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let imageUrl = cafe?.image_url || "";

      // Upload image if changed (placeholder for now)
      if (imageFile) {
        // In a real app, upload to storage
        // For now, we'll use the preview URL
        imageUrl = imagePreview;
      }

      const formData = new FormData(e.target as HTMLFormElement);
      const cafeData = {
        name: formData.get("name") as string,
        address: formData.get("address") as string,
        description: formData.get("description") as string,
        contact: formData.get("contact") as string,
        image_url: imageUrl,
        owner_id: userId,
      };

      if (cafe) {
        // Update existing cafe
        const { error } = await supabase
          .from("cafes")
          .update(cafeData)
          .eq("id", cafe.id);

        if (error) throw error;
        toast.success("Café profile updated successfully");
      } else {
        // Create new cafe
        const { error } = await supabase
          .from("cafes")
          .insert([cafeData]);

        if (error) throw error;
        toast.success("Café profile created successfully");
        onCafeCreated?.();
      }

      fetchCafe();
    } catch (error: any) {
      toast.error(error.message || "Failed to save café profile");
    } finally {
      setSaving(false);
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
        <CardTitle>Café Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="image">Café Image</Label>
            <div className="flex items-center gap-4">
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Café preview"
                  className="w-32 h-32 object-cover rounded-lg border border-border"
                />
              )}
              <div className="flex-1">
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="cursor-pointer"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Upload a high-quality image of your café
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Café Name *</Label>
              <Input
                id="name"
                name="name"
                defaultValue={cafe?.name || ""}
                required
                placeholder="My Gaming Café"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact">Contact *</Label>
              <Input
                id="contact"
                name="contact"
                type="tel"
                defaultValue={cafe?.contact || ""}
                required
                placeholder="+1 234 567 8900"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              name="address"
              defaultValue={cafe?.address || ""}
              required
              placeholder="123 Gaming St, City, State 12345"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={cafe?.description || ""}
              placeholder="Tell customers about your gaming café..."
              rows={4}
            />
          </div>

          <Button type="submit" variant="neon-glow" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                {cafe ? "Update Profile" : "Create Profile"}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
