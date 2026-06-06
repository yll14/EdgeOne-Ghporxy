// ============================================
// GitHub 代理边缘函数 - 带 Web 界面版本
// 访问根路径显示下载页面，访问 /github.com/... 进行代理
// ============================================

// 代理域名前缀（你的 EdgeOne 域名）
const PROXY_BASE = 'https://gh.yll14.cn';

const GITHUB_DOMAINS = [
  'github.com',
  'raw.githubusercontent.com',
  'gist.github.com',
  'codeload.github.com',
  'api.github.com',
  'uploads.github.com',
  'objects.githubusercontent.com'
];

// ============================================
// HTML 页面模板 - 使用函数返回避免模板字符串问题
// ============================================
function getHTMLPage() {
  return '<!DOCTYPE html>\n' +
'<html lang="zh-CN">\n' +
'<head>\n' +
'    <meta charset="UTF-8">\n' +
'    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
'    <title>GitHub 加速下载器 | EdgeOne</title>\n' +
'    <style>\n' +
'        * { margin: 0; padding: 0; box-sizing: border-box; }\n' +
'        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 20px; }\n' +
'        .container { max-width: 900px; margin: 0 auto; }\n' +
'        .card { background: white; border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); overflow: hidden; margin-bottom: 20px; }\n' +
'        .header { background: linear-gradient(135deg, #24292e 0%, #1a1d21 100%); color: white; padding: 30px; text-align: center; }\n' +
'        .header h1 { font-size: 28px; margin-bottom: 10px; }\n' +
'        .header p { opacity: 0.8; font-size: 14px; }\n' +
'        .badge { display: inline-block; background: #2cbe4e; color: white; padding: 2px 10px; border-radius: 20px; font-size: 12px; margin-left: 10px; vertical-align: middle; }\n' +
'        .content { padding: 30px; }\n' +
'        .input-group { margin-bottom: 25px; }\n' +
'        label { display: block; font-weight: 600; margin-bottom: 8px; color: #24292e; font-size: 14px; }\n' +
'        .url-input-wrapper { display: flex; gap: 10px; align-items: center; background: #f6f8fa; border-radius: 12px; padding: 5px; border: 2px solid #e1e4e8; transition: all 0.3s; }\n' +
'        .url-input-wrapper:focus-within { border-color: #667eea; box-shadow: 0 0 0 3px rgba(102,126,234,0.1); }\n' +
'        .protocol-select { background: white; border: none; padding: 12px 15px; border-radius: 10px; font-size: 14px; font-weight: 600; color: #24292e; cursor: pointer; outline: none; }\n' +
'        .url-input { flex: 1; border: none; background: transparent; padding: 12px 0; font-size: 14px; font-family: "SF Mono", Monaco, monospace; outline: none; }\n' +
'        .url-input::placeholder { color: #adbac7; }\n' +
'        .button-group { display: flex; gap: 12px; margin-top: 20px; }\n' +
'        .btn { flex: 1; padding: 14px 24px; border: none; border-radius: 12px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.3s; text-align: center; }\n' +
'        .btn-primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }\n' +
'        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(102,126,234,0.3); }\n' +
'        .btn-secondary { background: #f6f8fa; color: #24292e; border: 1px solid #e1e4e8; }\n' +
'        .btn-secondary:hover { background: #e1e4e8; }\n' +
'        .preview { background: #f6f8fa; border-radius: 12px; padding: 20px; margin-top: 25px; border: 1px solid #e1e4e8; display: none; }\n' +
'        .preview-title { font-size: 12px; font-weight: 600; text-transform: uppercase; color: #586069; margin-bottom: 12px; letter-spacing: 0.5px; }\n' +
'        .preview-url { background: white; padding: 12px; border-radius: 8px; font-family: "SF Mono", Monaco, monospace; font-size: 12px; word-break: break-all; color: #24292e; margin-bottom: 15px; border: 1px solid #e1e4e8; }\n' +
'        .download-btn { display: inline-block; background: #2cbe4e; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; transition: all 0.3s; }\n' +
'        .download-btn:hover { background: #28a745; transform: translateY(-1px); }\n' +
'        .examples { margin-top: 25px; }\n' +
'        .example-item { background: #f6f8fa; padding: 12px; border-radius: 8px; margin-bottom: 10px; cursor: pointer; transition: all 0.2s; border: 1px solid #e1e4e8; }\n' +
'        .example-item:hover { background: #e1e4e8; transform: translateX(5px); }\n' +
'        .example-url { font-family: "SF Mono", Monaco, monospace; font-size: 12px; color: #0366d6; word-break: break-all; }\n' +
'        .example-desc { font-size: 11px; color: #586069; margin-top: 5px; }\n' +
'        .status { margin-top: 20px; padding: 12px; border-radius: 8px; font-size: 13px; display: none; }\n' +
'        .status.success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; display: block; }\n' +
'        .status.error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; display: block; }\n' +
'        .footer { text-align: center; padding: 20px; color: rgba(255,255,255,0.8); font-size: 12px; }\n' +
'        code { background: #f6f8fa; padding: 2px 6px; border-radius: 4px; font-family: "SF Mono", Monaco, monospace; font-size: 12px; }\n' +
'        @media (max-width: 600px) {\n' +
'            .content { padding: 20px; }\n' +
'            .url-input-wrapper { flex-direction: column; background: transparent; padding: 0; gap: 10px; }\n' +
'            .protocol-select { width: 100%; }\n' +
'            .button-group { flex-direction: column; }\n' +
'        }\n' +
'    </style>\n' +
'</head>\n' +
'<body>\n' +
'    <div class="container">\n' +
'        <div class="card">\n' +
'            <div class="header">\n' +
'                <h1>🚀 GitHub 加速下载器 <span class="badge">EdgeOne</span></h1>\n' +
'                <p>基于边缘函数 - 支持 git clone、Raw 文件、Release 下载</p>\n' +
'            </div>\n' +
'            <div class="content">\n' +
'                <div class="input-group">\n' +
'                    <label>📦 GitHub 原始链接</label>\n' +
'                    <div class="url-input-wrapper">\n' +
'                        <select id="protocol" class="protocol-select">\n' +
'                            <option value="https://">https://</option>\n' +
'                            <option value="http://">http://</option>\n' +
'                        </select>\n' +
'                        <input type="text" id="githubUrl" class="url-input" placeholder="github.com/用户名/仓库名.git 或 raw.githubusercontent.com/用户名/仓库名/分支/文件路径">\n' +
'                    </div>\n' +
'                </div>\n' +
'                <div class="button-group">\n' +
'                    <button class="btn btn-primary" onclick="convertAndDownload()">⚡ 转换并下载</button>\n' +
'                    <button class="btn btn-secondary" onclick="clearInput()">🗑️ 清空</button>\n' +
'                </div>\n' +
'                <div id="status" class="status"></div>\n' +
'                <div class="preview" id="preview">\n' +
'                    <div class="preview-title">🔗 加速链接</div>\n' +
'                    <div class="preview-url" id="previewUrl"></div>\n' +
'                    <a href="#" id="downloadLink" class="download-btn" target="_blank">📥 立即下载</a>\n' +
'                </div>\n' +
'                <div class="examples">\n' +
'                    <div class="preview-title">📋 示例（点击自动填充）</div>\n' +
'                    <div class="example-item" onclick="fillExample(\'github.com/1Panel-dev/1Panel.git\')">\n' +
'                        <div class="example-url">github.com/1Panel-dev/1Panel.git</div>\n' +
'                        <div class="example-desc">克隆仓库 - 在终端执行 git clone</div>\n' +
'                    </div>\n' +
'                    <div class="example-item" onclick="fillExample(\'raw.githubusercontent.com/1Panel-dev/1Panel/main/README.md\')">\n' +
'                        <div class="example-url">raw.githubusercontent.com/1Panel-dev/1Panel/main/README.md</div>\n' +
'                        <div class="example-desc">下载 Raw 文件</div>\n' +
'                    </div>\n' +
'                    <div class="example-item" onclick="fillExample(\'github.com/1Panel-dev/1Panel/archive/refs/heads/main.zip\')">\n' +
'                        <div class="example-url">github.com/1Panel-dev/1Panel/archive/refs/heads/main.zip</div>\n' +
'                        <div class="example-desc">下载源码压缩包</div>\n' +
'                    </div>\n' +
'                    <div class="example-item" onclick="fillExample(\'github.com/torvalds/linux/releases/latest\')">\n' +
'                        <div class="example-url">github.com/torvalds/linux/releases/latest</div>\n' +
'                        <div class="example-desc">最新 Release 页面</div>\n' +
'                    </div>\n' +
'                </div>\n' +
'            </div>\n' +
'        </div>\n' +
'        <div class="footer">\n' +
'            💡 提示：直接粘贴完整的 GitHub 链接（包含或不含 https:// 均可）<br>\n' +
'            🔧 支持 git clone、Raw 文件、Release 下载、源码压缩包等\n' +
'        </div>\n' +
'    </div>\n' +
'    <script>\n' +
'        var PROXY_DOMAIN = "' + PROXY_BASE + '";\n' +
'        var githubUrlInput = document.getElementById("githubUrl");\n' +
'        var protocolSelect = document.getElementById("protocol");\n' +
'        var statusDiv = document.getElementById("status");\n' +
'        var previewDiv = document.getElementById("preview");\n' +
'        var previewUrlSpan = document.getElementById("previewUrl");\n' +
'        var downloadLink = document.getElementById("downloadLink");\n' +
'        previewDiv.style.display = "none";\n' +
'        githubUrlInput.addEventListener("input", function() {\n' +
'            var rawUrl = this.value.trim();\n' +
'            if (rawUrl) {\n' +
'                var convertedUrl = convertToProxyUrl(rawUrl);\n' +
'                if (convertedUrl) {\n' +
'                    showPreview(convertedUrl);\n' +
'                    hideStatus();\n' +
'                } else {\n' +
'                    previewDiv.style.display = "none";\n' +
'                }\n' +
'            } else {\n' +
'                previewDiv.style.display = "none";\n' +
'            }\n' +
'        });\n' +
'        function convertToProxyUrl(input) {\n' +
'            if (!input) return null;\n' +
'            var url = input.trim();\n' +
'            url = url.replace(/^https?:\\/\\//, "");\n' +
'            var proxyHost = PROXY_DOMAIN.replace(/^https?:\\/\\//, "");\n' +
'            if (url.startsWith(proxyHost)) {\n' +
'                url = url.replace(proxyHost, "");\n' +
'                url = url.replace(/^\\//, "");\n' +
'            }\n' +
'            var validDomains = ["github.com/", "raw.githubusercontent.com/", "gist.github.com/", "codeload.github.com/"];\n' +
'            var isValid = false;\n' +
'            for (var i = 0; i < validDomains.length; i++) {\n' +
'                if (url.startsWith(validDomains[i])) {\n' +
'                    isValid = true;\n' +
'                    break;\n' +
'                }\n' +
'            }\n' +
'            if (!isValid) {\n' +
'                showStatus("error", "❌ 请输入有效的 GitHub 链接（github.com、raw.githubusercontent.com 等）");\n' +
'                return null;\n' +
'            }\n' +
'            return PROXY_DOMAIN + "/" + url;\n' +
'        }\n' +
'        function convertAndDownload() {\n' +
'            var rawUrl = githubUrlInput.value.trim();\n' +
'            if (!rawUrl) {\n' +
'                showStatus("error", "⚠️ 请输入 GitHub 链接");\n' +
'                return;\n' +
'            }\n' +
'            var proxyUrl = convertToProxyUrl(rawUrl);\n' +
'            if (proxyUrl) {\n' +
'                if (rawUrl.endsWith(".git")) {\n' +
'                    showStatus("success", "✅ 这是一个 Git 仓库，请在终端使用以下命令克隆：<br><code style=\"background:white;padding:4px 8px;border-radius:4px;display:inline-block;margin-top:8px;\">git clone " + proxyUrl + "</code>");\n' +
'                    showPreview(proxyUrl);\n' +
'                } else {\n' +
'                    showStatus("success", "✅ 链接已转换，正在跳转下载...");\n' +
'                    showPreview(proxyUrl);\n' +
'                    setTimeout(function() {\n' +
'                        window.open(proxyUrl, "_blank");\n' +
'                    }, 500);\n' +
'                }\n' +
'            }\n' +
'        }\n' +
'        function showPreview(url) {\n' +
'            previewUrlSpan.textContent = url;\n' +
'            downloadLink.href = url;\n' +
'            previewDiv.style.display = "block";\n' +
'        }\n' +
'        function showStatus(type, message) {\n' +
'            statusDiv.className = "status " + type;\n' +
'            statusDiv.innerHTML = message;\n' +
'            statusDiv.style.display = "block";\n' +
'            if (type === "success") {\n' +
'                setTimeout(function() {\n' +
'                    if (statusDiv.className === "status success") {\n' +
'                        statusDiv.style.display = "none";\n' +
'                    }\n' +
'                }, 8000);\n' +
'            }\n' +
'        }\n' +
'        function hideStatus() {\n' +
'            statusDiv.style.display = "none";\n' +
'        }\n' +
'        function clearInput() {\n' +
'            githubUrlInput.value = "";\n' +
'            previewDiv.style.display = "none";\n' +
'            hideStatus();\n' +
'            githubUrlInput.focus();\n' +
'        }\n' +
'        function fillExample(url) {\n' +
'            githubUrlInput.value = url;\n' +
'            var convertedUrl = convertToProxyUrl(url);\n' +
'            if (convertedUrl) {\n' +
'                showPreview(convertedUrl);\n' +
'                hideStatus();\n' +
'            }\n' +
'            githubUrlInput.focus();\n' +
'        }\n' +
'        githubUrlInput.addEventListener("paste", function() {\n' +
'            setTimeout(function() {\n' +
'                var rawUrl = githubUrlInput.value.trim();\n' +
'                if (rawUrl) {\n' +
'                    var convertedUrl = convertToProxyUrl(rawUrl);\n' +
'                    if (convertedUrl) {\n' +
'                        showPreview(convertedUrl);\n' +
'                        hideStatus();\n' +
'                    }\n' +
'                }\n' +
'            }, 10);\n' +
'        });\n' +
'    </script>\n' +
'</body>\n' +
'</html>';
}

// ============================================
// 核心代理函数
// ============================================
async function handleProxyRequest(request, targetPath) {
  const url = new URL(request.url);
  let targetUrl = targetPath;
  
  // 清理 URL
  targetUrl = targetUrl.replace(/^https?:\/\//, '');
  
  // 移除可能的代理域名前缀
  const proxyHost = PROXY_BASE.replace(/^https?:\/\//, '');
  if (targetUrl.startsWith(proxyHost)) {
    targetUrl = targetUrl.replace(proxyHost, '');
    targetUrl = targetUrl.replace(/^\//, '');
  }
  
  // 验证域名
  let isValid = false;
  for (let i = 0; i < GITHUB_DOMAINS.length; i++) {
    if (targetUrl.startsWith(GITHUB_DOMAINS[i])) {
      isValid = true;
      break;
    }
  }
  
  if (!isValid) {
    return new Response('无效的请求：' + targetUrl + '\n\n只允许代理以下域名：\n' + GITHUB_DOMAINS.join('\n'), {
      status: 403,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
  
  // 保留查询参数
  const queryString = url.search;
  const actualUrl = 'https://' + targetUrl + queryString;
  
  // 构建请求头
  const headers = new Headers(request.headers);
  headers.set('Host', new URL(actualUrl).hostname);
  headers.set('User-Agent', 'EdgeOne-GitHub-Proxy/2.0');
  headers.set('Git-Protocol', 'version=2');
  
  try {
    const response = await fetch(actualUrl, {
      method: request.method,
      headers: headers,
      body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined
    });
    
    const responseHeaders = new Headers(response.headers);
    responseHeaders.set('Access-Control-Allow-Origin', '*');
    responseHeaders.set('Access-Control-Allow-Methods', 'GET, POST, HEAD');
    
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders
    });
    
  } catch (error) {
    return new Response('代理错误: ' + error.message, { 
      status: 502,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

// ============================================
// 主入口
// ============================================
async function handleRequest(event) {
  const request = event.request;
  const url = new URL(request.url);
  const pathname = url.pathname;
  
  // 根路径：返回 HTML 页面
  if (pathname === '/' || pathname === '') {
    return new Response(getHTMLPage(), {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
  
  // 健康检查端点
  if (pathname === '/health') {
    return new Response(JSON.stringify({ status: 'ok', time: new Date().toISOString() }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  // 代理请求：去掉开头的 /
  const targetPath = pathname.substring(1);
  return await handleProxyRequest(request, targetPath);
}

// ============================================
// 事件监听
// ============================================
addEventListener('fetch', function(event) {
  event.respondWith(handleRequest(event));
});
