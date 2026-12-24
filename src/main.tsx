import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type FormEvent,
} from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutGrid,
  CalendarDays,
  BookOpen,
  GraduationCap,
  Settings,
  MessageSquare,
  Plus,
  Moon,
  Sun,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Check,
  CalendarClock,
  ChartNoAxesCombined,
  X,
  Trash2,
  Printer,
  Target,
  SquareCheckBig,
  Menu,
  Download,
  SlidersHorizontal,
  Pencil,
  LibraryBig,
  Info,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
import { Campus } from "./Campus";
import { Landing } from "./Landing";
import {
  blank,
  conflict,
  dateOf,
  dayNames,
  days,
  forecast,
  localKey,
  plan,
  sample,
  scores,
  shift,
  summary,
  uid,
  week,
  weekday,
  type Data,
  type Lecture,
  type Task,
} from "./model";

const routes = ["Overview", "Timetable", "Study planner", "Grades", "Courses"];
const icons = [LayoutGrid, CalendarDays, BookOpen, GraduationCap, LibraryBig];
const urls = ["overview", "timetable", "planner", "grades", "courses"];
const current = () =>
  Math.max(0, urls.indexOf(location.hash.replace(/^#(demo\/)?/, "")));
const choices = ["Class", "Task", "Exam", "Grade", "Course"];
const choiceIcons = [
  CalendarDays,
  SquareCheckBig,
  CalendarClock,
  GraduationCap,
  BookOpen,
];
const keys = {
  Class: "lectures",
  Task: "tasks",
  Exam: "exams",
  Grade: "grades",
  Course: "courses",
} as const;
type Kind = keyof typeof keys;
type Modal = { kind: string; id?: string; date?: string; day?: number };
const fmt = (
  s: string,
  opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) => dateOf(s).toLocaleDateString("en-GB", opts);
const duration = (m: number) =>
  m >= 60
    ? Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "")
    : m + "m";
const time = (t: string) =>
  (+t.slice(0, 2) % 12 || 12) +
  t.slice(2) +
  (+t.slice(0, 2) < 12 ? " AM" : " PM");
const label = (n: number, noun: string) =>
  n + " " + noun + (n === 1 ? "" : noun === "class" ? "es" : "s");
const key = "semestra.v1";
function read(): Data {
  try {
    return (
      JSON.parse(localStorage.getItem(key) || "null") ||
      sample(localKey(new Date()))
    );
  } catch {
    return sample(localKey(new Date()));
  }
}
function download(name: string, content: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function Dialog({
  children,
  title,
  close,
}: {
  children: ReactNode;
  title: string;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <div className="inside">
        <div className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function App({ sandbox }: { sandbox: boolean }) {
  const link = (route: string) => (sandbox ? "#demo/" : "#") + route;
  const [data, setData] = useState(() =>
      sandbox ? sample(localKey(new Date())) : read(),
    ),
    [now, setNow] = useState(new Date()),
    [page, setPage] = useState(current),
    [modal, open] = useState<Modal | null>(() =>
      location.hash === "#start" && data.demo ? { kind: "Start" } : null,
    ),
    [menu, setMenu] = useState(false),
    [nav, setNav] = useState(false),
    [error, warn] = useState(""),
    [msg, notify] = useState(""),
    [storageProblem, flag] = useState(false);
  const [dark, theme] = useState(() => {
    try {
      return localStorage.getItem("theme") === "dark";
    } catch {
      return false;
    }
  });
  const today = localKey(now),
    [picked, pick] = useState(""),
    date = picked || today;
  const [term, setTerm] = useState(data.term),
    [filter, setFilter] = useState("Upcoming");
  const quick = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (location.hash === "#start") history.replaceState(null, "", "#overview");
    window.scrollTo(0, 0);
    const onHash = () => {
      if (location.hash === "#start") {
        history.replaceState(null, "", "#overview");
        if (data.demo) open({ kind: "Start" });
      } else open(null);
      setPage(current());
      setNav(false);
      setMenu(false);
      window.scrollTo(0, 0);
    };
    const dismiss = (e: Event) => {
      if (!quick.current?.contains(e.target as Node)) setMenu(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNav(false);
        setMenu(false);
      }
    };
    addEventListener("hashchange", onHash);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => {
      removeEventListener("hashchange", onHash);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
      clearInterval(id);
    };
  }, [data.demo]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    if (sandbox) return;
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      flag(true);
    }
  }, [dark]);
  useEffect(() => {
    if (sandbox) return;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      flag(true);
    }
  }, [data]);
  useEffect(() => {
    warn("");
  }, [modal]);
  useEffect(() => {
    if (msg) {
      const id = setTimeout(() => notify(""), 3200);
      return () => clearTimeout(id);
    }
  }, [msg]);
  useEffect(() => {
    document.title = routes[page] + " · Semestra";
  }, [page]);
  const save = (changes: Partial<Data>, note = "Saved") => {
    setData({ ...data, ...changes });
    open(null);
    notify(note);
  };
  const show = (kind: string, id?: string, extra: Partial<Modal> = {}) => {
    setMenu(false);
    setNav(false);
    open({ kind, id, ...extra });
  };
  const course = (id: string) => data.courses.find((c) => c.id === id);
  const sorted = [...data.lectures].sort((a, b) =>
    a.start.localeCompare(b.start),
  );
  const onDay = (i: number) => sorted.filter((l) => l.day === i);
  const classes = onDay(weekday(today));
  const tasks = [...data.tasks].sort((a, b) => a.date.localeCompare(b.date));
  const todays = tasks.filter((t) => t.date === today);
  const exams = [...data.exams].sort((a, b) => a.date.localeCompare(b.date));
  const next = exams.find((e) => e.date >= today);
  const countdown = (s: string) =>
    s === today
      ? "Today"
      : days(s, today) === 1
        ? "Tomorrow"
        : s < today
          ? "Passed"
          : days(s, today) + " days";
  const done = (s: string) =>
    tasks
      .filter((t) => t.done && t.finished === s)
      .reduce((a, t) => a + t.minutes, 0);
  const minutes = week(today).map(done),
    total = minutes.reduce((a, b) => a + b, 0);
  const cgpa = summary(data),
    gpa = summary(data, term),
    future = forecast(data);
  const terms = Array.from(
    new Set([...data.grades.map((g) => g.term), data.term, term]),
  );
  const chart = terms
    .filter((t) => summary(data, t).units)
    .map((t) => ({ name: t, value: summary(data, t).gpa }));
  const change =
    chart.length > 1 ? chart.at(-1)!.value - chart.at(-2)!.value : 0;
  const toggle = (t: Task) => {
    setData({
      ...data,
      tasks: data.tasks.map((a) =>
        a.id !== t.id
          ? a
          : { ...a, done: !a.done, finished: a.done ? undefined : today },
      ),
    });
  };
  const add = (kind: string, extra: Partial<Modal> = {}) => (
    <button className="primary" onClick={() => show(kind, undefined, extra)}>
      <Plus />
      Add {kind.toLowerCase()}
    </button>
  );
  const edit = (kind: string, id: string) => (
    <button
      className="icon"
      aria-label={"Edit " + kind.toLowerCase()}
      onClick={() => show(kind, id)}
    >
      <Pencil />
    </button>
  );
  const empty = (text: string, button?: ReactNode) => (
    <div className="empty">
      <p>{text}</p>
      {button}
    </div>
  );
  const courseTag = (id: string) => (
    <span className={"tag c" + course(id)?.color}>
      {course(id)?.code || "Personal"}
    </span>
  );
  const taskRow = (t: Task, full = false) => (
    <div className={"task " + (t.done ? "checked" : "")} key={t.id}>
      <button
        role="checkbox"
        aria-checked={t.done}
        aria-label={t.title}
        className="check"
        onClick={() => toggle(t)}
      >
        {t.done && <Check />}
      </button>
      <button className="tasktext" onClick={() => show("Task", t.id)}>
        <strong>{t.title}</strong>
        <span className="detail">
          {courseTag(t.course)}
          <span>
            <Clock3 />
            {duration(t.minutes)}
          </span>
          {full && (
            <span className={t.date < today && !t.done ? "late" : ""}>
              {t.date === today ? "Today" : fmt(t.date)}
            </span>
          )}
        </span>
      </button>
    </div>
  );
  const lecture = (l: Lecture, compact = false) => (
    <button
      key={l.id}
      className={
        "lecture c" + course(l.course)?.color + (compact ? " compact" : "")
      }
      draggable={compact}
      onDragStart={(e) => e.dataTransfer.setData("text/plain", l.id)}
      onClick={() => show("Class", l.id)}
    >
      {!compact && (
        <span className="when">
          <strong>{time(l.start)}</strong>
          <small>{time(l.end)}</small>
        </span>
      )}
      <span className="courseInfo">
        {compact && <b>{course(l.course)?.code}</b>}
        <strong>{course(l.course)?.title}</strong>
        <span className="detail">
          {compact ? l.start + " – " + l.end : course(l.course)?.code}
          {l.venue && (
            <span>
              <MapPin />
              {l.venue}
            </span>
          )}
        </span>
        {compact && l.lecturer && <small>{l.lecturer}</small>}
      </span>
    </button>
  );
  const print = (
    <button className="outline" onClick={() => window.print()}>
      <Printer />
      Print / PDF
    </button>
  );
  const overview = (
    <>
      <section className="welcome">
        <Campus />
        <div className="hello">
          <span className="term">
            <GraduationCap />
            {data.term}
            {data.term.toLowerCase().includes("semester") ? "" : " semester"}
          </span>
          <h1>
            Good{" "}
            {now.getHours() < 12
              ? "morning"
              : now.getHours() < 18
                ? "afternoon"
                : "evening"}
            {data.name ? ", " + data.name.split(" ")[0] : ""}!
          </h1>
          <p>
            {classes.length + todays.length ? (
              <>
                You have <b>{label(classes.length, "class")}</b> and{" "}
                <b>
                  {label(todays.filter((t) => !t.done).length, "open task")}
                </b>{" "}
                today.
              </>
            ) : (
              "Your day is open. Add a class or plan a study session."
            )}
          </p>
        </div>
      </section>
      <div className="stats">
        <a className="card stat" href={link("grades")}>
          <span className="metric">
            <i className="c0">
              <GraduationCap />
            </i>
            Current CGPA
          </span>
          <div className="value">
            {cgpa.units ? cgpa.gpa.toFixed(2) : "—"}
            <small>/ {data.scale}.00</small>
          </div>
          <span className="sub">
            {chart.length > 1 ? (
              <>
                <b className={change >= 0 ? "positive" : "late"}>
                  {change >= 0 ? "+" : ""}
                  {change.toFixed(2)}
                </b>{" "}
                GPA vs last semester
              </>
            ) : (
              label(cgpa.units, "graded unit")
            )}
          </span>
          {chart.length > 1 && (
            <svg
              className="trend"
              viewBox="0 0 110 52"
              aria-label="Semester GPA trend"
            >
              <defs>
                <linearGradient id="area" x2="0" y2="1">
                  <stop stopColor="#9b8aff" stopOpacity=".45" />
                  <stop offset="1" stopColor="#9b8aff" stopOpacity="0" />
                </linearGradient>
              </defs>
              {(() => {
                const vals = chart.map((a) => a.value),
                  lo = Math.min(...vals),
                  delta = Math.max(0.1, Math.max(...vals) - lo);
                let p = "M2 39";
                vals.forEach((v, i) => {
                  const x = 2 + (i * 104) / (vals.length - 1),
                    y = 39 - (v - lo) * 32;
                  if (!i) p = "M2 " + y;
                  else
                    p +=
                      " C" +
                      (x - 12) +
                      " " +
                      (39 - (vals[i - 1] - lo) * 32) +
                      " " +
                      (x - 15) +
                      " " +
                      y +
                      " " +
                      x +
                      " " +
                      y;
                });
                return (
                  <>
                    <path d={p + " L106 52 H2Z"} fill="url(#area)" />
                    <path
                      d={p}
                      stroke="#8366f5"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </>
                );
              })()}
            </svg>
          )}
        </a>
        <a className="card stat" href={link("planner")}>
          <span className="metric">
            <i className="c1">
              <Clock3 />
            </i>
            Study time
          </span>
          <div className="value">{duration(total)}</div>
          <span className="sub">This week</span>
          <div className="bars">
            {minutes.map((v, i) => (
              <span
                key={i}
                title={dayNames[i] + " · " + duration(v)}
                style={{
                  height:
                    Math.max(8, (100 * v) / Math.max(data.goal, ...minutes)) +
                    "%",
                  opacity: v ? 1 : 0.24,
                }}
              />
            ))}
          </div>
        </a>
        <button className="card stat" onClick={() => show("Exam", next?.id)}>
          <span className="metric">
            <i className="c2">
              <CalendarClock />
            </i>
            Next exam
          </span>
          <div className="value">
            {next ? countdown(next.date) : "Add exam"}
          </div>
          <span className="sub">
            {next
              ? course(next.course)?.code + " · " + fmt(next.date)
              : "Set your first exam date"}
          </span>
          {next && (
            <span className="calendar">
              <b>{fmt(next.date, { month: "short" })}</b>
              {dateOf(next.date).getDate()}
            </span>
          )}
        </button>
      </div>
      <div className="columns">
        <section className="card panel">
          <div className="row">
            <h2>
              {date === today
                ? "Today’s schedule"
                : fmt(date, {
                    weekday: "long",
                    day: "numeric",
                    month: "short",
                  })}
            </h2>
            <a href={link("timetable")}>View timetable</a>
          </div>
          <div className="strip">
            <button
              className="icon"
              aria-label="Previous week"
              onClick={() => pick(shift(date, -7))}
            >
              <ChevronLeft />
            </button>
            {week(date).map((s, i) => (
              <button
                key={s}
                className={date === s ? "selected" : s === today ? "today" : ""}
                onClick={() => pick(s)}
                aria-label={fmt(s, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              >
                {dayNames[i]}
                <strong>{dateOf(s).getDate()}</strong>
              </button>
            ))}
            <button
              className="icon"
              aria-label="Next week"
              onClick={() => pick(shift(date, 7))}
            >
              <ChevronRight />
            </button>
          </div>
          {onDay(weekday(date)).map((l) => lecture(l))}
          {!onDay(weekday(date)).length &&
            empty(
              "No classes scheduled.",
              add("Class", { day: weekday(date) }),
            )}
        </section>
        <section className="card panel">
          <div className="row">
            <h2>Study tasks</h2>
            <button className="link" onClick={() => show("Task")}>
              <Plus />
              Add task
            </button>
          </div>
          <div className="row progressText">
            <span>Today’s progress</span>
            <strong>
              {todays.filter((t) => t.done).length} of {todays.length} done
            </strong>
          </div>
          <div className="track">
            <div
              style={{
                width:
                  (100 * todays.filter((t) => t.done).length) /
                    (todays.length || 1) +
                  "%",
              }}
            />
          </div>
          {[...todays]
            .sort((a, b) => Number(a.done) - Number(b.done))
            .map((t) => taskRow(t))}
          {!todays.length && empty("No tasks for today.")}
          <a className="all" href={link("planner")}>
            View study planner
          </a>
        </section>
      </div>
    </>
  );
  const timetable = (
    <>
      <div className="toolbar">
        <div>
          <h1>Weekly classes</h1>
          <p>Drag a class to another day or select it to edit the time.</p>
        </div>
        <div className="actions">
          {print}
          {add("Class")}
        </div>
      </div>
      <section className="board">
        {dayNames.map((day, i) => (
          <div
            key={day}
            className={"day " + (weekday(today) === i ? "current" : "")}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const id = e.dataTransfer.getData("text/plain"),
                orig = data.lectures.find((l) => l.id === id);
              if (!orig) return;
              const l = { ...orig, day: i },
                other = conflict(sorted, l);
              if (other)
                notify(
                  "Clashes with " +
                    course(other.course)?.code +
                    " at " +
                    other.start,
                );
              else
                save(
                  { lectures: sorted.map((x) => (x.id === id ? l : x)) },
                  "Class moved",
                );
            }}
          >
            <h3>{day}</h3>
            {onDay(i).map((l) => lecture(l, true))}
            <button
              className="dayAdd"
              aria-label={"Add class on " + day}
              onClick={() => show("Class", undefined, { day: i })}
            >
              <Plus />
            </button>
          </div>
        ))}
      </section>
    </>
  );
  const filtered = tasks.filter((t) =>
    filter === "Completed"
      ? t.done
      : filter === "Today"
        ? t.date === today
        : !t.done,
  );
  const planner = (
    <>
      <div className="toolbar">
        <div>
          <h1>Study plan</h1>
          <p>
            {duration(done(today))} studied today · {duration(data.goal)} daily
            goal
          </p>
        </div>
        <div className="actions">
          <button className="outline" onClick={() => show("Plan")}>
            <SlidersHorizontal />
            Plan my week
          </button>
          {add("Task")}
        </div>
      </div>
      <div className="columns">
        <section className="card panel">
          <div className="tabs">
            {["Upcoming", "Today", "Completed"].map((f) => (
              <button
                key={f}
                className={filter === f ? "active" : ""}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          {filtered.map((t) => taskRow(t, true))}
          {!filtered.length && empty("No tasks in this view.")}
        </section>
        <div className="stack">
          <section className="card panel">
            <div className="row">
              <h2>Exams</h2>
              <button className="link" onClick={() => show("Exam")}>
                <Plus />
                Add exam
              </button>
            </div>
            {exams.map((e) => (
              <button
                key={e.id}
                className="exam row"
                onClick={() => show("Exam", e.id)}
              >
                <span>
                  {courseTag(e.course)}
                  <strong>{course(e.course)?.title}</strong>
                  <small>
                    {fmt(e.date, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </small>
                </span>
                <b>{countdown(e.date)}</b>
              </button>
            ))}
            {!exams.length && empty("Add an exam to generate a revision plan.")}
          </section>
          <section className="card panel">
            <h2>Study time this week</h2>
            <div className="weekbars">
              {minutes.map((m, i) => (
                <div key={i}>
                  <small>{duration(m)}</small>
                  <span
                    style={{
                      height: Math.max(
                        3,
                        (95 * m) / Math.max(...minutes, data.goal),
                      ),
                    }}
                  />
                  {dayNames[i]}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
  const grades = (
    <>
      <div className="toolbar">
        <div>
          <h1>Academic record</h1>
          <p>
            {data.scale}.0 grading scale · {cgpa.units} graded units
          </p>
        </div>
        <div className="actions">
          {print}
          <button className="outline" onClick={() => show("Grading")}>
            <Settings />
            Grading
          </button>
          {add("Grade")}
        </div>
      </div>
      <div className="columns">
        <div className="stack">
          <section className="card panel">
            <div className="row">
              <h2>Semester results</h2>
              <select
                aria-label="Semester"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              >
                {terms.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="result">
              <div>
                Semester GPA
                <strong>{gpa.units ? gpa.gpa.toFixed(2) : "—"}</strong>
              </div>
              <div>
                CGPA<strong>{cgpa.units ? cgpa.gpa.toFixed(2) : "—"}</strong>
              </div>
              <div>
                Units<strong>{gpa.units}</strong>
              </div>
            </div>
            {data.grades
              .filter((g) => g.term === term)
              .map((g) => (
                <div className="record" key={g.id}>
                  <div>
                    {courseTag(g.course)}
                    <strong>{course(g.course)?.title}</strong>
                  </div>
                  <span>{g.units} units</span>
                  <b>{g.grade}</b>
                  {edit("Grade", g.id)}
                </div>
              ))}
            {!gpa.units &&
              empty("Add a course result for this semester.", add("Grade"))}
          </section>
          <section className="card panel">
            <h2>Semester GPA history</h2>
            {chart.map((a) => (
              <div className="history" key={a.name}>
                <span>{a.name}</span>
                <div className="track">
                  <div style={{ width: (a.value * 100) / data.scale + "%" }} />
                </div>
                <b>{a.value.toFixed(2)}</b>
              </div>
            ))}
            {!chart.length && empty("Your results will appear here.")}
          </section>
        </div>
        <div className="stack">
          <section className="card panel">
            <div className="row">
              <h2>
                <Target />
                Target CGPA
              </h2>
              <button className="link" onClick={() => show("Forecast")}>
                Edit target
              </button>
            </div>
            <div className="result">
              <div>
                Target<strong>{data.target.toFixed(2)}</strong>
              </div>
              <div>
                Units left<strong>{data.left}</strong>
              </div>
            </div>
            <h3>
              {!future.possible
                ? "Outside reach"
                : future.need === 0
                  ? "Target secured"
                  : "You need a " + future.need.toFixed(2) + " average"}
            </h3>
            <p>
              {future.possible
                ? "Across your remaining " +
                  data.left +
                  " units, assuming every unit counts."
                : "Even with straight As, your projected CGPA tops out at " +
                  future.best.toFixed(2) +
                  "."}
            </p>
            <p>
              Highest possible CGPA <b>{future.best.toFixed(2)}</b>
            </p>
            <button className="outline" onClick={() => show("Forecast")}>
              Try another scenario
            </button>
          </section>
          <section className="card panel">
            <h2>Grading scale</h2>
            <p>
              {Object.entries(scores(data.scale))
                .map(([letter, n]) => letter + " = " + n)
                .join("  ·  ")}
            </p>
            <small>
              Estimates use credit-weighted grades. Check your school’s rules
              for repeats, exemptions and rounding.
            </small>
          </section>
        </div>
      </div>
    </>
  );
  const courses = (
    <>
      <div className="toolbar">
        <div>
          <h1>My courses</h1>
          <p>
            Use the same courses across classes, exams, study tasks and results.
          </p>
        </div>
        {add("Course")}
      </div>
      <div className="courseCards">
        {data.courses.map((c) => (
          <button
            className="card panel"
            key={c.id}
            onClick={() => show("Course", c.id)}
          >
            <div className="row">
              {courseTag(c.id)}
              <Pencil />
            </div>
            <h2>{c.title}</h2>
            <small>
              {label(sorted.filter((l) => l.course === c.id).length, "class")}{" "}
              per week
            </small>
          </button>
        ))}
      </div>
      {!data.courses.length && empty("Start by adding your first course.")}
    </>
  );
  return (
    <>
      <aside className={nav ? "open" : ""}>
        <a className="brand" href="#home" onClick={() => setNav(false)}>
          <img src="./mark.svg" alt="" />
          Semestra
        </a>
        <nav>
          {routes.map((name, i) => {
            const Icon = icons[i];
            return (
              <a
                key={name}
                href={link(urls[i])}
                aria-current={page === i ? "page" : undefined}
                onClick={() => setNav(false)}
              >
                <Icon />
                {name}
              </a>
            );
          })}
        </nav>
        <div className="foot">
          {data.demo && (
            <div className="demo">
              <span>
                <Info />
                Demo workspace
              </span>
              {sandbox ? (
                <>
                  <p>Changes here are temporary.</p>
                  <a className="link" href="#start">
                    Go to my workspace
                  </a>
                </>
              ) : (
                <>
                  <p>Explore with sample data or start your own.</p>
                  <button onClick={() => show("Start")}>Start fresh</button>
                </>
              )}
            </div>
          )}
          <a
            href="https://github.com/Ajibola07/semestra/issues/new"
            target="_blank"
            rel="noreferrer"
          >
            <MessageSquare />
            Give feedback
          </a>
          <button onClick={() => show("Settings")}>
            <Settings />
            Settings
          </button>
          <button className="profile" onClick={() => show("Settings")}>
            <i>
              {data.name
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("") || "S"}
            </i>
            <span>
              <strong>{data.name || "Student"}</strong>
              <small>{data.term}</small>
            </span>
            <ChevronDown />
          </button>
        </div>
      </aside>
      {nav && (
        <button
          aria-label="Dismiss menu"
          className="scrim"
          onClick={() => setNav(false)}
        />
      )}
      <main>
        <header>
          <div className="top">
            <button
              className="mobile icon"
              aria-label="Open menu"
              onClick={() => setNav(true)}
            >
              <Menu />
            </button>
            <strong>{routes[page]}</strong>
            <span className="todayLabel">
              <CalendarDays />
              {fmt(today, {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <button
              className="icon mode"
              aria-label={dark ? "Light mode" : "Dark mode"}
              onClick={() => theme(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <div ref={quick} className="quick">
              <button
                className="primary"
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                <Plus />
                Quick add
                <ChevronDown />
              </button>
              {menu && (
                <div className="card dropdown">
                  {choices.map((c, i) => {
                    const Icon = choiceIcons[i];
                    return (
                      <button key={c} onClick={() => show(c)}>
                        <Icon />
                        {c}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="content" key={page}>
          {sandbox && (
            <div className="tourNotice">
              <span>Live demo · Changes are temporary</span>
              <a href="#home">Exit demo</a>
            </div>
          )}
          {storageProblem && (
            <p role="alert">
              Storage unavailable. Changes may disappear on reload. Export your
              data in Settings.
            </p>
          )}
          {[overview, timetable, planner, grades, courses][page]}
          <footer>
            <a href="#home">Semestra · Vision 2027</a>
            <a
              href="https://github.com/Ajibola07/semestra"
              target="_blank"
              rel="noreferrer"
            >
              View on GitHub
            </a>
          </footer>
        </div>
      </main>
      {modal && renderModal(modal)}
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </>
  );

  function renderModal(m: Modal) {
    const kind = m.kind as Kind,
      k = keys[kind];
    const item = k ? data[k].find((x) => x.id === m.id) : undefined;
    const value = (name: string, fallback = "") =>
      String(item && name in item ? item[name as keyof typeof item] : fallback);
    const field = (
      title: string,
      name: string,
      def: string | number = "",
      type = "text",
      min?: number,
      max?: number,
      step = 1,
      required = true,
    ) => (
      <label key={name}>
        {title}
        <input
          name={name}
          type={type}
          required={required}
          defaultValue={def}
          min={min}
          max={max}
          maxLength={type === "text" ? 65 : undefined}
          step={type === "number" ? step : undefined}
          pattern={type === "text" ? ".*\\S.*" : undefined}
        />
      </label>
    );
    const select = (
      title: string,
      name: string,
      options: string[][],
      def?: string,
    ) => (
      <label>
        {title}
        <select name={name} defaultValue={def}>
          {options.map(([v, s]) => (
            <option key={v} value={v}>
              {s}
            </option>
          ))}
        </select>
      </label>
    );
    const needsCourse = ["Class", "Grade", "Exam", "Task"].includes(kind);
    const reset = m.kind === "Start";
    const submit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget),
        get = (n: string) => String(form.get(n) ?? "").trim(),
        num = (n: string) => Number(get(n));
      const id = m.id || uid(),
        courseId = get("course");
      if (k) {
        let extra: object = {};
        let courses = data.courses;
        if (needsCourse && courseId === "new") {
          const code = get("newCode").toUpperCase(),
            title = get("newTitle");
          if (!code || !title) return warn("Enter a course code and title.");
          if (courseByCode(code))
            return warn("This course already exists. Select it from the list.");
          courses = [
            ...courses,
            { id: uid(), code, title, color: courses.length % 6 },
          ];
        }
        const cid = courseId === "new" ? courses.at(-1)!.id : courseId;
        if (kind === "Course") {
          const code = get("code").toUpperCase();
          if (data.courses.some((c) => c.code === code && c.id !== id))
            return warn("That course code already exists.");
          extra = { code, title: get("title"), color: num("color") };
        }
        if (kind === "Class") {
          const l = {
            id,
            course: cid,
            start: get("start"),
            end: get("end"),
            venue: get("venue"),
            lecturer: get("lecturer"),
            day: num("day"),
          };
          if (l.end <= l.start)
            return warn("End time must be after the start time.");
          const other = conflict(sorted, l);
          if (other)
            return warn(
              "Clashes with " +
                course(other.course)?.code +
                " from " +
                time(other.start) +
                " to " +
                time(other.end) +
                ".",
            );
          extra = l;
        }
        if (kind === "Exam")
          extra = { date: get("date"), difficulty: num("difficulty") };
        if (kind === "Task")
          extra = {
            date: get("date"),
            minutes: num("minutes"),
            title: get("title"),
            done: (item as Task)?.done ?? false,
            generated: false,
          };
        if (kind === "Grade") {
          if (
            data.grades.some(
              (g) => g.course === cid && g.term === get("term") && g.id !== id,
            )
          )
            return warn("This course already has a result in that semester.");
          extra = {
            term: get("term"),
            units: num("units"),
            grade: get("grade"),
          };
          setTerm(get("term"));
        }
        const record = {
          ...item,
          id,
          ...(needsCourse ? { course: cid } : {}),
          ...extra,
        };
        return save(
          {
            courses,
            [k]: item
              ? data[k].map((a) => (a.id === id ? record : a))
              : [...data[k], record],
          },
          kind + " saved",
        );
      }
      switch (m.kind) {
        case "Start":
        case "Settings": {
          const changes = {
            name: get("name"),
            term: get("term"),
            goal: num("goal"),
          };
          setTerm(changes.term);
          pick("");
          setFilter("Upcoming");
          return save(
            reset
              ? {
                  ...blank(),
                  ...changes,
                  scale: num("scale") as 4 | 5,
                  target: num("scale") - 0.5,
                }
              : changes,
            "Workspace saved",
          );
        }
        case "Forecast":
          return save(
            { target: num("target"), left: num("left") },
            "Forecast updated",
          );
        case "Grading": {
          const scale = num("scale") as 4 | 5;
          if (num("base") > scale)
            return warn("Previous CGPA cannot exceed the selected scale.");
          if (scale === 4 && data.grades.some((g) => g.grade === "E"))
            return warn(
              "Update E grades first. The 4-point preset has no E grade.",
            );
          return save(
            {
              scale,
              credits: num("credits"),
              base: num("base"),
              target: Math.min(data.target, scale),
            },
            "Grading updated",
          );
        }
        case "Plan": {
          const generated = plan(data, today, num("budget"));
          if (!generated.length)
            return warn("Add a future exam or increase your available time.");
          setFilter("Upcoming");
          return save(
            {
              goal: num("budget"),
              tasks: [
                ...data.tasks.filter(
                  (t) =>
                    !t.generated ||
                    t.done ||
                    t.date < today ||
                    t.date > shift(today, 6),
                ),
                ...generated,
              ],
            },
            label(generated.length, "session") + " planned",
          );
        }
        case "Delete": {
          const keyName = keys[m.date as Kind];
          if (
            keyName === "courses" &&
            [
              ...data.tasks,
              ...data.exams,
              ...data.lectures,
              ...data.grades,
            ].some((x) => x.course === id)
          )
            return warn(
              "Remove or reassign linked classes, grades, tasks and exams first.",
            );
          return save(
            { [keyName]: data[keyName].filter((x) => x.id !== id) },
            "Deleted",
          );
        }
      }
    };
    function courseByCode(code: string) {
      return data.courses.find((c) => c.code === code);
    }
    const scale = select(
      "Grading scale",
      "scale",
      [
        ["5", "5.0 · A, B, C, D, E, F"],
        ["4", "4.0 · A, B, C, D, F"],
      ],
      String(reset ? 5 : data.scale),
    );
    const titles: Record<string, string> = {
      Start: "Start your workspace",
      Plan: "Plan my week",
      Settings: "Workspace settings",
      Grading: "Grading settings",
      Forecast: "Forecast your CGPA",
      Delete: "Delete " + m.date?.toLowerCase() + "?",
    };
    return (
      <Dialog
        key={kind}
        title={titles[kind] || (item ? "Edit " : "Add ") + kind.toLowerCase()}
        close={() => open(null)}
      >
        <form onSubmit={submit}>
          {needsCourse && (
            <CourseSelect
              data={data}
              initial={value(
                "course",
                kind === "Task" ? "" : data.courses[0]?.id || "new",
              )}
              personal={kind === "Task"}
            />
          )}
          {kind === "Course" && (
            <>
              {field("Course code", "code", value("code"))}
              {field("Course title", "title", value("title"))}
              {select(
                "Colour",
                "color",
                ["Violet", "Mint", "Peach", "Sky", "Rose", "Gold"].map(
                  (s, i) => [String(i), s],
                ),
                value("color", String(data.courses.length % 6)),
              )}
            </>
          )}
          {kind === "Class" && (
            <>
              {select(
                "Repeat weekly on",
                "day",
                [
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                  "Sunday",
                ].map((s, i) => [String(i), s]),
                value("day", String(m.day ?? weekday(today))),
              )}
              <div className="pair">
                {field("Starts", "start", value("start", "09:00"), "time")}
                {field("Ends", "end", value("end", "10:00"), "time")}
              </div>
              {field(
                "Venue (optional)",
                "venue",
                value("venue"),
                "text",
                undefined,
                undefined,
                1,
                false,
              )}
              {field(
                "Lecturer (optional)",
                "lecturer",
                value("lecturer"),
                "text",
                undefined,
                undefined,
                1,
                false,
              )}
            </>
          )}
          {kind === "Exam" && (
            <>
              {field(
                "Exam date",
                "date",
                value("date", shift(today, 7)),
                "date",
              )}
              {select(
                "Difficulty",
                "difficulty",
                [
                  ["1", "Easy"],
                  ["2", "Moderate"],
                  ["3", "Hard"],
                ],
                value("difficulty", "2"),
              )}
            </>
          )}
          {kind === "Task" && (
            <>
              {field("Task title", "title", value("title"))}
              {field("Study date", "date", value("date", today), "date")}
              {field(
                "Study time (minutes)",
                "minutes",
                value("minutes", "30"),
                "number",
                1,
                1440,
              )}
            </>
          )}
          {kind === "Grade" && (
            <>
              {field("Semester", "term", value("term", term))}
              <small>
                Enter a new semester name to start another set of results.
              </small>
              <div className="pair">
                {field(
                  "Credit units",
                  "units",
                  value("units", "3"),
                  "number",
                  1,
                  100,
                )}
                {select(
                  "Grade",
                  "grade",
                  Object.entries(scores(data.scale)).map(([g, n]) => [
                    g,
                    g + " · " + n + " points",
                  ]),
                  value("grade", "A"),
                )}
              </div>
            </>
          )}
          {["Start", "Settings"].includes(kind) && (
            <>
              {reset && (
                <p>
                  Start with an empty timetable and grade record. This replaces
                  any edits to the sample data in this browser.
                </p>
              )}
              {field("Your name", "name", reset ? "" : data.name)}
              {field(
                "Current semester",
                "term",
                reset ? "Semester 1" : data.term,
              )}
              {field(
                "Daily study goal (minutes)",
                "goal",
                data.goal,
                "number",
                1,
                1440,
              )}
              {reset ? (
                scale
              ) : (
                <>
                  <small>
                    Saved in this browser only. Clearing site data removes your
                    records.
                  </small>
                  <button
                    type="button"
                    className="outline"
                    onClick={() =>
                      download(
                        "semestra-" + today + ".json",
                        JSON.stringify(data, null, 2),
                      )
                    }
                  >
                    <Download />
                    Export all data
                  </button>
                  {data.demo && !sandbox && (
                    <button
                      type="button"
                      className="link"
                      onClick={() => show("Start")}
                    >
                      Start fresh without demo data
                    </button>
                  )}
                </>
              )}
            </>
          )}
          {m.kind === "Forecast" && (
            <>
              {field(
                "Target CGPA",
                "target",
                data.target,
                "number",
                0,
                data.scale,
                0.01,
              )}
              {field(
                "Remaining credit units",
                "left",
                data.left,
                "number",
                1,
                2000,
              )}
              <p>
                Using {cgpa.units} completed units and your current CGPA of{" "}
                {cgpa.gpa.toFixed(2)}.
              </p>
            </>
          )}
          {m.kind === "Grading" && (
            <>
              {scale}
              <small>
                Changing the scale recalculates all letter grades. Enter prior
                results only for units you haven’t listed individually.
              </small>
              {field(
                "Previous CGPA",
                "base",
                data.base,
                "number",
                0,
                5,
                0.0001,
              )}
              {field(
                "Previous graded units",
                "credits",
                data.credits,
                "number",
                0,
                5000,
              )}
            </>
          )}
          {m.kind === "Plan" && (
            <>
              <p>
                Split the next seven days into 30-minute blocks. Harder and
                nearer exams get more time. Existing tasks count towards your
                limit.
              </p>
              {field(
                "Daily study budget (minutes)",
                "budget",
                Math.max(30, data.goal),
                "number",
                30,
                1440,
              )}
              <small>
                Replaces unfinished auto-planned sessions for these seven days.
                Manual tasks and completed sessions stay.
              </small>
            </>
          )}
          {m.kind === "Delete" && (
            <p>This removes the selected record from this browser.</p>
          )}
          {error && (
            <p className="late" role="alert">
              {error}
            </p>
          )}
          <div className="actions">
            {item && (
              <button
                type="button"
                className="icon late"
                aria-label="Delete"
                onClick={() => show("Delete", m.id, { date: kind })}
              >
                <Trash2 />
              </button>
            )}
            <button
              type="button"
              className="outline"
              onClick={() => open(null)}
            >
              Cancel
            </button>
            <button
              className={"primary " + (m.kind === "Delete" ? "danger" : "")}
            >
              {reset
                ? "Start fresh"
                : m.kind === "Plan"
                  ? "Generate plan"
                  : m.kind === "Delete"
                    ? "Delete"
                    : m.kind === "Forecast"
                      ? "Calculate"
                      : "Save"}
            </button>
          </div>
        </form>
      </Dialog>
    );
  }
}
function CourseSelect({
  data,
  initial,
  personal,
}: {
  data: Data;
  initial: string;
  personal: boolean;
}) {
  const [id, setId] = useState(initial);
  return (
    <>
      <label>
        Course
        <select
          name="course"
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          {personal && <option value="">Personal study</option>}
          {data.courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} · {c.title}
            </option>
          ))}
          <option value="new">+ New course</option>
        </select>
      </label>
      {id === "new" && (
        <div className="pair">
          <label>
            Course code
            <input
              name="newCode"
              required
              maxLength={16}
              placeholder="CSC 301"
            />
          </label>
          <label>
            Course title
            <input
              name="newTitle"
              required
              maxLength={60}
              placeholder="Data Structures"
            />
          </label>
        </div>
      )}
    </>
  );
}
function entry() {
  const fragment = location.hash.slice(1);
  if (fragment.startsWith("demo/")) return "demo";
  if (urls.includes(fragment) || fragment === "start") return "workspace";
  return "home";
}

function Root() {
  const [section, setSection] = useState(entry);
  useEffect(() => {
    const changed = () => setSection(entry());
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  if (section === "home") {
    let returning = false;
    try {
      returning =
        JSON.parse(localStorage.getItem(key) || "null")?.demo === false;
    } catch {}
    return <Landing returning={returning} />;
  }
  return <App key={section} sandbox={section === "demo"} />;
}
createRoot(document.getElementById("root")!).render(<Root />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
