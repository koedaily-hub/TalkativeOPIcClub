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

1. Sửa `.claude/skills/opic-newsletter/references/intro.md` — điền tên và lời chào của bạn.
2. Sửa `.claude/skills/opic-newsletter/references/sources.md` — điền group, blog, kênh YouTube bạn theo dõi.

## Mỗi tuần

Mở Claude Code trong thư mục này và nhắn, ví dụ:

> Viết bản tin số 2, gửi 29/12. Chủ đề: đi cà phê. Tin: [dán link]. Mẹo: [dán đoạn chia sẻ]. Video: [tiêu đề + link].

Claude sẽ trả về tiêu đề email, preview text, nội dung bản tin và danh sách những gì cần bạn kiểm tra lại.

Xem bản mẫu: `.claude/skills/opic-newsletter/examples/sample-issue.md`
