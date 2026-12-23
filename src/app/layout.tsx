import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BrandLoading } from "@/components/layout/BrandLoading";
import { QuoteProvider } from "@/components/enquiry/QuoteProvider";
import { ContactAssistantDock } from "@/components/chat/ContactAssistantDock";
import { getNavigation, getSiteConfig, getChatQuickActions, getFooterSitemap, getCategories } from "@/lib/data";
import { JsonLd } from "@/components/seo/JsonLd";

const GTM_ID = "GTM-K6S8F99M";
const CLARITY_ID = "zuz4atqzy8";

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const fontDisplay = Archivo({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    metadataBase: new URL(site.domain),
    title: { default: "Gas Turbine & Industrial Spare Parts | TurboIron", template: "%s | TurboIron" },
    description: site.description,
    applicationName: site.name,
    verification: {
      google: "ypvDRw6ihCL32kfnlRMs4-NgXFXfXlTXkpAJ1JLVgPU",
      other: { "msvalidate.01": "49F1D9786DD0EE7E989DEA3F617D7A53" },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: "Gas Turbine & Industrial Spare Parts | TurboIron",
      description: site.description,
      url: site.domain,
      images: [{ url: "/images/og-default.png", width: 1200, height: 630, alt: "TurboIron industrial spare-parts sourcing" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Gas Turbine & Industrial Spare Parts | TurboIron",
      description: site.description,
      images: ["/images/og-default.png"],
    },
    icons: {
      icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/icon-192.png", type: "image/png", sizes: "192x192" }],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
  };
}

async function SiteShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const [navigation, site, quickActions, footerSitemap, footerCategories] = await Promise.all([
    getNavigation(),
    getSiteConfig(),
    getChatQuickActions(),
    getFooterSitemap(),
    getCategories(),
  ]);
  const contacts = {
    phone: site.contact.phone,
    salesEmail: site.contact.salesEmail,
    generalEmail: site.contact.generalEmail,
    whatsappUrl: site.contact.whatsappUrl,
    address: site.contact.address,
  };
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": `${site.domain}/#organization`,
          name: site.name,
          url: site.domain,
          description: site.description,
          logo: `${site.domain}/images/turboiron-logo.png`,
          email: site.contact.generalEmail,
          telephone: site.contact.phone,
          address: { "@type": "PostalAddress", ...site.contact.postalAddress },
          contactPoint: [
            { "@type": "ContactPoint", contactType: "sales", email: site.contact.salesEmail, telephone: site.contact.phone },
            { "@type": "ContactPoint", contactType: "general inquiries", email: site.contact.generalEmail },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          url: site.domain,
          potentialAction: {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: `${site.domain}/parts?q={search_term_string}` },
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <QuoteProvider salesEmail={site.contact.salesEmail}>
        <Navbar items={navigation} />
        <main>{children}</main>
        <Footer sitemap={footerSitemap} categories={footerCategories} site={site} />
        <ContactAssistantDock contacts={contacts} quickActions={quickActions} />
      </QuoteProvider>
    </>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontSans.variable} ${fontDisplay.variable} ${fontMono.variable}`}>
      <body>
        {/* Standard GTM snippet in a single script: avoids the beforeInteractive nonce hydration mismatch */}
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${CLARITY_ID}");`}
        </Script>
        <Suspense fallback={<BrandLoading />}>
          <SiteShell>{children}</SiteShell>
        </Suspense>
      </body>
    </html>
  );
}