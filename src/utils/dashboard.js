// PURE functions that turn real app data into the numbers shown on the dashboard.

// launches = { notes: 3, shop: 5 }, apps = the app registry
// returns [{ id, name, count, percent }] sorted from most to least used
export function getUsageStats(launches, apps) {
  const rows = apps
    .map((app) => ({ id: app.id, name: app.name, count: launches[app.id] || 0 }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const max = rows.length > 0 ? rows[0].count : 0;
  return rows.map((row) => ({ ...row, percent: Math.round((row.count / max) * 100) }));
}

export function getTotalLaunches(launches) {
  return Object.values(launches).reduce((sum, count) => sum + count, 0);
}

// groups saved movies by decade: [{ label: "1990s", count: 2, percent: 100 }]
// OMDb years look like "1999" or "2008–2013", so only the first 4 digits are used
export function getWatchlistByDecade(movies) {
  const counts = {};

  movies.forEach((movie) => {
    const year = parseInt(String(movie.Year).slice(0, 4), 10);
    if (Number.isNaN(year)) return;
    const decade = Math.floor(year / 10) * 10;
    counts[decade] = (counts[decade] || 0) + 1;
  });

  const rows = Object.keys(counts)
    .map(Number)
    .sort((a, b) => b - a)
    .map((decade) => ({ label: decade + "s", count: counts[decade] }));

  const max = Math.max(0, ...rows.map((row) => row.count));
  return rows.map((row) => ({ ...row, percent: Math.round((row.count / max) * 100) }));
}
