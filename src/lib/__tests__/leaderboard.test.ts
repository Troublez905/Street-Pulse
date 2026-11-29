import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateArtistOrPhotographerScore,
  calculateBayesianScore,
  calculateReviewerScore,
  getPeriodStartDate,
} from "../leaderboard";

test("Bayesian score prevents single 5-star vote from outranking 15x 4.8-star ratings", () => {
  const oneVoteFiveStar = calculateBayesianScore(5.0, 1);
  const fifteenVotesGreat = calculateBayesianScore(4.8, 15);

  assert.ok(
    fifteenVotesGreat > oneVoteFiveStar,
    `Expected 15x4.8 (${fifteenVotesGreat}) > 1x5.0 (${oneVoteFiveStar})`
  );
});

test("Artist score combines weighted rating, rated posts, and unique reviewers", () => {
  const lowSample = calculateArtistOrPhotographerScore({
    avgStars: 5.0,
    ratingCount: 1,
    ratedPostsCount: 1,
    uniqueReviewers: 1,
  });

  const highSample = calculateArtistOrPhotographerScore({
    avgStars: 4.8,
    ratingCount: 18,
    ratedPostsCount: 4,
    uniqueReviewers: 12,
  });

  assert.ok(highSample.totalScore > lowSample.totalScore);
  assert.ok(highSample.weightedAvg > 4.4);
});

test("Reviewer score grants base, critique, and +4 bonus per review like", () => {
  const withoutLikes = calculateReviewerScore({
    ratingsCount: 5,
    detailedCritiquesCount: 3,
    reviewLikesReceived: 0,
  });

  const withLikes = calculateReviewerScore({
    ratingsCount: 5,
    detailedCritiquesCount: 3,
    reviewLikesReceived: 6,
  });

  assert.equal(withoutLikes.basePoints, 10);
  assert.equal(withoutLikes.critiquePoints, 15);
  assert.equal(withoutLikes.totalScore, 25);

  assert.equal(withLikes.likeBonusPoints, 24);
  assert.equal(withLikes.totalScore, 49);
});

test("Period start dates align with weekly, monthly, and yearly windows", () => {
  const anchor = new Date("2026-11-29T12:00:00.000Z");
  const weekly = getPeriodStartDate("WEEKLY", anchor);
  const monthly = getPeriodStartDate("MONTHLY", anchor);
  const yearly = getPeriodStartDate("YEARLY", anchor);

  assert.equal(anchor.getTime() - weekly.getTime(), 7 * 86400 * 1000);
  assert.equal(anchor.getTime() - monthly.getTime(), 30 * 86400 * 1000);
  assert.equal(anchor.getTime() - yearly.getTime(), 365 * 86400 * 1000);
});
