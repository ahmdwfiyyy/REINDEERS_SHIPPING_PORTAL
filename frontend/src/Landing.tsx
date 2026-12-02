import logo from "./assets/reindeers-logo.webp";
import { Brand, DemoButton, primaryBtn, secondaryBtn } from "./Ui";

// ---------------------------------------------------------------------------
// Landing page (public - shown before sign in)
// ---------------------------------------------------------------------------
const features: [string, string][] = [
  ["Every courier in one list", "DHL, FedEx and UPS services for your destination, ordered from the lowest price to the highest."],
  ["Chargeable weight worked out for you", "Actual and volumetric weight are compared, and the higher one is priced."],
  ["The right zone, automatically", "Search for the country and each courier's zone rate is applied. No lookup tables."],
  ["See how each price was made", "Weight break or per-kg rate, plus the fuel surcharge, shown under every price."],
  ["Quotes you can print", "Save a comparison with your reference and remarks, then print it or save it as a PDF."],
  ["Private to your team", "Everyone signs in with their own account. Only administrators see the history and update the rate card."],
];

const steps: [string, string][] = [
  ["Sign in", "Use the account your administrator created for you."],
  ["Enter the parcel", "Search for the destination, then add each box's size and weight."],
  ["Pick a service", "Compare every price, choose one and save it to the history."],
];

// The hero: a shipping label showing how chargeable weight is worked out
function SampleLabel() {
  const field = "border-ink px-4 py-3";
  const label = "block text-xs text-slate-500";
  return (
    <figure
      aria-label="Example: a 0.4 by 0.3 by 0.3 metre box weighing 1.2 kg is charged at 7.2 kg"
      className="mx-auto w-full max-w-md rounded-sm border-2 border-ink bg-white text-ink shadow-[10px_10px_0_0_#0a3dff] lg:rotate-[1.5deg]"
    >
      <div className={`${field} flex items-center justify-between border-b-2`}>
        <span className="flex items-center gap-2">
          <img src={logo} alt="" className="h-7 w-7" />
          <span className="font-wide text-sm font-extrabold">Reindeers</span>
        </span>
        <span className="text-xs text-slate-500">Example shipment</span>
      </div>

      <div className={`${field} border-b`}>
        <span className={label}>Ship to</span>
        <span className="font-wide text-2xl font-extrabold tracking-[-0.01em]">Singapore</span>
      </div>

      <div className="grid grid-cols-[1.4fr_1fr_1fr] border-b text-sm">
        <div className={`${field} border-r`}>
          <span className={label}>Box (m)</span>
          <span className="whitespace-nowrap font-bold tabular-nums">0.4 × 0.3 × 0.3</span>
        </div>
        <div className={`${field} border-r`}>
          <span className={label}>Actual</span>
          <span className="font-bold tabular-nums">1.2 kg</span>
        </div>
        <div className={field}>
          <span className={label}>Volumetric</span>
          <span className="font-bold tabular-nums">7.2 kg</span>
        </div>
      </div>

      <div className={`${field} border-b-2`}>
        <span className={label}>Chargeable weight</span>
        <span className="font-wide block text-5xl font-black tabular-nums tracking-[-0.03em]">7.2 kg</span>
        <span className="mt-1 block text-xs text-slate-600">The higher of actual and volumetric weight</span>
      </div>

      <div className="px-4 pb-3 pt-4">
        <div className="barcode h-12" aria-hidden="true" />
        <p className="mt-2 text-xs tabular-nums text-slate-600">Volumetric weight = length × width × height (m) × 200</p>
      </div>
    </figure>
  );
}

export default function Landing({ onSignIn, onDemo }: { onSignIn: () => void; onDemo?: () => Promise<void> }) {
  return (
    <div className="min-h-screen bg-white text-ink">
      {/* ---------- Navigation + hero ---------- */}
      <header className="border-b-2 border-ink">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <nav className="flex h-[76px] items-center justify-between">
            <Brand />
            <button type="button" onClick={onSignIn} className={`${secondaryBtn} h-10`}>
              Sign in
            </button>
          </nav>

          <div className="grid items-center gap-14 pb-16 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-16">
            <div>
              <h1 className="font-wide max-w-[16ch] text-4xl font-black leading-[1.02] tracking-[-0.035em] sm:text-6xl">
                Every courier’s price for your parcel, side by side.
              </h1>
              <p className="mt-6 max-w-[52ch] text-lg leading-8 text-slate-700">
                Enter the destination and box sizes. Reindeers prices every DHL, FedEx and UPS service from your rate card and
                lists them cheapest first.
              </p>
              {onDemo ? (
                <>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-start">
                    <DemoButton onDemo={onDemo} />
                    <button type="button" onClick={onSignIn} className={`${secondaryBtn} h-12`}>
                      Sign in
                    </button>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">No account needed. The demo uses a staff account and made-up prices.</p>
                </>
              ) : (
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button type="button" onClick={onSignIn} className={primaryBtn}>
                    Sign in to compare rates
                  </button>
                  <a href="#how" className={`${secondaryBtn} h-12`}>
                    How it works
                  </a>
                </div>
              )}
            </div>

            <SampleLabel />
          </div>
        </div>
      </header>

      {/* ---------- What it does ---------- */}
      <section className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="font-wide mb-10 text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">What you get</h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([title, text]) => (
            <div key={title} className="border-t-2 border-ink pt-4">
              <dt className="text-lg font-bold">{title}</dt>
              <dd className="mt-2 max-w-[42ch] leading-7 text-slate-600">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how" className="scroll-mt-4 border-y border-line bg-canvas">
        <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
          <h2 className="font-wide mb-10 text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">How it works</h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {steps.map(([title, text], index) => (
              <li key={title}>
                <span className="font-wide block text-5xl font-black text-cobalt" aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-lg font-bold">{title}</h3>
                <p className="mt-2 max-w-[38ch] leading-7 text-slate-600">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Call to action ---------- */}
      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-wide text-3xl font-extrabold tracking-[-0.025em]">Shipping something today?</h2>
            <p className="mt-2 text-slate-300">
              {onDemo ? "Try the demo and compare every courier for a sample parcel." : "Sign in and compare every courier for your next parcel."}
            </p>
          </div>
          {onDemo ? (
            <DemoButton onDemo={onDemo} className="shrink-0 [&_[role=alert]]:text-red-300" />
          ) : (
            <button type="button" onClick={onSignIn} className={`${primaryBtn} shrink-0`}>
              Sign in
            </button>
          )}
        </div>
      </section>

      <footer className="py-8 text-center text-xs text-slate-500">Reindeers shipping rate portal. Built by Wafiy, 2026.</footer>
    </div>
  );
}
