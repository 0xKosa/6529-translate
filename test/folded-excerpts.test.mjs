import test from "node:test";
import assert from "node:assert/strict";
import { messageExcerpt, messageIndex, findMessages } from "../site/views.mjs";

const cases = [
  ["emissão", "emissao"],
  ["Cafe\u0301", "cafe"],
  ["Ｃａｒｄ", "card"],
  ["oﬃce", "office"],
  ["Crème brûlée", "creme brulee"],
  ["café", "cafe\u0301"],
  ["ödeme", "odeme"],
];
test("Search excerpts show folded matches using their original spelling", () => {
  for (const [word, query] of cases) {
    const value = "x".repeat(1900) + " <i>" + word + "</i> " + "y".repeat(2000);
    const items = messageIndex([["demo", "example", value, "text"]]);
    assert.equal(findMessages(items, query).length, 1, query);
    const out = messageExcerpt(value, query);
    assert(out.includes("&lt;i&gt;<mark>" + word + "</mark>&lt;/i&gt;"), query);
    assert(out.length < 190, query);
    assert(!out.includes("<i>"), query);
    assert(!out.includes("\uFFFD"), query);
  }
});
test("Literal, unmatched, and surrogate-boundary excerpts remain safe", () => {
  assert.equal(messageExcerpt("one [two]", "[two]"), "one <mark>[two]</mark>");
  const short = messageExcerpt("x".repeat(1900) + " <script>NextGen</script> " + "y".repeat(2000), "nextGEN");
  assert(short.length < 180 && short.includes("&lt;script&gt;<mark>NextGen</mark>&lt;/script&gt;"));
  assert.equal(messageExcerpt("unchanged", "missing"), "unchanged");
  assert.equal(messageExcerpt("unchanged", ""), "unchanged");
  assert.equal(messageExcerpt("की", "कि"), "की");
  assert.equal(messageExcerpt("ข้อความ", "不存在"), "ข้อความ");
  assert(!messageExcerpt("a".repeat(131) + "😀🎨").includes("\uFFFD"));
});
