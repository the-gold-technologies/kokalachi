import type { Metadata } from "next";
import { AboutHeroSection } from "@/components/about/AboutHeroSection";
import { WhyWeStartedSection } from "@/components/about/WhyWeStartedSection";
import { WhatWeBelieveSection } from "@/components/about/WhatWeBelieveSection";
import { MeetFounderSection } from "@/components/about/MeetFounderSection";
import { CompanyBehindKokalachiSection } from "@/components/about/CompanyBehindKokalachiSection";
import { JoinTribeSection } from "@/components/about/JoinTribeSection";
import { UpcomingJourneysStrip } from "@/components/UpcomingJourneysStrip";
import { JsonLd } from "@/components/seo/JsonLd";
import { getPage, getTrips, headingTag, seoMetadata, getUpcomingJourneysStrip } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPage("about");
  return seoMetadata(seo, "/about");
}

export default async function AboutPage() {
  const [{ sections, seo }, trips] = await Promise.all([getPage("about"), getTrips()]);

  return (
    <div className="min-h-screen flex flex-col  text-slate-900 antialiased  selection:text-white">
      <JsonLd schema={seo?.schema} />
      <div className="flex-grow">
        {/* Step 1: About Hero */}
        <AboutHeroSection content={sections.AboutHeroSection} headingTag={headingTag(seo?.headingOptions)} />

        {/* Step 2: Why We Started (Vision) */}
        <WhyWeStartedSection content={sections.WhyWeStartedSection} />

        {/* Step 3: What We Believe (Mission) */}
        <WhatWeBelieveSection content={sections.WhatWeBelieveSection} />

        {/* Step 4: Meet the Founder */}
        <MeetFounderSection content={sections.MeetFounderSection} />

        {/* Step 4b: The company behind Kokalachi, and the wider travel services */}
        <CompanyBehindKokalachiSection content={sections.CompanyBehindKokalachiSection} />

        {/* Step 5: Upcoming Journeys, placed before the CTA */}
        <UpcomingJourneysStrip trips={trips} content={await getUpcomingJourneysStrip()} page="about" inline />

        {/* Step 6: Join the Tribe (Final CTA) */}
        <JoinTribeSection content={sections.JoinTribeSection} />
      </div>
    </div>
  );
}
