/** Replay Hub's anonymous ArcadeFaqTest through both client scoring functions. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { stripTypeScriptTypes } from "node:module";
import { calculateFacilitatorBonus } from "../services/facilitatorService.ts";

const webRevision = "4d60eb43943e61debc6ed42338ecb4d7ab05087b";

/** Load only verified source from the reviewed calculator revision. */
async function loadWebModule(file, digest) {
  const path = "components/arcade/" + file + ".ts";
  let source;
  if (process.env.ARCADE_WEB_CHECKOUT) {
    source = readFileSync(process.env.ARCADE_WEB_CHECKOUT + "/" + path, "utf8");
  } else {
    const response = await fetch(
      "https://raw.githubusercontent.com/ePlus-DEV/gcsb-web/" +
        webRevision +
        "/" +
        path,
      { signal: AbortSignal.timeout(30000) },
    );
    assert.ok(response.ok, file + " HTTP " + response.status);
    source = await response.text();
  }
  assert.equal(createHash("sha256").update(source).digest("hex"), digest, file);
  return import(
    "data:text/javascript;base64," +
      Buffer.from(stripTypeScriptTypes(source)).toString("base64")
  );
}
const { getFacilitatorAdjustedPoints } = await loadWebModule(
  "facilitator-points",
  "998a9b903b8c8b0605de40a40c72c85d18b26401c436ae8e6ec2b49bb5351752",
);
const { profilePointSummary } = await loadWebModule(
  "profile-point-summary",
  "ead13d20ab64c1a6ce41d20ed197bde73bfbbbad1d803cdaa24453f4f10b53ad",
);

for (const confirmed of [false, true]) {
  const expected = confirmed ? 130 : 120;
  const file = process.env.ARCADE_HUB_RESULTS;
  const result = file
    ? JSON.parse(readFileSync(file + "/" + expected + ".json", "utf8"))
    : {
        arcadePoints: {
          gamePoints: 44,
          skillPoints: 39,
          triviaPoints: 12,
          totalPoints: 95,
        },
        facilitator: {
          milestoneBonusPoints: 25,
          bonusMilestonePoints: confirmed ? 10 : 0,
          bonusIncludedInTotal: false,
          bonusMilestoneCompleted: confirmed,
        },
      };
  const score = result.arcadePoints;
  const api =
    result.facilitator ?? result.beta?.facilitator ?? result.meta?.facilitator;
  const counts = result.faciCounts ?? {
    faciGame: api.gameBadges ?? 13,
    faciSkill: api.skillBadges ?? 50,
  };
  assert.deepEqual(
    [
      score.gamePoints,
      score.skillPoints,
      score.triviaPoints,
      score.totalPoints,
      api.milestoneBonusPoints,
      api.bonusMilestonePoints,
      api.bonusIncludedInTotal,
    ],
    [44, 39, 12, 95, 25, confirmed ? 10 : 0, false],
  );
  for (const included of [false, true]) {
    const base = included ? expected : score.totalPoints;
    const metadata = { ...api, bonusIncludedInTotal: included };
    const web = getFacilitatorAdjustedPoints(
      base,
      { games: counts.faciGame, skills: counts.faciSkill, api: metadata },
      true,
      confirmed,
    );
    const summary = profilePointSummary(
      { arcadePoints: { ...score, totalPoints: base } },
      web.bonus,
    );
    const extension = base + calculateFacilitatorBonus(counts, metadata);
    assert.deepEqual(
      [web.totalPoints, summary.total, extension],
      [expected, expected, expected],
    );
  }
  console.log(
    file ? "Hub response" : "Hub fixture replay",
    expected,
    "points matched",
  );
}
