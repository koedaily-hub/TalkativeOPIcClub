// Tên tệp âm thanh suy ra từ câu nói, để sửa lời thoại là biết ngay câu nào thiếu giọng.
export const vid = (who, en, att = '') => { let h = 5381; const s = who + '|' + att + '|' + en; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return who + (att ? '-' + att : '') + '-' + h.toString(36); };
