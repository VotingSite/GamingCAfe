import { motion } from "framer-motion";
import { useState } from "react";
import { Smartphone, Lock, QrCode, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabaseFrom } from "@/lib/supabase-helpers";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface PaymentFlowProps {
  slot: any;
  bookingData: any;
  onSuccess: (bookingId: string) => void;
  onBack: () => void;
}

type PaymentMethod = "upi" | "gpay" | "phonepe" | "paytm";

export const PaymentFlow = ({ slot, bookingData, onSuccess, onBack }: PaymentFlowProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [upiId, setUpiId] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please sign in to book");
        setIsProcessing(false);
        return;
      }

      // Simulate payment processing via UPI
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate unique booking ID
      const timestamp = Date.now();
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const bookingId = `CBK-${timestamp}-${randomDigits}`;

      // Create booking in database
      const { error } = await supabaseFrom("bookings").insert([{
        user_id: user.id,
        cafe_id: slot.cafe_id,
        slot_id: slot.id,
        booking_date: format(bookingData.date, 'yyyy-MM-dd'),
        start_time: bookingData.startTime,
        end_time: bookingData.endTime,
        total_amount: bookingData.totalAmount,
        status: 'confirmed',
        booking_id: bookingId
      }] as any);

      if (error) throw error;

      toast.success("Payment successful! Booking confirmed!");
      onSuccess(bookingId);
    } catch (error) {
      console.error("Booking error:", error);
      toast.error("Failed to process payment");
    } finally {
      setIsProcessing(false);
    }
  };

  const paymentMethods = [
    { id: "upi", name: "UPI ID", icon: QrCode, description: "Pay using any UPI app" },
    { id: "gpay", name: "Google Pay", icon: Wallet, description: "Fast & secure" },
    { id: "phonepe", name: "PhonePe", icon: Smartphone, description: "Quick payments" },
    { id: "paytm", name: "Paytm", icon: Wallet, description: "Trusted by millions" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-3xl font-display font-bold mb-2 text-gradient-neon">
          Payment Details
        </h2>
        <p className="text-muted-foreground">
          Pay securely using UPI
        </p>
      </div>

      {/* Summary Card */}
      <div className="glass-strong rounded-xl p-6 border-2 border-neon-cyan/30">
        <h3 className="font-semibold mb-4 text-neon-cyan">Booking Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Station</span>
            <span className="font-medium">{slot.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Date</span>
            <span className="font-medium">
              {format(bookingData.date, 'PPP')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Time</span>
            <span className="font-medium">
              {bookingData.startTime?.slice(0, 5)} - {bookingData.endTime?.slice(0, 5)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Duration</span>
            <span className="font-medium">{bookingData.duration} hour{bookingData.duration > 1 ? 's' : ''}</span>
          </div>
          <div className="pt-2 mt-2 border-t border-border/50 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Slot charges</span>
              <span>₹{bookingData.slotCharges}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Booking charge</span>
              <span>₹{bookingData.bookingCharge}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t border-border/50 pt-2">
              <span className="text-neon-cyan">Total</span>
              <span className="text-2xl text-neon-cyan">₹{bookingData.totalAmount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="glass rounded-xl p-6 border border-border/50 space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Smartphone className="h-5 w-5 text-neon-cyan" />
            <span className="font-semibold text-neon-cyan">Choose Payment Method</span>
          </div>

          {/* Payment Method Selection */}
          <RadioGroup 
            value={paymentMethod} 
            onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}
            className="grid grid-cols-2 gap-3"
          >
            {paymentMethods.map((method) => {
              const IconComponent = method.icon;
              return (
                <div key={method.id} className="relative">
                  <RadioGroupItem 
                    value={method.id} 
                    id={method.id} 
                    className="peer sr-only" 
                  />
                  <Label 
                    htmlFor={method.id} 
                    className="flex flex-col items-center gap-2 p-4 glass-strong rounded-xl border-2 border-border/50 cursor-pointer transition-all duration-300 hover:border-neon-cyan/50 peer-data-[state=checked]:border-neon-cyan peer-data-[state=checked]:bg-neon-cyan/10 peer-data-[state=checked]:shadow-lg peer-data-[state=checked]:shadow-neon-cyan/20"
                  >
                    <IconComponent className="h-6 w-6 text-neon-cyan" />
                    <span className="font-semibold text-sm">{method.name}</span>
                    <span className="text-xs text-muted-foreground">{method.description}</span>
                  </Label>
                </div>
              );
            })}
          </RadioGroup>

          {/* UPI ID Input */}
          {paymentMethod === "upi" && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 pt-4"
            >
              <Label htmlFor="upiId">Enter UPI ID</Label>
              <Input
                id="upiId"
                type="text"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="glass-strong border-neon-cyan/20 focus:border-neon-cyan"
                required={paymentMethod === "upi"}
              />
            </motion.div>
          )}

          {/* App Payment Info */}
          {paymentMethod !== "upi" && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-4"
            >
              <div className="glass-strong rounded-lg p-4 border border-neon-cyan/30 text-center">
                <QrCode className="h-12 w-12 text-neon-cyan mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                  You will be redirected to {paymentMethods.find(m => m.id === paymentMethod)?.name} to complete payment
                </p>
              </div>
            </motion.div>
          )}

          <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2">
            <Lock className="h-4 w-4 text-neon-cyan" />
            <span>Your payment is secured with 256-bit encryption</span>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onBack}
            className="flex-1"
            disabled={isProcessing}
          >
            Back
          </Button>
          <Button
            type="submit"
            size="lg"
            className="flex-1 text-lg relative overflow-hidden bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
                Processing...
              </>
            ) : (
              `Pay ₹${bookingData.totalAmount}`
            )}
          </Button>
        </div>
      </form>
    </motion.div>
  );
};
