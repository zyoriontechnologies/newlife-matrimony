"use client";

import { CheckCircle2, Mail, MapPin, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  const inputClass =
    "min-h-[42px] w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2 text-sm text-[#141E28] outline-none focus:border-[#1E5B46] focus:ring-2 focus:ring-[#1E5B46]/10";

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-fade-up grid gap-8 rounded-xl border border-[#E5DFD2] bg-white p-7 sm:p-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#B5944B] uppercase">
            Support &amp; Inquiries
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[#1E5B46]">
            Contact Us
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4A5565]">
            Have questions about profile approval, verification, or membership
            credits? Reach out to our support desk.
          </p>

          <dl className="mt-6 space-y-4 border-t border-[#E5DFD2] pt-6 text-xs text-[#4A5565]">
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#1E5B46]" />
              <div>
                <dt className="font-semibold text-[#1E5B46]">Support Email</dt>
                <dd>support@newlifematrimony.in</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B5944B]" />
              <div>
                <dt className="font-semibold text-[#1E5B46]">Regions Served</dt>
                <dd>South &amp; North India</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="border-t border-[#E5DFD2] pt-6 md:col-span-7 md:border-t-0 md:border-l md:pt-0 md:pl-8">
          {submitted ? (
            <div className="rounded-lg border border-[#1E5B46]/25 bg-[#1E5B46]/5 p-6 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#1E5B46]" />
              <h2 className="font-display mt-2 text-2xl font-semibold text-[#1E5B46]">
                Message Received
              </h2>
              <p className="mt-1 text-xs text-[#4A5565]">
                Thank you, {name}. Our team will review your inquiry shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-[#E5DFD2] bg-white px-3.5 py-2.5 text-sm text-[#141E28] outline-none focus:border-[#1E5B46] focus:ring-2 focus:ring-[#1E5B46]/10"
                />
              </div>
              <Button type="submit" className="w-full">
                <Send className="h-4 w-4" />
                Send Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
