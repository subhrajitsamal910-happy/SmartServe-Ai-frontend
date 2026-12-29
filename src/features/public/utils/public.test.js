import assert from "node:assert/strict";
import { test } from "node:test";
import { SAMPLE_SERVICES } from "../data/sampleServices.js";
import { placeArtwork } from "./artwork.js";
import { categoryLink, findServices } from "./catalogue.js";

const number = (text) => parseFloat(text) / 100;

test("artwork gets the wanted visible height, centre and baseline", () => {
  const visible = [0.1, 0.9, 0.05, 0.95];
  const person = placeArtwork({ x: 0.35, height: 126, visible, standing: true });
  assert.ok(Math.abs(number(person.height) * 0.9 * 130 - 126) < 0.05);
  assert.ok(Math.abs(number(person.left) + number(person.width) / 2 - 0.35) < 0.001);
  assert.ok(Math.abs(number(person.top) + number(person.height) * 0.95 - 1) < 0.001);
  const object = placeArtwork({ x: 0.7, height: 82, visible });
  assert.ok(Math.abs(number(object.top) + number(object.height) / 2 - 0.48) < 0.001);
});

test("services are found by words and category", () => {
  const names = (filter) => findServices(SAMPLE_SERVICES, filter).map((service) => service.name);
  assert.equal(names({}).length, SAMPLE_SERVICES.length);
  assert.deepEqual(names({ query: "  LEAK   pipe " }), ["Plumbing Service"]);
  assert.deepEqual(names({ category: "Home Cleaning" }), ["Home Cleaning"]);
  assert.deepEqual(names({ category: "Home Cleaning", query: "leak" }), []);
  assert.deepEqual(names({ category: "car-services" }), ["Car Service"]);
  assert.equal(categoryLink("AC Repair"), "/services?category=ac-repair");
  assert.equal(names({ category: "More" }).length, SAMPLE_SERVICES.length);
});
