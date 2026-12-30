// worker.js — peakgamez Reverse Proxy (Updated with full game URLs)

const ROUTES = {
  // === Claude Opus 5.6 ===
  "ashline": "https://www.woodxbt.xyz/volcano?ref=playdrop",
  "ashline-x": "https://x.com/woodxbt/status/21372257...", // replace with full X link if you want

  "northgate-x": "https://x.com/Leo_Elory/status/213729...",
  "elory": "https://elory.ai/",

  "harrow": "https://opengame.io/g/z7fcke5zr5",
  "harrow-x": "https://x.com/TokenGremlin/status/213...",

  "vancouver": "https://danluu.com/game/vancouver/",
  "vancouver-x": "https://x.com/danluu/status/213525197...",

  "ruhrside": "https://ruhrside.com/",
  "ruhrside-x": "https://x.com/felixrieseberg/status/2...",

  "second-reef": "https://secondreef.surf/",
  "second-reef-x": "https://x.com/sobedominik/status/2135...",
  "second-reef-mp-x": "https://x.com/sobedominik/status/2137...",

  // === GPT 6.3 Astra ===
  "slipstream": "https://slipstream-5i3.pages.dev/",
  "slipstream-x": "https://x.com/adonis_singh/status/213...",

  "breakline": "https://breakline-speedball.openai.chatgpt.site/",
  "breakline-x": "https://x.com/jankrom123/status/21366...",

  "ligne-morte": "https://ligne-morte-arcade.openai.chatgpt.site/",
  "ligne-morte-x": "https://x.com/Dimillian/status/213635...",

  "fuji-drift": "https://fuji-drift.diffusion-0070.chatgpt.site/",
  "fuji-drift-x": "https://x.com/konstipaulus/status/213...",

  "ravine": "https://ravine.diffusion-0070.chatgpt...", // replace with full Ravine link
  "ravine-x": "https://x.com/konstipaulus/status/213...",

  "nocturne": "https://patch.gg/",
  "nocturne-x": "https://x.com/BlendiByl/status/213381...",

  "no-air": "https://max7.dev/no-air/",
  "no-air-x": "https://x.com/max7dev/status/21372546...",

  // === Made With Both ===
  "auranthe": "https://auranthe.com/",
  "auranthe-x": "https://x.com/saturadev/status/213755...",

  // === Same Prompt, Both Models ===
  "escape-v": "https://escape-v.com/",
  "0xvarian-x": "https://x.com/0xVarian/status/2135551...",

  // === Bonus ===
  "world-night-ride": "https://world-night-ride.pages.dev/",
};

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
          "Access-Control-Allow-Headers": "*",
        },
      });
    }

    const parts = url.pathname.split("/").filter(Boolean);
    const slug = parts[0];

    // Health check at root URL
    if (!slug) {
      return new Response(
        JSON.stringify({ status: "online", proxy: "peakgamez", routes: Object.keys(ROUTES) }, null, 2),
        { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } }
      );
    }

    if (!ROUTES[slug]) {
      return new Response(`Unknown game slug: "${slug}". Check your ROUTES map.`, {
        status: 404,
        headers: { "Content-Type": "text/plain", "Access-Control-Allow-Origin": "*" },
      });
    }

    const rawTarget = ROUTES[slug];
    if (rawTarget.includes("...")) {
      return new Response(`Truncated URL detected for "${slug}". Paste the full URL into worker.js.`, {
        status: 400,
        headers: { "Content-Type": "text/plain", "Access-Control-Allow-Origin": "*" },
      });
    }

    const baseTarget = new URL(rawTarget);
    const extraPath = parts.slice(1).join("/");
    if (extraPath) {
      baseTarget.pathname = baseTarget.pathname.replace(/\/$/, "") + "/" + extraPath;
    }
    if (url.search) {
      baseTarget.search = url.search;
    }

    const proxyHeaders = new Headers();
    proxyHeaders.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36");
    proxyHeaders.set("Accept", request.headers.get("Accept") || "*/*");
    proxyHeaders.set("Accept-Language", "en-US,en;q=0.9");

    try {
      const response = await fetch(baseTarget.toString(), {
        method: request.method,
        headers: proxyHeaders,
        redirect: "follow",
      });

      const newHeaders = new Headers(response.headers);
      newHeaders.delete("X-Frame-Options");
      newHeaders.delete("Content-Security-Policy");
      newHeaders.set("Access-Control-Allow-Origin", "*");

      // Inject <base> tag so CSS/JS/images still load from the original host
      const contentType = response.headers.get("Content-Type") || "";
      if (contentType.includes("text/html")) {
        let html = await response.text();
        const basePath = baseTarget.pathname.endsWith("/")
          ? baseTarget.pathname
          : baseTarget.pathname + "/";
        const baseTag = `<base href="${baseTarget.origin}${basePath}">`;
        html = html.replace(/<head[^>]*>/i, (match) => `${match}\n${baseTag}`);
        return new Response(html, {
          status: response.status,
          statusText: response.statusText,
          headers: newHeaders,
        });
      }

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    } catch (err) {
      return new Response(`Proxy error for ${slug}: ${err.message}`, {
        status: 502,
        headers: { "Content-Type": "text/plain", "Access-Control-Allow-Origin": "*" },
      });
    }
  },
};
