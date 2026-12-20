export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  // A template remounts on every navigation, so each page eases in.
  return <div className="anim-page-in">{children}</div>;
}
