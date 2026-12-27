import test from "node:test";
import assert from "node:assert/strict";
import { batchForId, discovery, publishedBatches } from "../site/discovery.mjs";

test("sample discovery addresses noncontiguous batches by the ID's batch start", () => {
  const folders = Array.from({ length: 62 }, (_, i) =>
    "g" + String(i * 250 + 1).padStart(5, "0"));
  const ids = ["g00001", "g00250", "g00251", "g13750", "g13751", "g13903", "g14000", "g14001", "g15411"];
  const m = {
    commit: "a".repeat(40), count: 15411, partSize: 250,
    languages: { "ja-JP": {} }, topics: {}, protocols: {},
    queue: { "ja-JP": ids }, codes: [],
  };
  const sample = discovery(m, "https://example.org", "/assets/sample", folders, true);
  const expected = ["g00001", "g00250", "g13751", "g13903", "g14000"];
  assert.deepEqual(publishedBatches(folders, true), ["g00001", "g13751"]);
  assert.deepEqual(sample["agents.json"].batches, ["g00001", "g13751"]);
  assert.deepEqual(sample["tasks.json"].tasks.map(t => t.id), expected);
  for (const task of sample["tasks.json"].tasks) {
    const batch = batchForId(task.id, m.partSize);
    assert(sample["agents.json"].batches.includes(batch));
    assert(task.translation.endsWith("/" + batch + "/ja-JP.json"));
    assert(task.url.includes("/term/" + task.id + "?lang="));
  }
  assert.equal(batchForId("g13903", 250), "g13751");
  assert.equal(batchForId("g15411", 250), "g15251");
  assert.match(sample["llms-full.txt"], /sample batches are not contiguous/);
  assert.doesNotMatch(sample["llms-full.txt"], /batches\[floor/);
  const full = discovery(m, "https://example.org", "/assets/" + m.commit, folders);
  assert.deepEqual(publishedBatches(folders), folders);
  assert.deepEqual(full["tasks.json"].tasks.map(t => t.id), ids);
});
