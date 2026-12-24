# Semestra

**Make every semester count.** A student workspace for weekly classes, exam prep and CGPA forecasting. This public prototype is a prelude to Vision 2027.

[Open Semestra](https://ajibola07.github.io/semestra/) · [Review the roadmap](ROADMAP.md) · [Give feedback](https://github.com/Ajibola07/semestra/issues/new)

## Try it in two minutes

1. Choose **Try live demo** on the homepage. Check off a study task and watch the weekly study total change. The demo is temporary and separate from your saved workspace.
2. In **Timetable**, try to add an overlapping class. Move it to a free slot by editing the time, or drag it to another day on desktop.
3. In **Study planner**, select **Plan my week**. Enter a daily time budget and review the sessions assigned to upcoming exams.
4. In **Grades**, change the target and remaining units. Try a target of 5.00 to see the upper limit.
5. Choose **Exit demo**, then **Get started free** to set up your workspace. Use **Open app** to return to saved work. You can bookmark [your dashboard](https://ajibola07.github.io/semestra/#overview).

## How it works

The app runs in your browser. No sign-up, advertising, analytics or external AI service is required. Your entries live in local storage on this browser and origin. Other people who use the same browser profile can see them. Clearing site data removes them. Export a JSON copy in Settings or print your grades and timetable. JSON import and multi-device sync are still planned.

A service worker caches the production app after the first successful online visit. Leave the first load open long enough to finish caching. Offline use depends on browser support and available storage.

**Grades.** The five-point preset maps A/B/C/D/E/F to 5/4/3/2/1/0. The four-point preset maps A/B/C/D/F to 4/3/2/1/0. Add past CGPA and units under Grading only if those courses are absent from your detailed entries. Grade points equal units multiplied by the grade value. CGPA equals total points divided by graded units. Failed courses count. Semester history follows entry order.

**Forecast.** Required average equals (target × total intended units − points already earned) ÷ remaining units. The required average rounds up to two decimals. A result above the grading scale triggers an upper-bound estimate. With 80 units at 3.72 and 40 remaining, a target of 4.50 would require 6.06 on a 5-point scale. The maximum is about 4.15. These estimates do not implement school-specific retake, rounding, classification or exclusion policies.

**Planner.** A local algorithm allocates half-hour blocks over seven days. It prioritizes earlier and more difficult exams, accounts for existing task durations and excludes the exam date itself. It allocates minutes per day, leaving the clock times to the student. Completing a task logs its planned duration on the completion date.

## Develop locally

Use Node.js 24 and npm.

```sh
npm ci
npm test
npm run dev
```

Run `npm run build` to type-check and create the static site, then `npm run preview` to check production behavior. GitHub Pages serves the root of the **gh-pages** branch. Publish the contents of **dist** there after testing. The **main** branch holds source code. No environment variables or API keys are needed.

## Production deployment

Vercel builds every push to `main` with Node.js 24 and `npm run build`, then serves the `dist` directory at [Semestra’s production URL](https://semestra-cyan.vercel.app/).

## Contribute

Open an issue with your device, browser, expected behavior and steps to reproduce. Use fictional student records and remove personal details from screenshots. For code changes, include a test for any new calculation and check narrow screens as well as desktop.

Built with React, TypeScript, Vite, DM Sans and Lucide. The campus illustration is original SVG artwork.
