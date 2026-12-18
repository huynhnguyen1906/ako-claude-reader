// Nén reader.js -> reader.min.js, rồi tạo 2 bookmarklet (online + offline) và trang cài đặt index.html
const fs = require('fs'), path = require('path');
const { minify } = require('terser');
const ROOT = path.join(__dirname, '..');
const OWNER = 'huynhnguyen1906', REPO = 'ako-claude-reader', BRANCH = 'main';
const CDN = `https://cdn.jsdelivr.net/gh/${OWNER}/${REPO}@${BRANCH}/reader.min.js`;
(async () => {
  const src = fs.readFileSync(path.join(ROOT, 'reader.js'), 'utf8');
  const { code } = await minify(src, { compress: { passes: 2 }, mangle: true, format: { comments: false } });
  fs.writeFileSync(path.join(ROOT, 'reader.min.js'), code.trim() + '\n');
  const offline = 'javascript:' + encodeURIComponent(code.trim());
  const loaderSrc = `(()=>{var h=document.getElementById('hcr-reader-host');if(h&&h.__exit)return h.__exit();var s=document.createElement('script');s.src='${CDN}';s.onerror=function(){alert('Không tải được script online (trang có thể chặn script ngoài). Hãy dùng bản offline trong README.')};document.body.appendChild(s)})()`;
  const online = 'javascript:' + encodeURIComponent(loaderSrc);
  fs.writeFileSync(path.join(ROOT, 'bookmarklet-online.txt'), online + '\n');
  fs.writeFileSync(path.join(ROOT, 'bookmarklet-offline.txt'), offline + '\n');
  const tpl = fs.readFileSync(path.join(ROOT, 'scripts', 'index.template.html'), 'utf8');
  const e = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  fs.writeFileSync(path.join(ROOT, 'index.html'), tpl.replace(/__ONLINE__/g, e(online)).replace(/__OFFLINE__/g, e(offline)));
  console.log('online:', online.length, 'ký tự | offline:', offline.length, 'ký tự');
})();
