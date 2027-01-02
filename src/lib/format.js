import { months, startMonth } from "../data/plan.js";
import { date } from "./state.js";
export const fmt = (d, opt) => date(d).toLocaleDateString("en-US", opt),
  short = (d) => fmt(d, { month: "short", day: "numeric" }),
  month = (i) =>
    i === months.length
      ? "Long-term goals"
      : new Date(
          Number(startMonth.slice(0, 4)),
          Number(startMonth.slice(5)) - 1 + i,
          1,
        ).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        });
export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const minutes = (n) =>
  [
    Math.floor(n / 60) ? Math.floor(n / 60) + "h" : "",
    n % 60 ? (n % 60) + "m" : "",
  ]
    .join(" ")
    .trim();
