import { expect, test } from "bun:test";
import { columbusDate, formatHours, parseSchedule, upcomingByMonth } from "./truck-schedule";

const event = (id, name, street, city, hours) => `<div class="calendar-day-time "><table><tr><td colspan="2">
<a href="https://streetfoodfinder.com/ZakiGrill#${id}" target="_blank"><b class="calendar-event-name">${name}</b></a><br/>
<a class="calendar-address" href="https://streetfoodfinder.com/ZakiGrill#${id}" target="_blank"> ${street}<br/> ${city} </a></td></tr>
<tr><td class="cal_icon"><i class="fa fa-clock-o"></i></td><td class="cal_content"> ${hours} </td></tr>
<tr><td colspan="2"><a class="btn btn-sm btn-success btn-block" href="/order/1">Order Ahead</a></td></tr></table></div>`;
const day = (title, body) => `<div class="calendar-location-day"><div class="calendar-day-title"><center>${title}</center></div><div class="calendar-day-body">${body}</div></div>`;
const none = `<center><div class="calendar-day-empty"><table><tr><td>No Public Events</td></tr></table></div></center>`;
const widget = (...days) => `<html><body><style>.calendar-location-day{width:195px}</style><div id="calendar-location-bar"><div class="calendar-bar-holder">${days.join("")}</div></div></body></html>`;

const sample = widget(
  day("Today (12/19)", event(11, "Seventh son", "1101 N 4th St", "Columbus, OH 43201", "11am-3:30pm") + event(12, "Henmick", "4380 N Old State Rd", "Delaware, OH 43015", "12pm-8pm")),
  day("Tomorrow (12/20)", none),
  day("Monday (12/21)", event(13, "Nationwide Children&#39;s Hospital NEOB @ Mound &amp; S. 18th", "5165 Emerald Pkwy", "Dublin, OH 43017", "11am-2pm")),
  day("Saturday (1/2)", event(14, "Manheim", "3905 Jackson Pike", "Grove City, OH 43123", "10am-1pm")),
);

test("Stops come straight from the StreetFoodFinder widget with name, full address and hours", () => {
  const stops = parseSchedule(sample, "2026-12-19");
  expect(stops).toHaveLength(4);
  expect(stops[0]).toEqual({ id: "11", date: "2026-12-19", name: "Seventh son", address: "1101 N 4th St, Columbus, OH 43201", hours: "11 a.m.\u20133:30 p.m." });
  expect(stops[2]?.name).toBe("Nationwide Children's Hospital NEOB @ Mound & S. 18th");
});

test("Dates after the new year fall in the next year", () => {
  expect(parseSchedule(sample, "2026-12-19")[3]?.date).toBe("2027-01-02");
});

test("Past days are never shown", () => {
  const stops = parseSchedule(sample, "2026-12-20");
  expect(stops.map((s) => s.date)).toEqual(["2026-12-21", "2027-01-02"]);
});

test("A day with no public events gives no stops, without failing", () => {
  expect(parseSchedule(widget(day("Today (12/19)", none)), "2026-12-19")).toEqual([]);
});

test("A page that is not the schedule is a failed read, never an empty schedule", () => {
  expect(() => parseSchedule("<html><body>Just a moment...</body></html>", "2026-12-19")).toThrow();
  expect(() => parseSchedule(widget(), "2026-12-19")).toThrow();
});

test("Upcoming stops leave out today and group by month in date order", () => {
  const months = upcomingByMonth(parseSchedule(sample, "2026-12-19"), "2026-12-19");
  expect(months.map((m) => [m.month, m.stops.length])).toEqual([["2026-12", 1], ["2027-01", 1]]);
});

test("Today follows the Columbus clock", () => {
  expect(columbusDate(new Date("2026-12-20T03:30:00Z"))).toBe("2026-12-19");
  expect(columbusDate(new Date("2026-12-20T05:30:00Z"))).toBe("2026-12-20");
});

test("Hours read naturally and unknown formats are kept as written", () => {
  expect(formatHours("5pm-9pm")).toBe("5 p.m.\u20139 p.m.");
  expect(formatHours("All day")).toBe("All day");
});
