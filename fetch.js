import fs from "node:fs";
import https from "node:https";
import dotenv from "dotenv";

dotenv.config();

const GITHUB_TOKEN = process.env.REACT_APP_GITHUB_TOKEN;
const GITHUB_USERNAME = process.env.GITHUB_USERNAME;
const USE_GITHUB_DATA = process.env.USE_GITHUB_DATA;
const MEDIUM_USERNAME = process.env.MEDIUM_USERNAME;

if (USE_GITHUB_DATA === "true" && GITHUB_USERNAME && GITHUB_TOKEN) {
  console.log(`Fetching profile data for ${GITHUB_USERNAME}`);
  const payload = JSON.stringify({
    query: `
{
  user(login: "${GITHUB_USERNAME}") {
    name
    bio
    avatarUrl
    location
    pinnedItems(first: 6, types: [REPOSITORY]) {
      totalCount
      edges {
        node {
          ... on Repository {
            name
            description
            forkCount
            stargazers { totalCount }
            url
            id
            diskUsage
            primaryLanguage { name color }
          }
        }
      }
    }
  }
}`
  });

  const req = https.request(
    {
      hostname: "api.github.com",
      path: "/graphql",
      port: 443,
      method: "POST",
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        "User-Agent": "Node"
      }
    },
    res => {
      let body = "";
      if (res.statusCode !== 200) {
        console.warn(`GitHub API returned ${res.statusCode}; keeping existing public/profile.json`);
        res.resume();
        return;
      }
      res.on("data", d => (body += d));
      res.on("end", () => {
        fs.writeFileSync("./public/profile.json", body);
        console.log("Saved public/profile.json");
      });
    }
  );
  req.on("error", err => console.warn("GitHub fetch failed:", err.message));
  req.write(payload);
  req.end();
}

if (MEDIUM_USERNAME) {
  const MAX_ITEMS = 4;
  console.log(`Fetching Medium blogs for ${MEDIUM_USERNAME}`);
  const req = https.get(
    {
      hostname: "api.rss2json.com",
      path: `/v1/api.json?rss_url=https://medium.com/feed/@${MEDIUM_USERNAME}`,
      port: 443
    },
    res => {
      let body = "";
      if (res.statusCode !== 200) {
        console.warn(`Medium feed returned ${res.statusCode}; keeping existing public/blogs.json`);
        res.resume();
        return;
      }
      res.on("data", d => (body += d));
      res.on("end", () => {
        try {
          const parsed = JSON.parse(body);
          const limited = { ...parsed, items: (parsed.items || []).slice(0, MAX_ITEMS) };
          fs.writeFileSync("./public/blogs.json", JSON.stringify(limited));
          console.log(`Saved ${limited.items.length} items to public/blogs.json`);
        } catch (e) {
          console.warn("Medium JSON parse failed:", e.message);
        }
      });
    }
  );
  req.on("error", err => console.warn("Medium fetch failed:", err.message));
}
