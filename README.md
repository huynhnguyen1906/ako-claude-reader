# Đọc truyện kiểu Claude — bookmarklet cho Cổng Light Novel

Biến trang đọc chương trên **docln.net** (Cổng Light Novel / Hako) thành giao diện đọc gọn gàng theo phong cách Claude:

- **Cột giữa** là truyện: tên chương hiện như tin nhắn của bạn, nội dung chương như câu trả lời. Font chữ giữ nguyên như trang gốc.
- **Sidebar trái:** về trang truyện, chương trước/sau, danh sách chương của hồi hiện tại.
- **Sidebar phải:** *Ghi chú* (chú thích cuối chương, bấm `[1]` trong truyện để nhảy tới) và *Tùy chỉnh* (cỡ chữ, giãn dòng, độ rộng cột, font, sáng/tối, được ghi nhớ).
- Banner, quảng cáo, mục lục gốc, bình luận… đều bị ẩn.
- Chuyển chương **không tải lại trang**, vẫn giữ giao diện; nút Back của trình duyệt vẫn dùng được.
- Ô nhập dưới cùng: gõ số chương + Enter để nhảy, Enter khi ô trống = chương sau.

---

## Cài đặt

Có 2 cách. Cả hai đều là tạo một **dấu trang (bookmark)** mà ô URL chứa mã `javascript:...` trên **một dòng duy nhất**.

| | Cách 1 — Online (khuyên dùng) | Cách 2 — Offline |
|---|---|---|
| Mã trong dấu trang | Ngắn (~550 ký tự) | Toàn bộ chương trình (~42.000 ký tự) |
| Cập nhật | Tự động: mỗi lần bấm tải bản mới nhất từ repo | Phải dán lại mã khi có bản mới |
| Cần mạng tới jsDelivr | Có | Không |
| Trang chặn script ngoài (CSP) | Không chạy | Vẫn chạy |

### Cách 1 — Online: bookmarklet trỏ vào file đã build trên GitHub

Dấu trang chỉ chứa một đoạn mã nhỏ. Mỗi lần bấm, nó chèn thẻ `<script>` tải file đã build [`reader.min.js`](reader.min.js) của repo này qua jsDelivr:

```
https://cdn.jsdelivr.net/gh/huynhnguyen1906/ako-claude-reader@main/reader.min.js
```

> **Vì sao không trỏ thẳng vào link Raw của GitHub?** `raw.githubusercontent.com` trả file với `Content-Type: text/plain` kèm `X-Content-Type-Options: nosniff`, nên trình duyệt từ chối chạy nó như JavaScript. jsDelivr lấy đúng file đó từ repo nhưng trả về dạng JavaScript.

**Bước 1.** Chép mã dưới đây (cũng có trong [`bookmarklet-online.txt`](bookmarklet-online.txt)):

```
javascript:(()%3D%3E%7Bvar%20h%3Ddocument.getElementById('hcr-reader-host')%3Bif(h%26%26h.__exit)return%20h.__exit()%3Bvar%20s%3Ddocument.createElement('script')%3Bs.src%3D'https%3A%2F%2Fcdn.jsdelivr.net%2Fgh%2Fhuynhnguyen1906%2Fako-claude-reader%40main%2Freader.min.js'%3Bs.onerror%3Dfunction()%7Balert('Kh%C3%B4ng%20t%E1%BA%A3i%20%C4%91%C6%B0%E1%BB%A3c%20script%20online%20(trang%20c%C3%B3%20th%E1%BB%83%20ch%E1%BA%B7n%20script%20ngo%C3%A0i).%20H%C3%A3y%20d%C3%B9ng%20b%E1%BA%A3n%20offline%20trong%20README.')%7D%3Bdocument.body.appendChild(s)%7D)()
```

**Bước 2.** Tạo dấu trang:

- **Máy tính (Chrome / Edge / Firefox):** bật thanh dấu trang bằng `Ctrl + Shift + B` (Mac: `⌘ + Shift + B`) → chuột phải lên thanh → *Thêm trang* / *Add page* → đặt tên (vd. `Đọc kiểu Claude`) → dán mã vào ô **URL** → Lưu.
- **Điện thoại (Chrome):** đánh dấu trang bất kỳ → vào *Dấu trang* → sửa dấu trang vừa tạo → đổi tên và dán mã vào ô **URL** → Lưu.

**Bước 3.** Mở một chương trên docln.net rồi bấm dấu trang. Trên điện thoại: gõ tên dấu trang vào thanh địa chỉ và chọn nó trong gợi ý.

Mã trên viết lại cho dễ đọc (chỉ để hiểu, **không dán bản này**):

```js
(() => {
  var h = document.getElementById('hcr-reader-host');
  if (h && h.__exit) return h.__exit();          // đang bật thì bấm lần nữa để tắt
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/gh/huynhnguyen1906/ako-claude-reader@main/reader.min.js';
  s.onerror = function () { alert('Không tải được script online ... Hãy dùng bản offline trong README.'); };
  document.body.appendChild(s);
})()
```

**Về cập nhật:** jsDelivr có cache, nên sau khi push bản mới có thể mất một lúc mới thấy thay đổi. Muốn cập nhật ngay thì mở link xoá cache:
`https://purge.jsdelivr.net/gh/huynhnguyen1906/ako-claude-reader@main/reader.min.js`

### Cách 2 — Offline: dán toàn bộ mã vào dấu trang

Dùng khi Cách 1 báo *“Không tải được script online”*: trang chặn tải script từ nơi khác, hoặc mạng không vào được jsDelivr.

**Bước 1.** Mở [`bookmarklet-offline.txt`](bookmarklet-offline.txt) → bấm nút **Raw** (hoặc nút *Copy raw file*) → chép **toàn bộ** nội dung. Đó là một dòng rất dài bắt đầu bằng `javascript:`.

**Bước 2.** Tạo dấu trang giống Bước 2 của Cách 1, dán mã vừa chép vào ô **URL**.

**Bước 3.** Mở một chương rồi bấm dấu trang.

Lưu ý: đừng dán [`reader.js`](reader.js) vào dấu trang. Đó là bản nhiều dòng để đọc và sửa; trình duyệt xoá dấu xuống dòng trong URL nên mã sẽ hỏng.

### Cách nhanh hơn trên máy tính: trang cài đặt

Tải [`index.html`](index.html) về rồi mở bằng trình duyệt. Trang có sẵn 2 nút (online / offline), chỉ cần **kéo** nút lên thanh dấu trang, khỏi dán mã.

---

## Sử dụng

| Phím | Tác dụng |
|---|---|
| `←` / `→` | Chương trước / sau |
| `[` / `]` | Bật/tắt sidebar trái / phải |
| `Space`, `PageUp/Down`, `Home/End` | Cuộn |
| `Esc` | Thoát (bấm bookmarklet lần nữa cũng thoát) |

## Ghi chú kỹ thuật

- Script không dựa vào tên class của trang: nó tìm khung chứa nhiều đoạn `<p>` nhất làm nội dung (ưu tiên `#chapter-content` nếu có), lấy tiêu đề từ `h2/h4/h6` cạnh đó, và tìm chương trước/sau qua cụm nút điều hướng quanh link “về trang truyện”. Vì vậy nhiều khả năng vẫn chạy trên các tên miền khác có cùng giao diện (vd. ln.hako.vn, docln.sbs), nhưng hiện mới được chạy thử trên trang giả lập theo cấu trúc của docln.net.
- Giao diện nằm trong Shadow DOM nên CSS của trang không ảnh hưởng.
- Cài đặt (cỡ chữ, theme…) lưu trong `localStorage` của từng tên miền.

## Phát triển

```bash
npm install
# sửa reader.js
npm run build   # tạo reader.min.js, bookmarklet-online.txt, bookmarklet-offline.txt, index.html
git commit -am "..." && git push
```

Sau khi push, người dùng Cách 1 tự nhận bản mới (sau khi cache jsDelivr hết hạn hoặc được xoá); người dùng Cách 2 cần dán lại `bookmarklet-offline.txt`.

Dự án cá nhân, không liên quan tới ban quản trị Cổng Light Novel. Không phải sản phẩm của Anthropic; chỉ mượn phong cách giao diện.
