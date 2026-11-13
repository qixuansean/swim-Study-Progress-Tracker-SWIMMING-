import fs from "node:fs";
import path from "node:path";

/**
 * 为 Capacitor 生成一个最小可运行的 WebView 入口。
 *
 * 背景：本项目是完整的 Next.js 全栈应用（API Routes、中间件、服务端页面）。
 * Next.js 的 `output: "export"` 不支持 API Routes，因此不能直接把整个项目
 * 静态导出成 APK 资源。
 *
 * 这个脚本生成一个“连接服务器”的壳页面：
 * - APK 首次打开时输入电脑 IP（如 192.168.1.100:3000）
 * - 之后可直接在手机 WebView 中打开完整平台
 * - 适合 Local / 局域网 WiFi 测试
 *
 * 如果 out/index.html 已经是 Next.js 的静态导出结果（包含 /_next/），则跳过。
 */

const outDir = path.join(process.cwd(), "out");
const entry = path.join(outDir, "index.html");

fs.mkdirSync(outDir, { recursive: true });

if (fs.existsSync(entry)) {
  const existing = fs.readFileSync(entry, "utf8");
  if (existing.includes("/_next/")) {
    console.log("[capacitor-shell] 检测到 Next.js 静态导出，保持原 index.html");
    process.exit(0);
  }
}

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>游泳教学管理平台</title>
  <style>
    :root { color-scheme: light; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: linear-gradient(135deg, #e3faff 0%, #bff3fb 100%);
      font-family: system-ui, -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif;
      color: #09476f;
    }
    .card {
      width: 100%;
      max-width: 420px;
      background: #fff;
      border-radius: 20px;
      padding: 28px 24px;
      box-shadow: 0 18px 40px rgba(9, 71, 111, 0.18);
    }
    h1 { font-size: 20px; margin: 0 0 8px; }
    p { font-size: 13px; line-height: 1.7; color: rgba(9, 71, 111, 0.66); margin: 0 0 16px; }
    label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; }
    input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid rgba(2, 186, 214, 0.45);
      border-radius: 10px;
      font-size: 14px;
      outline: none;
    }
    input:focus { border-color: #02bad6; box-shadow: 0 0 0 3px rgba(2, 186, 214, 0.16); }
    button {
      width: 100%;
      margin-top: 14px;
      padding: 12px;
      border: 0;
      border-radius: 10px;
      background: #09476f;
      color: #fff;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    button:active { background: #02bad6; }
    .hint { margin-top: 14px; font-size: 12px; color: rgba(9, 71, 111, 0.55); }
    .error { color: #ff5a36; font-size: 12px; margin-top: 8px; min-height: 16px; }
  </style>
</head>
<body>
  <main class="card">
    <h1>游泳教学管理平台</h1>
    <p>
      APK 壳页面：请输入运行 Next.js 服务的电脑地址。
      手机与电脑需要连接同一 WiFi。
    </p>
    <form id="form">
      <label for="server">服务器地址</label>
      <input id="server" name="server" placeholder="192.168.1.100:3000" autocomplete="off" />
      <button type="submit">打开平台</button>
      <div class="error" id="error"></div>
    </form>
    <div class="hint">
      示例：<code>192.168.1.100:3000</code> 或 <code>http://192.168.1.100:3000</code>。
      不填写协议时默认使用 http。
    </div>
  </main>
  <script>
    (function () {
      var saved = localStorage.getItem("swim-server-url") || "";
      var input = document.getElementById("server");
      var error = document.getElementById("error");
      input.value = saved.replace(/^https?:\\/\\//, "");

      document.getElementById("form").addEventListener("submit", function (event) {
        event.preventDefault();
        var value = input.value.trim();
        if (!value) {
          error.textContent = "请输入电脑 IP 和端口";
          return;
        }
        var url = /^https?:\\/\\//i.test(value) ? value : "http://" + value;
        try {
          new URL(url);
        } catch (e) {
          error.textContent = "地址格式不正确";
          return;
        }
        localStorage.setItem("swim-server-url", url);
        window.location.href = url;
      });
    })();
  </script>
</body>
</html>
`;

fs.writeFileSync(entry, html, "utf8");
console.log("[capacitor-shell] 已生成 out/index.html（WebView 服务器入口）");
