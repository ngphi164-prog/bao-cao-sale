/* Tồn kho ba nơi: đọc file kiểm kê mỗi sáng của kho giao hàng và bảng xuất nhập tồn của các kho lạnh, gộp theo mã hàng
   rồi tính mỗi ngày bán được bao nhiêu. Chạy trong app và bằng node, không chứa dữ liệu công ty, tên kho nằm trong cấu hình riêng.

   Kho lạnh xuất sang kho giao hàng là chuyển kho, chưa phải bán. Bán = kho giao hàng xuất + phần kho lạnh xuất mà không thấy vào kho giao hàng.
   Kho kiểm lúc 8 giờ sáng: tồn là số lúc đó, nhập và xuất tính từ 8 giờ sáng hôm trước. */
(function (g) {
'use strict';
const T = typeof module !== 'undefined' && module.exports ? require('./tinhso.js') : g.TinhSo;
const { sach, so, iso, ngayCua, luiNgay, cachNgay, tron } = T;
const KHO = [], LANH = [], CHINH = ['Nho mẫu đơn', 'Dâu tây', 'Lê', 'Hồng giòn', 'Nấm', 'Việt quất']; let GIAO = '', HANLANH = 0;
/* Tên kho lấy từ cfg/kho: { chinh: tên kho giao hàng, lanh: [tên các kho lạnh], hanLanh: số ngày để tối đa ở kho lạnh }. */
function dungKho(c) { GIAO = c?.chinh || 'chính'; HANLANH = +c?.hanLanh || 0; LANH.splice(0, 9, ...(c?.lanh?.length ? c.lanh : ['lạnh 1', 'lạnh 2'])); KHO.splice(0, 9, GIAO, ...LANH); }
dungKho();
const khong = () => Object.fromEntries(KHO.map(k => [k, 0]));
const ngan = n => +n.slice(8) + '.' + +n.slice(5, 7), f0 = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });

/* ---------- 1. Tên hàng: kho giao hàng ghi tiếng Anh, kho lạnh ghi tiếng Việt ---------- */
const BOQUA = /hàng mẫu|khay mẫu|lê mẫu|mẫu thực phẩm|sample|cost\s*\(/i;
const LOAI = [[/shine\s*muscat|mẫu đơn/i, 'Nho mẫu đơn'], [/strawberr|^dâu/i, 'Dâu tây'], [/persimmon|hồng giòn/i, 'Hồng giòn'], [/mushroom|shimeji|enoki|shiitake|^nấm/i, 'Nấm'],
  [/blueberr|việt quất/i, 'Việt quất'], [/cherry/i, 'Cherry'], [/pear|^lê(?!\p{L})/iu, 'Lê'], [/bưởi|grape\s*fruit|mandarin|kumquat|orange|lemon|^(?:cam|quýt|chanh)(?!\p{L})/iu, 'Cam quýt chanh'],
  [/nước ép|soup|rice|gạo|kim chi|kiwi|đào/i, 'Khác'], [/apple|^táo/i, 'Táo'], [/grape|^nho/i, 'Nho khác'], [/gin[sg]+eng|sâm/i, 'Sâm']];
const NAM = [[/golden|kim châm vàng/i, 'Nấm kim châm vàng', 5.1], [/enoki|kim châm/i, 'Nấm kim châm', 5], [/baby/i, 'Nấm đùi gà baby', 6], [/king oyster|đùi gà/i, 'Nấm đùi gà', 4], [/brown|nâu/i, 'Nấm nâu', 3],
  [/white|trắng/i, 'Nấm trắng', 3], [/shiitake|đông cô/i, 'Nấm đông cô', 3.5], [/matt|nấm sò/i, 'Nấm sò', 3.2], [/button|nấm mỡ/i, 'Nấm mỡ', 0]];
const thuc = s => parseFloat(s.replace(',', '.')), kgChu = k => String(k).replace('.', ',') + 'kg';
/* Việt quất luôn kèm xuất xứ: "Việt quất New Zealand 125g". File không ghi thì nói rõ là chưa có. */
const XUATXU = [[/new\s*zealand|(?<!\p{L})nzl?(?!\p{L})/iu, 'New Zealand'], [/(?<!\p{L})(?:úc|aus?|australia)(?!\p{L})/iu, 'Úc'], [/(?<!\p{L})(?:mỹ|usa?|america)(?!\p{L})/iu, 'Mỹ'], [/peru/i, 'Peru'], [/chile|chi lê/i, 'Chile'], [/nam phi|south africa|(?<!\p{L})(?:rsa|za)(?!\p{L})/iu, 'Nam Phi'], [/morocc?o|ma rốc/i, 'Ma Rốc'], [/trung quốc|china|(?<!\p{L})(?:cn|tq)(?!\p{L})/iu, 'Trung Quốc'], [/hàn quốc|korea|(?<!\p{L})kr(?!\p{L})/iu, 'Hàn Quốc']];
const tenQuat = s => { const x = XUATXU.find(([re]) => re.test(s)), g_ = /(\d+)\s*gr?(?![\p{L}\d])/iu.exec(s)?.[1]; return 'Việt quất ' + (x ? x[1] : 'chưa ghi xuất xứ') + (g_ ? ' ' + g_ + 'g' : ''); };
/* { nhom, ten, kg: kg mỗi thùng, goi: số hộp hoặc gói mỗi thùng nếu biết }. null = không phải hàng bán (hàng mẫu, dòng chi phí). */
function maHang(goc) {
  const s = sach(goc).replace(/\s+/g, ' '); if (!s || BOQUA.test(s)) return null;
  const nhom = (LOAI.find(([re]) => re.test(s)) || [0, 'Khác'])[1], co = /(?:size\s*|(?<![\p{L}\d])S)(\d{2,3})(?!\d)/iu.exec(s)?.[1];
  let kg = 0, goi = 0, ten = s, m = /(\d+(?:[.,]\d+)?)\s*(kg|gr?)\s*[*x×]\s*(\d+)\s*gói/i.exec(s);
  const g_ = +(/(\d+)\s*gr?(?![\p{L}\d])/iu.exec(s)?.[1] || 0);
  if (m) { goi = +m[3]; kg = tron(thuc(m[1]) * (m[2].toLowerCase() === 'kg' ? 1 : .001) * goi, 3); }
  else { m = /(\d+(?:[.,]\d+)?)\s*kg/i.exec(s); if (m) kg = thuc(m[1]); if (kg && g_) { const n = kg * 1000 / g_; if (Math.abs(n - Math.round(n)) < .03 * n && Math.round(n) > 1 && Math.abs(n - Math.round(n)) < .2) goi = Math.round(n); } }
  if (nhom === 'Nho mẫu đơn') { const ch = /(\d+)\s*(?:chùm|bunch)/i.exec(s); if (!kg) kg = g_ / 1000; ten = 'Nho mẫu đơn ' + (kg >= 1 ? kgChu(kg) : g_ + 'g') + (ch ? ', ' + ch[1] + ' chùm' : ''); }
  else if (nhom === 'Dâu tây') { if (g_) { ten = 'Dâu ' + g_ + 'g'; if (!kg) { kg = { 330: 1.32, 250: 2 }[g_] || 0; goi = { 330: 4, 250: 8 }[g_] || 0; } } }
  else if (nhom === 'Lê') { if (co && /singo|hàn quốc|(?<!\p{L})kr(?!\p{L})/iu.test(s) && !/(?<!\p{L})tq(?!\p{L})|xanh/iu.test(s)) { ten = 'Lê size ' + co; kg ||= 15; } }
  else if (nhom === 'Hồng giòn') { const c = /size\s*(\d?[SMLD])(?!\p{L})/iu.exec(s); if (c) ten = 'Hồng size ' + c[1].toUpperCase(); kg ||= 10; }
  else if (nhom === 'Nấm') { const n = NAM.find(([re]) => re.test(s)); if (n) { ten = n[1] + (n[1] === 'Nấm kim châm' && g_ ? ' ' + g_ + 'g' : n[1] === 'Nấm đùi gà baby' && kg === 4 ? ' 4kg' : ''); kg ||= n[2]; } }
  else if (nhom === 'Táo') { if (/kr apple|táo hàn/i.test(s)) ten = 'Táo Hàn Quốc'; else if (/gala|poland/i.test(s)) { const n = /(?<!\p{L})pl(?!\p{L})|poland|ba lan/iu.test(s) ? 'Ba Lan' : /(?<!\p{L})usa?(?!\p{L})|mỹ/iu.test(s) ? 'Mỹ' : ''; if (n && co) { ten = 'Táo Gala ' + n + ' size ' + co; kg ||= 18; } } }
  else if (nhom === 'Việt quất') ten = tenQuat(s);
  if (!kg && g_) kg = g_ / 1000;
  return { nhom, ten, kg, goi };
}
/* Cùng họ thì hàng kho lạnh xuất ghép được với hàng kho giao hàng nhận: kho này ghi chung nho 2 chùm và 3 chùm vào một dòng. */
const hoCua = ten => ten.startsWith('Nho mẫu đơn') ? ten.split(',').slice(0, /\d,\d+kg/.test(ten) ? 2 : 1).join(',') : ten;

/* ---------- 2. Đọc file ---------- */
const ngayLo = (v, he) => { const n = ngayCua(v, he); if (n) return n; const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2})(?!\d)/.exec(sach(v)); return m ? iso(2000 + +m[3], +m[2], +m[1]) : null; };
const THANG = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
/* Một dòng lưu: [nhóm, tên, kg, gói, lô, hạn, đầu, nhập, xuất, cuối, nguồn, cờ]. Cờ 1: file để trống số cuối. */
/* Có file ghi size hồng 2S thành 25 và S thành 5. */
const tenHong = s => { const m = /persimmon.*size\s*(25|5)\s*(?:\/|$)/i.exec(s); return m ? 'Hồng size ' + (m[1] === '25' ? '2S' : 'S') : s; };
const DONG = r => ({ nhom: r[0], ten: r[0] === 'Việt quất' ? tenQuat(r[1]) : r[0] === 'Hồng giòn' ? tenHong(r[1]) : r[1], kg: r[2], goi: r[3], lo: r[4], han: r[5], dau: r[6], nhap: r[7], xuat: r[8], cuoi: r[9], nguon: r[10], co: r[11], thuc: r[12], ghi: r[13] || '' });
/* Có sáng kho giao hàng chỉ điền cột đếm thực tế, còn tồn cuối để 0 ở mọi dòng. Khi đó tồn là số đếm, xuất = tồn đầu + nhập − số đếm.
   Vài dòng vẫn có số xuất mà không có số đếm thì dòng đó tồn = tồn đầu + nhập − xuất. */
const chiDem = (kho, d) => { if (kho !== GIAO || d.some(r => r[9])) return false; const dem = d.filter(r => r[12] > 0).length; return dem > 0 && d.filter(r => r[8]).length * 4 <= dem; };
const conDem = r => r.thuc != null ? r.thuc : r.xuat > 0 ? Math.max(0, r.dau + r.nhap - r.xuat) : 0;
/* Có sáng file để trống cột tổng xuất và tồn cuối ở mọi dòng, chỉ ghi số xuất từng phần. Khi đó tồn = tồn đầu + nhập − xuất. */
const trongCuoi = (kho, d) => kho === GIAO && !chiDem(kho, d) && d.every(r => !r[9] && !(r[12] > 0)) && d.some(r => r[8] > 0) && d.filter(r => r[11]).length * 2 > d.length;
const dongKho = (kho, d) => { const dem = chiDem(kho, d); if (trongCuoi(kho, d)) return d.map(DONG).map(r => ({ ...r, cuoi: Math.max(0, r.dau + r.nhap - r.xuat), co: 0, tinh: 1 })); return d.map(DONG).map(r => dem ? { ...r, cuoi: conDem(r), xuat: r.dau + r.nhap - conDem(r), thuc: null, dem: 1, co: 0 } : r); };

/* File kiểm kê mỗi ngày của kho giao hàng: mỗi dòng một lô, cột Inventory, In, Out, Closing. */
function docGiao(s) {
  const h = s.dong.findIndex((r, i) => i < 15 && r.some(x => /^name of product/i.test(sach(x))) && r.some(x => /^closing/i.test(sach(x)))); if (h < 0) return null;
  const H = s.dong[h].map(sach), P = (s.dong[h + 1] || []).map(sach), cot = re => H.findIndex(x => re.test(x)), sau = (tu, re) => { for (let i = tu; tu >= 0 && i < tu + 6; i++) if (re.test(P[i] || '')) return i; return -1; };
  const iTen = cot(/^name of product/i), iLo = cot(/^input date/i), iMax = cot(/^max/i), iDau = cot(/^(inventory|opening)/i), iNhap = cot(/^in$/i), iOut = cot(/^out$/i), iXuat = sau(iOut, /^total/i), iCuoi = sau(cot(/^closing/i), /^total/i), iThuc = sau(cot(/^closing/i), /^actual/i), iGhi = cot(/^remark/i), iLy = sau(cot(/^difference/i), /^reason/i);
  if ([iDau, iNhap, iXuat, iCuoi].some(i => i < 0)) throw new Error('File kho ' + GIAO + ' thiếu cột Inventory, In, Out hoặc Closing.');
  let ngay = null, tu = null;
  for (const r of s.dong.slice(0, h)) for (const x of r) { const c = sach(x), m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(c); if (!m || ngay) continue; ngay = iso(+m[3], +m[2], +m[1]);
    const k = /([A-Z]{3})[A-Z]*\s*(\d{1,2})\s*[~–-]/i.exec(c), t = k ? THANG.indexOf(k[1].toUpperCase()) : -1; if (t >= 0) { const a = iso(+m[3] - (t === 11 && +m[2] === 1 ? 1 : 0), t + 1, +k[2]), c_ = cachNgay(a, ngay); if (c_ >= 1 && c_ <= 7) tu = a; } }
  if (!ngay) throw new Error('File kho ' + GIAO + ' không ghi ngày kiểm kê ở đầu bảng.');
  const d = [], tong = [], khongStt = [], bo = []; let muc = '';
  for (const r of s.dong.slice(h + 1)) {
    const goc = sach(r[iTen]); if (!goc) continue;
    if (/^total/i.test(goc)) { tong.push(so(r[iDau]), so(r[iNhap]), so(r[iXuat]), so(r[iCuoi])); break; }
    if (typeof r[0] !== 'number') { if (r.slice(iTen + 1).every(x => x == null)) { muc = /^(estore|for )/i.test(goc) ? goc : ''; continue; } if (![iDau, iNhap, iXuat, iCuoi, iThuc].some(k => k >= 0 && so(r[k]))) continue; }
    const i = goc.lastIndexOf(' - '), duoi = i > 0 ? goc.slice(i + 3) : '', nguon = duoi && !/\d\s*(kg|g|pcs?|box)/i.test(duoi) ? duoi : '', x = maHang(nguon ? goc.slice(0, i) : goc); if (!x) { if (so(r[iDau]) || so(r[iNhap]) || so(r[iCuoi])) bo.push(goc + ' (đầu ' + f0.format(so(r[iDau])) + ', nhập ' + f0.format(so(r[iNhap])) + ')'); continue; }
    const lo = ngayLo(r[iLo], s.he1904), max = iMax < 0 ? 0 : so(r[iMax]), han = iMax < 0 ? null : ngayLo(r[iMax + 1], s.he1904) || (lo && max ? luiNgay(lo, max) : null);
    const xuat = r[iXuat] == null ? so(r[iOut]) + (iXuat - iOut > 1 ? so(r[iOut + 1]) : 0) : so(r[iXuat]), trong = r[iCuoi] == null && r[iXuat] == null, dem = iThuc < 0 || r[iThuc] == null ? null : so(r[iThuc]);
    const y = [x.nhom, x.ten, x.kg, x.goi, lo, han, so(r[iDau]), so(r[iNhap]), xuat, so(r[iCuoi]), [nguon, muc && !nguon.toUpperCase().includes(muc.toUpperCase()) ? muc : ''].filter(Boolean).join(', '), trong && so(r[iDau]) ? 1 : 0];
    const ghi = [iGhi, iLy].map(k => k < 0 ? '' : sach(r[k])).filter(k => k && k !== '-' && k !== '0').join(', ').slice(0, 160); if (dem != null && !trong && dem !== y[9]) y.push(dem); if (ghi) { if (y.length === 12) y.push(null); y.push(ghi); }
    if (y[6] || y[7] || y[8] || y[9]) (typeof r[0] === 'number' ? d : khongStt).push(y);
  }
  /* Dòng có số mà không đánh số thứ tự: là hàng thật khi cộng thêm vào thì khớp dòng TOTAL hơn, còn lại là dòng cộng nhỏ. */
  const lech = ds => [6, 7].reduce((a, k, i) => a + Math.abs(ds.reduce((b, y) => b + y[k], 0) - (tong[i] || 0)), 0), lay = khongStt.length && (!tong.length || lech([...d, ...khongStt]) < lech(d)); if (lay) d.push(...khongStt); else for (const y of khongStt) bo.push(y[1]);
  if (!d.length) throw new Error('File kho ' + GIAO + ' không có dòng hàng nào.');
  return { kho: GIAO, bo, ...(lay ? { stt: khongStt.length } : {}), ngay: { [ngay]: { d, tong: tong.length ? tong : null, ...(tu && tu !== luiNgay(ngay, -1) ? { tu } : {}) } } };
}

/* Bảng của kho lạnh: mỗi ngày một khối cột, trong khối là nhập từng tàu, xuất từng tàu + Total, tồn từng tàu + Total. */
const KHOI = /^\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4})(?!\d)/, COTHANG = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|th[áa]ng|ng[àa]y/i;
/* Cột xuất bắt đầu từ đâu: tổng các cột từ đó tới cột Total phải đúng bằng Total ở mọi dòng. doan = chỗ đoán theo số tàu của phần tồn. */
function chiaCot(hang, dau, tx, doan) {
  const co = hang.filter(([r]) => r[tx] != null && r.slice(dau, tx + 1).some(v => typeof v === 'number' && v)), dung = c => co.every(([r]) => { let t = 0; for (let i = c; i < tx; i++) t += so(r[i]); return Math.abs(t - so(r[tx])) < .001; });
  if (dung(doan)) return doan; for (let k = 1; k <= tx - dau; k++) for (const c of [doan - k, doan + k]) if (c >= dau && c <= tx && dung(c)) return c; return doan;
}
/* Ngày ở đầu khối do kho gõ tay. Ba lỗi hay gặp: đầu năm vẫn gõ năm cũ, Excel tự đổi chữ thành ô ngày, và đảo ngày với tháng. */
function ngayKhoi(x, he1904, homNay) {
  const gan = n => n <= homNay && cachNgay(n, homNay) <= 31, m = typeof x === 'string' && KHOI.exec(x); let n = m ? iso(+m[3], +m[2], +m[1]) : typeof x === 'number' && x > 40000 && x < 60000 ? ngayLo(x, he1904) : null; if (!n) return null;
  const dao = n.slice(0, 5) + n.slice(8) + '-' + n.slice(5, 7); if (n > homNay && +n.slice(8) <= 12 && gan(dao)) n = dao;
  return m || gan(n) ? n : null;
}
const suaNam = (ds, homNay) => { const sau = n => +n.slice(0, 4) + 1 + n.slice(4), cu = n => cachNgay(n, homNay) > 330 && sau(n) <= homNay && cachNgay(sau(n), homNay) <= 31, het = ds.every(([n]) => cu(n)), doi = []; let max = ''; for (const k of ds) { if (cu(k[0]) && (het || max > k[0] && cachNgay(max, sau(k[0])) <= 31 && sau(k[0]) >= max)) { doi.push(k[0]); k[0] = sau(k[0]); } if (k[0] > max) max = k[0]; } return [...new Set(doi)]; };
function docNgang(s, tenFile, homNay) {
  const iN = s.dong.findIndex((r, i) => i < 8 && r.some(x => ngayKhoi(x, s.he1904, homNay))); if (iN < 0) return null;
  const iV = s.dong.findIndex((r, i) => i > iN && i < iN + 6 && r.filter(x => /^total$/i.test(sach(x))).length), iTen = s.dong.slice(iN, iN + 4).map(r => r.findIndex(x => /^tên hàng/i.test(sach(x)))).find(i => i >= 0) ?? 2; if (iV < 0) return null;
  const rong = Math.max(...s.dong.slice(iN, iV + 1).map(r => r.length)), dau = []; s.dong[iN].forEach((x, c) => { const n = ngayKhoi(x, s.he1904, homNay); if (n) dau.push([n, c]); }); const namCu = suaNam(dau, homNay), ngayLa = s.dong[iN].filter((x, c) => c > dau[0][1] && !ngayKhoi(x, s.he1904, homNay) && (typeof x === 'string' ? /\d{1,2}\s*[-/.]\s*\d{1,2}/.test(x) || /\d/.test(x) && COTHANG.test(x) : typeof x === 'number' && x > 40000 && x < 60000)).map(x => typeof x === 'number' ? ngan(ngayLo(x, s.he1904) || '') + '.' + (ngayLo(x, s.he1904) || '').slice(0, 4) : sach(x).slice(0, 30));
  const V = s.dong[iV], laTong = c => /^total$/i.test(sach(V[c])), khoi = [];
  for (const [i, [n, c]] of dau.entries()) { const cuoi = (dau[i + 1]?.[1] ?? rong) - 1, t = []; for (let k = c; k <= cuoi; k++) if (laTong(k)) t.push(k); const truoc = khoi[khoi.length - 1]; if (truoc && truoc.n === n && !truoc.t.length) { truoc.t = t; truoc.cuoi = cuoi; } else khoi.push({ n, c, cuoi, t }); }
  const thieuTong = khoi.filter(k => !k.t.length && k.n <= homNay).map(k => k.n);
  const moi = khoi.filter(k => k.t.length).reduce((a, k) => k.n > a ? k.n : a, ''); if (!moi) return null;
  const hang = [], tongD = s.dong.findIndex((r, i) => i > iV && r.slice(0, iTen + 1).some(x => /^(total|tổng)/i.test(sach(x))));
  s.dong.forEach((r, i) => { if (i <= iV + 1 || i === tongD) return; const x = maHang(r[iTen]); if (x) hang.push([r, x]); });
  const ngay = {};
  for (const k of khoi) {
    if (!k.t.length || cachNgay(k.n, moi) > 31) continue;
    const td = k.t[k.t.length - 1], tx = k.t.length > 1 ? k.t[k.t.length - 2] : null, n = td - (tx ?? k.c - 1) - 1, dx = tx == null ? k.c : chiaCot(hang, k.c, tx, Math.max(k.c, tx - n)), o = ngay[k.n] ||= { m: new Map(), tong: null }, m = new Map();
    const them = (r, x, tu, den, vt) => { for (let c = tu; c < den; c++) { const v = so(r[c]); if (!v) continue; const lo = ngayLo(V[c], s.he1904), kh = x.ten + '|' + lo, y = m.get(kh) || m.set(kh, [x.nhom, x.ten, x.kg, x.goi, lo, null, 0, 0, 0, 0, '', 0]).get(kh); y[vt] += v; } };
    for (const [r, x] of hang) { if (tx != null) { them(r, x, k.c, dx, 7); them(r, x, dx, tx, 8); } them(r, x, (tx ?? k.c - 1) + 1, td, 9); }
    /* Một ngày ghi hai khối thì cộng nhập xuất, tồn lấy khối sau. */
    for (const [kh, y] of o.m) { const z = m.get(kh); if (z) { z[7] += y[7]; z[8] += y[8]; } else { y[9] = 0; m.set(kh, y); } } o.m = m;
    const t = tongD < 0 ? null : s.dong[tongD]; if (t) o.tong = [so(t[td])];
  }
  /* Của kho nào: xem tên sheet, rồi chữ trong bảng, rồi tên file. */
  const la = x => { const a = LANH.filter(k => new RegExp('(^|[^a-z])' + k + '([^a-z]|$)', 'i').test(x)); return a.length === 1 ? a[0] : null; }, kho = la(sach(s.ten)) || LANH.find(k => k.length > 3 && s.dong.some(r => r.slice(0, iTen + 1).some(x => typeof x === 'string' && la(x) === k))) || la(sach(tenFile));
  const ra = {}; for (const n in ngay) { const d = [...ngay[n].m.values()]; for (const y of d) y[6] = y[9] + y[8] - y[7]; ra[n] = { d, tong: ngay[n].tong }; }
  return { kho, moi, ngay: ra, ngayLa, thieuTong: thieuTong.filter(n => n > moi), ...(namCu.length ? { namCu } : {}) };
}
/* Đọc mọi sheet giống file kho, nên một file gộp cả ba kho cũng đọc được. File có sheet của năm cũ thì mỗi kho chỉ lấy sheet mới nhất. */
function docKho(sheets, tenFile = '', homNay = '9999-12-31') {
  const ra = new Map(); let la = ''; const bo = p => { p.sauNay = []; for (const n in p.ngay) if (n > homNay) { if (p.ngay[n].d.some(r => r[9])) p.sauNay.push(n); delete p.ngay[n]; } return Object.keys(p.ngay).length; };
  for (const s of sheets) { const p = docGiao(s) || docNgang(s, tenFile, homNay); if (!p) continue; const xa = Object.keys(p.ngay).sort().pop(); if (!bo(p)) throw new Error('File kho ghi ngày ' + ngan(xa) + ' ở tương lai. Kiểm tra lại ngày ở đầu bảng rồi nạp lại.'); const n = Object.keys(p.ngay).sort().pop(), c = ra.get(p.kho); if (!p.kho) { if (n > la) la = n; } else if (p.kho === GIAO && c) Object.assign(c.ngay, p.ngay); else if (!c || n > Object.keys(c.ngay).sort().pop()) ra.set(p.kho, p); }
  if (la && ![...ra.values()].some(p => cachNgay(la, Object.keys(p.ngay).sort().pop()) > 31)) throw new Error('App chưa biết file này của kho nào. Đổi tên file cho có chữ ' + LANH.join(' hoặc ') + ' rồi nạp lại.');
  return [...ra.values()].map(p => ({ sauNay: p.sauNay || [], ngayLa: p.ngayLa || [], thieuTong: p.thieuTong || [], bo: p.bo || [], stt: p.stt || 0, kho: p.kho, ngay: p.ngay, ...(p.namCu ? { namCu: p.namCu } : {}), moi: Object.keys(p.ngay).sort().pop() }));
}
/* Ghép phần vừa đọc vào sổ kho đang có (Map ngày -> mục). Trả về đúng những ngày có số thay đổi.
   File cũ hơn file đã nạp thì không đè lên số mới hơn. Ghi vào từng phần: them = ngày mới, sua = ngày kho đã sửa số. */
function ghepKho(cu, phan, luc) {
  const moi = new Map(), y = x => JSON.stringify([x.d, x.tong || null, x.tu || null]);
  for (const p of phan) { p.them = []; p.sua = []; for (const n in p.ngay) {
    const goc = moi.get(n) || cu.get(n) || { ngay: n, k: {} }, x = goc.k?.[p.kho]; if (x && (y(x) === y(p.ngay[n]) && !(p.ep && n === p.moi && !x.ep) || x.moi > p.moi)) continue;
    (x ? p.sua : p.them).push(n); moi.set(n, { ...goc, ngay: n, luc, k: { ...goc.k, [p.kho]: { ...p.ngay[n], ...(p.ep && n === p.moi ? { ep: 1 } : {}), file: p.file || '', luc, moi: p.moi } } });
  } }
  return [...moi.values()].sort((a, b) => a.ngay < b.ngay ? -1 : 1);
}
/* Lỗi trong số của một kho ở một sáng, nặng tới mức không được đem tính kế hoạch. x = mục đã lưu hoặc vừa đọc, truoc = { ngay, x } lần kiểm liền trước của kho đó.
   Ngưỡng lấy từ số thật: các file đúng lệch dòng tổng nhiều nhất 2%, tồn đầu lệch tồn cuối hôm trước nhiều nhất 3%. */
function loiKho(kho, ngay, x, truoc) {
  if (!x?.d || x.ep) return [];
  const rs = dongKho(kho, x.d), c = f => rs.reduce((a, r) => a + r[f], 0), w = v => f0.format(v), ra = [], t = x.tong, tuTinh = rs.some(r => r.dem || r.tinh), sai = (a, b, nho = 50, tl = .05) => Math.abs(a - b) > Math.max(nho, tl * Math.max(Math.abs(a), Math.abs(b)));
  const lien = truoc && kho === GIAO && truoc.ngay === (x.tu || luiNgay(ngay, -1)), q = truoc ? dongKho(kho, truoc.x.d) : [], cuTon = q.reduce((a, r) => a + r.cuoi, 0);
  if (t) for (const [ten, co, f] of kho === GIAO ? [['tồn đầu', t[0], 'dau'], ['nhập', t[1], 'nhap'], ...(tuTinh ? [] : [['xuất', t[2], 'xuat'], ['tồn cuối', t[3], 'cuoi']])] : t[0] ? [['tồn', t[0], 'cuoi']] : []) if (sai(co, c(f))) {
    const mat = f === 'dau' && truoc && cachNgay(truoc.ngay, ngay) <= 3 ? [...gom(q, r => r.cuoi)].filter(([k, v]) => v >= 20 && !rs.some(r => r.ten === k && (r.dau || r.nhap || r.cuoi))).sort((a, b) => b[1] - a[1]) : [];
    ra.push('Dòng TOTAL ghi ' + ten + ' ' + w(co) + ' thùng, cộng từng dòng chỉ được ' + w(c(f)) + ', lệch ' + w(Math.abs(co - c(f))) + '.' + (mat.length ? ' Các mã sáng ' + ngan(truoc.ngay) + ' còn hàng mà file này không có dòng nào: ' + mat.slice(0, 6).map(([k, v]) => k + ' (' + w(v) + ')').join(', ') + '.' : ''));
  }
  if (c('cuoi') < .5 && Math.max(c('dau'), cuTon) >= 50) ra.push('Tồn sáng ' + ngan(ngay) + ' bằng 0 ở mọi dòng, trong khi trước đó còn ' + w(Math.max(c('dau'), cuTon)) + ' thùng. Có thể kho chưa điền số tồn.');
  else { if (lien && sai(c('dau'), cuTon, 100)) ra.push('Sáng ' + ngan(truoc.ngay) + ' kho còn ' + w(cuTon) + ' thùng, file này lại tính từ ' + w(c('dau')) + '.');
    const phai = c('dau') + c('nhap') - c('xuat'); if (!tuTinh && sai(phai, c('cuoi'), 100)) ra.push('Tồn đầu cộng nhập trừ xuất được ' + w(phai) + ' thùng, file ghi còn ' + w(c('cuoi')) + '.'); }
  return ra;
}
/* Xét một file vừa đọc trước khi lưu. nang = có lỗi thì không lưu; khongMoi = file đọc được nhưng không có số nào mới. */
function xetKho(p, cu, homNay) {
  const nang = [], n = Object.keys(p.ngay).sort(), truocCua = d => { let a = null; for (const [k, v] of [...cu, ...Object.entries(p.ngay).map(([k, v]) => [k, { k: { [p.kho]: v } }])]) if (k < d && v.k?.[p.kho] && (!a || k >= a.ngay)) a = { ngay: k, x: v.k[p.kho] }; return a; };
  if (p.ngayLa.length) nang.push('Không đọc được ngày ở đầu cột: ' + p.ngayLa.slice(0, 3).map(x => '"' + x + '"').join(', ') + '. Số của ngày đó sẽ bị cộng lẫn sang ngày bên cạnh.');
  if (p.thieuTong.length) nang.push('Cột ngày ' + p.thieuTong.map(ngan).join(', ') + ' không có cột Total nên không lấy được số tồn.');
  if (p.sauNay.length && p.moi < homNay) nang.push('Có cột ghi ngày ' + p.sauNay.slice(0, 3).map(x => ngan(x) + '.' + x.slice(0, 4)).join(', ') + ', là ngày chưa tới, còn sáng ' + ngan(homNay) + ' thì không có. Có thể kho gõ nhầm ngày.');
  if (!p.ngayLa.length) for (const d of n.slice(-7)) { const x = cu.get(d)?.k?.[p.kho]; if (d !== p.moi && x) continue; nang.push(...loiKho(p.kho, d, p.ngay[d], truocCua(d)).map(y => (n.length > 1 ? 'Ngày ' + ngan(d) + ': ' : '') + y)); }
  /* File không có số hôm nay mà lại đổi hẳn số đã lưu của ngày cũ thì nhiều khả năng là chọn nhầm file. */
  if (!nang.length && p.moi < homNay) for (const d of n) { const x = cu.get(d)?.k?.[p.kho], c = (y, k) => dongKho(p.kho, y.d).reduce((a, r) => a + r[k], 0); if (!x || x.moi > p.moi) continue; const a = c(x, 'cuoi'), b = c(p.ngay[d], 'cuoi'); if (Math.abs(a - b) > Math.max(100, .05 * Math.max(a, b))) { nang.push('File không có số sáng ' + ngan(homNay) + ', lại đổi tồn sáng ' + ngan(d) + ' từ ' + f0.format(a) + ' thành ' + f0.format(b) + ' thùng. Có thể chọn nhầm file.'); break; } }
  if (nang.length && p.bo.length) nang.push('Dòng app không tính là hàng bán: ' + p.bo.slice(0, 5).join(', ') + '.');
  const y = x => JSON.stringify([x?.d, x?.tong || null]), khongMoi = p.moi < homNay && n.every(d => { const x = cu.get(d)?.k?.[p.kho]; return x && (y(x) === y(p.ngay[d]) || x.moi > p.moi); });
  /* Kho lạnh có hôm điền tồn đúng mà quên số xuất: số tồn vẫn dùng được nên chỉ nhắc. */
  const nhe = [], t = p.kho === GIAO ? null : truocCua(p.moi); if (t && cachNgay(t.ngay, p.moi) <= 3) { const c = (y, f) => dongKho(p.kho, y.d).reduce((a, r) => a + r[f], 0), a = c(t.x, 'cuoi'), b = c(p.ngay[p.moi], 'dau'); if (Math.abs(a - b) > Math.max(100, .05 * Math.max(a, b))) nhe.push('Kho ' + p.kho + ' sáng ' + ngan(t.ngay) + ' còn ' + f0.format(a) + ' thùng, sáng ' + ngan(p.moi) + ' còn ' + f0.format(c(p.ngay[p.moi], 'cuoi')) + ' mà số nhập xuất không giải thích đủ. Có thể kho quên ghi nhập hoặc xuất.'); }
  return { nhe, nang: [...new Set(nang)], khongMoi: khongMoi ? 'File này mới có số đến sáng ' + ngan(p.moi) + ', số đó app đã có rồi. Chưa có số sáng ' + ngan(homNay) + '.' : '' };
}
/* Kể lại đã đọc được gì từ một file kho, sau khi ghép. */
function keKho(p, homNay = '') {
  const x = p.ngay[p.moi], dem = chiDem(p.kho, x.d), rs = dongKho(p.kho, x.d), cong = i => rs.reduce((a, r) => a + r[i === 9 ? 'cuoi' : 'xuat'], 0), n = Object.keys(p.ngay).sort(), t = x.tong, w = v => f0.format(v), ra = [];
  if (p.kho === GIAO) { ra.push('Kho ' + p.kho + ', kiểm sáng ' + ngan(p.moi) + ': còn ' + w(cong(9)) + ' thùng, xuất ' + w(cong(8)) + ' thùng.'); if (dem) ra.push('File để trống số xuất và tồn cuối, app lấy cột đếm thực tế làm tồn.'); else if (trongCuoi(p.kho, x.d)) ra.push('File để trống tồn cuối, app tự tính bằng tồn đầu cộng nhập trừ xuất.'); else if (t) ra.push(Math.abs(t[3] - cong(9)) < .5 && Math.abs(t[2] - cong(8)) < .5 ? 'Tổng các dòng khớp dòng TOTAL của file.' : 'Dòng TOTAL của file ghi còn ' + w(t[3]) + ', xuất ' + w(t[2]) + ' thùng. Hỏi lại kho.'); }
  else ra.push('Kho ' + p.kho + ', ' + n.length + ' ngày từ ' + ngan(n[0]) + ' đến ' + ngan(p.moi) + '. Sáng ' + ngan(p.moi) + ' còn ' + w(cong(9)) + ' thùng.');
  if (!p.them.length && !p.sua.length) ra.push('Số không đổi so với lần nạp trước.'); else if (p.sua.length) ra.push('Kho đã sửa số của ngày ' + p.sua.slice(0, 6).map(ngan).join(', ') + (p.sua.length > 6 ? ' và ' + (p.sua.length - 6) + ' ngày khác' : '') + '.');
  if (p.stt) ra.push(p.stt + ' dòng trong file không đánh số thứ tự, app vẫn tính vì cộng vào thì khớp dòng TOTAL.');
  if (p.namCu) ra.push('File ghi nhầm năm ở ngày ' + p.namCu.map(n => ngan(n) + '.' + n.slice(0, 4)).join(', ') + ', app đã hiểu là năm nay.');
  if (p.kho !== GIAO && homNay > p.moi) ra.push('File này mới có số đến sáng ' + ngan(p.moi) + ', chưa có sáng ' + ngan(homNay) + '. Kiểm tra có chọn nhầm file cũ không.');
  return ra;
}

/* ---------- 3. Tính ---------- */
const gom = (ds, f) => { const m = new Map(); for (const r of ds || []) { const v = f(r); if (v) m.set(r.ten, (m.get(r.ten) || 0) + v); } return m; };
/* Tính cho mọi ngày một lần. Mỗi ngày: từng mã còn bao nhiêu ở từng kho, bán bao nhiêu, phần nào chỉ là chuyển kho. */
function tinhKho(ds) {
  const n = ds.filter(d => d?.k && Object.keys(d.k).length).sort((a, b) => a.ngay < b.ngay ? -1 : 1), kho = n.map(d => Object.fromEntries(KHO.map(k => [k, d.k[k] ? dongKho(k, d.k[k].d) : null])));
  const vao = kho.map(x => gom(x[GIAO], r => r.nhap)), ra = kho.map(x => LANH.flatMap(k => [...gom(x[k], r => r.xuat)].map(([ten, sl]) => ({ ten, kho: k, sl })))), chuyen = n.map(() => []);
  const ghep = (i, j, ok) => { for (const r of ra[j]) for (const [ten, q] of vao[i]) { if (r.sl <= 0 || q <= 0 || !ok(r.ten, ten)) continue; const s = Math.min(r.sl, q); r.sl -= s; vao[i].set(ten, q - s); chuyen[i].push({ kho: r.kho, tu: r.ten, den: ten, sl: s, lech: j - i }); } };
  const cung = (a, b) => a === b, ho = (a, b) => hoCua(a) === hoCua(b), hai = (i, j) => { ghep(i, j, cung); ghep(i, j, ho); };
  n.forEach((d, i) => { if (kho[i][GIAO]) hai(i, i); });
  // xe đi trong đêm hoặc kho lạnh nghỉ Chủ nhật: hàng ra hôm trước, kho giao hàng ghi nhận hôm sau (và ngược lại)
  n.forEach((d, i) => { if (kho[i][GIAO]) for (const j of [i - 1, i + 1]) if (kho[j]?.[GIAO] && Math.abs(cachNgay(n[i].ngay, n[j].ngay)) <= 2) hai(i, j); });
  const soNgay = new Map(); for (const x of kho) for (const r of x[GIAO] || []) if (r.lo && r.han) { const k = cachNgay(r.lo, r.han); soNgay.set(r.ten, k); soNgay.set('|' + r.nhom, k); }
  const theo = new Map(), quaLanh = new Set(), loLanh = new Map(), chuMa = t => t.toLowerCase().split(/[^\p{L}]+/u).filter(w => w.length > 3 && w !== 'size');
  n.forEach((d, i) => {
    const m = new Map(), lo = new Map(), cu = {}, thieu = [], co4 = !!kho[i][GIAO];
    const lay = r => m.get(r.ten) || m.set(r.ten, { ten: r.ten, nhom: r.nhom, kg: r.kg, goi: r.goi, ton: khong(), tong: 0, kgTon: 0, kgKho: khong(), dau: 0, ban: 0, kgBan: 0, thang: 0, moi: 0 }).get(r.ten);
    for (const k of KHO) {
      let ds_ = kho[i][k], cua = d.ngay; if (!ds_) for (let j = i - 1; j >= 0 && cachNgay(n[j].ngay, d.ngay) <= 3; j--) if (kho[j][k]) { ds_ = kho[j][k]; cua = n[j].ngay; break; }
      if (!ds_) { thieu.push(k); continue; } const nay = cua === d.ngay; if (!nay) cu[k] = cua;
      for (const r of ds_) {
        const x = lay(r); x.ton[k] += r.cuoi; x.tong += r.cuoi; x.kgTon += r.cuoi * r.kg; x.kgKho[k] += r.cuoi * r.kg; if (!x.goi && r.goi) x.goi = r.goi; if (!x.kg) x.kg = r.kg; x.dau += nay ? r.co ? 0 : r.dau : r.cuoi;
        if (nay && k === GIAO) { x.ban += r.xuat; x.kgBan += r.xuat * r.kg; } else if (nay) x.moi += r.nhap;
        if (r.cuoi > 0) { const han = r.han || (r.lo && k !== GIAO && HANLANH ? luiNgay(r.lo, HANLANH) : r.lo && (soNgay.get(r.ten) ?? soNgay.get('|' + r.nhom)) ? luiNgay(r.lo, soNgay.get(r.ten) ?? soNgay.get('|' + r.nhom)) : null), kh = r.ten + '|' + r.lo + '|' + han, y = lo.get(kh) || lo.set(kh, { ten: r.ten, nhom: r.nhom, lo: r.lo, han, ton: {}, tong: 0, kg: 0 }).get(kh); y.ton[k] = (y.ton[k] || 0) + r.cuoi; y.tong += r.cuoi; y.kg += r.cuoi * r.kg; }
      }
    }
    if (co4) { for (const r of ra[i]) if (r.sl) { const x = m.get(r.ten); x.thang += r.sl; x.ban += r.sl; x.kgBan += r.sl * x.kg; } for (const [ten, q] of vao[i]) if (q) m.get(ten).moi += q; }
    const tu = d.k[GIAO]?.tu || luiNgay(d.ngay, -1), kq = { ngay: d.ngay, tu, den: luiNgay(d.ngay, -1), co: KHO.filter(k => kho[i][k]), cu, thieu, tinhBan: co4, giao: kho[i][GIAO] || [], dem: !!kho[i][GIAO]?.some(r => r.dem), ds: [...m.values()].filter(x => x.tong || x.ban || x.moi || x.dau), lo: [...lo.values()], chuyen: chuyen[i], mo: co4 ? kho[i][GIAO].filter(r => r.dau).map(r => ({ ten: r.ten, nhom: r.nhom, sl: r.dau, kg: r.dau * r.kg })) : [], file: Object.fromEntries(Object.entries(d.k).map(([k, x]) => [k, x.file || ''])) };
    /* Hàng từ kho lạnh: tên đang hoặc từng nằm ở kho lạnh. Kho giao hàng có khi ghi tên khác thì nhận theo cùng nhóm, cùng ngày về, cùng giống. */
    for (const k of LANH) for (const r of kho[i][k] || []) { quaLanh.add(r.ten); if (r.lo) { const a = r.nhom + '|' + r.lo, w = loLanh.get(a) || loLanh.set(a, new Set()).get(a); for (const y of chuMa(r.ten)) w.add(y); } }
    for (const r of kho[i][GIAO] || []) if (r.lo && !quaLanh.has(r.ten)) { const w = loLanh.get(r.nhom + '|' + r.lo); if (w && chuMa(r.ten).some(y => w.has(y))) quaLanh.add(r.ten); }
    kq.tuLanh = new Set(kq.ds.filter(x => quaLanh.has(x.ten)).map(x => x.ten));
    /* hong = số của sáng này sai hoặc thiếu kho, không đem tính kế hoạch. Kho lạnh nghỉ Chủ nhật nên thiếu số đúng ngày Chủ nhật thì vẫn dùng được. */
    const truocCua = k => { for (let j = i - 1; j >= 0; j--) if (n[j].k[k]) return { ngay: n[j].ngay, x: n[j].k[k] }; return null; };
    kq.loiGiao = loiKho(GIAO, d.ngay, d.k[GIAO], truocCua(GIAO)).map(y => 'File ' + GIAO + ': ' + y); const cn = new Date(d.ngay + 'T00:00:00Z').getUTCDay() === 0;
    kq.hong = [...kq.loiGiao, ...LANH.flatMap(k => d.k[k] ? loiKho(k, d.ngay, d.k[k], truocCua(k)).map(y => 'File ' + k + ': ' + y) : cn && cu[k] ? [] : ['Chưa có số của kho ' + k + (cu[k] ? ', đang dùng tạm số sáng ' + ngan(cu[k]) : '') + '.'])];
    kq.soat = soat(d, kho[i], i ? { d: n[i - 1], kho: kho[i - 1] } : null, tu); theo.set(d.ngay, kq);
  });
  const ngay = n.map(d => d.ngay), coGiao = ngay.filter(x => theo.get(x).tinhBan), cuoi = coGiao[coGiao.length - 1] || null;
  /* Sáng gần nhất có số dùng được, tìm lùi tối đa 4 ngày: totGiao xét riêng kho giao hàng, tot xét đủ các kho. Không có sáng nào đạt thì đành dùng sáng mới nhất. */
  const lui = f => coGiao.filter(x => cachNgay(x, cuoi) <= 4 && !theo.get(x)[f].length).pop() || cuoi;
  return { tot: lui('hong'), totGiao: lui('loiGiao'), soNgay: Object.fromEntries([...soNgay].filter(([k]) => k[0] === '|').map(([k, v]) => [k.slice(1), v])), ngay, theo, moi: ngay[ngay.length - 1] || null, coGiao, moiGiao: coGiao[coGiao.length - 1] || null };
}
/* Những chỗ số trong file không tự khớp, để hỏi lại kho. */
function soat(d, kho, truoc, tu) {
  const ra = [], lo = r => r.ten + (r.lo ? ', lô ' + ngan(r.lo) : '') + (r.nguon ? ' (' + r.nguon.replace(/\s*\((.*)\)/, ', $1') + ')' : ''), so_ = x => f0.format(x).replace('-', '−');
  if (kho[GIAO]?.some(r => r.tinh)) ra.push('File ' + GIAO + ' sáng ' + ngan(d.ngay) + ' để trống tồn cuối, app tự tính bằng tồn đầu cộng nhập trừ xuất.');
  const dem = (kho[GIAO] || []).filter(r => r.dem);
  if (dem.length) { const het = dem.filter(r => !r.cuoi && r.dau + r.nhap >= 20).sort((a, b) => b.xuat - a.xuat); ra.push('File ' + GIAO + ' sáng ' + ngan(d.ngay) + ' để trống số xuất và tồn cuối, app lấy cột đếm thực tế làm tồn.'); for (const r of het) ra.push(lo(r) + ': có ' + so_(r.dau + r.nhap) + ' thùng mà cột đếm thực tế không ghi số, app tính là đã xuất hết.'); }
  for (const r of kho[GIAO] || []) {
    if (r.dem) { if (r.xuat < 0) ra.push(lo(r) + ': đếm được ' + so_(r.cuoi) + ' thùng, nhiều hơn sổ ' + so_(-r.xuat) + ' thùng.'); continue; }
    if (r.co) { ra.push(lo(r) + ': tồn đầu ' + so_(r.dau) + ' thùng, file ' + GIAO + ' để trống số xuất và số cuối.'); continue; }
    if (r.xuat < 0) ra.push(lo(r) + ': ' + GIAO + ' ghi xuất ' + so_(r.xuat) + ' thùng, có thể là hàng trả về hoặc chỉnh số.');
    if (r.dau + r.nhap - r.xuat !== r.cuoi) ra.push(lo(r) + ': đầu ' + so_(r.dau) + ', nhập ' + so_(r.nhap) + ', xuất ' + so_(r.xuat) + ' thì phải còn ' + so_(r.dau + r.nhap - r.xuat) + ', file ' + GIAO + ' ghi ' + so_(r.cuoi) + '.');
    if (r.thuc != null) ra.push(lo(r) + ': đếm thực tế ' + so_(r.thuc) + ' thùng, sổ kho ghi ' + so_(r.cuoi) + '.');
  }
  const kg = {}; for (const k of KHO) {
    const ds = kho[k]; if (!ds) continue; const t = d.k[k].tong, c = ds.reduce((a, r) => a + r.cuoi, 0);
    if (t && k === GIAO && !dem.length && !ds.some(r => r.tinh) && Math.abs(t[t.length - 1] - c) >= .5) ra.push('Kho ' + k + ': cộng từng dòng được ' + so_(c) + ' thùng, dòng tổng của file ghi ' + so_(t[t.length - 1]) + '.');
    for (const r of ds) { if (k !== GIAO && r.cuoi < 0) ra.push(r.ten + ' ở kho ' + k + ' đang âm ' + so_(-r.cuoi) + ' thùng.'); const x = kg[r.ten]; if (!x) kg[r.ten] = [r.kg, k]; else if (x[1] !== k && r.kg && x[0] && Math.abs(r.kg / x[0] - 1) > .05) { ra.push(r.ten + ': file ' + x[1] + ' ghi ' + so_(x[0]) + ' kg mỗi thùng, file ' + k + ' ghi ' + so_(r.kg) + ' kg.'); x[1] = k; } }
    const q = truoc?.kho[k]; if (!q || (k === GIAO ? truoc.d.ngay !== tu : cachNgay(truoc.d.ngay, d.ngay) > 3)) continue;
    const a = gom(q, r => r.cuoi), b = gom(ds, r => r.co ? 0 : r.dau); for (const ten of new Set([...a.keys(), ...b.keys()])) { const x = a.get(ten) || 0, y = b.get(ten) || 0, bo = ds.some(r => r.ten === ten && r.co); if (!bo && Math.abs(x - y) >= .5) ra.push(ten + ' ở kho ' + k + ': sáng ' + ngan(truoc.d.ngay) + ' còn ' + so_(x) + ' thùng, sáng ' + ngan(d.ngay) + ' lại tính từ ' + so_(y) + '.'); }
  }
  return ra;
}
/* Gộp một ngày thành nhóm: chinh là sáu nhóm hàng chính, tat là mọi nhóm. Trong mỗi phần, tồn nhiều đứng trước; bằng nhau thì bán nhiều đứng trước. */
const XEP = (a, b) => b.tong - a.tong || b.ban - a.ban || (a.ten || '').localeCompare(b.ten || '', 'vi', { numeric: true });
function nhomKho(kq) {
  const cong = ds => { const t = { ban: 0, kgBan: 0, tong: 0, kgTon: 0, moi: 0, ton: khong(), kgKho: khong() }; for (const x of ds) { for (const k of ['ban', 'kgBan', 'tong', 'kgTon', 'moi']) t[k] += x[k]; for (const k of KHO) { t.ton[k] += x.ton[k]; t.kgKho[k] += x.kgKho[k]; } } return t; };
  const co = x => x.tong || x.ban, chinh = CHINH.map(nhom => { const ds = kq.ds.filter(x => x.nhom === nhom && co(x)).sort(XEP); return { nhom, ds, ...cong(ds) }; }).filter(x => x.ds.length).sort(XEP);
  /* ba: hàng đang hoặc từng nằm ở kho lạnh, còn ở ít nhất một kho. tat: thêm sáu nhóm chính nhập thẳng về kho giao hàng.
     Mã đã hết ở cả ba kho thì không liệt kê nhưng số xuất vẫn nằm trong dòng cộng. */
  const gop = ds => { const m = new Map(); for (const x of ds) (m.get(x.nhom) || m.set(x.nhom, []).get(x.nhom)).push(x);
    return [...m].map(([nhom, a]) => ({ nhom, ...cong(a), ds: a.filter(x => x.tong > .05).sort(XEP) })).filter(x => x.ds.length).sort((a, b) => (a.nhom === 'Khác') - (b.nhom === 'Khác') || XEP(a, b)); };
  const ba = kq.ds.filter(x => co(x) && kq.tuLanh.has(x.ten)), tat = kq.ds.filter(x => co(x) && (kq.tuLanh.has(x.ten) || CHINH.includes(x.nhom)));
  return { chinh, tong: cong(chinh.flatMap(x => x.ds)), ba: gop(ba), tongBa: cong(ba), tat: gop(tat), tongTat: cong(tat) };
}
/* Bán lô tới hạn trước, theo sức bán kg mỗi ngày của nhóm: tới hạn thì còn dư bao nhiêu. con = số ngày bán được, tính cả hôm nay và ngày hạn. */
function duHan(lo, nhip, ngay) {
  const ra = [];
  for (const nhom of CHINH) {
    const g_ = new Map(), suc = nhip?.[nhom] || 0; let da = 0; for (const x of lo) if (x.nhom === nhom && x.han) { const y = g_.get(x.han) || g_.set(x.han, { nhom, han: x.han, thung: 0, kg: 0, lo: [] }).get(x.han); y.thung += x.tong; y.kg += x.kg; y.lo.push(x); }
    for (const h of [...g_.keys()].sort()) { const x = g_.get(h), con = Math.max(0, cachNgay(ngay, h) + 1), kip = suc ? Math.min(x.kg, Math.max(0, suc * con - da)) : null; da += kip || 0; x.lo.sort((a, b) => b.tong - a.tong); ra.push({ ...x, con, suc, kip, du: kip == null ? null : x.kg - kip }); }
  }
  return ra.sort((a, b) => a.han < b.han ? -1 : a.han > b.han ? 1 : b.kg - a.kg);
}
/* Tồn ở kho giao hàng theo dạng bảng tồn của app, để tính đủ bán mấy ngày. */
const tonGiao = (q, ngay = q.totGiao) => ngay ? q.theo.get(ngay).ds.filter(x => x.ton[GIAO] > 0 && x.nhom !== 'Khác').map((x, i) => ({ id: 'k' + i, ten: x.ten, nhom: x.nhom, sl: x.ton[GIAO], dv: 'Thùng', kgDv: x.kgKho[GIAO] / x.ton[GIAO], ngay, noi: 'kho ' + GIAO })) : [];

/* Số tồn để cảnh báo: kho giao hàng theo file mới nhất, trừ khi người dùng tự nhập số mới hơn. */
const tonDung = (q, ton) => !q.moiGiao || ton.some(x => x.ngay > q.moiGiao) ? ton : tonGiao(q);

/* Tồn cả ba nơi theo từng sáng, tối đa `so` ngày gần nhất. Sáng nào thiếu file kho giao hàng thì lấy tồn đầu trong file sáng hôm sau; vẫn thiếu thì bỏ sáng đó. */
function tonMoiNgay(q, den, so = 4) {
  const ra = [], bo = [];
  for (const d of q.ngay.filter(x => x <= den).reverse()) {
    if (ra.length === so) break;
    const x = q.theo.get(d), y = x.tinhBan ? null : [...q.theo.values()].find(z => z.tinhBan && z.tu === d);
    if (x.thieu.some(k => k !== GIAO) || (!x.tinhBan && !y)) { bo.unshift({ ngay: d, thieu: KHO.filter(k => x.thieu.includes(k) || (k === GIAO && !x.tinhBan)) }); continue; }
    const m = new Map(), cong = (ten, nhom, sl, kg) => { if (!sl || !(CHINH.includes(nhom) || q.theo.get(den)?.tuLanh.has(ten))) return; for (const k of ['|' + nhom, '|', ten]) { const o = m.get(k) || m.set(k, { ten, nhom, sl: 0, kg: 0 }).get(k); o.sl += sl; o.kg += kg; } };
    for (const r of x.ds) { if (x.tinhBan) cong(r.ten, r.nhom, r.tong, r.kgTon); else for (const k of LANH) cong(r.ten, r.nhom, r.ton[k], r.kgKho[k]); }
    if (y) for (const r of y.mo) cong(r.ten, r.nhom, r.sl, r.kg);
    ra.unshift({ ngay: d, m, tuFile: y ? y.ngay : null });
  }
  return { ds: ra, bo: ra.length ? bo.filter(b => b.ngay > ra[0].ngay || ra.length < so).slice(-3) : bo.slice(-3) };
}
const KhoHang = { dongKho, get GIAO() { return GIAO; }, get HANLANH() { return HANLANH; }, dungKho, KHO, LANH, CHINH, maHang, hoCua, docKho, ghepKho, xetKho, loiKho, keKho, tinhKho, nhomKho, tonMoiNgay, duHan, tonGiao, tonDung };
if (typeof module !== 'undefined' && module.exports) module.exports = KhoHang; else g.KhoHang = KhoHang;
})(typeof self !== 'undefined' ? self : this);
