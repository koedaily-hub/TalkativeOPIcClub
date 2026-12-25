# Talkative OPIc Club — Bản tin tuần

Skill Claude để viết bản tin email OPIc hằng tuần cho người Việt, làm theo cách làm newsletter AI của kênh Nhật Anh AI: người đọc rõ ràng, 6 phần cố định, ngắn gọn, đọc xong trong một ly cà phê.

## Mục đích

Xây thương hiệu cá nhân Koe và tạo thu nhập từ app **Emoshadowing** (https://emoshadowing.koedaily.com). Người đọc là người Việt muốn nói tiếng Anh trôi chảy, có cảm xúc, tự tin hơn, gồm cả người luyện thi OPIc. Koe dành khoảng 1 giờ mỗi tuần: Claude viết nháp, Koe duyệt.

## Cấu trúc bản tin

| # | Phần | Nội dung |
|---|---|---|
| 0 | Lời chào + Tuần này có gì | Lời chào cố định và tóm tắt 4 phần |
| 1 | 📘 Hiểu đúng OPIc | 1 thông tin chính thức từ ACTFL (hoặc opic.or.kr) |
| 2 | 🇰🇷 Review đề thực tế ở Hàn | 2–4 điểm từ review mới nhất của thí sinh |
| 3 | 💡 Tips luyện thi | Tip của Koe, cộng tip từ giáo viên YouTube hoặc mạng xã hội |
| 4 | 🔁 Luyện tập → Emoshadowing | 1 cụm từ, 3 hoàn cảnh (OPIc, chỗ làm, thuyết trình), lặp lại và tự đặt câu |
| 5 | Video mới, Gửi cho bạn bè, Kết | Video chỉ khi có |

## Cài đặt lần đầu (5 phút)

1. Kiểm tra lời chào trong `.claude/skills/opic-newsletter/references/intro.md`.
2. Điền các link còn trống trong `references/sources.md` (YouTube, Facebook của bạn, đơn vị thi tại VN) và các chỗ `[LINK_...]` trong file HTML mẫu.

## Mỗi tuần

Mở Claude Code trong thư mục này và nhắn, ví dụ:

> Viết bản tin số 2, gửi 5/1. Cụm từ trong Emoshadowing: "I used to..., but now...". Tip của mình: [vài dòng]. Review: [dán link nếu có].

Claude sẽ trả về tiêu đề email, preview text, nội dung bản tin và danh sách những gì cần bạn kiểm tra lại.

Xem bản mẫu (HTML, mở bằng trình duyệt): `.claude/skills/opic-newsletter/examples/issue-01.html`

Nguồn tin đã nghiên cứu: `.claude/skills/opic-newsletter/references/sources.md` · Nhận diện thương hiệu: `references/brand.md`
