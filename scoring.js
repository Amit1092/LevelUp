// Order: push-ups, crunches, pull-ups, dips, rope jumps.
const Scoring = {
  daily(log) {
    const totals = Object.create(null);
    for (const { d, i, n } of log) {
      const day = (totals[d] ??= [0, 0, 0, 0, 0]);
      day[i] += n;
    }
    return Object.fromEntries(
      Object.entries(totals).map(([date, [push, abs, pull, dip, rope]]) => {
        const earned = push + abs + 3 * pull + dip + Math.floor(rope / 10);
        return [date, Math.min(100, 20 + earned)];
      }),
    );
  },
  weekly(log, start, end) {
    return Object.entries(this.daily(log)).reduce(
      (sum, [d, xp]) => sum + (d >= start && d <= end ? xp : 0),
      0,
    );
  },
};
if (typeof module !== "undefined") module.exports = Scoring;
