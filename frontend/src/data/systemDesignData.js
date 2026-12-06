import { Link2, Navigation } from "lucide-react";
import { getSystemDesignArticleById } from "./systemDesignArticles";

export const SYSTEM_DESIGNS = [
  {
    id: "uber-system-design",
    category: "Distributed Systems",
    tag: "Ride Sharing",
    title: "Uber System Design Architecture",
    subtitle: "Geospatial Dispatch, DISCO & Real-Time ETA Engine",
    domain: "Geospatial S2 Cells · DISCO · Ringpop · HLD & UML",
    icon: Navigation,
    badgeColor:
      "border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/25 dark:text-emerald-300",
    hasFullArticle: true,
    imageUrl: "/images/system-design/uber-hld-services.webp",
    summary:
      "An end-to-end breakdown of how ride-sharing apps match riders and cabs using Google S2 cells, DISCO consistent hashing, OSRM ETAs, UML models, and state-digest failover.",
    architectureSteps: [
      { step: "01", name: "4-Second GPS Stream", detail: "Active cabs stream coordinates over Kafka REST APIs into worker memory and databases" },
      { step: "02", name: "S2 Cell Sharding", detail: "DISCO partitions cities into ~3 km Google S2 cells via Ringpop consistent hashing" },
      { step: "03", name: "Road-Graph ETA", detail: "Filters candidate drivers by road travel time using Dijkstra + OSRM contraction hierarchies" },
      { step: "04", name: "State Digest Failover", detail: "Driver apps store encrypted trip state digests so backup DISCO recovers instantaneously" },
    ],
    deepDiveNotes: [
      {
        title: "DISCO & Google S2 Spatial Indexing",
        desc: "Maps are partitioned into numbered ~3 km S2 cells so Supply and Demand lookups run by cell ID instead of expensive spherical distance scans across every driver.",
        highlight: "Consistent hashing across ~3 km S2 cells.",
      },
      {
        title: "Supply, Demand & Ringpop Scaling",
        desc: "Node.js workers coordinate via Ringpop consistent hashing, RPC calls, and SWIM gossip to auto-rebalance city cells as nodes join or leave.",
        highlight: "4-second driver pings + WebSocket rider demand.",
      },
      {
        title: "Maps, Trace Coverage & Preferred Pickup Pins",
        desc: "Historic GPS traces spot missing roads, while ML refines pickup pins in three steps (Identify, Compute, Set) around large venues like airports and campuses.",
        highlight: "ML-refined curb pickup points & OSRM routing.",
      },
    ],
    technologies: ["Node.js", "Apache Kafka", "Google S2", "Ringpop", "Redis + Twemproxy", "Cassandra / Riak", "Schemaless (MySQL)", "OSRM"],
    readiness: "Complete Study Blueprint",
    stats: {
      traffic: "~58 RPS (5M/day)",
      scale: "5M Users · 200K Cabs",
      storage: "~2.32 GB / Day",
      heartbeat: "4s GPS Interval",
    },
  },
  {
    id: "url-shortener",
    category: "Foundational",
    tag: "URL Shortener",
    title: "URL Shortener (TinyURL / Bitly)",
    subtitle: "Distributed Key-Value & Redirect Engine",
    domain: "Key-Value Stores · Caching · HTTP Redirects",
    icon: Link2,
    badgeColor:
      "border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/25 dark:text-emerald-300",
    hasFullArticle: true,
    imageUrl: "/images/system-design/url-shortener-hld.webp",
    summary:
      "A high-throughput distributed system designed to map long web URLs to compact 7-character aliases and serve redirects with low tail latency.",
    architectureSteps: [
      { step: "01", name: "Client Request", detail: "User submits long URL via web UI or API endpoint" },
      { step: "02", name: "Token Allocation", detail: "Key Generation Service (KGS) assigns an unused 7-char Base62 token" },
      { step: "03", name: "Store & Cache", detail: "Writes mapping to PostgreSQL DB and pre-warms Redis in-memory cache" },
      { step: "04", name: "Fast Redirect", detail: "On visit, Redis serves HTTP 302 Found redirect in ~1.2ms without hitting DB" },
    ],
    deepDiveNotes: [
      {
        title: "Base62 Encoding vs MD5 Hashing",
        desc: "Using [a-z, A-Z, 0-9] yields 62 characters. A 7-character string provides 62^7 (over 3.52 trillion) unique URLs without hash-truncation collisions or insert retry locks.",
        highlight: "62^7 ≈ 3.52 trillion URLs with zero hash collisions.",
      },
      {
        title: "Key Generation Service (KGS)",
        desc: "A standalone background service pre-generates unused 7-character Base62 keys in batches. Application servers lease keys from memory in microseconds without row lock contention.",
        highlight: "Decoupled token allocation avoids database write bottlenecks.",
      },
      {
        title: "HTTP 302 vs 301 Redirect Trade-Off",
        desc: "HTTP 301 is cached by browsers, causing repeat clicks to bypass analytics servers. HTTP 302 routes requests through the redirect service and Redis layer for accurate click telemetry and revocation.",
        highlight: "HTTP 302 preserves click analytics and immediate link revocation.",
      },
      {
        title: "Cache-Aside with Redis LRU",
        desc: "A small hot working set (around 20% of links) serves roughly 80% of traffic. Caching hot aliases in Redis with LRU eviction handles ~1.2ms reads and shields PostgreSQL during spikes.",
        highlight: "~1.2ms cache hits for hot redirect traffic.",
      },
      {
        title: "Database Schema & Sharding",
        desc: "Stores short_code (primary B-Tree indexed key), original_url, user_id, created_at, expires_at, and click_count. Consistent hashing distributes keys evenly across shards.",
        highlight: "B-Tree indexed lookups paired with consistent hash sharding.",
      },
    ],
    technologies: ["Redis LRU", "Node.js / Express", "PostgreSQL", "ZooKeeper", "Apache Kafka"],
    readiness: "Complete Study Blueprint",
    stats: {
      traffic: "20,000 Read QPS",
      latency: "1.2ms Cache Hit",
      storage: "15 TB (5 Years)",
      cache: "170 GB Redis Cluster",
    },
  },
];

export const CATEGORIES = ["All", "Distributed Systems", "Foundational"];

export const getSystemDesignById = (id) => {
  return SYSTEM_DESIGNS.find((s) => s.id === id) || null;
};

export { getSystemDesignArticleById };
