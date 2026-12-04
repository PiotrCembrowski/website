import { Logo } from "./Logo";
import { SiteNav } from "./SiteNav";

export function Header() {
  return (
    <header className="relative z-40 border-b border-line" style={{ viewTransitionName: "site-header" }}>
      <div className="container-site flex h-[72px] items-center justify-between gap-6">
        <Logo />
        <SiteNav />
      </div>
    </header>
  );
}
