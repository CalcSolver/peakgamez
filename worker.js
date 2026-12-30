// worker.js — peakgamez Reverse Proxy
// Replace any URLs ending with "..." with the full URL copied from the YouTube description.

const ROUTES = {
  // === Claude Opus 5.6 ===
  "ashline": "https://www.playdrop.ai/@woodxbt/ashline",
  "ashline-x": "https://x.com/woodxbt/status/21372257...",

  "northgate-x": "https://x.com/Leo_Elory/status/213729...",
  "elory": "https://elory.ai",

  "harrow": "https://opengame.io/g/z7fcke5zr5",
  "harrow-x": "https://x.com/TokenGremlin/status/213...",

  "vancouver": "https://danluu.com/game/vancouver/",
  "vancouver-x": "https://x.com/danluu/status/213525197...",

  "ruhrside": "https://ruhrside.com",
  "ruhrside-x": "https://x.com/felixrieseberg/status/2...",

  "second-reef": "https://secondreef.surf",
  "second-reef-x": "https://x.com/sobedominik/status/2135...",
  "second-reef-mp-x": "https://x.com/sobedominik/status/2137...",

  // === GPT 6.3 Astra ===
  "slipstream": "https://slipstream-5i3.pages.dev/",
  "slipstream-x": "https://x.com/adonis_singh/status/213...",

  "breakline": "https://breakline-speedball.openai.ch...",
  "breakline-x": "https://x.com/jankrom123/status/21366...",

  "ligne-morte": "https://ligne-morte-arcade.openai.cha...",
  "ligne-morte-x": "https://x.com/Dimillian/status/213635...",

  "fuji-drift": "https://fuji-drift.diffusion-0070.cha...",
  "fuji-drift-x": "https://x.com/konstipaulus/status/213...",

  "ravine": "https://ravine.diffusion-0070.chatgpt...",
  "ravine-x": "https://x.com/konstipaulus/status/213...",

  "nocturne": "https://patch.gg",
  "nocturne-x": "https://x.com/BlendiByl/status/213381...",

  "no-air": "https://max7.dev/no-air/",
  "no-air-x": "https://x.com/max7dev/status/21372546...",

  // === Made With Both ===
  "auranthe": "https://auranthe.com/",
  "auranthe-x": "https://x.com/saturadev/status/213755...",

  // === Same Prompt, Both Models ===
  "escape-v": "https://escape-v.com",
  "0xvarian-x": "https://x.com/0xVarian/status/2135551...",

  // === Bonus ===
  "world-night-ride": "https://world-night-ride.pages.dev/",
};

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
          "Access-Control-Allow-Headers": "*",
        },
      });
    }

    // Expect path format: /<slug> or /<slug>/extra/path
    const parts = url.pathname.split("/").filter(Boolean);
    const slug = parts[0];

    if (!slug || !ROUTES[slug]) {
      return new Response(
        JSON.stringify({
          site: "peakgamez",
          error: "Route not found",
          available_routes: Object.keys(ROUTES),
        }),
        {
          status: 404,
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
        }
      );
    }

    const baseTarget = new URL(ROUTES[slug]);
    const extraPath = parts.slice(1).join("/");
    if (extraPath) {
      baseTarget.pathname = baseTarget.pathname.replace(/\/$/, "") + "/" + extraPath;
    }
    baseTarget.search = url.search;

    const proxyHeaders = new Headers(request.headers);
    proxyHeaders.set("Host", baseTarget.host);
    proxyHeaders.set("Referer", baseTarget.origin);

    try {
      const response = await fetch(baseTarget.toString(), {
        method: request.method,
        headers: proxyHeaders,
        body: request.method !== "GET" && request.method !== "HEAD" ? request.body : undefined,
        redirect: "follow",
      });

      const newHeaders = new Headers(response.headers);
      newHeaders.delete("X-Frame-Options");
      newHeaders.delete("Content-Security-Policy");
      newHeaders.set("Access-Control-Allow-Origin", "*");

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    } catch (err) {
      return new Response(`Proxy error for ${slug}: ${err.message}`, {
        status: 502,
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    }
  },
};
