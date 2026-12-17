import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E5DFD2] bg-[#FAF8F4]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.jpg"
                alt="NewLife Matrimony"
                className="h-8 w-8 rounded border border-[#E5DFD2] bg-white object-contain p-0.5"
              />
              <span className="font-display text-lg font-semibold text-[#0E2A47]">
                New<span className="text-[#C81E5A]">Life</span> Matrimony
              </span>
            </div>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#4A5565]">
              A direct, privacy-respecting matrimonial platform for South &amp;
              North Indian families. Free registration, verified age
              eligibility, and 30-day contact access without chat clutter.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-[#0E2A47] uppercase">
              Platform
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#4A5565]">
              <li>
                <Link href="/register" className="hover:text-[#C81E5A]">
                  Free Registration
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#C81E5A]">
                  Member Sign In
                </Link>
              </li>
              <li>
                <Link href="/plans" className="hover:text-[#C81E5A]">
                  Membership Plans
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-[#0E2A47] uppercase">
              Privacy &amp; Standards
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#4A5565]">
              <li>21+ Groom / 18+ Bride Eligibility</li>
              <li>30-Day Contact Visibility Window</li>
              <li>Razorpay Secured Checkout</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#E5DFD2] pt-6 text-[11px] text-[#76808F] sm:flex-row sm:items-center">
          <span>NewLife Matrimony • South &amp; North India</span>
          <span>Direct Contact Introductions • No Internal Chat</span>
        </div>
      </div>
    </footer>
  );
}
