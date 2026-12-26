/* Nạp file Excel vào kho của app từ dòng lệnh, dùng đúng bộ tính số của app. Không chứa dữ liệu công ty.

   node nap.js <thư mục kho> <thư mục ra> [file.xlsx...]     không có file nào thì chỉ in tóm tắt của kho

   Thư mục kho: bản đọc từ kho của trang, mỗi bộ một file .txt, mỗi dòng một mục {id, data, version}
   (cfg.txt, ton.txt, kho.txt, lo.txt, loi.txt, viec.txt, tat.txt, ngay.txt; thiếu file nào coi như bộ đó trống).
   Thư mục ra: mỗi mục cần ghi là một file .json, và lenh.json liệt kê mục cần ghi, cần xoá kèm phiên bản đang có.
   Lệnh này không tự ghi vào kho. Nhận sổ chi tiết bán hàng Misa, file tồn của ba kho và báo cáo tồn kho. */
'use strict';
process.env.TZ = 'Asia/Ho_Chi_Minh';
const fs = require('fs'), path = require('path'), T = require('./tinhso.js'), KH = require('./khohang.js');
const [thuMucKho, thuMucRa, ...files] = process.argv.slice(2);
if (!thuMucRa) { console.error('Cách dùng: node nap.js <thư mục kho> <thư mục ra> [file.xlsx...]'); process.exit(2); }

/* ---------- Đọc kho ---------- */
const D = {}, phienBan = {};
for (const b of ['cfg', 'ton', 'kho', 'lo', 'loi', 'viec', 'tat', 'ngay']) {
  D[b] = new Map(); const f = path.join(thuMucKho, b + '.txt'); if (!fs.existsSync(f)) continue;
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) if (l.trim()) { const d = JSON.parse(l), id = d.id.split('/').pop(); D[b].set(id, d.data); phienBan[b + '/' + id] = d.version; }
}
const cfg = id => D.cfg.get(id) || {}, doc = b => [...D[b]].map(([id, x]) => ({ ...x, id }));
const C = T.dungCfg({ he: cfg('hethong').ds || [], ma: cfg('makhach').ds || [], quydoi: cfg('quydoi').ds || [], gia: cfg('giavon').gia || {}, tach: cfg('tach').tach || [], vung: cfg('tach').vung || {}, macDinh: cfg('tach').macDinh, ch: (cfg('cuahang') || {}).ds });
KH.dungKho(cfg('kho').chinh ? cfg('kho') : null);
if (!C.he.length) { console.error('Kho chưa có phân công (cfg/hethong), không tính được.'); process.exit(1); }
const NG = { giam: 30, lai: 10, tang: 5e6, tonCu: 2, laiThung: 1e5, nhom: {}, ...cfg('nguong') };
const nay = new Date(), so2 = n => String(n).padStart(2, '0'), homNay = `${nay.getFullYear()}-${so2(nay.getMonth() + 1)}-${so2(nay.getDate())}`;
const so = (n, le = 1) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: le }).format(n), ngan = n => +n.slice(8) + '.' + +n.slice(5, 7), moiNhat = () => [...D.ngay.keys()].sort().pop() || null;
const ganDay = (den, soNgay = 7) => T.duNgay([...D.ngay.values()]).filter(d => T.cachNgay(d.ngay, den) < soNgay && d.ngay <= den);
const banGan = () => D.ngay.size ? T.soLuong(T.gopKy([...D.ngay.values()], C), null, C) : [];

/* ---------- Đọc từng file ---------- */
const ghi = new Map(), xoa = new Set();
function docSoBan(sheets, ten) {
  const s = T.docSo(sheets), ng = T.gopNgay(s, C), cuoi = ng[ng.length - 1].ngay;
  if (cuoi > T.luiNgay(homNay, 1)) throw new Error('Sổ có ngày ' + ngan(cuoi) + ' ở tương lai, kiểm tra lại khoảng ngày khi xuất.');
  let dDong = 0, dTien = 0, thay = 0;
  for (const d of ng) {
    const cu = D.ngay.get(d.ngay), moi = { ...d, khop: s.khop, file: ten, luc: nay.toISOString(), tam: d.ngay >= homNay, dodang: d.ngay >= homNay && nay.getHours() < 17 };
    if (cu) { thay++; dDong += d.dong - cu.dong; dTien += d.tong - cu.tong; }
    D.ngay.set(d.ngay, moi); ghi.set('ngay/' + d.ngay, moi);
  }
  console.log(`Sổ bán hàng ${ten}: ${ng.length} ngày, ${ngan(ng[0].ngay)}–${ngan(cuoi)}, ${so(s.dong.length)} dòng, ${so(s.tong, 0)} đ. ${s.khop ? 'Khớp dòng Tổng cộng của Misa.' : 'File không có dòng Tổng cộng nên chưa đối chiếu được.'}`);
  if (thay) console.log(`  Thay ${thay} ngày đã có: ${dDong || Math.abs(dTien) >= 1 ? `${dDong >= 0 ? 'thêm' : 'bớt'} ${Math.abs(dDong)} dòng, ${so(dTien, 0)} đ` : 'số không đổi'}.`);
  const la = [...new Set(ng.flatMap(d => d.T))].filter(h => !C.theo[h]); if (la.length) console.log('  Kênh chưa có trong phân công: ' + la.join(', '));
}
function docTonKho(sheets, ten) {
  const ban = banGan(), g = T.gopTon(T.docTon(sheets), (x, dv) => T.kgDonVi(x, dv, cfg('quydoi').ds, cfg('giavon').thung, ban)), ds = g.ds.map(t => ({ ...t, ngay: homNay }));
  if (!ds.length) throw new Error('File tồn kho không có mặt hàng trái cây hay nấm nào còn tồn.');
  for (const id of D.ton.keys()) xoa.add('ton/' + id); D.ton.clear();
  ds.forEach((t, i) => { const id = 'm' + String(i).padStart(3, '0'); D.ton.set(id, t); ghi.set('ton/' + id, t); xoa.delete('ton/' + id); });
  console.log(`Tồn kho ${ten}: ${ds.length} mặt hàng${g.am ? ', ' + g.am + ' dòng tồn âm tính là 0' : ''}${g.bo.length ? ', bỏ qua ' + g.bo.length + ' dòng không phải trái cây, nấm (' + g.bo.slice(0, 4).join(', ') + (g.bo.length > 4 ? '…' : '') + ')' : ''}.`);
  const ghiNgay = sheets.flatMap(s => s.dong.slice(0, 10)).flat().map(T.sach).find(x => /ngày\s*\d/i.test(x)); console.log('  ' + (ghiNgay ? 'File ghi: ' + ghiNgay : 'File không ghi ngày') + '. Lưu là tồn ngày ' + ngan(homNay) + '.');
  const thieu = ds.filter(t => !t.kgDv); if (thieu.length) console.log('  Chưa biết kg mỗi đơn vị: ' + thieu.map(t => t.ten + ' (' + t.dv + ')').join('; '));
}

function luuKho(phan) {
  const m = KH.ghepKho(D.kho, phan, nay.toISOString()); for (const d of m) { D.kho.set(d.ngay, d); ghi.set('kho/' + d.ngay, d); }
  for (const p of phan) console.log(`File kho ${p.file}: ` + KH.keKho(p).join(' '));
}

(async () => {
  const doc_ = [], phanKho = []; let hong = 0;
  for (const f of files) { const b = fs.readFileSync(f), sh = await T.docXlsx(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); doc_.push([f, sh, sh.some(s => s.dong.slice(0, 15).some(r => r.some(x => T.sach(x) === 'Ngày hạch toán')))]); }
  // sổ bán trước, tồn sau: kg mỗi đơn vị và sức bán của tồn lấy từ sổ mới nhất
  for (const [f, sh, laSo] of doc_.sort((a, b) => b[2] - a[2])) try { const kho = laSo ? [] : KH.docKho(sh, path.basename(f), homNay); if (kho.length) phanKho.push(...kho.map(p => Object.assign(p, { file: path.basename(f) }))); else (laSo ? docSoBan : docTonKho)(sh, path.basename(f)); } catch (e) { hong++; console.log(`KHÔNG NẠP ĐƯỢC ${path.basename(f)}: ${e.message}`); }

  if (phanKho.length) luuKho(phanKho);

  /* ---------- Xuất mục cần ghi ---------- */
  fs.mkdirSync(thuMucRa, { recursive: true });
  const lenh = { ghi: [], xoa: [...xoa].map(p => ({ op: 'delete', path: p, ifVersion: phienBan[p] })) };
  for (const [p, d] of ghi) { const f = path.resolve(thuMucRa, p.replace('/', '__') + '.json'); fs.writeFileSync(f, JSON.stringify(d)); lenh.ghi.push({ op: 'set', path: p, file_path: f, ...(phienBan[p] ? { ifVersion: phienBan[p] } : {}) }); }
  fs.writeFileSync(path.join(thuMucRa, 'lenh.json'), JSON.stringify(lenh));
  console.log(`Cần ghi ${lenh.ghi.length} mục, xoá ${lenh.xoa.length} mục.`);

  /* ---------- Tóm tắt ---------- */
  const den = moiNhat(), g7 = den ? ganDay(den) : [], sl7 = g7.length ? T.soLuong(T.gopKy(g7, C), null, C) : [];
  const q = KH.tinhKho([...D.kho.values()]), du = T.duNgay([...D.ngay.values()]), nhip = du.length ? T.sucBan(du, du.reduce((a, d) => d.ngay > a ? d.ngay : a, ''), 7, C)?.nhom || null : null, tonDung = KH.tonDung(q, doc('ton')), han = q.moiGiao && nhip ? KH.duHan(q.theo.get(q.moiGiao).lo, nhip, q.moiGiao) : [];
  if (q.moi) {
    const x = q.theo.get(q.moi), g = KH.nhomKho(x), t = g.tong; console.log(`\nTỒN BA KHO sáng ${ngan(q.moi)}${x.thieu.length ? ', thiếu ' + x.thieu.join(', ') : ''}: bán ${so(t.ban)} thùng (${so(t.kgBan)} kg), còn ${so(t.tong)} thùng (${so(t.kgTon)} kg)`);
    for (const y of g.chinh) { console.log(`- ${y.nhom}: bán ${so(y.ban)} thùng, còn ${so(y.tong)} (${KH.KHO.map(k => k + ' ' + so(y.ton[k])).join(', ')})` + (nhip?.[y.nhom] ? `, đủ ${so(y.kgTon / nhip[y.nhom])} ngày` : '')); for (const z of y.ds) console.log(`    ${z.ten}: bán ${so(z.ban)}, còn ${so(z.tong)}`); }
    for (const y of han.filter(y => y.con <= 7)) console.log(`  Lô ${y.nhom} hạn tồn ${ngan(y.han)}: ${so(y.thung)} thùng, dư ${so(y.kg ? y.du / y.kg * y.thung : 0, 0)}`);
    for (const y of x.soat) console.log('  Hỏi kho: ' + y);
  }
  if (tonDung.length) {
    console.log('\nTỒN KHO' + (den ? `, sức bán tính trên ${g7.length} ngày đến ${ngan(den)}` : ', chưa có sổ bán hàng nên chưa tính được đủ bán mấy ngày'));
    for (const x of T.phuTon(tonDung, [...D.ngay.values()], C, NG)) {
      const du = x.max && x.ban ? x.kg - x.max * x.ban : 0, kenh = {}; for (const m of sl7) if (m.nhom === x.nhom) for (const h in m.kenh) if (!C.kyGui(h)) kenh[h] = (kenh[h] || 0) + (m.ban ? m.kenh[h] / m.ban * m.kg : 0);
      console.log(`- ${x.nhom}: ${so(x.kg)} kg` + (x.du != null ? `, bán ${so(x.ban)} kg/ngày, đủ ${so(x.du)} ngày` : '') + (x.max ? `, ngưỡng ${x.max} ngày` : '') + (du > 0 ? `. DƯ ${so(du, 0)} kg` : '') + (du > 0 && Object.keys(kenh).length ? ', kênh đang lấy nhiều: ' + Object.entries(kenh).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([h, v]) => h + ' ' + so(v, 0) + ' kg' + (C.theo[h]?.sale ? ' (' + C.theo[h].sale + ')' : '')).join(', ') : ''));
      const lo = doc('lo').filter(l => l.tt !== 've' && l.nhom === x.nhom && l.eta).map(l => l.eta).sort(); if (lo.length) console.log(`    ${lo.length} lô chưa đánh dấu đã về, dự kiến ${lo.map(ngan).join(', ')}`);
      for (const m of x.mat.sort((a, b) => b.kg - a.kg).slice(0, 6)) console.log(`    ${m.ten}: ${so(m.sl)} ${m.dv.toLowerCase()} (${so(m.kg)} kg)` + (m.du != null ? `, đủ ${so(m.du)} ngày` : ''));
    }
  }
  if (den) {
    const d = D.ngay.get(den), truoc = D.ngay.get(T.luiNgay(den, -7)), sl = T.soLuong(T.gopKy([d], C), truoc && !d.dodang ? T.gopKy([truoc], C) : null, C);
    console.log(`\nTOP 3 NGÀY ${ngan(den)}${d.dodang ? ' (chưa hết ngày)' : ''}`);
    for (const x of sl.filter(x => x.ban > 0).sort((a, b) => b.ds - a.ds).slice(0, 3)) console.log(`- ${x.mat}: ${so(x.ban)} ${x.dv.toLowerCase()}, ${so(x.ds, 0)} đ` + (x.truoc ? `, tuần trước ${so(x.truoc)}` : '') + '. ' + Object.entries(x.kenh).filter(([h]) => !C.kyGui(h)).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([h, v]) => h + ' ' + so(v)).join(', '));
  }
  const cb = T.canhBao({ ngays: [...D.ngay.values()], den, homNay, C, ton: tonDung, lo: doc('lo'), loi: doc('loi'), giaban: D.cfg.get('giaban'), ng: NG, han }).filter(x => x.muc !== 'xanh');
  console.log(`\nCẢNH BÁO: ${cb.filter(x => x.muc === 'do').length} cần xử lý ngay, ${cb.filter(x => x.muc === 'vang').length} cần xem`);
  for (const x of cb.slice(0, 14)) console.log(`${x.muc === 'do' ? '!!' : ' -'} ${x.ten}. ${x.ct}`);
  process.exit(hong ? 1 : 0);
})();
