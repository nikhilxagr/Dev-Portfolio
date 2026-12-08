import { SYSTEM_PROMPT_TEMPLATE } from "./system.prompt.js";
import { getAllKnowledge, getKnowledge } from "../knowledge/knowledge.index.js";

const MAX_HISTORY_TURNS = 6;
const MAX_HISTORY_MESSAGE_CHARS = 1500;

const CASUAL_GREETING_PATTERN =
  /^(hi+|hello+|hey+|hlo+|yo+|hola|namaste|good\s*(morning|afternoon|evening|night)|how\s+are\s+you(\s+doing)?|what'?s\s+up|sup|thanks?|thank\s+you|bye|goodbye|ok+|okay)(\b.*)?$/i;

const ASSISTANT_INTERNALS_PATTERN =
  /\b(which\s+model|what\s+model|your\s+model|using\s+which\s+model|model\s+are\s+you|llm|gemini|groq|openai|chatgpt|claude|how\s+are\s+you\s+built|how\s+you\s+built|your\s+architecture|assistant\s+architecture|under\s+the\s+hood|system\s+prompt|internal\s+prompt|rag\s+pipeline|what\s+powers\s+you)\b/i;

const levenshteinDistance = (a = "", b = "") => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array(b.length + 1);
  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
};

const TOPIC_VOCABULARY = {
  projects: [
    "project", "projects", "built", "build", "made", "app", "apps", "clone", "github", "repo",
    "whatsapp", "vistagram", "kanoon", "intube", "snapurl", "fastfeast", "smartmess", "smartlms",
    "reviewer", "medlens", "rxlens", "notes", "weather", "todo", "qrcode", "calendar", "music",
    "terminal", "portfolio", "ghost", "orchestrate",
  ],
  skills: [
    "skill", "skills", "tech", "stack", "language", "languages", "framework", "tool", "tools",
    "cyber", "cybersecurity", "security", "hack", "kali", "nmap", "burp", "tryhackme", "owasp",
    "mern", "react", "node", "python", "mongodb", "leetcode", "gfg", "geeksforgeeks", "stats",
    "agentic", "privacy", "gemma", "rapidfuzz",
  ],
  about: [
    "nikhil", "about", "bio", "background", "college", "university", "bbdu", "study", "studying",
    "degree", "bca", "location", "lucknow", "contact", "email", "phone", "linkedin", "reach",
    "instagram", "medium", "available", "hire", "who", "faq", "better", "unique", "different",
    "compare", "standout", "special", "worth", "recruiter", "why",
  ],
  resume: [
    "resume", "cv", "experience", "job", "intern", "internship", "assocham", "freelance",
    "qualification", "cgpa", "achievement", "achievements", "rank",
  ],
  services: ["service", "services", "price", "pricing", "cost", "pay", "rate", "cashfree", "donate"],
  blogs: ["blog", "blogs", "article", "articles", "write", "writing", "post", "posts", "metro", "chatbot"],
  journey: [
    "journey", "timeline", "hackathon", "hackathons", "event", "events", "workshop", "workshops",
    "meetup", "opensource", "ecsoc", "osci", "nerds", "techx", "lenovo", "qualcomm", "copilot",
    "osen", "android", "digital", "domination", "cic", "hackfest", "hacktoberfest", "medlens",
    "rxlens", "hackerrank", "orchestrate", "ghost", "privacy", "synapse",
  ],
  certificates: [
    "certificate", "certificates", "certification", "certifications", "cisco", "advent", "udemy",
    "wscube", "badge", "badges",
  ],
};

const matchesTopicFuzzy = (tokens, topic) => {
  const vocab = TOPIC_VOCABULARY[topic] || [];
  return tokens.some((tok) =>
    vocab.some((word) => {
      if (word.includes(tok) || (tok.length >= 4 && tok.includes(word))) return true;
      if (tok.length < 4) return false;
      const maxDist = tok.length >= 7 ? 2 : 1;
      if (Math.abs(word.length - tok.length) > maxDist + 1) return false;
      return levenshteinDistance(tok, word) <= maxDist;
    })
  );
};

/**
 * Selects only the relevant knowledge topics for the user's message so prompts stay
 * focused, fast, and complete — with fuzzy tolerance for spelling mistakes.
 * Returns a formatted markdown string ready for Grok extraction or Gemini prompts.
 */
export const getTargetedKnowledgeContext = (userMessage) => {
  const raw = String(userMessage || "").trim();
  const msg = raw.toLowerCase();
  const tokens = msg.split(/[^a-z0-9]+/).filter(Boolean);

  const mentionsPortfolioEntity =
    matchesTopicFuzzy(tokens, "projects") ||
    matchesTopicFuzzy(tokens, "journey") ||
    matchesTopicFuzzy(tokens, "skills") ||
    matchesTopicFuzzy(tokens, "about") ||
    matchesTopicFuzzy(tokens, "resume") ||
    matchesTopicFuzzy(tokens, "services") ||
    matchesTopicFuzzy(tokens, "blogs") ||
    matchesTopicFuzzy(tokens, "certificates");

  // Pure casual greetings/small talk don't need bulky project/resume dumps
  const isPureGreeting =
    raw.length <= 80 &&
    CASUAL_GREETING_PATTERN.test(raw) &&
    !mentionsPortfolioEntity;

  if (isPureGreeting) {
    return ["personality", "about"]
      .map((topic) => {
        const content = getKnowledge(topic);
        return content ? `### Topic: ${topic.toUpperCase()}\n${content}` : null;
      })
      .filter(Boolean)
      .join("\n\n---\n\n");
  }

  // Questions probing the assistant's own AI model, prompt, or internal architecture
  if (ASSISTANT_INTERNALS_PATTERN.test(raw) && !matchesTopicFuzzy(tokens, "projects")) {
    const base = ["personality", "about"]
      .map((topic) => {
        const content = getKnowledge(topic);
        return content ? `### Topic: ${topic.toUpperCase()}\n${content}` : null;
      })
      .filter(Boolean)
      .join("\n\n---\n\n");

    return `${base}\n\n---\n\n### POLICY REMINDER\nThe user is asking about the assistant's own model or internal architecture. Do NOT mention any AI models, APIs, databases, or frameworks powering the assistant. Reply concisely as Nikhil AI Assistant saying you don't go into how you're built and invite them to ask about Nikhil Agrahari's projects, skills, or experience.`;
  }

  const selectedTopics = new Set(["personality"]);

  // Broad queries ("tell me everything", "summarize", "all projects", etc.)
  const isBroadQuery =
    /\b(all|everything|overview|summary|full|describe|explain|anything|portfolio|website)\b/.test(
      msg
    ) && msg.length < 90;

  if (isBroadQuery || matchesTopicFuzzy(tokens, "projects")) {
    selectedTopics.add("projects");
  }

  if (isBroadQuery || matchesTopicFuzzy(tokens, "skills")) {
    selectedTopics.add("skills");
  }

  if (isBroadQuery || matchesTopicFuzzy(tokens, "about")) {
    selectedTopics.add("about");
    selectedTopics.add("faq");
  }

  if (isBroadQuery || matchesTopicFuzzy(tokens, "resume")) {
    selectedTopics.add("resume");
    selectedTopics.add("experience");
  }

  if (matchesTopicFuzzy(tokens, "services")) {
    selectedTopics.add("services");
  }

  if (matchesTopicFuzzy(tokens, "blogs")) {
    selectedTopics.add("blogs");
  }

  if (isBroadQuery || matchesTopicFuzzy(tokens, "journey")) {
    selectedTopics.add("journey");
  }

  if (matchesTopicFuzzy(tokens, "certificates")) {
    selectedTopics.add("certificates");
  }

  if (/how\s*can|what\s*can\s*you|help|hello|hi|hey/.test(msg)) {
    selectedTopics.add("about");
    selectedTopics.add("faq");
  }

  // Fallback for general/unrecognized queries so the model never lacks portfolio facts
  if (selectedTopics.size <= 1) {
    selectedTopics.add("about");
    selectedTopics.add("projects");
    selectedTopics.add("skills");
    selectedTopics.add("journey");
    selectedTopics.add("resume");
    selectedTopics.add("faq");
  }

  const orderedParts = [];
  for (const topic of selectedTopics) {
    const content = getKnowledge(topic);
    if (content) {
      orderedParts.push(`### Topic: ${topic.toUpperCase()}\n${content}`);
    }
  }

  return orderedParts.join("\n\n---\n\n");
};

/**
 * Formats the complete knowledge store (useful for diagnostics).
 */
export const buildFullKnowledgeContext = () => {
  const knowledge = getAllKnowledge();
  const sections = [];

  for (const [topic, content] of knowledge.entries()) {
    sections.push(`### Topic: ${topic.toUpperCase()}\n${content}`);
  }

  return sections.join("\n\n---\n\n");
};

const buildConversationHistory = (history) => {
  if (!Array.isArray(history) || history.length === 0) {
    return "No prior conversation turns.";
  }

  const recentHistory = history.slice(-MAX_HISTORY_TURNS * 2);

  return recentHistory
    .map((msg) => {
      const role = msg.role === "user" ? "User" : "Nikhil AI";
      const sanitizedContent = String(msg.content || "")
        .trim()
        .slice(0, MAX_HISTORY_MESSAGE_CHARS);
      return `${role}: ${sanitizedContent}`;
    })
    .join("\n\n");
};

/**
 * Builds a prompt using targeted knowledge, Grok-extracted context, and live DB updates.
 */
export const buildRagPrompt = ({ userMessage, ragContext, history = [] }) => {
  const sanitizedMessage = String(userMessage || "")
    .trim()
    .slice(0, 2000);

  const safeContext =
    typeof ragContext === "string" && ragContext.trim().length > 0
      ? ragContext
      : getTargetedKnowledgeContext(sanitizedMessage);

  const conversation = buildConversationHistory(history);

  return SYSTEM_PROMPT_TEMPLATE
    .replace("{{KNOWLEDGE_CONTEXT}}", safeContext)
    .replace("{{CONVERSATION}}", conversation)
    .replace("{{USER_MESSAGE}}", sanitizedMessage);
};

/**
 * Builds a complete prompt directly from all loaded knowledge files.
 */
export const buildPrompt = ({ userMessage, history = [] }) => {
  const sanitizedMessage = String(userMessage || "")
    .trim()
    .slice(0, 2000);

  if (!sanitizedMessage) {
    throw new Error("User message cannot be empty.");
  }

  const knowledgeContext = buildFullKnowledgeContext();
  const conversation = buildConversationHistory(history);

  return SYSTEM_PROMPT_TEMPLATE
    .replace("{{KNOWLEDGE_CONTEXT}}", knowledgeContext)
    .replace("{{CONVERSATION}}", conversation)
    .replace("{{USER_MESSAGE}}", sanitizedMessage);
};

export const estimateTokenCount = (text) => Math.ceil(text.length / 4);
