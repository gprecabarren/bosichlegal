import { getSiteContent } from "@/lib/content";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SiteHeader } from "@/components/SiteHeader";
import { appearanceOf } from "@/lib/appearance";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent();
  const theme = appearanceOf(content.appearance);
  return <div className="public-site" style={{ "--gold": theme.accent, "--paper": theme.paper, "--heading-font": theme.headings === "modern" ? "var(--font-sans)" : "var(--font-serif)" } as React.CSSProperties}>
    <script id="google-tag-manager" dangerouslySetInnerHTML={{
      __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-M2NJN993');`,
    }} />
    <noscript>
      <iframe title="Google Tag Manager" src="https://www.googletagmanager.com/ns.html?id=GTM-M2NJN993" height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
    </noscript>
    <SiteHeader content={content} />
    <main>{children}</main>
    <FloatingWhatsApp content={content} />
    <Footer content={content} />
  </div>;
}
