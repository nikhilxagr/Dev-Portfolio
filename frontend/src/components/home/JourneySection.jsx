import { memo, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import FadeInUp from "@/components/animations/FadeInUp";
import SectionTitle from "@/components/ui/SectionTitle";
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
    <section className="section-wrap section-divider">
      <SectionTitle
        title="Journey"
      />

      <div className="mt-5 sm:mt-6 grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {displayedJourney.map((item, index) => (
          <FadeInUp key={item.id} delay={index * 0.06}>
            <Link
              to={`/journey?selected=${item.id}`}
              onMouseEnter={() => prefetchRoute("/journey")}
              onFocus={() => prefetchRoute("/journey")}
              className="group card-craft flex h-full flex-col overflow-hidden rounded-xl border border-black/[0.08] bg-white hover:border-emerald-600/35 dark:border-white/[0.08] dark:bg-[#11141c] dark:hover:border-emerald-500/35"
            >
              <div className="relative aspect-[16/10] overflow-hidden border-b border-black/[0.06] bg-slate-950 dark:border-white/[0.08]">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  width={640}
                  height={400}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-12 bg-gradient-to-t from-[#11141c]/50 to-transparent dark:block" />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-md border border-black/[0.08] bg-slate-50 px-2.5 py-0.5 font-mono text-xs text-slate-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#a3a9b8]">
                    {item.tag}
                  </span>
                  <span className="font-mono text-xs text-slate-600 dark:text-[#8b93a7]">
                    {item.date}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-medium leading-snug tracking-[-0.01em] text-slate-900 line-clamp-2 transition-colors duration-150 group-hover:text-emerald-700 dark:text-[#eef0f5] dark:group-hover:text-emerald-400">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs text-slate-600 dark:text-[#8b93a7]">
                  {item.subOrg}
                </p>

                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3 dark:text-[#a3a9b8]">
                  {item.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                  {item.skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="inline-flex items-center rounded-md border border-black/[0.08] bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-700 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#a3a9b8]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          </FadeInUp>
        ))}
      </div>

      <FadeInUp delay={0.1}>
        <div className="mt-6 flex justify-center">
          <Link
            to="/journey"
            onMouseEnter={() => prefetchRoute("/journey")}
            onFocus={() => prefetchRoute("/journey")}
            className="group btn-craft-secondary inline-flex h-10 items-center gap-2 rounded-lg border border-black/[0.10] bg-white px-4 text-sm font-medium text-slate-800 hover:border-emerald-600/35 hover:text-emerald-700 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:hover:border-emerald-500/35 dark:hover:text-emerald-400"
          >
            Explore all milestones
            <ArrowRight size={15} strokeWidth={1.5} className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5" />
          </Link>
        </div>
      </FadeInUp>
    </section>
  );
};

const MemoizedJourneySection = memo(JourneySection);
MemoizedJourneySection.displayName = "JourneySection";

export default MemoizedJourneySection;
