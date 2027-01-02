export interface GuideArticle {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  /** Set when the body is substantially rewritten. */
  updatedAt?: string;
  /** Markdown body */
  body: string;
}

const WORDS_PER_MINUTE = 220;

/** Reading time worked out from the body, so the label can never overstate it. */
export function guideReadMinutes(guide: GuideArticle): number {
  const words = guide.body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: "chatgpt-prompt-engineering",
    title: "How to write a ChatGPT prompt: one email, rewritten four times",
    description:
      "Start with a one-line request, fix one problem at a time, and see what each change does to the answer. Includes a template you can reuse.",
    publishedAt: "2026-06-01",
    updatedAt: "2026-12-25",
    body: `Most advice on prompting is a list of rules. This guide takes one ordinary task, a renewal email to a customer, and improves the prompt in four steps. Each step fixes one specific problem, so you can see which rule does what.

## Version 1: the one-line request

\`\`\`text
Write a renewal email to a customer.
\`\`\`

You will get a tidy, polite email that could be from any company to any customer. That is the correct answer to the question you asked. The model doesn't know who the customer is, what they bought, whether they are happy, or what you want them to do next, so it either picks the most average option or leaves a blank.

The problem here isn't wording. It's missing facts.

## Version 2: add the facts only you know

\`\`\`text
Write a renewal email to a customer.

Customer: Northwind Dental, 3 clinics, customer for 11 months
What they use: appointment reminders (heavily), online booking (barely)
Renewal date: 14 March
Price: no change
Their last support ticket: reminders sent twice to some patients, fixed in January
\`\`\`

This is the biggest improvement of the four. Now the email can mention reminders, skip the feature they ignore, and acknowledge the January problem.

A quick test for this step: **could a capable new colleague do the task using only what you wrote?** If they would have to come back with questions, the model has the same questions. The difference is that it won't ask. It will guess.

## Version 3: say what a good answer looks like

The second version still tends to come back too long, with a warm-up paragraph and three different requests at the end. Add rules, and make each one something you could check with a yes or no.

\`\`\`text
Rules:
- Under 130 words
- Open with the result they got, not with "I hope you're well"
- Mention the January duplicate-reminder fix in one sentence, without over-apologising
- One request only: a 15-minute call before 1 March
- No exclamation marks
\`\`\`

Compare "keep it short and professional" with "under 130 words, no exclamation marks". The first is an opinion the model has to interpret. The second is a rule you can check.

Keep the list to about five rules. When there are fifteen, some will pull against each other ("be brief", "be thorough", "cover every benefit") and you can't tell which one the model dropped.

## Version 4: say what to do when something is missing

\`\`\`text
If you need a number I haven't given you, write [ADD NUMBER] instead of estimating.
After the email, list any assumptions you made in one or two lines.
\`\`\`

Without this, the model may write "you've cut no-shows by 30%", because renewal emails often contain a sentence like that. It looks like a fact and it's invented. Giving the model an approved way to leave a gap is the simplest protection against that. There's more on this in [how to check an AI answer before you use it](/guides/check-ai-answers).

## What came back when we ran it

We gave version 1 and version 4 to Claude Sonnet 5.6 on 25 December 2026, each in a fresh conversation, and kept the first answer. An AI model did the running and the comparing. Northwind Dental is made up.

Version 1 came back as a form to fill in. It starts like this, and carries on with more brackets for the plan, the term and the price:

> Hi [Customer Name],
>
> Your [Product/Service] [subscription/contract] renews on **[Date]**, and I wanted to reach out ahead of time so you have room to review it.
>
> Thank you for being with us for the past [length of time]. [One specific result or highlight, e.g., "Your team has completed over 400 projects on the platform this year."]

Version 4 came back like this:

> **Subject:** Your 14 March renewal
>
> Hi [Name],
>
> Over the past 11 months, appointment reminders across your three clinics have [ADD NUMBER: result, e.g. reduction in no-shows].
>
> Your renewal is on 14 March, and your price stays the same.
>
> We fixed the issue that sent some patients duplicate reminders in January, and I'm sorry for the disruption.
>
> Could we set up a 15-minute call before 1 March? Please reply with a time that suits you.
>
> Best regards,  
> [Your name]
>
> **Assumptions:** The January fix has already happened and holds, and no-shows are the result you track (swap in another measure if not). I left out online booking, since raising it could read as a second ask.

It kept to the length, mentioned January once and asked for one thing. The most useful part is the gap in the first sentence. We asked it to open with a result, but we never gave it one, so it wrote \`[ADD NUMBER]\` where a made-up percentage could have gone. That tells you what to look up before you send the email.

It also left out online booking and said why. If you disagree, that's one line to correct.

## The template behind it

The four versions add up to four blocks, in this order:

\`\`\`text
TASK: one sentence, with a verb
FACTS: what only you know
RULES: three to six, each one checkable
GAPS: what to do when information is missing
\`\`\`

You'll notice there's no "You are a world-class copywriter" line. A role can help set the vocabulary and level ("you are reviewing this as a database engineer"), but it doesn't replace facts. If you only have time to improve one block, improve FACTS.

## When the answer still isn't right

Fix one thing at a time, and name the problem instead of asking for "better":

| What you see | What to say next |
| --- | --- |
| Too generic | "Which sentences could apply to any customer? Replace them using the facts above." |
| Too long | "Cut to 90 words. Keep the January sentence." |
| Wrong tone | Paste two sentences you wrote yourself and say "match this" |
| Confident but unsure if true | "Mark every claim that did not come from my notes." |

If you've corrected the same thing three times, start a new chat with the correction built into the prompt. A long conversation keeps all the earlier attempts in view, and they keep influencing the next one.

## Try it

These prompts in the library already use this structure, so you can compare them with your own:

- [Cold outbound email](/prompt/cold-email-outbound-b2b): strict length and one request
- [Follow up after no reply](/prompt/follow-up-after-no-response): asks why they might not have answered first
- [Reply to a rude email](/prompt/reply-to-rude-email-professional): rules about tone that you can check`,
  },
  {
    slug: "fill-in-prompt-placeholders",
    title: "How to fill in prompt placeholders so the answer isn't generic",
    description:
      "The same prompt gives a weak or a useful answer depending on what you type into the curly brackets. Worked examples for work, career and planning prompts.",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-25",
    body: `Every prompt in this library has placeholders in curly brackets, like \`{your_role}\` or \`{what_happened}\`. They look like form fields, so people fill them in like form fields: two or three words each. That is usually why a good prompt gives a dull answer.

## The same prompt, filled in twice

Here are three lines from a typical prompt for asking for a promotion. First, the quick version:

\`\`\`text
MY ROLE: marketing manager
WHAT I'VE DONE: ran campaigns, improved results
WHAT I WANT: promotion
\`\`\`

And the version that took four minutes:

\`\`\`text
MY ROLE: marketing manager, 2 years, team of 3, report to the head of growth
WHAT I'VE DONE:
- moved the newsletter from monthly to weekly; sign-ups went from about 200 to 520 a month
- took over the events budget in May when a colleague left, still doing it
- trained two juniors who now run paid social without me
WHAT I WANT: senior title at the April review. Salary matters less than the title this year.
\`\`\`

The first version forces the model to stay vague, leave blanks or invent your achievements. The second gives it three pieces of evidence, a deadline and a priority. The prompt itself didn't change.

## What came back

We put both versions under the same request, "Write the message I'll send my manager to ask for a promotion. Under 120 words." An AI model ran each one in Claude Sonnet 5.6 on 25 December 2026, in a fresh conversation. The manager and the numbers are made up.

The quick version returned this:

> Hi [Name],
>
> I'd like to discuss a promotion to [target title]. As marketing manager, I've run campaigns that delivered stronger results, including [campaign] which improved [metric] by [X%] and [second result].
>
> I'm ready to take on more, such as [responsibility at the next level]. Could we set up 30 minutes in the next two weeks to talk about it, and what you'd need to see to support the move?
>
> Thanks,  
> [Your name]

The four-minute version returned this:

> Subject: Senior title at the April review
>
> Hi [Name],
>
> I'd like to be considered for promotion to Senior Marketing Manager at the April review.
>
> Over my two years here, I've:
>
> - Moved the newsletter from monthly to weekly, growing monthly sign-ups from about 200 to 520
> - Taken on the events budget since May, after a colleague left
> - Trained two juniors who now run paid social without me
>
> The title matters more to me than salary this year, as I think it reflects the scope I'm already covering.
>
> Could we find 30 minutes in January to discuss it, including anything you'd need to see before April?
>
> Thanks,  
> [Your name]

The first message isn't wrong. It's a list of the things that should have gone into the brackets. The second can be sent after a read-through.

Do read it, though. Telling your manager that "the title matters more to me than salary" may weaken a later conversation about pay. It's there because it was in the input. The model will use what you give it, including the parts you meant as background.

## Four things worth adding to almost any placeholder

**1. A number, even a rough one.** "About 200 to 520 a month" is more useful than "improved a lot". If you're not sure, write "roughly" so the uncertainty carries through to the answer.

**2. The constraint that makes your case awkward.** Budget, deadline, a person who will object, a tool you can't change. Generic advice is generic because it ignores these.

**3. What you already tried.** Otherwise the first three suggestions will be things you've done.

**4. What you don't want.** "Not another app" or "I won't cold-call" removes whole categories of useless answers.

## When a placeholder asks for something you don't have

Don't delete the line and don't make something up. Say that it's unknown:

\`\`\`text
CURRENT CONVERSION RATE: don't know, we don't track it yet
\`\`\`

That is real information. A good answer will change because of it: it might tell you what to measure first instead of assuming a figure.

## What to leave out

You're pasting into someone else's service, so think about what's in the text:

- **Replace names** with roles: "my manager", "the client", "Employee A". The answer will be just as good.
- **Remove identifiers**: account numbers, addresses, ID numbers, passwords, API keys, patient or student details.
- **Check your employer's policy** before pasting contracts, source code or customer data. Many companies only allow specific tools.

If you're working with a document, do a search for the company name and for "@" before you paste it.

## Long inputs: paste, then point

When a placeholder wants a whole document, say what part matters:

\`\`\`text
CONTRACT TEXT: (pasted below)
WHAT I CARE ABOUT: the notice period and who owns work I do outside office hours
\`\`\`

Without the second line, you get an even summary of everything. With it, the answer starts where you need it to.

## A 30-second check before you send

1. Is there any \`{bracket}\` left? Unfilled placeholders are easy to miss near the bottom.
2. Could someone else in my job send exactly this text? If yes, add one fact that's only true for me.
3. Is there anything in here I wouldn't want stored by another company?

## Practise on these

Each of these depends heavily on what you put into it, so the difference is easy to see:

- [Ask for a promotion with data](/prompt/ask-for-promotion-with-data)
- [First 90 days in a new job](/prompt/first-90-days-new-job-plan)
- [A weekly review you'll keep doing](/prompt/weekly-review-deep-template)`,
  },
  {
    slug: "check-ai-answers",
    title: "How to check an AI answer before you use it",
    description:
      "AI models write true and false sentences in the same confident tone. A short routine for finding the parts that need checking, and how to check them.",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-25",
    body: `A chat model produces text that is likely to follow from your question. Often that's also true. Sometimes it isn't, and nothing in the tone tells you which is which. You don't need to check every sentence, but you do need to know which ones to check.

## Where errors cluster

Some kinds of statement go wrong far more often than others. Look for these first:

| Type of claim | Why it's risky | How to check |
| --- | --- | --- |
| Exact statistics | Easy to generate, hard to notice | Find the original report, not an article quoting it |
| Quotes | Often a paraphrase with quote marks added | Search the exact sentence in quotes |
| Books, papers, court cases | Titles and authors can be blended together | Look it up in a library catalogue, Google Scholar or the court's site |
| Prices, opening hours, rules | The model may be working from old information | The official page, today |
| Who invented or said something first | Famous names attract credit | An encyclopedia entry with sources |
| Code using a specific library | Functions may not exist in your version | Run it, and check the library's documentation |

General explanations, rewording, and structure (an outline, an agenda, a list of questions) are lower risk, because you can judge them by reading them.

## The three-pass routine

**Pass 1: mark the checkable claims.** Ask the model to do the tedious part:

\`\`\`text
List every factual claim in your last answer that someone could look up.
For each one, say whether it came from the text I gave you or from your general knowledge.
\`\`\`

This list is a to-do list, not a verdict. The model can be wrong about its own sources too. But it turns a page of prose into six lines you can work through.

**Pass 2: check the claims that would hurt.** Ask what happens if a claim is wrong. A wrong example in your own notes costs nothing. A wrong notice period in a resignation letter costs a month's pay. Check from the most expensive mistake down, and stop when the rest wouldn't matter.

**Pass 3: check what's missing.** Wrong statements are visible and gaps aren't. Try:

\`\`\`text
What would someone who disagrees with this answer say you left out?
What would change your recommendation?
\`\`\`

## Three mistakes from our own tests

On 25 December 2026 an AI model ran every prompt in this library in Claude Sonnet 5.6, and a second model checked the answers. Most held up. These three didn't, and none of them looked wrong on a first read.

- **A sum that contradicted itself.** Asked to test a business idea, the answer set a pass mark of "at least 5 of the 17", then said two of those people didn't count. The real number is 5 of 15. [See the full answer](/prompt/validate-project-idea).
- **A column letter that slipped.** A spreadsheet plan split names, companies and cities into columns G, H and I, then gave a formula for cities that read column H. It would have run without an error and tidied the wrong column. [See the full answer](/prompt/excel-cleanup-messy-spreadsheet).
- **A rule that was softened.** An answer about password patterns said that official US guidance "advises against" rules like "must contain a digit". The [current text](https://pages.nist.gov/800-63-4/sp800-63b/authenticators) says systems *shall not* impose them. [See the full answer](/prompt/regex-decoder).

Each took a different check: adding up the numbers, following one formula to its source, and opening the original page. Reading the answer again wouldn't have caught the last one.

The company names in the business idea answer went the other way. That's a classic place for invented facts, so we looked up its three failed companies and the three grooming tools it listed. All six are real.

## Questions that don't work

**"Are you sure?"** This mostly tests how agreeable the model is. It may apologise and change a correct answer. Ask for something specific instead: "Which section of the document supports the second point? Quote it."

**"Give me sources."** If the tool isn't searching the web, the sources are generated the same way as everything else. Open each one. If the link doesn't exist or doesn't say what's claimed, throw out the claim, not just the link.

**"Rate your confidence out of 10."** You'll get a number. It isn't a measurement.

## Reduce the problem at the start

You'll have less to check if the prompt gives the model a way out:

\`\`\`text
Use only the information I've pasted.
If the answer isn't in it, say "not in the document".
Where you'd need a figure I haven't given, write [CHECK] instead of estimating.
\`\`\`

Some prompts in this library already do this. The [interview stories prompt](/prompt/interview-storytelling-star-prep) tells the model to ask you a question when your notes are thin, and the [CV prompt](/prompt/cv-resume-ats-keyword-optimize) forbids invented achievements.

## Subjects where checking isn't enough

For health, legal, tax and money decisions, a well-checked answer can still be wrong for *you*, because it depends on your country, your contract or your medical history. Use the model to prepare: to understand the vocabulary, organise your facts, and list the questions to ask. Then ask someone qualified. An hour with a professional goes a lot further when you arrive with a clear summary and five good questions.

If you or someone near you is in danger or crisis, contact local emergency services or a crisis line, not a chatbot.

## The short version

- Same confident tone for true and false, so tone tells you nothing.
- Check numbers, quotes, citations, prices and rules first.
- Start with the claim that would cost the most if it were wrong.
- Build "say so if you don't know" into the prompt.`,
  },
  {
    slug: "claude-prompt-best-practices",
    title: "Working with long documents in Claude",
    description:
      "How to ask about contracts, reports and transcripts: where to put the document, how to get quotes you can verify, and what to do when it misses something.",
    publishedAt: "2026-06-04",
    updatedAt: "2026-12-25",
    body: `Pasting a forty-page report and asking for a summary gives you a shorter report. It rarely gives you what you needed, which was usually an answer to a question. This guide covers how to set up long-document work in Claude. Most of it applies to other chat models as well.

## Separate the document from the instructions

When instructions and document run together, a sentence in the document can be read as an instruction, or the reverse. Mark the boundary. Anthropic's own documentation recommends XML-style tags for this:

\`\`\`text
<document>
(paste the full text here)
</document>

<question>
Can the landlord raise the rent during the first 12 months?
</question>
\`\`\`

The tag names aren't special. They just need to be clear and used consistently. With several documents, give each its own label, such as \`<lease_2025>\` and \`<lease_2026>\`, so that you can ask about one or compare both.

Put the document first and the question last. Anthropic suggests that order for long inputs, and it also makes follow-ups easier, because your question is next to the answer.

## Ask for the quote before the answer

\`\`\`text
First, copy out the exact sentences that relate to my question, with section numbers.
Then answer, using only those sentences.
If nothing in the document covers it, say so.
\`\`\`

This does two useful things. The answer is built on text that's actually there, and you can check it with Ctrl+F instead of rereading the contract. If a quote doesn't turn up when you search for it, don't trust the answer built on it.

## Say who you are and what you'll do next

A summary has to leave things out. The model can only choose well if it knows what the summary is for.

\`\`\`text
I'm the tenant. I'm deciding whether to sign by Friday.
Tell me: what I'd be committing to, what's unusual, and what to ask before signing.
\`\`\`

Run the same lease past a landlord, a tenant and an accountant and you should get three different summaries. If you don't say which one you are, you'll get a fourth, written for nobody.

Here's a small example. We gave the [summary prompt](/prompt/summarize-long-document-actionable) a short made-up memo about changing helpdesk software. It costs 7,200 a year today and 5,400 with the new supplier, plus a one-time 2,500 to move the data. The memo also said "Switching saves money from the first year."

The prompt states a role and a decision, and asks for three things to push back on. An AI model ran it in Claude Sonnet 5.6 on 25 December 2026, and this was the first of the three:

> **"Saves money from the first year" is wrong.** Year one is 7,900, which is **700 more**. The 1,800 annual saving repays migration after about 17 months.

The sums are right. A plain "summarise this" gives the model no reason to question the memo. If you're going to act on a document, ask what's wrong with it as well as what it says.

## Split the work when the document is really long

With very long material, details in the middle are easier to miss. Instead of one large request, go in stages:

1. **Map it.** "List every section with a one-line description."
2. **Choose.** Pick the sections that matter for your decision.
3. **Go deep.** Ask your question about those sections only.
4. **Sweep.** "Is there anything in the other sections that changes this answer?"

Step 4 matters. Exceptions tend to sit far away from the rule they change, in definitions, schedules and appendices.

## Transcripts need different instructions

Meeting transcripts are full of half-finished ideas. Without guidance, "we could maybe look at March" becomes "Launch: March". Ask for the categories separately:

\`\`\`text
From this transcript, list:
- Decisions: only where someone clearly agreed
- Suggestions: raised, not agreed
- Actions: task, owner, date. Write "no owner" if nobody took it
- Open questions
\`\`\`

The "no owner" line is often the most useful part of the output.

## When it gets something wrong

- **It missed a clause:** quote the clause and ask how it changes the answer. Don't just say "look again".
- **It mixed in outside knowledge:** "Which parts of that answer are not from the document?"
- **It's too cautious:** ask for the reading that's most likely and the strongest alternative reading, in one line each.

## Before you paste

Remove names, account numbers and anything confidential you aren't allowed to share. For contracts, use the answer to prepare questions for a lawyer, not to replace one. A model can tell you what a clause says. It can't tell you how it would be enforced where you live.

## Prompts that use this approach

- [Summarise a long document for a decision](/prompt/summarize-long-document-actionable)
- [Explain a spreadsheet formula in plain English](/prompt/excel-formula-explainer-plain-english)
- [Review a piece of code](/prompt/code-review-best-practices)`,
  },
  {
    slug: "how-to-use-copyprompt",
    title: "How this library works, and how to get the most from it",
    description:
      "What's on a prompt page, what the labels mean, what you need an account for, and what makes a submission likely to be accepted.",
    publishedAt: "2026-06-06",
    updatedAt: "2026-12-25",
    body: `My Copyprompt is a collection of prompts you copy into your own AI tool. It doesn't run them for you. This page explains how the pieces fit together.

## Finding a prompt

Search by the thing you're trying to produce, not by topic. "Resignation" or "SQL" works better than "career" or "coding". If you'd rather browse, the [full list](/search) can be sorted by newest or most copied, and each category page lists the prompts for one kind of work.

## Reading a prompt page

- **The prompt** is the text you copy. Words in \`{curly_brackets}\` are for you to replace. There's a [separate guide](/guides/fill-in-prompt-placeholders) on doing that well, because it affects the answer more than anything else.
- **Note from the curator** says why the prompt is built the way it is, or what to change first if the result isn't right.
- **Test result**, where a page has one, is what a named model actually returned on the date shown, on the first attempt and without edits. The person and details in it are made up. The notes under it say what held up and what didn't. So far both the running and the checking were done by AI models, and the page says which ones. Where the answer contained code or formulas we could run, we ran them.
- **Sample output**, on pages without a test result, is an illustrative example of the shape and level of detail to expect. It isn't a recording of a particular model's answer, and yours will be different.
- **Model** is the tool the prompt was written for. Text prompts are plain language, so they generally work in other chat models as well.
- **Parameters** such as temperature only apply if you're calling a model through its API. In the normal ChatGPT, Claude or Gemini apps you can ignore them.

## Using it

1. Copy the prompt.
2. Paste it into your AI tool, and replace every placeholder before you send.
3. Read the answer against the rules in the prompt. If it broke one, say which.
4. [Check anything factual](/guides/check-ai-answers) before you rely on it.

## What an account adds

You can search, read and copy without one. Signing in lets you save favourites, group prompts into collections, see what you copied in the last 30 days, and use the [prompt generator](/generate), which drafts a new prompt from a description using Google's Gemini.

## Submitting a prompt

Submissions are read by a person before they're published. The ones that get accepted usually have four things:

- **One clear job.** "Write a follow-up after a job interview", not "help with emails".
- **Placeholders for facts** the model couldn't know.
- **Rules you can check**, such as a length, a format or something to avoid.
- **A sample of the result**, so readers can see what they'd get.

We turn down prompts that duplicate one already here, and prompts that ask a model to state facts it has no way of knowing.

## Found a mistake?

Tell us through the [contact page](/contact) with the address of the page. Corrections are welcome, including small ones.`,
  },
];

/** Guides whose text links to this prompt. */
export function getGuidesForPrompt(slug: string): GuideArticle[] {
  return GUIDE_ARTICLES.filter((g) => g.body.includes(`(/prompt/${slug})`));
}

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((g) => g.slug === slug);
}

export function getAllGuideSlugs(): string[] {
  return GUIDE_ARTICLES.map((g) => g.slug);
}
