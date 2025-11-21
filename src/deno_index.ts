import { serve } from "https://deno.land/std@0.181.0/http/server.ts";

serve(async (req) => {
  try {
    const url = new URL(req.url);

    // 1. 锁定目标为 Google 官方
    url.host = "generativelanguage.googleapis.com";
    url.protocol = "https:";
    url.port = "443";

    // 2. 【关键修正】智能检测路径
    // 如果请求路径里没带 /v1beta，我们帮它加上
    // 这样无论你在 Cherry Studio 里填不填后缀，这里都会自动修好
    if (!url.pathname.startsWith("/v1beta")) {
      // 避免出现 /v1beta//models 的情况，处理一下斜杠
      if (url.pathname.startsWith("/")) {
         url.pathname = "/v1beta" + url.pathname;
      } else {
         url.pathname = "/v1beta/" + url.pathname;
      }
    }

    // 3. 清理 header
    const headers = new Headers(req.headers);
    headers.delete("host");
    headers.delete("x-forwarded-for");

    // 4. 发送请求
    const proxyReq = new Request(url.toString(), {
      method: req.method,
      headers: headers,
      body: req.body,
      redirect: "follow",
    });

    const response = await fetch(proxyReq);

    return new Response(response.body, {
      status: response.status,
      headers: response.headers,
    });

  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
});
