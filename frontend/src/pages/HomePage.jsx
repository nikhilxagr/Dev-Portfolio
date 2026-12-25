import { useEffect, useState, useMemo } from "react";
import SeoHead from "@/components/seo/SeoHead";
import HeroSection from "@/components/home/HeroSection";
import ConsistencyDashboard from "@/components/home/ConsistencyDashboard";
import AboutSection from "@/components/home/AboutSection";
import SkillsSection from "@/components/home/SkillsSection";
import ProjectsSection from "@/components/home/ProjectsSection";
import BlogsSection from "@/components/home/BlogsSection";
import JourneySection from "@/components/home/JourneySection";
import { getProjects } from "@/services/projects.service";
import { getBlogs } from "@/services/blogs.service";
import { getErrorMessage } from "@/services/api";
import { mergeStaticAndApiContent } from "@/services/contentMerge";
import { CACHE_KEYS, readCache } from "@/utils/clientCache";
import { SITE_PROFILE } from "@/constants/siteData";
import { SIGNATURE_PROJECTS } from "@/data/projectsData";
import { BLOG_POSTS as BLOG_LINKS } from "@/data/blogsData";

const sortBlogsByDate = (blogs = []) =>
  [...blogs].sort((a, b) => {
    const timeA = new Date(a.publishedAt || a.createdAt || 0).getTime();
    const timeB = new Date(b.publishedAt || b.createdAt || 0).getTime();
    return timeB - timeA;
  });

const mergeLatestBlogs = (apiBlogs = []) => {
  if (!Array.isArray(apiBlogs) || apiBlogs.length === 0) {
    return sortBlogsByDate(BLOG_LINKS).slice(0, 3);
  }
  const draftedSlugs = new Set(
    apiBlogs.filter((b) => b?.status === "draft").map((b) => b.slug),
  );
  const mergedMap = new Map();
  BLOG_LINKS.forEach((staticBlog) => {
    if (!draftedSlugs.has(staticBlog.slug)) {
      mergedMap.set(staticBlog.slug, staticBlog);
    }
  });
  apiBlogs
    .filter((b) => b?.status !== "draft")
    .forEach((apiBlog) => {
      const staticBlog = BLOG_LINKS.find((item) => item.slug === apiBlog.slug);
      const merged = mergeStaticAndApiContent(staticBlog, apiBlog);
      mergedMap.set(merged.slug || apiBlog.slug || apiBlog._id, merged);
    });
  return sortBlogsByDate(Array.from(mergedMap.values())).slice(0, 3);
};

const staticFeaturedProjects = SIGNATURE_PROJECTS.filter((item) => item.featured);

const HomePage = () => {
  const [featuredProjects, setFeaturedProjects] = useState(() => {
    const cachedFeatured = readCache(CACHE_KEYS.FEATURED_PROJECTS)?.data;
    if (Array.isArray(cachedFeatured) && cachedFeatured.length > 0) {
      return cachedFeatured;
    }
    const cachedAll = readCache(CACHE_KEYS.PROJECTS_LIST)?.data;
    if (Array.isArray(cachedAll) && cachedAll.length > 0) {
      return cachedAll.filter((item) => item?.featured);
    }
    return staticFeaturedProjects;
  });
  const [projectError, setProjectError] = useState("");

  const [latestBlogs, setLatestBlogs] = useState(() => {
    const cachedBlogs = readCache(CACHE_KEYS.BLOGS_LIST)?.data;
    return mergeLatestBlogs(cachedBlogs);
  });

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const response = await getProjects({ featured: true, limit: 4 });
        if (response?.data?.length > 0) {
          setFeaturedProjects(response.data);
          setProjectError("");
        }
      } catch (error) {
        if (featuredProjects.length === 0) {
          setProjectError(
            getErrorMessage(error, "Unable to load featured projects now."),
          );
        }
      }
    };

    const loadLatestBlog = async () => {
      try {
        const response = await getBlogs({ limit: 3 });
        const apiBlogs = response?.data || [];
        if (apiBlogs.length > 0) {
          setLatestBlogs(mergeLatestBlogs(apiBlogs));
        }
      } catch {
        // retain initial cached/static blogs gracefully
      }
    };

    loadFeatured().catch(() => undefined);
    loadLatestBlog().catch(() => undefined);

    const handleSync = () => {
      loadFeatured().catch(() => undefined);
      loadLatestBlog().catch(() => undefined);
    };
    window.addEventListener("portfolio:cms-updated", handleSync);
    window.addEventListener("online", handleSync);

    return () => {
      window.removeEventListener("portfolio:cms-updated", handleSync);
      window.removeEventListener("online", handleSync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mergedFeaturedProjects = useMemo(() => {
    const mergedMap = new Map();
    SIGNATURE_PROJECTS.filter((item) => item.featured).forEach((item) => {
      mergedMap.set(item.slug, item);
    });
    if (featuredProjects.length > 0) {
      featuredProjects.forEach((project) => {
        if (project?.slug === "fast-feast") return;
        const staticProject = SIGNATURE_PROJECTS.find(
          (item) => item.slug === project.slug,
        );
        const merged = mergeStaticAndApiContent(staticProject, project);
        if (merged.slug === "snapurl") {
          if (String(merged.liveDemoUrl || "").includes("snapurl-url-shortner.vercel.app")) {
            merged.liveDemoUrl = "https://nowsnapurl.vercel.app/";
          }
          if (String(merged.githubUrl || "").toLowerCase().includes("snapurl-url-shortner")) {
            merged.githubUrl = "https://github.com/nikhilxagr/snapURL";
          }
        }
        mergedMap.set(merged.slug || project.slug || project._id, merged);
      });
    }
    return Array.from(mergedMap.values());
  }, [featuredProjects]);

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
      />

      <div className="mx-auto w-full">
        <HeroSection />
        <AboutSection />
        <ConsistencyDashboard />
        <SkillsSection />
        <ProjectsSection
          loadingProjects={false}
          projectError={projectError}
          featuredProjects={mergedFeaturedProjects}
          totalProjects={SIGNATURE_PROJECTS.length}
        />
        <BlogsSection
          loadingLatestBlog={false}
          latestBlogError=""
          latestBlogs={latestBlogs}
        />
        <JourneySection />
      </div>
    </>
  );
};

export default HomePage;
