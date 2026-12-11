import { memo } from "react";
import FadeInUp from "@/components/animations/FadeInUp";
import SectionTitle from "@/components/ui/SectionTitle";
import { QUICK_CONTACT } from "@/constants/siteData";
import {
  GitHubStreakCard,
  LeetCodeStatsCard,
  TryHackMeBadgeCard,
} from "@/components/ui/StatCardImage";

const ConsistencyDashboard = () => {
  const githubUsername =
    QUICK_CONTACT.github.split("/").filter(Boolean).pop() || "nikhilxagr";
  const leetcodeUsername =
    QUICK_CONTACT.leetcode.split("/").filter(Boolean).pop() || "nikhilxagr";
  const tryHackMeUsername =
    QUICK_CONTACT.tryhackme.split("/").filter(Boolean).pop() || "nikhilxagr";

  return (
    <section className="section-wrap section-divider">
      <SectionTitle
        title="Coding"
        accent="Consistency"
      />

      <FadeInUp delay={0.08}>
        <div className="mt-5 sm:mt-6 grid gap-5 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          <GitHubStreakCard
            username={githubUsername}
            profileUrl={QUICK_CONTACT.github}
          />
          <LeetCodeStatsCard
            username={leetcodeUsername}
            profileUrl={QUICK_CONTACT.leetcode}
          />
          <TryHackMeBadgeCard
            username={tryHackMeUsername}
            profileUrl={QUICK_CONTACT.tryhackme}
          />
        </div>
      </FadeInUp>
    </section>
  );
};

const MemoizedConsistencyDashboard = memo(ConsistencyDashboard);
MemoizedConsistencyDashboard.displayName = "ConsistencyDashboard";

export default MemoizedConsistencyDashboard;
