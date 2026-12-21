---
name: opic-newsletter
description: Viết bản tin email hằng tuần "Talkative OPIc Club" bằng tiếng Việt cho người Việt đang luyện thi OPIc (tiếng Anh) để xin việc hoặc thăng chức ở công ty Hàn Quốc. Dùng skill này khi người dùng muốn viết, soạn, lên bản nháp hoặc chỉnh sửa newsletter/bản tin/email tuần về OPIc, kể cả khi họ chỉ nói "viết bản tin tuần này", "làm newsletter OPIc", "soạn số mới" hay đưa vài ghi chú/mẹo/link video và bảo biến thành bản tin.
---

# Bản tin tuần Talkative OPIc Club

Skill này viết một số bản tin email hằng tuần về OPIc. Cấu trúc 6 phần cố định, giọng văn thân thiện, đọc xong trong một ly cà phê.

## Người đọc

Người Việt đi làm, sinh viên năm cuối, nhân viên/ứng viên các công ty Hàn (Samsung, LG, Hyundai, Lotte, CJ, Shinhan...) cần OPIc để xin việc, lên chức hoặc đi công tác. Đa số:

- Trình độ tiếng Anh khoảng sơ trung cấp, mục tiêu thường là **IM2 → IH → AL**.
- Bận, đọc trên **điện thoại**, lúc uống cà phê sáng hoặc giờ nghỉ trưa.
- Sợ nói, hay "đứng hình", học thuộc bài mẫu nhưng nói ra bị máy móc.

Vì vậy: tôn trọng thời gian của họ. Không dài dòng, súc tích, chỉ viết đúng những điểm giúp họ **nói tốt hơn trong bài thi tuần này**.

## Trước khi viết: thu thập đầu vào

Hỏi (hoặc lấy từ tin nhắn của người dùng) những thứ sau. Thứ gì không có thì bỏ qua phần tương ứng, **không tự bịa**:

1. **Số bản tin / ngày gửi** (vd: Số 12 – 22/12/2026).
2. **Chủ đề luyện nói tuần này** — nếu người dùng không chọn, đề xuất 1 chủ đề hay ra (xem `references/opic-topics.md`) và nói rõ là mình đề xuất.
3. **Tin tức OPIc** người dùng gom được (link, ảnh chụp, ghi chú).
4. **Mẹo/chia sẻ hay** người dùng cóp nhặt trên mạng (Facebook group, Naver blog, YouTube, Reddit, TikTok...), kèm tên người chia sẻ nếu có.
5. **Video mới trên kênh** trong tuần (tiêu đề + link), nếu có.

Nếu có công cụ tìm kiếm web, có thể tự tìm thêm tin, nhưng chỉ dùng nguồn trong `references/sources.md` và ghi rõ nguồn + ngày cho từng tin.

## Cấu trúc bản tin (đúng thứ tự)

Dùng khung chữ trong `references/template.md` và khung HTML trong `examples/issue-01.html`. Tóm tắt:

1. **Lời chào** — chép **nguyên văn từng chữ** đoạn trong `references/intro.md`. Không sửa, không "cải thiện".
2. **Tuần này có gì** — 1 đoạn ngắn (2–3 câu): điểm nổi bật nhất tuần, rồi nhắc tên các phần còn lại.
3. **Luyện nói tuần này** — *phần chính*, chỉ 1 câu hỏi OPIc:
   - Câu hỏi bằng tiếng Anh, đúng kiểu OPIc (mô tả / thói quen / kinh nghiệm quá khứ / so sánh / roleplay).
   - **Dàn ý 3 bước** bằng tiếng Việt (vd: Mở – Chi tiết – Cảm xúc/Kết).
   - **Bài mẫu mức IH** (khoảng 120–160 từ, tự nhiên, có filler như "Well, let me think...", có cảm xúc, không quá "văn viết").
   - **Nâng lên AL**: 2–3 điểm cụ thể (thêm câu chuyện quá khứ, so sánh trước/nay, đa dạng thì...).
   - Ô **"Áp dụng cho bạn"**: 1–2 câu chỉ cách biến bài mẫu thành câu chuyện của chính người đọc, để không bị chấm là học thuộc.
4. **Tin nhanh OPIc** — tối đa **4 tin**, mỗi tin 1–2 câu, có nguồn. Không có tin đã kiểm chứng thì ghi một câu "Tuần này không có thay đổi đáng chú ý" hoặc bỏ phần này.
5. **Mẹo hay tuần này** — 1 mẹo cóp nhặt được, ghi người chia sẻ/nguồn, kèm **cách áp dụng ngay** cho người mới. Có thể thêm **3 cụm từ "ăn điểm"** (cụm tiếng Anh – nghĩa – 1 câu ví dụ).
6. **Video mới trên kênh** (nếu có) — tiêu đề, 1 câu vì sao nên xem, link. Không có thì bỏ hẳn phần này.

Sau 6 phần, theo bố cục bản tin tham khảo, thêm:

7. **Thẻ CTA xanh**: mời tham gia buổi sinh hoạt CLB sáng thứ 7 (Zoom, 6h30–7h15) hoặc coaching 1-1. Chỉ dùng thông tin người dùng xác nhận; không tự ghi giá.
8. **Gửi cho một người bạn**: 2 nút "Gửi qua email" và "Chia sẻ lên Facebook".
9. **Kết**: lời kêu gọi reply (vd: "Trả lời email này bằng 1 câu tiếng Anh..."), ký tên **Koe**, kèm 1 dòng P.S.

## Giọng văn

Xem chi tiết ở `references/style-guide.md`. Điểm chính:

- Xưng **"mình" – "bạn"**. Thân thiện như anh/chị đi trước chia sẻ kinh nghiệm, không giảng bài.
- Câu ngắn. Đoạn tối đa 3 câu. Dùng gạch đầu dòng cho dễ đọc trên điện thoại.
- Tiếng Việt cho giải thích; tiếng Anh chỉ cho câu hỏi, bài mẫu, cụm từ.
- Thuật ngữ (Background Survey, Self-Assessment, Combo, Roleplay, IM/IH/AL) để nguyên tiếng Anh, giải thích ngắn lần đầu xuất hiện nếu cần.
- Tổng độ dài: **khoảng 600–900 chữ** (không tính bài mẫu tiếng Anh). Dài hơn thì cắt.

## Quy tắc chính xác (quan trọng)

- **Không bịa tin**, ngày thi, lệ phí, chính sách công ty, thống kê. Không chắc thì không viết.
- Mỗi tin nhanh phải có nguồn và ngày. Tin từ cộng đồng ghi rõ "theo chia sẻ của..." chứ không viết như sự thật chính thức.
- Không hứa hẹn kiểu "đảm bảo đạt AL", "mẹo bí mật qua mặt máy chấm".
- Thông tin có thể đã cũ (lệ phí, lịch thi, quy định thi lại) → nhắc người đọc kiểm tra lại trên trang chính thức.

## Đầu ra

1. **Tiêu đề email**: dưới 50 ký tự, gợi tò mò, kèm số bản tin (vd: `#12 | Nói về "nhà bạn" sao cho lên IH`). Đưa thêm 2 phương án tiêu đề khác.
2. **Preview text** (dòng xem trước): 1 câu dưới 90 ký tự.
3. **Nội dung bản tin** bằng Markdown theo `references/template.md`.
4. Cuối cùng, ngoài bản tin, liệt kê ngắn cho người dùng: phần nào bị bỏ vì thiếu đầu vào, và tin nào cần họ tự kiểm tra lại.

5. **Bản HTML sẵn để gửi**: copy `examples/issue-01.html`, giữ nguyên toàn bộ style và màu thương hiệu (xem `references/brand.md`), chỉ thay chữ trong từng khối. Khối nào không có nội dung thì xoá cả khối. Lưu thành `newsletter/issue-XX.html` trong repo. Mỗi đoạn tô sáng tối đa 1 câu bằng nền `#C0DA9C`. Các chỗ `[LINK_...]` chưa có thì để nguyên và báo người dùng.

Xem bản tin mẫu đầy đủ ở `examples/issue-01.html`.
