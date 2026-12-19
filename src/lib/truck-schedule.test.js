import { expect, test } from "bun:test";
import { columbusDate, formatHours, formatUpdated, parseSchedule, scheduleFromSnapshot, upcomingByMonth } from "./truck-schedule";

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
  expect(stops[0]).toEqual({ id: "11", date: "2026-12-19", name: "Seventh son", address: "1101 N 4th St, Columbus, OH 43201", hours: "11 a.m.\u20133:30 p.m.", ends: 930 });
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

// 2026-12-19 15:00 UTC is 10:00 a.m. in Columbus.
const snapshot = { html: sample, fetchedAt: "2026-12-19T15:00:00Z" };

test("A fresh stored copy shows the real stops and when it was last updated", () => {
  const schedule = scheduleFromSnapshot(snapshot, new Date("2026-12-19T15:20:00Z"));
  expect(schedule.ok && schedule.stops.map((s) => s.name)).toEqual(["Seventh son", "Henmick", "Nationwide Children's Hospital NEOB @ Mound & S. 18th", "Manheim"]);
  expect(schedule.ok && schedule.stale).toBe(false);
  expect(schedule.ok && schedule.updatedLabel).toBe("Saturday, December 19 at 10:00 a.m.");
});

test("When refreshes fail, the last successful copy is kept and marked as not current", () => {
  const schedule = scheduleFromSnapshot(snapshot, new Date("2026-12-19T17:00:00Z"));
  expect(schedule.ok && schedule.stale).toBe(true);
  expect(schedule.ok && schedule.stops.length).toBe(4);
});

test("Today's stops disappear once they have closed", () => {
  // 21:00 UTC is 4:00 p.m. in Columbus: Seventh son closed at 3:30 p.m., Henmick is open until 8 p.m.
  const schedule = scheduleFromSnapshot(snapshot, new Date("2026-12-19T21:00:00Z"));
  expect(schedule.ok && schedule.stops.filter((s) => s.date === "2026-12-19").map((s) => s.name)).toEqual(["Henmick"]);
});

test("An old copy never shows days that have passed", () => {
  const schedule = scheduleFromSnapshot(snapshot, new Date("2026-12-20T17:00:00Z"));
  expect(schedule.ok && schedule.stops.map((s) => s.date)).toEqual(["2026-12-21", "2027-01-02"]);
});

test("No copy, an unreadable copy or one older than 48 hours is unavailable, never an empty schedule", () => {
  const now = new Date("2026-12-19T15:20:00Z");
  expect(scheduleFromSnapshot(null, now)).toEqual({ ok: false });
  expect(scheduleFromSnapshot({ html: null, fetchedAt: null }, now)).toEqual({ ok: false });
  expect(scheduleFromSnapshot({ html: "<html>Too Many Requests</html>", fetchedAt: snapshot.fetchedAt }, now)).toEqual({ ok: false });
  expect(scheduleFromSnapshot(snapshot, new Date("2026-12-21T15:00:00Z"))).toEqual({ ok: false });
});

test("The last-updated time is given in Columbus time", () => {
  expect(formatUpdated(new Date("2026-12-19T20:35:00Z"))).toBe("Saturday, December 19 at 3:35 p.m.");
});
