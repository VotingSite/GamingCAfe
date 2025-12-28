import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DateTimePicker } from "./DateTimePicker";
import { PaymentFlow } from "./PaymentFlow";
import { ConfirmationView } from "./ConfirmationView";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  slot: any;
  cafe: any;
}

type BookingStep = 'datetime' | 'payment' | 'confirmation';

export const BookingModal = ({ isOpen, onClose, slot, cafe }: BookingModalProps) => {
  const [step, setStep] = useState<BookingStep>('datetime');
  const [bookingData, setBookingData] = useState({
    date: new Date(),
    duration: 1,
  });
  const [bookingId, setBookingId] = useState<string>('');

  const handleDateTimeConfirm = (data: any) => {
    setBookingData(prev => ({ ...prev, ...data }));
    setStep('payment');
  };

  const handlePaymentSuccess = (id: string) => {
    setBookingId(id);
    setStep('confirmation');
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep('datetime');
      setBookingId('');
    }, 300);
  };

  if (!slot) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xl"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", duration: 0.5 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-strong rounded-2xl border-2 border-neon-cyan/30 relative"
          >
            {/* Close Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 text-muted-foreground hover:text-neon-cyan"
            >
              <X className="h-6 w-6" />
            </Button>

            {/* Step Indicator */}
            <div className="flex items-center justify-center gap-2 p-6 border-b border-border/50">
              {(['datetime', 'payment', 'confirmation'] as BookingStep[]).map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                  <div
                    className={`h-2 w-2 rounded-full transition-all duration-300 ${
                      step === s
                        ? 'bg-neon-cyan scale-150 glow-cyan'
                        : i < ['datetime', 'payment', 'confirmation'].indexOf(step)
                        ? 'bg-neon-cyan'
                        : 'bg-muted'
                    }`}
                  />
                  {i < 2 && <div className="h-px w-12 bg-border" />}
                </div>
              ))}
            </div>

            {/* Content */}
            <div className="p-8">
              <AnimatePresence mode="wait">
                {step === 'datetime' && (
                  <DateTimePicker
                    slot={slot}
                    cafe={cafe}
                    onConfirm={handleDateTimeConfirm}
                  />
                )}
                {step === 'payment' && (
                  <PaymentFlow
                    slot={slot}
                    bookingData={bookingData}
                    onSuccess={handlePaymentSuccess}
                    onBack={() => setStep('datetime')}
                  />
                )}
                {step === 'confirmation' && (
                  <ConfirmationView
                    slot={slot}
                    cafe={cafe}
                    bookingData={bookingData}
                    bookingId={bookingId}
                    onClose={handleClose}
                  />
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
