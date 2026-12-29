import assert from "node:assert/strict";
import { test } from "node:test";
import { findDashboard } from "./demoAccounts.js";

test("each demo account opens its own dashboard", () => {
  assert.equal(findDashboard("customer@gmail.com", "cust@123"), "/customer/dashboard");
  assert.equal(findDashboard("provider@gmail.com", "prov@123"), "/service-provider/dashboard");
  assert.equal(findDashboard(" Admin@Gmail.com ", "admi@123"), "/admin/dashboard");
});

test("wrong details open nothing", () => {
  assert.equal(findDashboard("customer@gmail.com", "admi@123"), undefined);
  assert.equal(findDashboard("customer@gmail.com", "CUST@123"), undefined);
  assert.equal(findDashboard("someone@gmail.com", "cust@123"), undefined);
  assert.equal(findDashboard("", ""), undefined);
});
