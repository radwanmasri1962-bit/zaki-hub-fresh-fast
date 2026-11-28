import { expect, test } from "bun:test";
import { normalizeOrder, standardGuests, initialCateringOrder, continueLabels } from "./catering-order";

const base = initialCateringOrder("boxed-meals");

test("Catering planner never allows fewer than 5 guests", () => {
  expect(base.guests).toBe(5);
  expect(normalizeOrder({ ...base, guests: 2 }).guests).toBe(5);
});

test("Vegetarian and vegan guests default to zero", () => {
  expect(base.vegetarian).toBe(0);
  expect(base.vegan).toBe(0);
});

test("Vegetarian plus vegan guests cannot exceed the total", () => {
  const o = normalizeOrder({ ...base, guests: 10, vegetarian: 7, vegan: 6 });
  expect(o.vegetarian + o.vegan).toBe(10);
  expect(o.vegan).toBe(3);
});

test("Standard guests are the remainder after dietary guests", () => {
  expect(standardGuests(normalizeOrder({ ...base, guests: 20, vegetarian: 4, vegan: 3 }))).toBe(13);
});

test("Lowering the guest count trims dietary counts to fit", () => {
  const o = normalizeOrder({ ...base, guests: 6, vegetarian: 8, vegan: 2 });
  expect(o).toMatchObject({ guests: 6, vegetarian: 6, vegan: 0 });
});

test("Continue button matches the selected catering style", () => {
  expect(continueLabels["boxed-meals"]).toBe("Continue to Boxed Meals");
  expect(continueLabels["buffet-packages"]).toBe("Continue to Buffet Packages");
  expect(continueLabels["build-your-own-trays"]).toBe("Start Building Your Menu");
});
