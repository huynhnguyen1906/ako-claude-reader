# Đọc truyện kiểu Claude — bookmarklet cho Cổng Light Novel

Biến trang đọc chương trên **docln.net** (Cổng Light Novel / Hako) thành giao diện đọc gọn gàng theo phong cách Claude:

- Cột giữa là truyện: tên chương hiện như tin nhắn của bạn, nội dung chương như câu trả lời. Font chữ giữ nguyên như trang gốc.
- Sidebar trái: về trang truyện, chương trước/sau, danh sách chương của hồi hiện tại.
- Sidebar phải: **Ghi chú** (chú thích cuối chương, bấm `[1]` trong truyện để nhảy tới) và **Tùy chỉnh** (cỡ chữ, giãn dòng, độ rộng cột, font, sáng/tối, được ghi nhớ).
- Banner, quảng cáo, mục lục gốc, bình luận… đều bị ẩn.
- Chuyển chương **không tải lại trang**, vẫn giữ giao diện; nút Back của trình duyệt vẫn dùng được.
- Ô nhập dưới cùng: gõ số chương + Enter để nhảy, Enter khi ô trống = chương sau.

## Cài đặt

### Cách nhanh — trang cài đặt
Mở [`index.html`](index.html) (tải về rồi mở bằng trình duyệt, hoặc qua GitHub Pages nếu đã bật) và **kéo** nút cam lên thanh dấu trang.

### Cách thủ công
1. Bật thanh dấu trang: `Ctrl + Shift + B` (Mac: `⌘ + Shift + B`).
2. Tạo dấu trang mới, đặt tên tuỳ ý (vd. *Đọc kiểu Claude*).
3. Dán **một** trong hai đoạn mã sau vào ô **URL / Địa chỉ**:

| Bản | File | Khi nào dùng |
|---|---|---|
| **Online** (khuyên dùng) | [`bookmarklet-online.txt`](bookmarklet-online.txt) | Mã ngắn (~550 ký tự). Mỗi lần bấm sẽ tải `reader.min.js` mới nhất từ repo này qua jsDelivr, nên sửa code là mọi người tự có bản mới. |
| **Offline** | [`bookmarklet-offline.txt`](bookmarklet-offline.txt) | Chứa toàn bộ mã (~42.000 ký tự). Dùng khi trang chặn tải script từ nơi khác, hoặc không có mạng tới jsDelivr. |

Bookmarklet phải là **một dòng duy nhất** bắt đầu bằng `javascript:`. Hai file trên đã đúng định dạng này; đừng dán `reader.js` (bản nhiều dòng để đọc) vào dấu trang.

**Điện thoại (Chrome):** tạo dấu trang bất kỳ → sửa → dán mã vào URL. Khi đang ở trang chương, gõ tên dấu trang vào thanh địa chỉ rồi chọn nó trong gợi ý.

## Sử dụng

Mở một trang chương trên docln.net rồi bấm dấu trang.

| Phím | Tác dụng |
|---|---|
| `←` / `→` | Chương trước / sau |
| `[` / `]` | Bật/tắt sidebar trái / phải |
| `Space`, `PageUp/Down`, `Home/End` | Cuộn |
| `Esc` | Thoát (bấm bookmarklet lần nữa cũng thoát) |

## Ghi chú kỹ thuật

- Script không dựa vào tên class của trang: nó tìm khung chứa nhiều đoạn `<p>` nhất làm nội dung (ưu tiên `#chapter-content` nếu có), lấy tiêu đề từ `h2/h4/h6` cạnh đó, và tìm chương trước/sau qua cụm nút điều hướng quanh link “về trang truyện”. Vì vậy nhiều khả năng vẫn chạy trên các tên miền phụ có cùng giao diện (vd. ln.hako.vn, docln.sbs), nhưng hiện mới được chạy thử trên trang giả lập theo cấu trúc của docln.net.
- Giao diện nằm trong Shadow DOM nên CSS của trang không ảnh hưởng.
- Bản online dùng jsDelivr: `https://cdn.jsdelivr.net/gh/huynhnguyen1906/ako-claude-reader@main/reader.min.js`. jsDelivr có cache, nên sau khi push bản mới có thể mất một lúc mới thấy thay đổi. Muốn cập nhật ngay thì mở:
  `https://purge.jsdelivr.net/gh/huynhnguyen1906/ako-claude-reader@main/reader.min.js`
- Nếu trang dùng Content-Security-Policy chặn script ngoài, bản online sẽ báo lỗi → dùng bản offline.

## Phát triển

```bash
npm install
# sửa reader.js
npm run build   # tạo reader.min.js, bookmarklet-online.txt, bookmarklet-offline.txt, index.html
```

Dự án cá nhân, không liên quan tới ban quản trị Cổng Light Novel. Không phải sản phẩm của Anthropic; chỉ mượn phong cách giao diện.
