import { motion } from "framer-motion";
import { CheckCircle2, Calendar, Clock, MapPin, Share2, Ticket, Monitor, Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

interface ConfirmationViewProps {
  slot: any;
  cafe: any;
  bookingData: any;
  bookingId: string;
  onClose: () => void;
}

export const ConfirmationView = ({ slot, cafe, bookingData, bookingId, onClose }: ConfirmationViewProps) => {

  const handleShareWhatsApp = () => {
    const message = `🎮 Gaming Café Booking Confirmed!\n\nBooking ID: ${bookingId}\nCafé: ${cafe.name}\nDate: ${format(bookingData.date, 'EEEE, MMMM d, yyyy')}\nTime: ${bookingData.startTime?.slice(0, 5)} - ${bookingData.endTime?.slice(0, 5)}\nAmount: ₹${bookingData.totalAmount}\n\nSee you there! 🚀`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="space-y-8 text-center"
    >
      {/* Success Icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ 
          delay: 0.2,
          type: "spring",
          stiffness: 200,
          damping: 10
        }}
        className="flex justify-center"
      >
        <div className="relative">
          <CheckCircle2 className="h-24 w-24 text-neon-cyan" />
          <motion.div
            className="absolute inset-0 rounded-full bg-neon-cyan/20"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 0, 0.5]
            }}
            transition={{
              duration: 2,
              repeat: Infinity
            }}
          />
        </div>
      </motion.div>

      <div>
        <h2 className="text-4xl font-display font-bold mb-3 text-gradient-neon">
          Booking Confirmed!
        </h2>
        <p className="text-lg text-muted-foreground">
          Your gaming session is all set
        </p>
      </div>

      {/* Booking Ticket Visual */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="flex justify-center"
      >
        <div className="glass-strong rounded-xl p-6 border-2 border-neon-cyan/30 relative overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-neon-cyan/20 to-neon-magenta/20"
            animate={{
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          />
          <div className="relative flex flex-col items-center">
            <div className="p-4 rounded-full bg-background/50 mb-3">
              {slot.type === "PC" ? (
                <Monitor className="h-12 w-12 text-neon-cyan" />
              ) : (
                <Gamepad2 className="h-12 w-12 text-neon-magenta" />
              )}
            </div>
            <p className="text-2xl font-bold text-foreground">{slot.name}</p>
            <p className="text-sm text-muted-foreground">{slot.type}</p>
          </div>
        </div>
      </motion.div>

      {/* Booking ID */}
      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-1">Booking ID</p>
        <p className="text-xl font-mono font-bold text-neon-cyan">{bookingId}</p>
        <p className="text-xs text-muted-foreground mt-2">
          Show this ID at the counter for verification
        </p>
      </div>

      {/* Booking Details */}
      <div className="glass-strong rounded-xl p-8 border-2 border-neon-cyan/30 space-y-4">
        <div className="flex items-start gap-4 text-left">
          <MapPin className="h-5 w-5 text-neon-cyan mt-1 flex-shrink-0" />
          <div>
            <p className="font-semibold mb-1">{cafe.name}</p>
            <p className="text-sm text-muted-foreground">{cafe.address}</p>
          </div>
        </div>

        <div className="flex items-start gap-4 text-left">
          <Calendar className="h-5 w-5 text-neon-cyan mt-1 flex-shrink-0" />
          <div>
            <p className="font-semibold mb-1">
              {format(bookingData.date, 'EEEE, MMMM d, yyyy')}
            </p>
            <p className="text-sm text-muted-foreground">
              {bookingData.startTime?.slice(0, 5)} - {bookingData.endTime?.slice(0, 5)} • {bookingData.duration} hour{bookingData.duration > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4 text-left">
          <Clock className="h-5 w-5 text-neon-cyan mt-1 flex-shrink-0" />
          <div>
            <p className="font-semibold mb-1">{slot.name}</p>
            <p className="text-sm text-muted-foreground">
              {slot.type}
              {slot.specs?.cpu && ` • ${slot.specs.cpu}`}
            </p>
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-border/50">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Total Paid</span>
            <span className="text-3xl font-bold text-neon-cyan">
              ₹{bookingData.totalAmount}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <Button
          variant="outline"
          size="lg"
          className="w-full"
          onClick={handleShareWhatsApp}
        >
          <Share2 className="h-5 w-5 mr-2" />
          Share via WhatsApp
        </Button>
        
        <Button
          size="lg"
          className="w-full text-lg bg-gradient-to-r from-neon-cyan to-neon-magenta hover:opacity-90"
          onClick={onClose}
        >
          Done
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        A confirmation has been sent. Please provide your phone number at the counter for verification.
      </p>
    </motion.div>
  );
};
