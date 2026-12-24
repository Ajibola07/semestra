export type Course = { id: string; code: string; title: string; color: number };
export type Lecture = {
  id: string;
  course: string;
  day: number;
  start: string;
  end: string;
  venue: string;
  lecturer: string;
};
export type Task = {
  id: string;
  course: string;
  title: string;
  date: string;
  minutes: number;
  done: boolean;
  finished?: string;
  generated?: boolean;
};
export type Exam = {
  id: string;
  course: string;
  date: string;
  difficulty: number;
};
export type Grade = {
  id: string;
  course: string;
  units: number;
  grade: string;
  term: string;
};
export type Data = {
  name: string;
  term: string;
  demo: boolean;
  scale: 4 | 5;
  base: number;
  credits: number;
  target: number;
  left: number;
  goal: number;
  courses: Course[];
  lectures: Lecture[];
  tasks: Task[];
  exams: Exam[];
  grades: Grade[];
};
export const uid = () => crypto.randomUUID();
export const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const localKey = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export const dateOf = (s: string) => new Date(s + "T12:00:00");
export function shift(s: string, n: number) {
  const d = dateOf(s);
  d.setDate(d.getDate() + n);
  return localKey(d);
}
export const days = (target: string, from: string) =>
  Math.round((dateOf(target).getTime() - dateOf(from).getTime()) / 86400000);
export const weekday = (s: string) => (dateOf(s).getDay() + 6) % 7;
export const week = (s: string) =>
  dayNames.map((_, i) => shift(s, i - weekday(s)));
export const scores = (scale: 4 | 5): Record<string, number> =>
  scale === 5
    ? { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 }
    : { A: 4, B: 3, C: 2, D: 1, F: 0 };
export function summary(d: Data, term?: string) {
  const list = term ? d.grades.filter((g) => g.term === term) : d.grades;
  let units = term ? 0 : d.credits,
    points = term ? 0 : d.base * d.credits;
  for (const g of list) {
    units += g.units;
    points += scores(d.scale)[g.grade] * g.units;
  }
  return { points, units, gpa: units ? points / units : 0 };
}
export function forecast(d: Data) {
  const { points, units } = summary(d);
  const need = (d.target * (units + d.left) - points) / d.left;
  return {
    need: Math.max(0, Math.ceil(need * 100 - 1e-8) / 100),
    possible: need <= d.scale + 1e-9,
    best: (points + d.left * d.scale) / (units + d.left),
  };
}
export function conflict(list: Lecture[], l: Lecture) {
  return list.find(
    (x) =>
      x.id !== l.id && x.day === l.day && x.start < l.end && x.end > l.start,
  );
}
// Distribute half-hour blocks without exceeding the daily budget or studying after an exam.
export function plan(d: Data, today: string, budget: number) {
  const exams = d.exams
    .filter((e) => e.date > today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const result: Task[] = [];
  const used = new Map<string, number>();
  for (let i = 0; i < 7; i++) {
    const date = shift(today, i);
    const eligible = exams.filter((e) => e.date > date);
    const booked = d.tasks
      .filter((t) => t.date === date && (!t.generated || t.done))
      .reduce((a, t) => a + t.minutes, 0);
    for (
      let j = 0;
      j < Math.floor((budget - booked) / 30) && eligible.length;
      j++
    ) {
      const weight = (e: Exam) =>
        e.difficulty /
        (Math.sqrt(days(e.date, date)) * ((used.get(e.id) || 0) + 1));
      eligible.sort((a, b) => weight(b) - weight(a));
      const e = eligible[0];
      used.set(e.id, (used.get(e.id) || 0) + 1);
      const prev = result.find((t) => t.course === e.course && t.date === date);
      if (prev) prev.minutes += 30;
      else
        result.push({
          id: uid(),
          date,
          course: e.course,
          title: "Exam revision",
          minutes: 30,
          done: false,
          generated: true,
        });
    }
  }
  return result;
}
export function blank(): Data {
  return {
    name: "",
    term: "Semester 1",
    demo: false,
    scale: 5,
    base: 0,
    credits: 0,
    target: 4.5,
    left: 24,
    goal: 120,
    courses: [],
    lectures: [],
    tasks: [],
    exams: [],
    grades: [],
  };
}
export function sample(today: string): Data {
  const d = blank();
  const courses = [
    ["CSC 301", "Data Structures"],
    ["MTH 305", "Linear Algebra"],
    ["STA 303", "Probability Theory"],
    ["CSC 307", "Operating Systems"],
    ["GST 301", "Entrepreneurship"],
    ["CSC 305", "Computer Networks"],
  ].map(([code, title], color) => ({ id: String(color), code, title, color }));
  const lectures: Lecture[] = [];
  for (let i = 0; i < 6; i++) {
    const day = (weekday(today) + i) % 7;
    const times = [
      ["09:00", "10:30"],
      ["11:00", "12:30"],
      ["14:00", "16:00"],
    ];
    times
      .slice(0, i === 0 ? 3 : (i % 2) + 1)
      .forEach(([start, end], j) =>
        lectures.push({
          id: uid(),
          day,
          course: String((i * 2 + j) % 6),
          start,
          end,
          venue: ["Lecture Hall A", "Room 204", "Science Block B"][j],
          lecturer: ["Dr. Bello", "Dr. Yusuf", "Prof. Eze"][j],
        }),
      );
  }
  const tasks: Task[] = [
    "Review binary search trees",
    "Finish problem set 4",
    "Read chapter 6",
    "Submit lab report",
    "Revise probability notes",
  ].map((title, i) => ({
    id: uid(),
    course: ["0", "1", "3", "5", "2"][i],
    title,
    date: shift(today, i > 2 ? 1 : 0),
    minutes: [45, 60, 30, 30, 45][i],
    done: i === 2,
    finished: i === 2 ? today : undefined,
  }));
  week(today)
    .slice(0, weekday(today))
    .forEach((date, i) =>
      tasks.push({
        id: uid(),
        title: "Practice questions",
        course: String(i),
        date,
        minutes: [90, 150, 105, 120, 90, 60][i],
        done: true,
        finished: date,
      }),
    );
  const grades: Grade[] = [];
  ["BBBC", "ABBC", "AABB", "ABAB", "AAAB"].forEach((row, i) =>
    row
      .split("")
      .forEach((grade, j) =>
        grades.push({
          id: uid(),
          course: String(j),
          grade,
          term: [
            "100L · First",
            "100L · Second",
            "200L · First",
            "200L · Second",
            "300L · First",
          ][i],
          units: [3, 3, 2, 2][j],
        }),
      ),
  );
  return {
    ...d,
    demo: true,
    name: "Ada Okafor",
    term: "300L · First",
    courses,
    lectures,
    tasks,
    grades,
    exams: [
      { id: uid(), course: "0", date: shift(today, 8), difficulty: 3 },
      { id: uid(), course: "1", date: shift(today, 12), difficulty: 2 },
    ],
  };
}
