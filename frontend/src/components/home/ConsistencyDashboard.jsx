import { memo } from "react";
import FadeInUp from "@/components/animations/FadeInUp";
import GitHubActivityCalendar from "@/components/ui/GitHubActivityCalendar";
import { QUICK_CONTACT } from "@/constants/siteData";

const ConsistencyDashboard = () => {
  const githubUsername =
    QUICK_CONTACT.github.split("/").filter(Boolean).pop() || "nikhilxagr";

  return (
    <section
      aria-labelledby="home-github-activity-heading"
      className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6 sm:pb-12 lg:px-10"
    >
      <FadeInUp>
        <GitHubActivityCalendar
          username={githubUsername}
          profileUrl={QUICK_CONTACT.github}
          headingId="home-github-activity-heading"
        />
      </FadeInUp>
    </section>
  );
};

const MemoizedConsistencyDashboard = memo(ConsistencyDashboard);
MemoizedConsistencyDashboard.displayName = "ConsistencyDashboard";

export default MemoizedConsistencyDashboard;
