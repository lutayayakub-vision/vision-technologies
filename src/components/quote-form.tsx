import * as Dialog from "@radix-ui/react-dialog";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, ChevronDown } from "lucide-react";
import { useState, type FormEvent } from "react";
import { submitQuote } from "@/lib/quotes.functions";
import {
  currencyCodes,
  currencyNames,
  currencySymbol,
  deviceTypes,
  issues,
  regions,
  type DeviceType,
} from "@/lib/site-content";

const fieldClass = "mt-2 w-full glass rounded-xl px-4 py-3 text-sm text-foreground outline-hidden transition focus:border-primary focus:ring-3 focus:ring-primary/20";

export function QuoteForm({ initialDevice, mode }: { initialDevice: DeviceType; mode: "dialog" | "page" }) {
  const submit = useServerFn(submitQuote);
  const mutation = useMutation({ mutationFn: submit });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [deviceType, setDeviceType] = useState<DeviceType>(initialDevice);
  const [issue, setIssue] = useState<(typeof issues)[number]>(issues[0]);
  const [region, setRegion] = useState<(typeof regions)[number]>(regions[0]);
  const [currency, setCurrency] = useState<(typeof currencyCodes)[number]>("USD");
  const [trap, setTrap] = useState("");

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate({ data: { name, email, deviceType, issue, region, currency, trap } });
  };

  const errorMessage = mutation.data && !mutation.data.ok
    ? mutation.data.message
    : mutation.isError
      ? "The request couldn't be sent. Check your connection and try again."
      : null;

  if (mutation.data?.ok) {
    return (
      <div className="py-8 text-center" role="status">
        <div className="bg-brand mx-auto grid h-16 w-16 place-items-center rounded-full text-primary-foreground">
          <Check className="h-8 w-8" aria-hidden="true" />
        </div>
        {mode === "dialog" ? (
          <Dialog.Title className="mt-6 font-display text-3xl font-bold">Quote request received</Dialog.Title>
        ) : (
          <h2 className="mt-6 font-display text-3xl font-bold">Quote request received</h2>
        )}
        {mode === "dialog" ? (
          <Dialog.Description className="mx-auto mt-3 max-w-md text-muted-foreground">
            Your repair details are saved for the Vision Technologies & Repair team. Reference {mutation.data.id.slice(0, 8).toUpperCase()}.
          </Dialog.Description>
        ) : (
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Your repair details are saved for the Vision Technologies & Repair team. Reference {mutation.data.id.slice(0, 8).toUpperCase()}.
          </p>
        )}
        <button
          type="button"
          onClick={() => mutation.reset()}
          className="glass action-sheen mt-8 rounded-full px-6 py-3 font-semibold transition-transform hover:-translate-y-0.5"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <>
      <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Free repair quote</span>
      {mode === "dialog" ? (
        <Dialog.Title className="mt-2 pr-10 font-display text-3xl font-bold md:text-4xl">Tell us what needs fixing.</Dialog.Title>
      ) : (
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">Tell us what needs fixing.</h2>
      )}
      {mode === "dialog" ? (
        <Dialog.Description className="mt-3 max-w-xl text-sm text-muted-foreground">
          Uganda walk-in and international mail-in requests welcome. No payment is taken here.
        </Dialog.Description>
      ) : (
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">Uganda walk-in and international mail-in requests welcome. No payment is taken here.</p>
      )}

      <form onSubmit={send} className="mt-7 grid gap-5 sm:grid-cols-2">
        <div className="hidden" aria-hidden="true">
          <label htmlFor="quote-company">Company</label>
          <input id="quote-company" value={trap} onChange={(event) => setTrap(event.target.value)} tabIndex={-1} autoComplete="off" />
        </div>
        <label className="text-sm font-semibold">
          Your name
          <input className={fieldClass} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" minLength={2} maxLength={100} required />
        </label>
        <label className="text-sm font-semibold">
          Email address
          <input className={fieldClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={160} required />
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          Device type
          <span className="relative block">
            <select className={`${fieldClass} appearance-none pr-10`} value={deviceType} onChange={(event) => setDeviceType(event.target.value as DeviceType)}>
              {deviceTypes.map((device) => <option key={device}>{device}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4" aria-hidden="true" />
          </span>
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          Main issue
          <span className="relative block">
            <select className={`${fieldClass} appearance-none pr-10`} value={issue} onChange={(event) => setIssue(event.target.value as (typeof issues)[number])}>
              {issues.map((item) => <option key={item}>{item}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4" aria-hidden="true" />
          </span>
        </label>
        <label className="text-sm font-semibold">
          Region / service
          <span className="relative block">
            <select className={`${fieldClass} appearance-none pr-10`} value={region} onChange={(event) => setRegion(event.target.value as (typeof regions)[number])}>
              {regions.map((item) => <option key={item}>{item}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4" aria-hidden="true" />
          </span>
        </label>
        <label className="text-sm font-semibold">
          Quote currency
          <span className="relative block">
            <select className={`${fieldClass} appearance-none pr-10`} value={currency} onChange={(event) => setCurrency(event.target.value as (typeof currencyCodes)[number])}>
              {currencyCodes.map((code) => <option key={code} value={code}>{code} ({currencySymbol(code)}) — {currencyNames[code]}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4" aria-hidden="true" />
          </span>
        </label>

        <div className="glass rounded-2xl px-4 py-3 text-xs text-muted-foreground sm:col-span-2">
          Quote preference: <strong className="text-foreground">{currency} ({currencySymbol(currency)})</strong>. Final repair pricing and timing are confirmed after diagnostics.
        </div>
        {errorMessage && <p role="alert" className="text-sm font-medium text-destructive sm:col-span-2">{errorMessage}</p>}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="bg-brand action-sheen rounded-full px-7 py-3.5 font-semibold text-primary-foreground shadow-xl shadow-primary/25 transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
        >
          <span className="relative z-10">{mutation.isPending ? "Sending request…" : "Submit quote request"}</span>
        </button>
      </form>
    </>
  );
}
