"use client";

import { CheckCircle2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import type { DynamicPlan } from "@/lib/plans-service";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    siteName: "NewLife Matrimony",
    tagline: "Direct. Respectful. Transparent.",
    maxCustomers: 100,
    requireProfileApproval: true,
    requirePhotoModeration: true,
    supportEmail: "support@newlifematrimony.in",
  });
  const [plans, setPlans] = useState<DynamicPlan[]>([]);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/settings", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch("/api/admin/plans", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : null
      ),
    ]).then(([sData, pData]) => {
      if (sData?.settings) setSettings(sData.settings);
      if (pData?.plans) setPlans(pData.plans);
    });
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) setSavedMsg("Platform settings saved.");
  }

  async function savePlan(plan: DynamicPlan) {
    setSavedMsg("");
    const res = await fetch("/api/admin/plans", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: plan.code,
        priceInr: plan.priceInr,
        contacts: plan.contacts,
        planValidityMonths: plan.planValidityMonths,
        isActive: plan.isActive,
      }),
    });
    if (res.ok) setSavedMsg(`${plan.name} plan updated.`);
  }

  const inputClass =
    "min-h-[40px] w-full rounded-lg border border-[#E5DFD2] bg-white px-3 text-sm outline-none focus:border-[#1E5B46]";

  return (
    <AdminShell title="Platform Settings">
      {savedMsg && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-[#1E5B46]/25 bg-[#1E5B46]/5 p-3 text-xs font-medium text-[#1E5B46]">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="space-y-8">
        <form
          onSubmit={saveSettings}
          className="rounded-xl border border-[#E5DFD2] bg-white p-6"
        >
          <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
            Website &amp; Capacity Configuration
          </h2>
          <p className="mt-1 text-xs text-[#76808F]">
            Basic Package enforces a hard maximum of 100 registered customer
            accounts.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4A5565] uppercase">
                Website Name
              </label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, siteName: e.target.value }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4A5565] uppercase">
                Support Email
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, supportEmail: e.target.value }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4A5565] uppercase">
                Max Customer Capacity (Cap: 100)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={settings.maxCustomers}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    maxCustomers: Math.min(100, Number(e.target.value)),
                  }))
                }
                className={inputClass}
              />
            </div>
            <div className="flex items-center gap-6 pt-5 text-xs font-medium text-[#141E28]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.requireProfileApproval}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      requireProfileApproval: e.target.checked,
                    }))
                  }
                />
                Require Profile Approval
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.requirePhotoModeration}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      requirePhotoModeration: e.target.checked,
                    }))
                  }
                />
                Require Photo Moderation
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#1E5B46] px-5 py-2 text-xs font-semibold text-white hover:bg-[#164434]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Settings
          </button>
        </form>

        {/* Membership Plans Editor */}
        <section className="rounded-xl border border-[#E5DFD2] bg-white p-6">
          <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
            Membership Plans Configuration
          </h2>
          <div className="mt-4 divide-y divide-[#E5DFD2]">
            {plans.map((plan, idx) => (
              <div
                key={plan.code}
                className="grid items-center gap-4 py-4 sm:grid-cols-5"
              >
                <span className="font-semibold text-[#1E5B46]">
                  {plan.name}
                </span>
                <input
                  type="number"
                  value={plan.priceInr}
                  onChange={(e) => {
                    const next = [...plans];
                    next[idx] = { ...plan, priceInr: Number(e.target.value) };
                    setPlans(next);
                  }}
                  aria-label={`${plan.name} price`}
                  className={inputClass}
                />
                <input
                  type="number"
                  value={plan.contacts}
                  onChange={(e) => {
                    const next = [...plans];
                    next[idx] = { ...plan, contacts: Number(e.target.value) };
                    setPlans(next);
                  }}
                  aria-label={`${plan.name} contacts`}
                  className={inputClass}
                />
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={plan.isActive}
                    onChange={(e) => {
                      const next = [...plans];
                      next[idx] = { ...plan, isActive: e.target.checked };
                      setPlans(next);
                    }}
                  />
                  Active
                </label>
                <button
                  type="button"
                  onClick={() => savePlan(plan)}
                  className="rounded-lg border border-[#1E5B46] px-3 py-2 text-xs font-semibold text-[#1E5B46] hover:bg-[#1E5B46] hover:text-white"
                >
                  Update
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
