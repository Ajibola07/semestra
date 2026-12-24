import { useEffect, useState } from "react";
import {
  BookOpenCheck,
  CalendarDays,
  CirclePlay,
  GraduationCap,
  Menu,
  Plus,
  X,
  Github,
  ChartNoAxesCombined,
  ShieldCheck,
  WifiOff,
  UserRoundCheck,
} from "lucide-react";
import { blank, forecast } from "./model";
import desktop from "./workspace.webp";
import mobile from "./phone.webp";
import campus from "./campus-sky.webp";
import "./landing.css";

const repository = "https://github.com/Ajibola07/semestra";
const links = [
  ["features", "Features"],
  ["forecast", "CGPA calculator"],
  ["faq", "FAQs"],
];
const features = [
  {
    icon: CalendarDays,
    name: "Weekly timetable",
    text: "Lay out your lectures, rooms and times. Move a class to another day and spot clashes before they happen.",
    route: "timetable",
    action: "Try the timetable",
  },
  {
    icon: BookOpenCheck,
    name: "Study planner",
    text: "Set a daily time budget and add exam dates. Semestra gives tougher subjects and closer exams more of your week.",
    route: "planner",
    action: "Plan a study week",
  },
  {
    icon: GraduationCap,
    name: "Grade tracker",
    text: "Enter grades and credit units to see your semester GPA, cumulative results and progress towards your target.",
    route: "grades",
    action: "Explore grades",
  },
];
const questions = [
  [
    "Do I need an account?",
    "No. You can set up a workspace in your browser for free. The live demo uses sample courses and its changes disappear when you leave.",
  ],
  [
    "Which grading systems can I use?",
    "Choose a 5.0 scale (A to F, including E) or a 4.0 scale (A, B, C, D and F). Semestra weights each grade by its credit units. Check your university’s policy for retakes and exemptions.",
  ],
  [
    "Where are my grades and timetable saved?",
    "Your workspace stays in the browser and device where you set it up. It doesn’t sync across devices. Clearing site data removes your records, so export a copy from Settings before clearing your browser.",
  ],
  [
    "Can I use Semestra offline?",
    "Yes. Open it once while connected and let it finish loading. In browsers that support offline storage, you can return to your timetable, tasks and grades without a connection.",
  ],
  [
    "Can I print my timetable or results?",
    "Open Timetable or Grades, choose Print / PDF, then select your printer or Save as PDF in the print dialog.",
  ],
];
function Brand() {
  return (
    <a className="wordmark" href="#home" aria-label="Semestra home">
      <img src="./mark.svg" alt="" width="38" height="38" />
      Semestra
    </a>
  );
}

function Calculator() {
  const [base, setBase] = useState(3.8),
    [target, setTarget] = useState(4.1);
  const f = forecast({ ...blank(), base, target, left: 40, credits: 80 });
  const range = (
    name: string,
    value: number,
    update: (value: number) => void,
  ) => (
    <label className="sliderLabel">
      <span>
        {name}
        <b>{value.toFixed(2)}</b>
      </span>
      <input
        type="range"
        min="0"
        max="5"
        step=".01"
        value={value}
        aria-label={name}
        onChange={(e) => update(Number(e.target.value))}
        style={{
          background: `linear-gradient(90deg,#6a4ae8 ${value * 20}%,#e8e5f6 ${value * 20}%)`,
        }}
      />
    </label>
  );
  return (
    <section id="forecast" className="forecastSection">
      <div className="bound forecastGrid">
        <div>
          <div className="eyeline">
            <ChartNoAxesCombined />
            CGPA calculator
          </div>
          <h2>What grades do you need?</h2>
          <p>
            Say you’ve completed 80 credit units and have 40 left. Move the
            sliders to see what it would take to hit your goal on a 5.0 scale.
          </p>
          <a className="lpButton darkButton" href="#demo/grades">
            Try the full calculator
          </a>
        </div>
        <div className="forecastBox">
          {range("Current CGPA", base, setBase)}
          {range("Target CGPA", target, setTarget)}
          <div className="lpResult" aria-live="polite">
            <strong>
              {!f.possible
                ? "Outside reach"
                : f.need === 0
                  ? "Target secured"
                  : f.need.toFixed(2) + " GPA"}
            </strong>
            <p>
              {!f.possible
                ? "With straight As, the highest possible CGPA is " +
                  f.best.toFixed(2) +
                  "."
                : f.need === 0
                  ? "Your completed units already cover this target."
                  : "Average needed over your final 40 units."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Landing({ returning }: { returning: boolean }) {
  const [open, toggle] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = "light";
    document.title = "Semestra — Free student planner & CGPA calculator";
    const follow = () => {
      toggle(false);
      const id = location.hash.slice(1);
      const node = document.getElementById(id);
      if (node) node.scrollIntoView({ block: "start" });
      else window.scrollTo(0, 0);
    };
    follow();
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    window.addEventListener("hashchange", follow);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("hashchange", follow);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  const start = returning ? "#overview" : "#start";
  const startText = returning ? "Open my workspace" : "Get started free";
  return (
    <div id="home" className="landing">
      <div className="lpSky" aria-hidden="true">
        <img
          src={campus}
          width="1774"
          height="887"
          fetchPriority="high"
          alt=""
        />
      </div>
      <div className="lpHeader">
        <Brand />
        <div
          role="navigation"
          aria-label="Main"
          id="lpNav"
          className={"lpLinks" + (open ? " expanded" : "")}
        >
          {links.map(([id, name]) => (
            <a key={id} href={"#" + id} onClick={() => toggle(false)}>
              {name}
            </a>
          ))}
          <a
            className="mobileGit"
            href={repository}
            target="_blank"
            rel="noreferrer"
          >
            <Github />
            GitHub
          </a>
        </div>
        <div className="lpEnd">
          <a
            href={repository}
            className="gitLink"
            aria-label="Semestra on GitHub"
            target="_blank"
            rel="noreferrer"
          >
            <Github />
          </a>
          <a className="lpButton darkButton" href="#overview">
            Open app
          </a>
          <button
            className="lpMenu"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-controls="lpNav"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <main className="lpMain" onClick={() => toggle(false)}>
        <section className="intro" aria-labelledby="tagline">
          <h1 id="tagline">
            Make every
            <br />
            <span>semester count.</span>
          </h1>
          <p>
            Plan your classes, organise study time and track your CGPA in one
            free student workspace.
          </p>
          <div className="heroActions">
            <a className="lpButton violetButton" href={start}>
              {startText}
            </a>
            <a className="lpButton demoButton" href="#demo/overview">
              <CirclePlay />
              Try live demo
            </a>
          </div>
        </section>
        <a
          href="#demo/overview"
          className="productFrame"
          aria-label="Explore the interactive Semestra demo"
        >
          <picture>
            <source media="(max-width: 640px)" srcSet={mobile} />
            <img
              className="productShot"
              src={desktop}
              alt="Sample Semestra dashboard with Ada’s weekly schedule, tasks, CGPA and next exam"
              width="1440"
              height="1044"
            />
          </picture>
        </a>
        <div className="assurances">
          <span>
            <UserRoundCheck />
            No sign-up
          </span>
          <span>
            <ShieldCheck />
            Stored on your device
          </span>
          <span>
            <WifiOff />
            Works offline
          </span>
        </div>
        <section id="features" className="bound lpFeatures">
          <h2>One place for your semester.</h2>
          <div className="featureSet">
            {features.map(({ name, icon: Icon, text, route, action }) => (
              <article key={route}>
                <div className={"featureIcon " + route}>
                  <Icon />
                </div>
                <h3>{name}</h3>
                <p>{text}</p>
                <a className="tourLink" href={"#demo/" + route}>
                  {action}
                </a>
              </article>
            ))}
          </div>
        </section>
        <Calculator />
        <section id="faq" className="bound lpFaq">
          <div>
            <h2>Frequently asked questions.</h2>
            <p>
              Have another question?{" "}
              <a
                href={repository + "/issues/new"}
                target="_blank"
                rel="noreferrer"
              >
                Ask on GitHub
              </a>
            </p>
          </div>
          <div>
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="lpCta">
          <img src={campus} alt="" loading="lazy" />
          <h2>Ready for your next class?</h2>
          <a className="lpButton violetButton" href={start}>
            {startText}
          </a>
        </section>
      </main>
      <div className="lpBottom bound" role="contentinfo">
        <Brand />
        <span>Vision 2027</span>
        <a href={repository + "/issues/new"} target="_blank" rel="noreferrer">
          Give feedback
        </a>
        <a href={repository} target="_blank" rel="noreferrer">
          <Github />
          GitHub
        </a>
      </div>
    </div>
  );
}
