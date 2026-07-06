import ldpiLogo from "../assets/ldpi-logo.png";

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-start gap-4 px-4 py-8 sm:px-6 lg:px-8">
        <a href="https://ldpolicy.org" target="_blank" rel="noopener noreferrer" className="shrink-0">
          <img src={ldpiLogo} alt="LDPI — Loss & Damage Policy Institute" className="h-16 w-16 sm:h-20 sm:w-20" />
        </a>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            FRLD BIM Pipeline Tracker
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600 sm:text-base">
            An independent dashboard of funding requests submitted under the Barbados Implementation
            Modalities, based on FRLD/B.9/7.
          </p>
          <p className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Pipeline status as at 29 June 2026
          </p>
        </div>
      </div>
    </header>
  );
}
