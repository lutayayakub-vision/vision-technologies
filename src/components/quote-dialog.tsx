import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { QuoteForm } from "@/components/quote-form";
import type { DeviceType } from "@/lib/site-content";

type QuoteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDevice: DeviceType;
};

export function QuoteDialog({ open, onOpenChange, initialDevice }: QuoteDialogProps) {
  const reduceMotion = useReducedMotion();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal forceMount>
        <AnimatePresence>
          {open && (
            <>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  className="fixed inset-0 z-[70] bg-foreground/25 backdrop-blur-md"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                />
              </Dialog.Overlay>
              <div className="pointer-events-none fixed inset-0 z-[80] grid place-items-center overflow-y-auto p-4">
                <Dialog.Content asChild forceMount>
                  <motion.div
                    className="glass-showcase pointer-events-auto relative max-h-[90vh] w-[min(100%,42rem)] overflow-y-auto rounded-[2rem] p-6 sm:p-8"
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 280, damping: 26 }}
                  >
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close quote form"
                        className="glass absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full transition-transform hover:scale-105"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                    <QuoteForm key={`${open}-${initialDevice}`} initialDevice={initialDevice} mode="dialog" />
                  </motion.div>
                </Dialog.Content>
              </div>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
