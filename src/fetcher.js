/**
 * Contribution Snake — GitHub GraphQL Data Fetcher
 * Fetches the full contribution calendar grid (52-53 weeks × 7 days).
 */

async function fetchContributions(username, token) {
  const query = `
    query($username: String!) {
      user(login: $username) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
                color
                weekday
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "Contribution-Snake",
    },
    body: JSON.stringify({ query, variables: { username } }),
  });

  const result = await res.json();

  if (result.errors) {
    throw new Error(result.errors[0]?.message || "GraphQL query failed");
  }

  const user = result.data?.user;
  if (!user) {
    throw new Error(`User "${username}" not found`);
  }

  const calendar =
    user.contributionsCollection.contributionCalendar;

  // Build a 2D grid: grid[row][col] where row=weekday(0-6), col=week(0-52)
  const weeks = calendar.weeks;
  const grid = [];

  for (let col = 0; col < weeks.length; col++) {
    for (const day of weeks[col].contributionDays) {
      const row = day.weekday;
      if (!grid[row]) grid[row] = [];
      grid[row][col] = {
        count: day.contributionCount,
        date: day.date,
        color: day.color,
      };
    }
  }

  return {
    totalContributions: calendar.totalContributions,
    weeks: weeks.length,
    grid,
  };
}

module.exports = { fetchContributions };
