import test from "node:test";
import assert from "node:assert/strict";
import { review, source, group, inspect, sum } from "./src/retail.ts";

test("raw, cleaned and restored totals", () => {
  const original = structuredClone(source);
  assert.deepEqual([...review.duplicates], [19]);
  assert.deepEqual(
    [review.parsed, review.clean, review.parsed].map(sum),
    [980000, 938000, 980000],
  );
  assert.equal(review.clean.length, 18);
  assert.equal(review.clean[0].id, 1);
  assert.deepEqual(source, original);
});
test("a different amount for the same region and month requires review", () => {
  const conflict = inspect([
    source[0],
    { ...source[18], region: "NORTH", value: "₹45,000" },
  ]);
  assert.deepEqual([...conflict.conflicts], [1, 19]);
  assert.equal(conflict.clean.length, 2);
});
test("monthly and regional segments reconcile before and after exclusion", () => {
  for (const rows of [review.parsed, review.clean]) {
    for (const field of ["month", "region"]) {
      const totals = group(rows, field);
      assert.equal(
        totals.reduce((t, r) => t + r.total, 0),
        sum(rows),
      );
      for (const { name, total } of totals)
        assert.equal(total, sum(rows.filter((row) => row[field] === name)));
    }
  }
  assert.deepEqual(
    group(review.clean, "region").map((r) => r.total),
    [372000, 272000, 294000],
  );
  assert.deepEqual(
    group(review.clean, "month").map((r) => r.total),
    [111000, 136000, 129000, 178000, 171000, 213000],
  );
});
