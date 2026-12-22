import umbrella from "../assets/ldpi-umbrella.svg";

const SOURCE_URL = "https://www.frld.org/tenthmeeting";
const TRACKER_URL = "https://bim-tracker.ldpolicy.org/";

// Embed mode: the host page supplies the title, so show only the status date and links.
function CompactHeader() {
  return (
    <header className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-1 pt-2">
      <span className="inline-block rounded-full bg-peach px-3 py-1 text-xs font-semibold text-ink">
        Status as of 18 Dec 2026
      </span>
      <a
        href={SOURCE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm font-semibold text-rust underline underline-offset-4 hover:text-ink"
      >
        View source documents
      </a>
      <a
        href={TRACKER_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm font-semibold text-rust underline underline-offset-4 hover:text-ink"
      >
        Open full-screen tracker
      </a>
    </header>
  );
}

// Dark title band in the style of the ldpolicy.org header and page heads.
export function Header({ compact = false }: { compact?: boolean }) {
  if (compact) return <CompactHeader />;
  return (
    <header className="bg-ink text-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <a
          href="https://ldpolicy.org"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 py-5 text-[0.95rem] font-semibold leading-tight text-cream no-underline hover:text-white"
        >
          <img src={umbrella} alt="" className="h-6 w-auto" />
          <span>
            Loss &amp; Damage
            <br />
            Policy Institute
          </span>
        </a>

        <div className="pt-6 pb-10 sm:pt-8 sm:pb-12">
          <h1 className="max-w-[20ch] font-serif text-4xl leading-tight font-bold text-white sm:text-5xl">
            FRLD BIM Pipeline Tracker
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream sm:text-lg">
            An independent dashboard of funding requests submitted under the Barbados Implementation
            Modalities, based on FRLD/B.10/10/Rev.1.
          </p>
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-block rounded-full bg-peach px-3 py-1 text-xs font-semibold text-ink">
              Status as of 18 Dec 2026
            </span>
            <a
              href={SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-cream underline underline-offset-4 hover:text-white hover:decoration-orange"
            >
              View source documents
            </a>
          </p>
        </div>
      </div>
    </header>
  );
}
