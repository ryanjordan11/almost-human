import { AppTopBar } from "@/components/AppTopBar";
import { SiteFooter } from "@/components/SiteFooter";

export function SimpleStaticPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#000000", color: "#ffffff" }}>
      <AppTopBar />
      <main
        style={{
          maxWidth: 720,
          margin: "0 auto",
          paddingTop: "calc(var(--u) * 120)",
          paddingBottom: 64,
          paddingLeft: 24,
          paddingRight: 24,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 600 }}>{title}</h1>
        <div style={{ marginTop: 24, color: "var(--sub)", lineHeight: 1.65, fontSize: 15 }}>
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
