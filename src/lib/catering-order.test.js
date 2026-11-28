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

import { setCartQuantity, boxedMealsSummary, lineSubtotal } from "./catering-order";
const chicken = { id: "c", section: "boxed-meals", name: "Chicken", unitPrice: 15, vegetarian: false };
const falafel = { id: "f", section: "boxed-meals", name: "Falafel", unitPrice: 15, vegetarian: true };

test("Boxed meals cost $15 each and subtotals multiply", () => {
  expect(lineSubtotal({ unitPrice: 15, quantity: 12 })).toBe(180);
});

test("Boxed meal minimum is 5 meals combined, not 5 of each", () => {
  let cart = setCartQuantity({}, chicken, 3);
  cart = setCartQuantity(cart, falafel, 2);
  const s = boxedMealsSummary(initialCateringOrder("boxed-meals"), cart);
  expect(s.meals).toBe(5);
  expect(s.belowMinimum).toBe(false);
  expect(boxedMealsSummary(initialCateringOrder("boxed-meals"), setCartQuantity({}, chicken, 4)).belowMinimum).toBe(true);
});

test("Fewer meals than guests is flagged; more meals is allowed", () => {
  const order = { ...initialCateringOrder("boxed-meals"), guests: 10 };
  expect(boxedMealsSummary(order, setCartQuantity({}, chicken, 7)).mealsShortOfGuests).toBe(3);
  const over = boxedMealsSummary(order, setCartQuantity({}, chicken, 14));
  expect(over.meals).toBe(14);
  expect(over.mealsShortOfGuests).toBe(0);
});

test("Vegetarian meals counted; vegan requests need Zaki confirmation", () => {
  const order = { ...initialCateringOrder("boxed-meals"), guests: 10, vegetarian: 3, vegan: 1 };
  const s = boxedMealsSummary(order, setCartQuantity(setCartQuantity({}, falafel, 2), chicken, 8));
  expect(s.vegetarianMeals).toBe(2);
  expect(s.vegetarianShort).toBe(1);
  expect(s.veganNeedsConfirmation).toBe(true);
  expect(s.subtotal).toBe(150);
});

test("Setting a quantity to zero removes it from the cart", () => {
  expect(setCartQuantity(setCartQuantity({}, chicken, 3), chicken, 0)).toEqual({});
});
