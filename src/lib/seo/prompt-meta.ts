/**
 * Search titles and descriptions for the published prompts, keyed by slug.
 *
 * The on-page heading comes from the database. These are only the <title> and
 * meta description, written in the words people type into a search box and
 * short enough not to be cut off in results (title about 45 characters before
 * the site name, description up to 155).
 *
 * Every description must stay true of the page: what the prompt asks for, and
 * where it mentions a test, what that test (prompt-test-results.json) found.
 * A prompt without an entry falls back to its database title and tip.
 */
interface PromptMeta {
  title: string;
  description: string;
}

const PROMPT_META: Record<string, PromptMeta> = {
  "linkedin-about-section-rewrite": {
    title: "LinkedIn About Section Prompt, With Example",
    description:
      "Copy a prompt that rewrites your LinkedIn About section in two styles, about 150 words each. See both versions it wrote for a support engineer.",
  },
  "linkedin-headline-magnet": {
    title: "LinkedIn Headline Prompt: 10 Options",
    description:
      "Copy a prompt that writes 10 LinkedIn headlines and explains each one. See the full set it wrote for a career changer, and the mistake to look for.",
  },
  "cv-resume-ats-keyword-optimize": {
    title: "ATS Resume Prompt for ChatGPT, With Example",
    description:
      "Match your resume bullets to a job description without inventing experience. See a real answer, including the keywords it refused to add.",
  },
  "interview-storytelling-star-prep": {
    title: "STAR Interview Answers Prompt, With Example",
    description:
      "Turn rough notes from your own work into STAR interview stories. See four stories written from one set of short notes, and what was still missing.",
  },
  "career-break-resume-gap-explainer": {
    title: "How to Explain a Resume Gap: AI Prompt",
    description:
      "Get a CV line, a cover letter sentence and a calm interview answer for a career gap. Includes an example for a 14-month caregiving break.",
  },
  "handle-job-rejection-follow-up": {
    title: "Reply to a Job Rejection Email: AI Prompt",
    description:
      "Write a reply to a job rejection, a LinkedIn note and a six-week follow-up. See all three written for a final-round rejection, and what not to send.",
  },
  "linkedin-recommendation-request": {
    title: "LinkedIn Recommendation Request Prompt",
    description:
      "Ask a former manager or colleague for a LinkedIn recommendation without the awkwardness. See a 119-word example message and what to check in yours.",
  },
  "linkedin-dm-decision-maker": {
    title: "Cold LinkedIn Message Prompt, With Examples",
    description:
      "Write a four-sentence LinkedIn message to someone who doesn't know you. See three example versions, and why the third one works best.",
  },
  "first-90-days-new-job-plan": {
    title: "First 90 Days Plan for a New Job: AI Prompt",
    description:
      "Build a 30-60-90 day plan around your role, team and manager. See the plan it wrote for a junior developer, and where it was too long.",
  },
  "system-design-interview": {
    title: "Mock System Design Interview Prompt",
    description:
      "Practise a system design interview with an AI that asks questions, waits for your answers and scores you. See how it opens for a link shortener.",
  },
  "ask-for-promotion-with-data": {
    title: "How to Ask for a Promotion: AI Prompt",
    description:
      "Turn your results into a one-page promotion case and prepare for objections. See the case it built for a support engineer, gaps included.",
  },
  "remote-work-request-script": {
    title: "Ask to Work From Home: Script Prompt",
    description:
      "Write a request for remote or flexible work, with answers to likely objections. See an example asking for two days a week on a three-month trial.",
  },
  "quit-job-conversation-script": {
    title: "How to Tell Your Boss You're Quitting: Prompt",
    description:
      "Prepare what to say when you resign, including how to answer a counter-offer. See a full example script and the line to check before you use it.",
  },
  "difficult-conversation-script-builder": {
    title: "Difficult Conversation at Work: Script Prompt",
    description:
      "Plan a hard conversation at work before you have it. See the script it wrote for a colleague who presented someone else's work as their own.",
  },
  "reply-to-rude-email-professional": {
    title: "Reply to a Rude Email Professionally: Prompt",
    description:
      "Answer an angry email without matching its tone. See the 108-word reply it wrote to a customer threatening to leave, and the promise to watch for.",
  },
  "follow-up-after-no-response": {
    title: "Follow-Up Email After No Response: Prompt",
    description:
      "Write three short follow-up emails for when nobody answers. See examples of 19 to 40 words chasing a quote, and which one to send first.",
  },
  "introduction-email-mutual-connection": {
    title: "Introduction Email Between Two People: Prompt",
    description:
      "Introduce two people by email so both see why it's worth replying. See a 133-word example, and what to ask each person before you send it.",
  },
  "customer-apology-email-real": {
    title: "Apology Email to a Customer: AI Prompt",
    description:
      "Write an apology that says what went wrong and what happens next. See the email it wrote to customers who were charged twice.",
  },
  "cold-email-outbound-b2b": {
    title: "B2B Cold Email Prompt, With 3 Examples",
    description:
      "Write cold emails of 65 to 90 words around one real detail about the reader. See three versions written for a dental clinic, and what to fix.",
  },
  "summarize-long-document-actionable": {
    title: "Summarize a Document With Action Items: Prompt",
    description:
      "Get a summary that ends in what to do, not only what it says. In our test it caught a wrong savings claim planted in the document.",
  },
  "weekly-review-deep-template": {
    title: "Weekly Review Template: AI Prompt",
    description:
      "Build a weekly review that fits the time you have, with a 10-minute version for bad weeks. See a full 25-minute example for a team lead.",
  },
  "excel-formula-explainer-plain-english": {
    title: "Explain an Excel Formula: ChatGPT Prompt",
    description:
      "Paste an Excel or Google Sheets formula and get it in plain English. See it find a real bug in an INDEX MATCH formula, which we then reproduced.",
  },
  "excel-cleanup-messy-spreadsheet": {
    title: "Clean Up Messy Excel Data: ChatGPT Prompt",
    description:
      "Get a step-by-step plan and formulas for a messy spreadsheet. See the plan for an 1,800-row contact list, including the step it got wrong.",
  },
  "pre-mortem-failure-analysis": {
    title: "Pre-Mortem Prompt for Projects, With Example",
    description:
      "Find out how a project could fail before you start it. See a pre-mortem for a three-week helpdesk move, with warning signs you can count.",
  },
  "validate-project-idea": {
    title: "Validate a Business Idea: ChatGPT Prompt",
    description:
      "Get the main risks, a cheap first test and a go or no-go answer for your idea. See a full example, with the companies it named fact-checked.",
  },
  "code-review-best-practices": {
    title: "Code Review Prompt, Tested on Buggy Code",
    description:
      "Copy a code review prompt that sorts issues by severity. In our test it found all four bugs planted in a TypeScript route, and one we hadn't.",
  },
  "sql-query-builder": {
    title: "SQL Query Prompt, With a Tested Example",
    description:
      "Describe the data you want and get a SQL query with an explanation. We ran the example query on PostgreSQL. See the query, result and index.",
  },
  "regex-decoder": {
    title: "Explain a Regex in Plain English: Prompt",
    description:
      "Paste a regex and get what it matches, what it doesn't and why. See a password pattern explained, with every example string run in JavaScript.",
  },
  "debug-with-binary-search": {
    title: "Debugging Prompt: Find a Bug Step by Step",
    description:
      "Narrow a bug down one experiment at a time instead of guessing. See it trace a pagination bug that shows some rows twice, which we reproduced.",
  },
  "refactor-with-tests": {
    title: "Refactor Code Prompt, With Tests",
    description:
      "Refactor a function and get tests that prove nothing changed. In our Python example, 17 checks passed on both the old and new versions.",
  },
};

export function getPromptMeta(slug: string): PromptMeta | undefined {
  return Object.hasOwn(PROMPT_META, slug) ? PROMPT_META[slug] : undefined;
}
