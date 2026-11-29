import { SYSTEM_PROMPT_TEMPLATE } from "./system.prompt.js";
import { getAllKnowledge, getKnowledge } from "../knowledge/knowledge.index.js";

const MAX_HISTORY_TURNS = 6;
const MAX_HISTORY_MESSAGE_CHARS = 1500;

const CASUAL_GREETING_PATTERN =
  /^(hi+|hello+|hey+|hlo+|yo+|hola|namaste|good\s*(morning|afternoon|evening|night)|how\s+are\s+you(\s+doing)?|what'?s\s+up|sup|thanks?|thank\s+you|bye|goodbye|ok+|okay)(\b.*)?$/i;

const PORTFOLIO_ENTITY_PATTERN =
  /nikhil|project|work|built|whatsapp|vistagram|kanoon|smart\s*lms|smartmess|intube|snapurl|fast\s*feast|code\s*reviewer|skill|stack|react|node|mongo|cyber|security|tryhackme|cisco|leetcode|gfg|geeksforgeeks|resume|cv|college|university|bbd|education|internship|assocham|hackathon|blog|article|service|price|pricing|cost|hire|freelance|contact|email|phone|github|linkedin|terminal|portfolio|faq|who/i;

/**
 * Selects only the relevant knowledge topics for the user's message so prompts stay
 * focused, fast, and complete without cutting off newly added projects or stats.
 * Returns a formatted markdown string ready for Grok extraction or Gemini prompts.
 */
export const getTargetedKnowledgeContext = (userMessage) => {
  const raw = String(userMessage || "").trim();
  const msg = raw.toLowerCase();

  // Pure casual greetings/small talk don't need bulky project/resume dumps
  const isPureGreeting =
    raw.length <= 80 &&
    CASUAL_GREETING_PATTERN.test(raw) &&
    !PORTFOLIO_ENTITY_PATTERN.test(msg);

  if (isPureGreeting) {
    return ["personality", "about"]
      .map((topic) => {
        const content = getKnowledge(topic);
        return content ? `### Topic: ${topic.toUpperCase()}\n${content}` : null;
      })
      .filter(Boolean)
      .join("\n\n---\n\n");
  }

  const selectedTopics = new Set(["personality"]);

  // Broad queries ("tell me everything", "summarize", "all projects", etc.)
  const isBroadQuery =
    /\b(all|everything|overview|summary|full|describe|explain|anything|portfolio|website)\b/.test(
      msg
    ) && msg.length < 90;

  if (
    /project|built|build|make|made|app|clone|work|github|repo|whatsapp|vistagram|kanoon|intube|snapurl|fast\s*feast|smartmess|smart\s*lms|code\s*reviewer|notes|weather|todo|qr|upi|calendar|music|speech|age\s*calculator|tic\s*tac|terminal|portfolio/.test(
      msg
    ) ||
    isBroadQuery
  ) {
    selectedTopics.add("projects");
  }

  if (
    /skill|tech|stack|know|language|framework|tool|cyber|security|hack|kali|nmap|burp|tryhackme|owasp|mern|react|node|python|mongodb|leetcode|gfg|geeksforgeeks|dsa|stats|score/.test(
      msg
    ) ||
    isBroadQuery
  ) {
    selectedTopics.add("skills");
  }

  if (
    /who|about|bio|background|college|university|bbd|study|studying|degree|bca|live|location|lucknow|contact|email|phone|whatsapp\s*number|linkedin|reach|connect|social|instagram|medium|available|hire|why\s*hire/.test(
      msg
    ) ||
    isBroadQuery
  ) {
    selectedTopics.add("about");
    selectedTopics.add("faq");
  }

  if (
    /resume|cv|experience|job|intern|internship|assocham|freelance|qualification|cgpa|marks|achievement/.test(
      msg
    ) ||
    isBroadQuery
  ) {
    selectedTopics.add("resume");
    selectedTopics.add("experience");
  }

  if (/service|price|pricing|cost|pay|rate|book|hire\s*him|tip|donate|cashfree/.test(msg)) {
    selectedTopics.add("services");
  }

  if (/blog|article|write|writing|medium|post|system\s*design|metro|chatbot/.test(msg)) {
    selectedTopics.add("blogs");
  }

  if (
    /journey|timeline|hackathon|event|workshop|meetup|open\s*source|ecsoc|osci|nerds|techx|lenovo|qualcomm|copilot|osen|android\s*nova/.test(
      msg
    )
  ) {
    selectedTopics.add("journey");
  }

  if (/cert|certificate|certification|cisco|advent|thm|tryhackme|course|udemy|wscube|badge/.test(msg)) {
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
