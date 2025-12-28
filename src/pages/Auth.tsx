import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Gamepad2, Loader2, Phone } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState<"user" | "owner">("user");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/");
      }
    });
  }, [navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        
        // Check user role from database
        const { data: roleData, error: roleError } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id)
          .maybeSingle();
        
        if (!roleError && roleData) {
          const userRole = (roleData as any).role;
          toast.success("Welcome back!");
          
          if (userRole === "admin") {
            navigate("/admin-dashboard");
          } else if (userRole === "owner") {
            navigate("/owner/dashboard");
          } else {
            navigate("/cafes");
          }
        } else {
          toast.success("Welcome back!");
          navigate("/cafes");
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: {
              name,
              role,
              phone_number: phoneNumber,
            },
          },
        });

        if (error) throw error;
        
        if (data.user) {
          // Update profile with phone number
          await supabase
            .from("profiles")
            .update({ phone_number: phoneNumber })
            .eq("id", data.user.id);
          
          // Insert user role into user_roles table
          await supabase
            .from("user_roles")
            .insert({ user_id: data.user.id, role: role });
        }
        
        toast.success("Account created successfully!");
        
        // Redirect based on role after role is saved
        if (role === "owner") {
          navigate("/owner/dashboard");
        } else {
          navigate("/cafes");
        }
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/5 via-background to-neon-magenta/5" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-cyan/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-magenta/10 rounded-full blur-[120px]" />

      <Card className="w-full max-w-md relative glass border-border">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="relative">
              <Gamepad2 className="h-10 w-10 text-neon-cyan" />
              <div className="absolute inset-0 blur-lg bg-neon-cyan opacity-50" />
            </div>
            <span className="font-display text-3xl font-bold text-gradient-neon">
              GameHub OS
            </span>
          </div>
          <CardTitle className="text-2xl text-center">
            {isLogin ? "Welcome Back" : "Create Account"}
          </CardTitle>
          <CardDescription className="text-center">
            {isLogin
              ? "Sign in to manage your gaming cafe"
              : "Join GameHub OS and start your journey"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-neon-cyan" />
                    Phone Number
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="9876543210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    required
                    minLength={10}
                    maxLength={10}
                  />
                  <p className="text-xs text-muted-foreground">
                    Used for booking verification at the café
                  </p>
                </div>

                <div className="space-y-3">
                  <Label>I am a</Label>
                  <RadioGroup value={role} onValueChange={(value: "user" | "owner") => setRole(value)}>
                    <div className="flex items-center space-x-2 glass rounded-lg p-3 border border-border hover:border-neon-cyan/50 transition-colors">
                      <RadioGroupItem value="user" id="user" />
                      <Label htmlFor="user" className="cursor-pointer flex-1">
                        <div className="font-semibold">Customer</div>
                        <div className="text-xs text-muted-foreground">Browse and book gaming slots</div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 glass rounded-lg p-3 border border-border hover:border-neon-cyan/50 transition-colors">
                      <RadioGroupItem value="owner" id="owner" />
                      <Label htmlFor="owner" className="cursor-pointer flex-1">
                        <div className="font-semibold">Café Owner</div>
                        <div className="text-xs text-muted-foreground">Manage your gaming café</div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              variant="neon-glow"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Please wait...
                </>
              ) : isLogin ? (
                "Sign In"
              ) : (
                "Create Account"
              )}
            </Button>

            <div className="text-center text-sm relative z-50">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-neon-cyan hover:text-neon-cyan-glow transition-colors font-semibold underline underline-offset-4 decoration-neon-cyan/40 hover:decoration-neon-cyan cursor-pointer"
              >
                {isLogin
                  ? "Don't have an account? Sign up"
                  : "Already have an account? Sign in"}
              </button>
            </div>
          </form>
        </CardContent>
        
        {/* Back to Home Button */}
        <div className="px-6 pb-6">
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate("/")}
            className="w-full glass-strong border-2 border-neon-cyan/50 hover:border-neon-cyan hover:bg-neon-cyan/20 hover:scale-[1.02] transition-all duration-300 shadow-lg shadow-neon-cyan/20 hover:shadow-neon-cyan/40"
          >
            <div className="flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 text-neon-cyan glow-cyan" />
              <span className="font-display font-bold text-lg text-gradient-neon">
                Back to GameHub OS
              </span>
            </div>
          </Button>
        </div>
      </Card>
    </div>
  );
}
