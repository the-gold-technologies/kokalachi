import Link from "next/link";
import {
  ArrowRight,
  Users,
  Map,
  Heart,
  Plane,
  FileText,
  Car,
  Briefcase,
  Ship,
} from "lucide-react";
import { TitleUnderline } from "@/components/ui/TitleUnderline";
import type { CompanyBehindKokalachiContent } from "@/types/cms";

// Service copy comes from the CMS; icons follow service order
const SERVICE_ICONS = [Users, Map, Heart, Plane, FileText, Car, Briefcase, Ship];

export function CompanyBehindKokalachiSection({
  content,
}: {
  content?: CompanyBehindKokalachiContent;
}) {
  if (!content) return null;

  // One paragraph per blank line in the CMS story
  const paragraphs = content.story
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section id="company-behind-kokalachi" className="py-16 bg-white relative overflow-hidden">
      <div className="site-container relative z-10 space-y-12">
        {/* Company introduction */}
        {/* DOM order (heading → story → closing line) is the mobile reading order; on desktop
            the closing line moves under the heading, beside the story. */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-16 gap-y-8 lg:gap-y-6">
          <div className="lg:col-span-5 lg:row-start-1 space-y-5">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#D35400] font-montserrat block">
              {content.tagline}
            </span>
            <h2 className="heading-section font-medium text-[#0E5A60] font-serif tracking-tight">
              {content.headline}{" "}
              <span className="relative inline-block font-script font-normal text-[1.3em] text-[#0E5A60]">
                {content.scriptAccent}
                <div className="absolute bottom-1 left-0 w-full">
                  <TitleUnderline />
                </div>
              </span>
            </h2>
          </div>

          <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 space-y-4 text-[#0E5A60]/85 text-base leading-relaxed lg:pt-8">
            {paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <p className="lg:col-span-5 lg:row-start-2 self-start border-l-2 border-[#D35400] pl-4 text-lg font-serif font-medium text-[#C85A24] leading-snug">
            {content.closingLine}
          </p>
        </div>

        {/* Services */}
        <div className="bg-[#FAF5EE] rounded-[32px] border border-amber-900/10 p-6 sm:p-10 space-y-8">
          <div className="space-y-2 max-w-3xl">
            <h3 className="text-2xl sm:text-3xl font-serif font-medium text-[#0E5A60]">
              {content.servicesTitle}
            </h3>
            <p className="text-[#4A5568] text-[15px] leading-relaxed">{content.servicesIntro}</p>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6">
            {content.services.map((service, i) => {
              const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length];
              return (
                <li key={i} className="flex gap-3.5 items-start">
                  <div
                    className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${
                      i % 2 === 0 ? "bg-[#E5F1F1] text-[#0E5A60]" : "bg-[#FDF1DB] text-[#D35400]"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.75} />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-[15px] font-bold text-[#0E5A60] font-serif leading-snug">
                      {service.title}
                    </h4>
                    <p className="text-[13.5px] text-[#4A5568] leading-relaxed">{service.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="pt-6 border-t border-amber-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <p className="text-[#0E5A60] font-medium text-base max-w-2xl">{content.ctaText}</p>
            <Link
              href={content.buttonLink}
              className="bg-[#245856] hover:bg-[#1A4240] text-white px-7 py-3.5 rounded-full font-medium text-[13px] uppercase tracking-wider shadow-md transition-all inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <span>{content.buttonText}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
