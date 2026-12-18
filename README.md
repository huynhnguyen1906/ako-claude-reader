# Đọc LN mà như đang chat với Claude

> *không ai hỏi nhưng tôi vẫn làm*

Ngồi trên công ty mà hết usage Claude? Dự án chạy vượt tiến độ, không còn việc gì làm mà chưa hết ca?

Ở đây tôi cung cấp cho anh em một cái **bookmarklet**: bấm một phát là trang đọc light novel trên **docln.net** (Cổng Light Novel) biến thành giao diện **y chang Claude**. Truyện nằm giữa như câu trả lời của AI, hai bên có sidebar. Nhìn từ xa thì ai cũng tưởng bạn đang nghiên cứu cái gì đó nghiêm túc lắm.

*(miễn là đồng nghiệp không nhìn chằm chằm vào màn hình của bạn)* thì chắc chắn bạn sẽ không bị lộ là đang đọc LN.

![Preview](preview.png)

<sub>Ảnh chụp trên trang thử với nội dung bịa. Có cả [bản tối](preview-dark.png) cho ai thích ngồi góc tối.</sub>

---

## Cài đặt (30 giây, thề)

### 👉 Vào trang cài đặt: **https://huynhnguyen1906.github.io/ako-claude-reader/**

Kéo cái nút cam **Claude** thả lên thanh dấu trang là xong. Chưa thấy thanh dấu trang thì bấm `Ctrl + Shift + B` (Mac: `⌘ + Shift + B`).

Sau đó mở một chương trên docln.net → bấm dấu trang → bắt đầu “làm việc”.

### Không kéo được / dùng điện thoại? Dán tay

Chép nguyên dòng này (cũng có trong [`bookmarklet-online.txt`](bookmarklet-online.txt)):

```
javascript:(()%3D%3E%7Bvar%20h%3Ddocument.getElementById('hcr-reader-host')%3Bif(h%26%26h.__exit)return%20h.__exit()%3Bvar%20u%3D%5B'https%3A%2F%2Fhuynhnguyen1906.github.io%2Fako-claude-reader%2Freader.min.js%3Fv%3D'%2BDate.now()%2C'https%3A%2F%2Fcdn.jsdelivr.net%2Fgh%2Fhuynhnguyen1906%2Fako-claude-reader%40main%2Freader.min.js'%5D%2Ci%3D0%3B(function%20l()%7Bvar%20s%3Ddocument.createElement('script')%3Bs.src%3Du%5Bi%5D%3Bs.onerror%3Dfunction()%7Bs.remove()%3B%2B%2Bi%3Cu.length%3Fl()%3Aalert('Kh%C3%B4ng%20t%E1%BA%A3i%20%C4%91%C6%B0%E1%BB%A3c%20script%20(trang%20ch%E1%BA%B7n%20script%20ngo%C3%A0i%3F).%20D%C3%B9ng%20b%E1%BA%A3n%20offline%20trong%20README%20nha.')%7D%3Bdocument.body.appendChild(s)%7D)()%7D)()
```

1. Đánh dấu trang bất kỳ.
2. Vào *Dấu trang* → sửa cái vừa tạo → đổi tên thành `Claude` (cho nó uy tín) → xoá ô **URL** rồi dán mã vào → Lưu.
3. Ở trang chương: bấm dấu trang. Trên điện thoại thì gõ `Claude` vào thanh địa chỉ rồi chọn đúng cái dấu trang hiện ra trong gợi ý.

### Nó hoạt động kiểu gì

Mã trong dấu trang siêu ngắn, nhiệm vụ duy nhất là tải file đã build [`reader.min.js`](reader.min.js) từ GitHub Pages:

```
https://huynhnguyen1906.github.io/ako-claude-reader/reader.min.js
```

GitHub Pages tạch thì nó tự chuyển qua jsDelivr (`cdn.jsdelivr.net/gh/huynhnguyen1906/ako-claude-reader@main/reader.min.js`). Có bản mới là anh em tự có, khỏi cài lại.

Bản dễ đọc của đoạn mã trên (để hiểu thôi, **đừng dán bản này**, bookmarklet phải là 1 dòng):

```js
(() => {
  var h = document.getElementById('hcr-reader-host');
  if (h && h.__exit) return h.__exit();                 // đang bật thì bấm lần nữa để tắt
  var u = [
    'https://huynhnguyen1906.github.io/ako-claude-reader/reader.min.js?v=' + Date.now(),  // GitHub Pages
    'https://cdn.jsdelivr.net/gh/huynhnguyen1906/ako-claude-reader@main/reader.min.js'   // dự phòng
  ], i = 0;
  (function load() {
    var s = document.createElement('script');
    s.src = u[i];
    s.onerror = function () { s.remove(); ++i < u.length ? load() : alert('Không tải được script...'); };
    document.body.appendChild(s);
  })();
})()
```

> Sao không trỏ thẳng vào link Raw của GitHub? Vì `raw.githubusercontent.com` trả file dạng `text/plain` kèm `nosniff`, trình duyệt không cho chạy như JavaScript. GitHub Pages thì trả đúng kiểu nên chạy ngon.

<details>
<summary><b>Bấm mà nó báo “Không tải được script”? Dùng bản offline</b></summary>

Một số trang chặn tải script từ chỗ khác. Bản offline nhét nguyên chương trình vào dấu trang luôn (~42.000 ký tự), không cần tải gì.

Mở [`bookmarklet-offline.txt`](bookmarklet-offline.txt) → bấm **Raw** hoặc nút *Copy raw file* → dán vào ô URL của dấu trang y như trên. Hoặc lấy ở mục “bản offline” trên [trang cài đặt](https://huynhnguyen1906.github.io/ako-claude-reader/).

Nhược điểm: có bản mới thì phải dán lại.
</details>

---

## Có gì chơi

| | |
|---|---|
| `←` / `→` | Chương trước / sau, không load lại trang, giao diện vẫn giữ nguyên |
| Ô chat dưới cùng | Gõ số chương + Enter để nhảy; để trống + Enter = chương sau |
| `[` / `]` | Bật/tắt sidebar trái (mục lục) / phải (ghi chú, tuỳ chỉnh) |
| `[1]` trong truyện | Bấm để xem ghi chú của người dịch ở sidebar phải |
| Tuỳ chỉnh | Cỡ chữ, giãn dòng, độ rộng cột, font, sáng/tối (sếp đi ngang thì chỉnh tối cho đỡ chói 🌚) |
| `Esc` | Thoát khẩn cấp (bấm bookmarklet lần nữa cũng thoát) |

Banner, quảng cáo, mục lục gốc, bình luận… ẩn hết. Font chữ giữ nguyên như trang gốc.

## Có an toàn không?

Code mở toang ở đây. *(về tính năng script và độ an toàn thì anh em tự quăng file [`reader.js`](reader.js) cho con AI đọc là biết nó an toàn hay không)*

Tóm tắt cho người lười: script chỉ đọc nội dung chương trên trang bạn đang mở, tải chương kế từ chính trang đó, lưu cài đặt cỡ chữ/theme trong trình duyệt (`localStorage`). Không đăng nhập gì, không gửi dữ liệu của bạn đi đâu; request ra ngoài duy nhất là lúc tải chính file script từ GitHub Pages/jsDelivr.

## Ghi chú kỹ thuật (cho ai tò mò)

- Không dựa vào tên class của trang: tìm khung có nhiều `<p>` nhất làm nội dung (ưu tiên `#chapter-content`), lấy tiêu đề từ `h2/h4/h6` cạnh đó, tìm chương trước/sau qua cụm nút quanh link “về trang truyện”. Nên nhiều khả năng chạy được trên các tên miền khác cùng giao diện (ln.hako.vn, docln.sbs…), nhưng **mới thử trên trang giả lập theo cấu trúc docln.net**. Trang thật đổi giao diện mà hỏng thì báo ở [Issues](https://github.com/huynhnguyen1906/ako-claude-reader/issues) nha.
- Giao diện nằm trong Shadow DOM nên CSS của trang không đụng vào được.

## Tự build

```bash
npm install
# sửa reader.js
npm run build   # ra reader.min.js, bookmarklet-online.txt, bookmarklet-offline.txt, index.html, README.md
git commit -am "..." && git push   # GitHub Pages tự cập nhật
```

README này được sinh từ `scripts/README.template.md` — sửa ở đó chứ đừng sửa thẳng file này.

---

<sub>Dự án trốn việc cá nhân, không liên quan ban quản trị Cổng Light Novel, cũng không phải sản phẩm của Anthropic, chỉ mượn style giao diện cho nó ngầu.</sub>
