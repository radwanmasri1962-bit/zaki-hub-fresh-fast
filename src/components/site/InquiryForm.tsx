import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { contact } from "@/data/locations";
import { truckInquiryConfirmation, truckInquirySchema } from "@/lib/truck-inquiry";
import { sendTruckInquiry } from "@/lib/truck-inquiry.functions";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  company: z.string().trim().max(120).optional(),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(30),
  eventDate: z.string().trim().min(1, "Event date is required"),
  eventTime: z.string().trim().max(20).optional(),
  address: z.string().trim().max(200).optional(),
  guests: z.string().trim().max(10).optional(),
  eventType: z.string().trim().max(80).optional(),
  serviceType: z.enum(["catering", "food-truck"]),
  notes: z.string().trim().max(1000).optional(),
});

const field =
  "w-full rounded-xl border border-input bg-card px-4 py-3.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-ring/30";
const labelCls = "block text-sm font-semibold";

export function InquiryForm({
  serviceType,
  submitLabel,
  notesPlaceholder,
}: {
  serviceType: "catering" | "food-truck";
  submitLabel: string;
  notesPlaceholder?: string;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  // One id per form, so pressing the button twice or retrying never creates a second inquiry.
  const requestId = useRef("");
  const send = useServerFn(sendTruckInquiry);
  const truck = useMutation({
    mutationFn: send,
    onSuccess: (result) => {
      if (!result.ok) toast.error(result.error);
      else if (!result.emailed) toast.error("Your inquiry was saved, but the confirmation email could not be sent. Please press the button again.");
    },
    onError: () => toast.error("Your inquiry could not be sent. Please check your connection and try again."),
  });
  const sent = truck.data?.ok === true && truck.data.emailed;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (serviceType === "food-truck") {
      const inquiry = truckInquirySchema.safeParse(data);
      if (!inquiry.success) {
        const next: Record<string, string> = {};
        for (const issue of inquiry.error.issues) next[String(issue.path[0])] = issue.message;
        setErrors(next);
        toast.error("Please check the highlighted fields.");
        return;
      }
      setErrors({});
      requestId.current ||= crypto.randomUUID();
      truck.mutate({ data: { requestId: requestId.current, trap: data["website"] ?? "", inquiry: inquiry.data } });
      return;
    }
    const parsed = schema.safeParse({ ...data, serviceType });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      toast.error("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    toast.info(`Online requests aren't connected yet. Please email ${contact.email} with these details.`);
  };

  const err = (k: string) =>
    errors[k] ? <p className="mt-1 text-xs text-destructive">{errors[k]}</p> : null;

  if (sent) {
    return (
      <div role="status" data-testid="truck-inquiry-confirmation" className="rounded-2xl bg-card p-8 text-center shadow-card md:p-10">
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden />
        <h3 className="mt-4 text-2xl font-bold text-deep">{truckInquiryConfirmation.title}</h3>
        <p className="mt-3 text-muted-foreground">{truckInquiryConfirmation.body}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl bg-card p-6 shadow-card md:p-8">
      <input type="hidden" name="serviceType" value={serviceType} />
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor={`${serviceType}-name`}>Full Name *</label>
          <input id={`${serviceType}-name`} name="name" className={`${field} mt-2`} maxLength={100} />
          {err("name")}
        </div>
        <div>
          <label className={labelCls} htmlFor={`${serviceType}-company`}>Company / Organization</label>
          <input id={`${serviceType}-company`} name="company" className={`${field} mt-2`} maxLength={120} />
        </div>
        <div>
          <label className={labelCls} htmlFor={`${serviceType}-email`}>Email *</label>
          <input id={`${serviceType}-email`} name="email" type="email" className={`${field} mt-2`} maxLength={255} />
          {err("email")}
        </div>
        <div>
          <label className={labelCls} htmlFor={`${serviceType}-phone`}>Phone Number *</label>
          <input id={`${serviceType}-phone`} name="phone" type="tel" className={`${field} mt-2`} maxLength={30} />
          {err("phone")}
        </div>
        <div>
          <label className={labelCls} htmlFor={`${serviceType}-eventDate`}>Event Date *</label>
          <input id={`${serviceType}-eventDate`} name="eventDate" type="date" className={`${field} mt-2`} />
          {err("eventDate")}
        </div>
        <div>
          <label className={labelCls} htmlFor={`${serviceType}-eventTime`}>Event Time</label>
          <input id={`${serviceType}-eventTime`} name="eventTime" type="time" className={`${field} mt-2`} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls} htmlFor={`${serviceType}-address`}>Event Address</label>
          <input id={`${serviceType}-address`} name="address" className={`${field} mt-2`} maxLength={200} />
        </div>
        <div>
          <label className={labelCls} htmlFor={`${serviceType}-guests`}>Estimated Guest Count</label>
          <input id={`${serviceType}-guests`} name="guests" inputMode="numeric" className={`${field} mt-2`} maxLength={10} />
        </div>
        <div>
          <label className={labelCls} htmlFor={`${serviceType}-eventType`}>Type of Event</label>
          <input id={`${serviceType}-eventType`} name="eventType" placeholder="Office lunch, wedding, festival…" className={`${field} mt-2`} maxLength={80} />
        </div>
      </div>
      <div>
        <label className={labelCls} htmlFor={`${serviceType}-notes`}>Additional Information</label>
        <textarea id={`${serviceType}-notes`} name="notes" rows={5} placeholder={notesPlaceholder} className={`${field} mt-2`} maxLength={1000} />
      </div>
      <button type="submit" disabled={truck.isPending} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-sm font-semibold uppercase tracking-wide text-primary-foreground hover:bg-deep disabled:opacity-70">
        {truck.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
        {submitLabel}
      </button>
    </form>
  );
}
