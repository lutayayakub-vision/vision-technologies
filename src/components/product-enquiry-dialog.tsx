import * as Dialog from "@radix-ui/react-dialog";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { Product } from "@/lib/products";
import { submitProductEnquiry } from "@/lib/products.functions";

const fieldClass = "mt-2 w-full glass rounded-xl px-4 py-3 text-sm outline-hidden transition focus:border-primary focus:ring-3 focus:ring-primary/20";

export function ProductEnquiryDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const reduceMotion = useReducedMotion();
  const submit = useServerFn(submitProductEnquiry);
  const mutation = useMutation({ mutationFn: submit });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState("");

  useEffect(() => {
    if (!product) return;
    setMessage("");
    setTrap("");
    mutation.reset();
  }, [product, mutation.reset]);

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!product) return;
    mutation.mutate({ data: { productId: product.id, name, email, message, trap } });
  };

  return (
    <Dialog.Root open={product !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal forceMount>
        <AnimatePresence>
          {product && (
            <>
              <Dialog.Overlay asChild forceMount>
                <motion.div className="fixed inset-0 z-[70] bg-foreground/25 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} />
              </Dialog.Overlay>
              <div className="pointer-events-none fixed inset-0 z-[80] grid place-items-center overflow-y-auto p-4">
                <Dialog.Content asChild forceMount>
                  <motion.div className="glass-showcase pointer-events-auto relative max-h-[90vh] w-[min(100%,34rem)] overflow-y-auto rounded-[2rem] p-6 sm:p-8" initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 280, damping: 26 }}>
                    <Dialog.Close asChild>
                      <button type="button" aria-label="Close product enquiry" className="glass absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full"><X className="h-4 w-4" /></button>
                    </Dialog.Close>
                    {mutation.data?.ok ? (
                      <div className="py-8 text-center" role="status">
                        <div className="bg-brand mx-auto grid h-16 w-16 place-items-center rounded-full text-primary-foreground"><Check className="h-8 w-8" /></div>
                        <Dialog.Title className="mt-6 font-display text-3xl font-bold">Enquiry received</Dialog.Title>
                        <Dialog.Description className="mt-3 text-muted-foreground">The team will reply about {product.name}. Reference {mutation.data.id.slice(0, 8).toUpperCase()}.</Dialog.Description>
                        <button type="button" onClick={onClose} className="glass action-sheen mt-8 rounded-full px-6 py-3 font-semibold"><span className="relative z-10">Continue browsing</span></button>
                      </div>
                    ) : (
                      <>
                        <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Product enquiry</span>
                        <Dialog.Title className="mt-2 pr-10 font-display text-3xl font-bold">Ask about {product.name}</Dialog.Title>
                        <Dialog.Description className="mt-3 text-sm text-muted-foreground">No payment is taken here. The team will confirm availability, pricing and delivery with you.</Dialog.Description>
                        <form onSubmit={send} className="mt-7 grid gap-5">
                          <div className="hidden" aria-hidden="true"><label htmlFor="product-company">Company</label><input id="product-company" value={trap} onChange={(event) => setTrap(event.target.value)} tabIndex={-1} autoComplete="off" /></div>
                          <label className="text-sm font-semibold">Your name<input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" minLength={2} maxLength={100} required /></label>
                          <label className="text-sm font-semibold">Email address<input className={fieldClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={160} required /></label>
                          <label className="text-sm font-semibold">What would you like to know?<textarea className={`${fieldClass} min-h-28 resize-y`} value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} placeholder="Quantity, delivery region or product questions" /></label>
                          {(mutation.data && !mutation.data.ok || mutation.isError) && <p role="alert" className="text-sm font-medium text-destructive">{mutation.data && !mutation.data.ok ? mutation.data.message : "The enquiry could not be sent. Please try again."}</p>}
                          <button type="submit" disabled={mutation.isPending} className="bg-brand action-sheen rounded-full px-7 py-3.5 font-semibold text-primary-foreground shadow-xl shadow-primary/25 disabled:opacity-60"><span className="relative z-10">{mutation.isPending ? "Sending enquiry…" : "Send product enquiry"}</span></button>
                        </form>
                      </>
                    )}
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
