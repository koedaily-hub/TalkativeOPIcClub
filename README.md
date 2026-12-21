# Talkative OPIc Club — Bản tin tuần

Skill Claude để viết bản tin email OPIc hằng tuần cho người Việt, làm theo cách làm newsletter AI của kênh Nhật Anh AI: người đọc rõ ràng, 6 phần cố định, ngắn gọn, đọc xong trong một ly cà phê.

## Cấu trúc bản tin

| # | Phần | Nội dung |
|---|---|---|
| 1 | Lời chào | Đoạn giới thiệu cố định, giữ nguyên từng chữ |
| 2 | Tuần này có gì | 1 đoạn tổng quan ngắn |
| 3 | Luyện nói tuần này | 1 câu hỏi OPIc + dàn ý + bài mẫu IH + cách lên AL + ô "Áp dụng cho bạn" |
| 4 | Tin nhanh OPIc | Tối đa 4 tin, mỗi tin 1–2 câu, có nguồn |
| 5 | Mẹo hay tuần này | Mẹo cóp nhặt từ cộng đồng + cách làm ngay + 3 cụm từ ăn điểm |
| 6 | Video mới trên kênh | Nếu có |

## Cài đặt lần đầu (5 phút)

1. Kiểm tra lời chào trong `.claude/skills/opic-newsletter/references/intro.md`.
2. Điền các link còn trống trong `references/sources.md` (YouTube, Facebook của bạn, đơn vị thi tại VN) và các chỗ `[LINK_...]` trong file HTML mẫu.

## Mỗi tuần

Mở Claude Code trong thư mục này và nhắn, ví dụ:

> Viết bản tin số 2, gửi 29/12. Chủ đề: đi cà phê. Tin: [dán link]. Mẹo: [dán đoạn chia sẻ]. Video: [tiêu đề + link].

Claude sẽ trả về tiêu đề email, preview text, nội dung bản tin và danh sách những gì cần bạn kiểm tra lại.

Xem bản mẫu (HTML, mở bằng trình duyệt): `.claude/skills/opic-newsletter/examples/issue-01.html`

Nguồn tin đã nghiên cứu: `.claude/skills/opic-newsletter/references/sources.md` · Nhận diện thương hiệu: `references/brand.md`
