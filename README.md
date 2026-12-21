# Match explainer

**When Handshake says you don't match a job, this tells you why and what to do next.**

A student prototype for Handshake's [Build Your Take on a Handshake Feature](https://app.joinhandshake.com/learn/build-your-take-on-a-handshake-feature-de463bec) mission.

**[Open the live prototype](https://handshake-match-explainer.vercel.app)**

![The job page today next to the same page with my change](docs/before-after.png)

## The problem

Handshake showed me as unmatched on internships I was qualified for. The page said "You match some qualifications," grayed out the graduation date and linked to my profile. It didn't say what was wrong.

My primary education entry had no graduation date. The date, May 2028, was on a second entry. On December 21, 2026 I looked at the first 40 results for "software engineer intern" and found 8 with a graduation cutoff:

| | Showed me as a match |
| --- | --- |
| Before I added the date | 0 of 8 |
| After I added the date | 7 of 8 |

Two of those 8 had a June 2029 cutoff. The one that still doesn't match needs a December 2027 graduate, which is fair.

Then I found a second cause. Handshake's own Software Engineer Intern posting welcomes graduates through Spring 2028, but its filter says April 2028. I graduate in May 2028, so I fit the posting and still show as unmatched.

So the same gray icon can mean three different things:

1. Your profile is missing something, so nothing was compared.
2. The filter and the posting disagree.
3. You really don't meet the requirement.

A student can fix the first, explain the second and move on from the third, but only if they know which one it is.

It matters on the other side too. [Qualifications don't stop anyone from applying](https://support.joinhandshake.com/hc/en-us/articles/218693208), but recruiters can filter applicants by them.

## Try it

1. Open the prototype. Maya, a made-up student, has the same gap I had.
2. Choose **Use May 2028**. Every job is rechecked, and two more match.
3. The first job now shows a disagreement between the filter and the posting. Choose **See it in the posting** to read the exact line.
4. Choose **Add a note for the recruiter**, then **Apply**.
5. Switch to **Today** in the top bar to compare. **State** shows loading and error.

Each job covers a different case: Halden Freight is one month off, Oddwater Energy is a real mismatch, Quillbrook is about majors, and Pellworth Parks has no qualifications. For the reverse case, change the date to December 2026: Lumenfold's filter accepts it, but the posting doesn't.

## Decisions

**Be strict about good news.** Telling a student they fit when they don't is worse than saying nothing. The page only says "the posting includes you" when it can quote the sentence. My first version got this wrong: it read "graduate students who can start by May 2028" as a graduation deadline. Now a date only counts when it directly follows a word about graduating. If a sentence is unclear, the page points to it instead of guessing.

**Rules instead of a language model.** Dates follow a few common patterns. The rules correctly read all six graduation-date wordings I found in real postings. That's a small sample, but rules are fast, testable and can always show their source. A model could cover more phrasings later if it also had to quote the posting.

**Say no clearly.** Oddwater needs a December 2027 graduate, and the page says that looks firm. It doesn't nudge anyone toward a note.

**Show what was compared.** The section ends with the details it used and a way to change the date, so the next missing field is easier to spot.

**Move the section up.** It sits below the description today. It affects whether you apply, so I put it next to Apply.

## What else I considered

- **School year.** My profile says Senior even though I graduate in 2028, so I don't match jobs for juniors. My school locks that field, so a student-side change couldn't fix it.
- **Warning employers when their filter and description disagree.** This would fix the second cause at the source. It's on the employer side, which I can't use or test.

I picked this one because students can act on it themselves, and the most common cause I hit takes one click to fix.

## How I'd know it works

- **Main measure:** of students shown "wasn't checked," how many add the missing detail in that visit.
- **Also:** applications to jobs where the posting includes the student but the filter doesn't.
- **Watch for:** more applications to jobs marked as a real mismatch, or recruiters declining applications with notes more often. Either would mean the wording is too encouraging.

I'd test it against the current page with students who have at least one unmatched qualification.

## How it's built

React and TypeScript with Vite, plus one Vercel Function.

```
api/match.ts                 POST /api/match
src/server/matchEndpoint.ts  Validates the profile, runs every job
src/lib/match.ts             Decides the verdict and the explanation
src/lib/evidence.ts          Finds the sentence in the posting that supports it
src/data/                    Made-up student and jobs
src/components/              The page
tests/                       56 tests, from reading postings to the full student flow
```

```bash
npm install
npm run dev    # http://localhost:5173, API included
npm test
```

It works with a keyboard, on phones down to 320px wide and with reduced motion.

## What's not real

- Every student, employer, job and number in the app is made up.
- Nothing connects to Handshake. The API checks made-up jobs and saves nothing. Applications and notes disappear when you reload.
- I don't know whether Handshake's apply form could take a note like this. I added it for the prototype.
- How Handshake's matching works is my reading of what I saw as a student. I haven't seen its code.
- The font and icons are free lookalikes, and I left out Handshake's logo.

## How I used AI

I used Claude for a lot of this. It helped me trace why my profile showed as unmatched and check the postings, reviewed its own first version and found the bug above, and wrote most of the code, tests and text, including this README. The problem comes from my own profile and applications.

Made by [Sathwik Yarlagadda](https://github.com/Sathy-21).
