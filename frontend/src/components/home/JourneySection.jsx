import { memo, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import FadeInUp from "@/components/animations/FadeInUp";
import EditorialThumbnail from "@/components/ui/EditorialThumbnail";
import { useSiteContent } from "@/context/SiteContentContext";
import { prefetchRoute } from "@/utils/prefetchRoute";

const featuredHomeJourney = [
  {
    id: "lenovo-leap-hackathon-2026",
    tag: "Hackathons",
    date: "Sep 18, 2026",
    title: "Lenovo LEAP Hackathon",
    subOrg: "AKTU, Lucknow",
    description:
      "Presented TaskNexus at AKTU, Lucknow—a service marketplace concept connecting clients with freelancers and streamlining task assignment, quality checks, and delivery.",
    imageUrl: "/images/journey/Lenovo1.jpg",
    skills: ["Hackathons", "Problem Solving", "Rapid Prototyping"],
  },
  {
    id: "nerds-hack-days-lucknow-2026",
    tag: "Hackathons",
    date: "Jul 26, 2026",
    title: "Nerds Hack Days: Building Kanoon-Mate",
    subOrg: "Nerds Community Lucknow",
    description:
      "Built Kanoon-Mate during the Nerds Hack Days offline hackathon in Lucknow, combining OCR document extraction, law detection, and guided case tracking.",
    imageUrl: "/images/journey/Nerd1.jpg",
    skills: ["Generative AI", "Google Gemini API", "OCR Integration"],
  },
  {
    id: "qualcomm-ai-hub-heygen-2026",
    tag: "Workshops",
    date: "Sep 27, 2026",
    title: "Qualcomm AI Hub Meetup & HeyGen Event",
    subOrg: "Qualcomm & HeyGen Lucknow",
    description:
      "Attended an engineering workshop in Lucknow covering Qualcomm AI Hub and HeyGen, exploring on-device inference and structured AI agent workflows.",
    imageUrl: "/images/journey/Qualcum1.jpg",
    skills: ["On-Device AI", "Generative AI", "AI Agents"],
  },
];

const JourneySection = () => {
  const { journeyItems } = useSiteContent();

  const displayedJourney = useMemo(() => {
    if (!Array.isArray(journeyItems) || journeyItems.length === 0) {
      return featuredHomeJourney;
    }

    const mapped = [...journeyItems]
      .filter((item) => item.status !== "draft")
      .sort((a, b) => {
        if ((b.year || 0) !== (a.year || 0)) return (b.year || 0) - (a.year || 0);
        return String(b.duration || "").localeCompare(String(a.duration || ""));
      })
      .slice(0, 3)
      .map((item) => ({
        id: item.entryId || item.id,
        tag: item.tag || item.category || "Milestone",
        date: item.duration || String(item.year || ""),
        title: item.title,
        subOrg: item.organization || "",
        description: item.description,
        imageUrl: item.imageUrl,
        skills: (item.details?.skills || []).slice(0, 3),
      }));

    return mapped.length > 0 ? mapped : featuredHomeJourney;
  }, [journeyItems]);

  return (
    <section
      aria-labelledby="home-journey-heading"
      className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6 sm:pb-12 lg:px-10"
    >
      {/* Editorial Section Bar */}
      <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
        <h2
          id="home-journey-heading"
          className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
        >
          Journey
        </h2>

        <Link
          to="/journey"
          onMouseEnter={() => prefetchRoute("/journey")}
          onFocus={() => prefetchRoute("/journey")}
          className="group inline-flex items-center gap-1.5 rounded px-1 py-0.5 font-mono text-xs text-slate-600 transition-colors duration-150 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:text-sm dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
        >
          <span>All milestones</span>
          <ArrowRight size={14} strokeWidth={1.5} className="btn-icon-right" />
        </Link>
      </div>

      <div className="relative mt-5 ml-1.5 border-l border-dashed border-black/[0.15] pl-6 sm:ml-2 sm:pl-7 dark:border-white/[0.16]">
        {displayedJourney.map((item, index) => {
          const isLast = index === displayedJourney.length - 1;
          return (
            <FadeInUp key={item.id} delay={index * 0.04}>
              <Link
                to={`/journey?selected=${item.id}`}
                onMouseEnter={() => prefetchRoute("/journey")}
                onFocus={() => prefetchRoute("/journey")}
                className={`group relative block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isLast ? "pb-2" : "pb-10 sm:pb-12"
                }`}
              >
                {/* Timeline dot anchored on vertical dashed rail */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[29px] top-[5px] h-2.5 w-2.5 rounded-full sm:-left-[33px] ${
                    index === 0
                      ? "bg-slate-900 dark:bg-[#eef0f5]"
                      : "border border-black/[0.35] bg-[#f5f7fa] dark:border-white/[0.40] dark:bg-[#090a0f]"
                  }`}
                />

                <div className="flex items-start justify-between gap-4 sm:gap-6">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
                      {item.date ? <span>{item.date}</span> : null}
                      {item.subOrg ? <span>{item.subOrg}</span> : null}
                    </div>

                    <h3 className="mt-2 font-serif text-xl font-normal leading-snug tracking-[0.01em] text-slate-900 transition-colors duration-150 group-hover:text-emerald-700 sm:text-[23px] dark:text-[#eef0f5] dark:group-hover:text-emerald-400">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-[1.7] text-slate-600 line-clamp-2 dark:text-[#a3a9b8]">
                      {item.description}
                    </p>

                    <span className="mt-3 inline-block text-xs font-medium text-slate-800 underline decoration-black/25 underline-offset-4 transition-colors duration-150 group-hover:text-emerald-700 group-hover:decoration-emerald-600 dark:text-[#d1d5df] dark:decoration-white/25 dark:group-hover:text-emerald-400 dark:group-hover:decoration-emerald-400">
                      What I did
                    </span>
                  </div>

                  {/* Right Compact Thumbnail */}
                  <EditorialThumbnail
                    src={item.imageUrl}
                    alt={item.title}
                    fit="cover"
                  />
                </div>
              </Link>
            </FadeInUp>
          );
        })}
      </div>
    </section>
  );
};

const MemoizedJourneySection = memo(JourneySection);
MemoizedJourneySection.displayName = "JourneySection";

export default MemoizedJourneySection;
