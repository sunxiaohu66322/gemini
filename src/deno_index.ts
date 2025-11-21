import { serve } from "https://deno.land/std@0.181.0/http/server.ts";

serve(async (req) => {
  try {
    const url = new URL(req.url);

    // 1. 设置目标地址为 Google 官方 API
    url.host = "generativelanguage.googleapis.com";
    url.protocol = "https:";
    url.port = "443";

    // 2. 移除可能导致问题的 header
    const headers = new Headers(req.headers);
    headers.delete("host");

    // 3. 创建新的请求对象，原样转发所有数据
    const proxyReq = new Request(url.toString(), {
      method: req.method,
      headers: headers,
      body: req.body,
      redirect: "follow",
    });

    // 4. 发送请求给 Google 并等待回复
    const response = await fetch(proxyReq);

    // 5. 将 Google 的回复原样返回给 Cherry Studio
    return new Response(response.body, {
      status: response.status,
      headers: response.headers,
    });
    
  } catch (e) {
    // 出错时返回错误信息
    return new Response(`Proxy Error: ${e.message}`, { status: 500 });
  }
});
