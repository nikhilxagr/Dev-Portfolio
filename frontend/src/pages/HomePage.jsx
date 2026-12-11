import { Suspense, lazy, useCallback, useEffect, useState, useMemo } from "react";
import SeoHead from "@/components/seo/SeoHead";
import HeroSection from "@/components/home/HeroSection";
import AboutSection from "@/components/home/AboutSection";

const ConsistencyDashboard = lazy(() => import("@/components/home/ConsistencyDashboard"));
const SkillsSection = lazy(() => import("@/components/home/SkillsSection"));
const ProjectsSection = lazy(() => import("@/components/home/ProjectsSection"));
const BlogsSection = lazy(() => import("@/components/home/BlogsSection"));
const JourneySection = lazy(() => import("@/components/home/JourneySection"));
const ContactSection = lazy(() => import("@/components/home/ContactSection"));

const SectionFallback = () => (
  <div className="section-wrap section-divider min-h-[360px]" aria-hidden="true" />
);
import { getProjects } from "@/services/projects.service";
import { getBlogs } from "@/services/blogs.service";
import { getErrorMessage } from "@/services/api";
import { mergeStaticAndApiContent } from "@/services/contentMerge";
import {
  createPersonSchema,
  createProfessionalServiceSchema,
  createSiteNavigationSchema,
  createWebSiteSchema,
} from "@/utils/seo";
import { SITE_PROFILE } from "@/constants/siteData";
import { SIGNATURE_PROJECTS } from "@/data/projectsData";
import { BLOG_POSTS as BLOG_LINKS } from "@/data/blogsData";

const sortBlogsByDate = (blogs = []) =>
  [...blogs].sort((a, b) => {
    const timeA = new Date(a.publishedAt || a.createdAt || 0).getTime();
    const timeB = new Date(b.publishedAt || b.createdAt || 0).getTime();
    return timeB - timeA;
  });

const staticLatestBlogs = sortBlogsByDate(BLOG_LINKS).slice(0, 3);
const staticFeaturedProjects = SIGNATURE_PROJECTS.filter((item) => item.featured);

const HomePage = () => {
  const [featuredProjects, setFeaturedProjects] = useState(staticFeaturedProjects);
  const [loadingProjects] = useState(false);
  const [projectError, setProjectError] = useState("");
  const [latestBlogs, setLatestBlogs] = useState(staticLatestBlogs);
  const [loadingLatestBlog] = useState(false);
  const [latestBlogError] = useState("");
  const [projectFilter, setProjectFilter] = useState("All");


  const handleProjectFilter = useCallback((tab) => {
    setProjectFilter(tab);
  }, []);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const response = await getProjects({ featured: true, limit: 3 });
        if (response?.data?.length > 0) {
          setFeaturedProjects(response.data);
        }
      } catch (error) {
        setProjectError(
          getErrorMessage(error, "Unable to load featured projects now."),
        );
      }
    };

    const loadLatestBlog = async () => {
      try {
        const response = await getBlogs({ limit: 3 });
        const apiBlogs = response.data || [];
        if (apiBlogs.length > 0) {
          const mergedMap = new Map();
          BLOG_LINKS.forEach((staticBlog) => {
            mergedMap.set(staticBlog.slug, staticBlog);
          });
          apiBlogs.forEach((apiBlog) => {
            const staticBlog = BLOG_LINKS.find(
              (item) => item.slug === apiBlog.slug,
            );
            const merged = mergeStaticAndApiContent(staticBlog, apiBlog);
            mergedMap.set(merged.slug || apiBlog.slug || apiBlog._id, merged);
          });
          setLatestBlogs(
            sortBlogsByDate(Array.from(mergedMap.values())).slice(0, 3),
          );
        }
      } catch {
        setLatestBlogs(staticLatestBlogs);
      }
    };

    loadFeatured().catch(() => undefined);
    loadLatestBlog().catch(() => undefined);

    const handleCmsSync = () => {
      loadFeatured().catch(() => undefined);
      loadLatestBlog().catch(() => undefined);
    };
    window.addEventListener("portfolio:cms-updated", handleCmsSync);

    let idleId = null;
    let preloadTimer = null;
    const preloadBelowFold = () => {
      import("@/components/home/ConsistencyDashboard");
      import("@/components/home/SkillsSection");
      import("@/components/home/ProjectsSection");
      import("@/components/home/BlogsSection");
      import("@/components/home/JourneySection");
      import("@/components/home/ContactSection");
    };
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(preloadBelowFold, { timeout: 1500 });
    } else {
      preloadTimer = window.setTimeout(preloadBelowFold, 900);
    }

    return () => {
      window.removeEventListener("portfolio:cms-updated", handleCmsSync);
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (preloadTimer !== null) {
        window.clearTimeout(preloadTimer);
      }
    };
  }, []);

  // Memoize derived data to prevent cascading child re-renders
  const mergedFeaturedProjects = useMemo(() => {
    const mergedMap = new Map();
    SIGNATURE_PROJECTS.filter((item) => item.featured).forEach((item) => {
      mergedMap.set(item.slug, item);
    });
    if (featuredProjects.length > 0) {
      featuredProjects.forEach((project) => {
        const staticProject = SIGNATURE_PROJECTS.find(
          (item) => item.slug === project.slug,
        );
        const merged = mergeStaticAndApiContent(staticProject, project);
        mergedMap.set(merged.slug || project.slug || project._id, merged);
      });
    }
    return Array.from(mergedMap.values());
  }, [featuredProjects]);

  const filteredProjects = useMemo(() => {
    return projectFilter === "All"
      ? mergedFeaturedProjects
      : mergedFeaturedProjects.filter((p) => {
          const isCollab =
            p.projectType === "Collaboration" ||
            p.projectType === "Collab" ||
            ["kanoon-mate", "smart-lms", "smart-lms-saas-platform", "smartmess"].includes(p.slug?.toLowerCase()) ||
            (p.title && (
              p.title.toLowerCase().includes("kanoon-mate") ||
              p.title.toLowerCase().includes("kanoon mate") ||
              p.title.toLowerCase().includes("smart lms") ||
              p.title.toLowerCase().includes("smartmess") ||
              p.title.toLowerCase().includes("smart mess")
            ));
          if (projectFilter === "Collab") {
            return isCollab;
          }
          if (projectFilter === "Solo") {
            return !isCollab;
          }
          if (projectFilter === "Full Stack") {
            return p.category?.toLowerCase() === "full stack";
          }
          if (projectFilter === "Web Dev") {
            return p.category?.toLowerCase() === "web dev";
          }
          if (projectFilter === "AI") {
            return (
              p.category?.toLowerCase() === "ai" ||
              p.category?.toLowerCase() === "ai/ml" ||
              (p.techStack || []).some((t) => t.toLowerCase().includes("gemini") || t.toLowerCase() === "ai")
            );
          }
          if (projectFilter === "Cyber Security") {
            return (
              p.category?.toLowerCase() === "cyber security" ||
              p.category?.toLowerCase() === "security"
            );
          }
          return p.category?.toLowerCase() === projectFilter.toLowerCase();
        });
  }, [mergedFeaturedProjects, projectFilter]);

  const liveDemoCount = useMemo(() => {
    return mergedFeaturedProjects.filter((p) => Boolean(p.liveDemoUrl)).length;
  }, [mergedFeaturedProjects]);

  return (
    <>
      <SeoHead
        title="Nikhil Agrahari | Full-Stack Developer & SOC Analyst"
        description="Nikhil Agrahari (@nikhilxagr) is a Full-Stack Developer & SOC Analyst based in Lucknow and Prayagraj, UP. Building React, Node.js, Express, and MongoDB applications alongside OWASP and security monitoring labs."
        pathname="/"
        imageAlt="Nikhil Agrahari — Full-Stack Developer & SOC Analyst"
        keywords={[
          "nikhil agrahari projects",
          "nikhil agrahari project",
          "nikhil projects",
          "nikhil agrahari portfolio",
          "full stack developer lucknow",
          "full stack developer prayagraj",
          "mern stack engineer lucknow",
          "react node.js developer",
          "application security portfolio",
          "nikhil agrahari full stack developer",
          "Nikhil BBD Lucknow",
        ]}
        jsonLd={[
          createPersonSchema(),
          createWebSiteSchema(),
          createProfessionalServiceSchema(),
          createSiteNavigationSchema(),
        ]}
      />

      <div className="mx-auto w-full">
        {/* Critical above-fold — render eagerly */}
        <HeroSection />
        <AboutSection />

        {/* Below-fold lazy sections — streamed smoothly with idle preload */}
        <div className="cv-auto">
          <Suspense fallback={<SectionFallback />}>
            <ConsistencyDashboard />
          </Suspense>
        </div>
        <div className="cv-auto">
          <Suspense fallback={<SectionFallback />}>
            <SkillsSection />
          </Suspense>
        </div>
        <div className="cv-auto">
          <Suspense fallback={<SectionFallback />}>
            <ProjectsSection
              projectFilter={projectFilter}
              setProjectFilter={handleProjectFilter}
              loadingProjects={loadingProjects}
              projectError={projectError}
              filteredProjects={filteredProjects}
              mergedFeaturedProjects={mergedFeaturedProjects}
              liveDemoCount={liveDemoCount}
            />
          </Suspense>
        </div>
        <div className="cv-auto">
          <Suspense fallback={<SectionFallback />}>
            <BlogsSection
              loadingLatestBlog={loadingLatestBlog}
              latestBlogError={latestBlogError}
              latestBlogs={latestBlogs}
            />
          </Suspense>
        </div>
        <div className="cv-auto">
          <Suspense fallback={<SectionFallback />}>
            <JourneySection />
          </Suspense>
        </div>
        <div className="cv-auto">
          <Suspense fallback={<SectionFallback />}>
            <ContactSection />
          </Suspense>
        </div>
      </div>
    </>
  );
};

export default HomePage;
