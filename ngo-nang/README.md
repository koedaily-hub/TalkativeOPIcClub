# Ngõ Nắng

Game 3D luyện nói tiếng Anh: nói một câu, trời nắng lại.

- **Chơi trên Windows:** thư mục `choi-tren-windows`, bấm đúp `MO-GAME.bat` (đọc `DOC-TRUOC.txt`).
- **Prompt đầy đủ:** `docs/PROMPT.md`. **Danh sách thu âm cho Koe:** `docs/danh-sach-thu-am.md`.
- **Cụm từ theo topic:** `src/data/topics.js` (thêm topic: chép một khối, rồi gắn mã topic vào một câu hỏi `own` trong `content.js`).
- **Sửa lời thoại, câu mẫu:** `src/data/content.js`.

Cho người lập trình: `npm install`, `npm run dev`, `npm test`, `npm run build` (ra một tệp `dist/index.html`).
Đổi lời thoại hoặc thêm giọng: `node tools/lines.mjs`, `python tools/tts.py <thư mục model Kokoro> 0 1`, `node tools/pack-audio.mjs`, rồi build. Tệp trong `audio/koe/` được ưu tiên hơn giọng máy trong `audio/may/`.
