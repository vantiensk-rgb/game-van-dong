// Danh sách từ. Thêm chủ đề: thêm 1 mục vào CHU_DE, tạo giọng bằng tao-giong-tu.mjs, thêm hình vào hinh/ (xem README).
// Mỗi từ: [tiếng Anh, tiếng Việt hiện và đọc]. Nhóm mở dần theo thứ tự.
const tach = s => s.split('|').map(x => { const i = x.indexOf(' '); return { en: x.slice(0, i), vi: x.slice(i + 1) }; });
export const CHU_DE = [
  { id: 'con-vat', ten: 'Con vật', bia: 'lion', nhom: [
    'cat Con mèo|dog Con chó|pig Con heo|cow Con bò|duck Con vịt',
    'fish Con cá|bird Con chim|frog Con ếch|bee Con ong|ant Con kiến',
    'horse Con ngựa|sheep Con cừu|goat Con dê|mouse Con chuột|chicken Con gà',
    'lion Sư tử|tiger Con hổ|bear Con gấu|monkey Con khỉ|fox Con cáo',
    'rabbit Con thỏ|snake Con rắn|turtle Con rùa|snail Ốc sên|crab Con cua',
    'zebra Ngựa vằn|panda Gấu trúc|koala Gấu koala|camel Lạc đà|wolf Chó sói',
    'shark Cá mập|whale Cá voi|dolphin Cá heo|octopus Bạch tuộc|squid Con mực',
    'elephant Con voi|giraffe Hươu cao cổ|kangaroo Chuột túi|penguin Chim cánh cụt|butterfly Con bướm'
  ].map(tach) },
  { id: 'mau-sac', ten: 'Màu sắc', nhom: [
    'red Màu đỏ|blue Xanh dương|green Xanh lá cây|yellow Màu vàng|pink Màu hồng',
    'orange Màu cam|purple Màu tím|brown Màu nâu|black Màu đen|white Màu trắng|gray Màu xám'
  ].map(tach) },
  { id: 'xe-co', ten: 'Xe cộ' }, { id: 'nghe-nghiep', ten: 'Nghề nghiệp' }, { id: 'co-the', ten: 'Cơ thể' }, { id: 'do-dung', ten: 'Đồ gia đình' }
];
export const MAU_TU = { red: '#f5333f', blue: '#1f7bff', green: '#22b455', yellow: '#ffd21f', pink: '#ff7fb8', orange: '#ff8418', purple: '#8b46e0', brown: '#8a5230', black: '#1d1b24', white: '#ffffff', gray: '#9a9ca6' };
