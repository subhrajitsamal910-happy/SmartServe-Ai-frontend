import assert from "node:assert/strict";
import { test } from "node:test";
import { completeProfile, DEMO_PROFILE } from "../data/profileDemo.js";
import { createDemoState } from "../data/providerScheduleDemo.js";
import { cropGeometry } from "./imageCrop.js";
import { changedFields, EDITABLE, maskMobile, profileErrors, verificationOf } from "./profile.js";

const { profile } = createDemoState();
const values = (changes) => ({ ...Object.fromEntries(EDITABLE.map((field) => [field, profile[field]])), ...changes });

test("accounts saved earlier keep their details", () => {
  const old = { name: "Asha", location: "Cuttack, Odisha", mobile: "9876512009" };
  const { name, city, state, businessName } = completeProfile(old);
  assert.deepEqual([name, city, state, businessName], ["Asha", "Cuttack", "Odisha", DEMO_PROFILE.businessName]);
  assert.equal(completeProfile({ ...old, verification: "rejected", city: "" }).verification, "rejected");
  assert.equal(completeProfile({ ...old, city: "" }).city, "");
});

test("only edited, allowed fields are sent", () => {
  assert.deepEqual(changedFields(profile, values()), {});
  assert.deepEqual(changedFields(profile, { ...values({ name: "  Rohit   K ", mobile: "+91 98765 12009" }), verification: "approved", gstMasked: "x" }), { name: "Rohit K", mobile: "9876512009" });
});

test("only edited fields are checked", () => {
  const broken = { ...profile, pinCode: "", mobile: "98•••" };
  assert.deepEqual(profileErrors(broken, { ...values({ city: "Cuttack" }), pinCode: "", mobile: "98•••" }), {});
  assert.deepEqual(profileErrors(profile, values({ name: "रोहित कुमार", businessDescription: "" })), {});
  assert.deepEqual(Object.keys(profileErrors(profile, values({ name: "x", email: "a@b", mobile: "12", pinCode: "051009", state: "", address: "a", businessDescription: "a".repeat(161) }))).sort(),
    ["address", "businessDescription", "email", "mobile", "name", "pinCode", "state"]);
});

test("verification", () => {
  const status = (verification, businessActive = true) => verificationOf({ verification, businessActive });
  assert.deepEqual([status("approved").verified, status("approved").ready], [true, true]);
  assert.deepEqual([status("approved", false).verified, status("approved", false).ready], [true, false]);
  for (const other of ["pending", "missing", "rejected", undefined, "constructor", "Approved?"]) {
    assert.deepEqual([status(other).verified, status(other).ready], [false, false], String(other));
    assert.doesNotMatch(status(other).label + status(other).title, /Verified Provider|are verified/);
  }
});

test("phone numbers are masked", () => {
  assert.equal(maskMobile("9876512001"), "+91 98••• ••001");
  assert.equal(maskMobile(""), "Not added");
});

test("a crop always covers the frame", () => {
  const { source, spare } = cropGeometry({ width: 1200, height: 800 }, 1, { zoom: 1, x: 0.5, y: 0.5 });
  assert.deepEqual(Object.values(source).map(Math.round), [800, 800, 200, 0]);
  assert.ok(Math.abs(spare.y) < 1e-9 && Math.abs(spare.x - 0.5) < 1e-9);
  const zoomed = cropGeometry({ width: 1200, height: 800 }, 4 / 3, { zoom: 2, x: 1, y: 1 }).source;
  assert.ok(Math.abs(zoomed.x + zoomed.width - 1200) < 1e-6 && Math.abs(zoomed.y + zoomed.height - 800) < 1e-6);
  assert.ok(Math.abs(zoomed.width / zoomed.height - 4 / 3) < 1e-9);
});
