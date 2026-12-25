# Trace: submission copy

## Elevator pitch

Trace checks a claim against real sources. Paste a claim, a link, or both. Trace reads the page, searches the web for outside evidence, and returns a verdict (supported, false, needs context or unverifiable) with a short explanation and the sources it used. When the evidence is thin, it says so instead of guessing.

## Inspiration

False claims spread in seconds, and checking them takes much longer. Most of us have stared at a screenshot or a forwarded message and wondered whether it was true, then either shared it anyway or gave up. We wanted a tool that does the boring part of fact checking for you: find the sources, read them, and show its work. The goal was an answer you can verify yourself, not a verdict you have to trust.

## What it does

You paste a claim, a link to the post or article, or both. Trace then:

1. Reads the linked page.
2. Searches the web for outside sources on the same claim.
3. Weighs that evidence and returns one of four verdicts: Supported, False, Needs context or Unverifiable.

The result is a plain-language headline and summary, plus numbered source cards that link to the pages the verdict is based on. The model is only allowed to use the evidence Trace collected, not what it remembers. If the sources don't settle the question, the verdict is Unverifiable.

## How we built it

- **Backend:** A small Node.js server with no dependencies. One endpoint, `POST /api/investigate`, runs the whole pipeline.
- **Evidence:** Firecrawl (v2) scrapes the linked page and runs the web search.
- **Reasoning:** The evidence goes to `nvidia/nemotron-3.5-lightning-free` through the Vercel AI Gateway. The prompt restricts the model to that evidence and asks for a structured JSON verdict with cited sources.
- **Frontend:** Plain HTML, CSS and JavaScript. White page, blue accents, a single composer box for the claim and link, a result card that mirrors the final layout while empty, and progress steps while a check runs.
- **Keys:** API keys are read from a gitignored `.env` file.
- **Demo video:** Built with HyperFrames and a Kokoro voiceover, using live runs of the app.

## Challenges we ran into

- **Speed.** A check takes 25 to 60 seconds because it scrapes, searches and then reasons. We added progress steps so the wait is readable, but the step timing is a timer, not live server progress.
- **Keeping the model honest.** Left alone, a model answers from memory. We had to constrain it to the scraped and searched evidence and give it a clear "unverifiable" option.
- **Structured output from a free model.** The verdict has to parse as JSON every time, so the server strips reasoning tags, extracts the JSON, and falls back to "unverifiable" if the verdict label is not one of the four.
- **Layout bugs.** Our composer-style inputs initially clipped the link field and rendered the claim box in a narrow monospace font. We caught and fixed them while recording the demo.

## Accomplishments that we're proud of

- A working end-to-end pipeline: real scraping, real search, real model, real citations. Nothing in the demo is mocked.
- Trace says "unverifiable" when the evidence doesn't support an answer. A test rumor about a bridge closing returned that verdict with 4 sources.
- A clean interface where every verdict sits next to the sources behind it.
- It runs with no dependencies, using one command: `npm start`.

## What we learned

- Grounding matters more than model size. Restricting the model to retrieved evidence did more for trustworthiness than any prompt wording.
- A fact checker is only useful if you can check it. Showing sources next to the verdict changes how much you can trust the answer.
- A good empty and loading state makes a slow tool feel intentional.
- Building the demo video exposed UI bugs that unit tests missed.

## What's next for Trace

- Faster checks: stream progress from the server and run the scrape and search in parallel.
- Image and screenshot input, so you can check a photo of a post.
- Source quality signals, such as primary records versus commentary, and a note when sources disagree.
- A browser extension to check a claim without leaving the page.
- Shareable result links, so a verdict and its sources can be passed along with the claim.
