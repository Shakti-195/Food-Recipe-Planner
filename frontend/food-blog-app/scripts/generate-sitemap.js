
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const SITE_URL = "https://food-recipe-planner.vercel.app";
const API_URL = "https://food-recipe-planner.onrender.com/recipe";

const OUTPUT_FILE = join(
  process.cwd(),
  "public",
  "sitemap.xml"
);

// Escape special XML characters
function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// Format valid dates for sitemap
function formatDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString().split("T")[0];
}

// Fetch recipes from the public backend API
async function fetchRecipes() {
  try {
    console.log("Fetching recipes for sitemap...");

    const response = await fetch(API_URL, {
      headers: {
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(120000)
    });

    if (!response.ok) {
      throw new Error(
        `Recipe API returned status ${response.status}`
      );
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Recipe API did not return an array.");
    }

    console.log(`Found ${data.length} recipes.`);

    return data;
  } catch (error) {
    console.warn(
      "Could not fetch recipes. Generating a homepage-only sitemap.",
      error.message
    );

    return [];
  }
}

// Generate sitemap
async function generateSitemap() {
  const recipes = await fetchRecipes();

  const urls = new Map();

  // Homepage
  urls.set(`${SITE_URL}/`, null);

  // Individual public recipes
  for (const recipe of recipes) {
    if (!recipe?._id) continue;

    const id = String(recipe._id).trim();

    if (!id) continue;

    const recipeUrl =
      `${SITE_URL}/recipe/${encodeURIComponent(id)}`;

    const lastModified = formatDate(
      recipe.updatedAt || recipe.createdAt
    );

    urls.set(recipeUrl, lastModified);
  }

  const urlEntries = [...urls.entries()]
    .map(([loc, lastmod]) => {
      return `
  <url>
    <loc>${escapeXml(loc)}</loc>
    ${
      lastmod
        ? `<lastmod>${lastmod}</lastmod>`
        : ""
    }
  </url>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;

  await mkdir(join(process.cwd(), "public"), {
    recursive: true
  });

  await writeFile(OUTPUT_FILE, xml, "utf8");

  console.log("Sitemap generated successfully!");
  console.log(`Total URLs: ${urls.size}`);
  console.log(`Output: ${OUTPUT_FILE}`);

  if (recipes.length === 0) {
    console.warn(
      "No recipe URLs were added. Check the API before submitting this sitemap to Google."
    );
  }
}

generateSitemap();
