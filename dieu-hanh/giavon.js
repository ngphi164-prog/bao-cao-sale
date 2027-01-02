/* Cập nhật giá vốn của app theo các bảng giá trên Drive, chạy từ dòng lệnh. Không chứa dữ liệu công ty.

   node giavon.js <giavon.txt> <gianhap.txt> <thư mục ra> <modifiedTime của file trên Drive> <bảng giá.xlsx...>

   giavon.txt, gianhap.txt: bản đọc từ kho của app (cfg/giavon, cfg/gianhap), mỗi dòng một mục {id, data, version}.
   Bảng giá: một file là đủ vì giá vốn dùng chung. Đưa nhiều file thì loại hàng nào ghi khác nhau sẽ giữ giá cũ.
   Giá của một loại đổi quá 30% hoặc bị xoá trống cũng giữ giá cũ, chờ người dùng xác nhận.
   Đã được người dùng xác nhận thì thêm --nhan "TÊN LOẠI" cho từng loại.
   Giá vốn chốt theo tuần: tuần vừa rồi chưa có mục chot/<thứ Hai> trong kho thì thêm --chot <quydoi.txt> (bản đọc cfg/quydoi),
   lệnh ghi ra chot.json là bộ giá TRƯỚC khi cập nhật, để tuần đó đứng yên.
   App đang dùng file giá vốn người dùng tự nạp (2 sheet: Nhập giá thùng, Giá vốn) thì file đó là chuẩn: lệnh dừng, không lấy giá Drive đè lên.
   Người dùng yêu cầu rõ là lấy giá Drive thì thêm --tu-drive.
   Ra: giavon.json, gianhap.json (chỉ có khi cần ghi) và in tóm tắt. Lệnh này không tự ghi vào kho. */
'use strict';
const fs = require('fs'), path = require('path'), T = require('./tinhso.js');
const LECH = .3;
/* Giá vốn một mã = giá thùng chia cho số đơn vị trong thùng, cộng chi phí đóng gói. Cùng cách tính với trang Giá vốn của app. */
function tinhMa(nhap, ten) {
  const m = nhap?.ma?.[ten], s = m && nhap.sp[m.sp]; if (!s) return null;
  const goi = m.goi || 0;
  if (m.sp2) { const b = nhap.sp[m.sp2]; return s.thung && s.kg && b?.thung && b.kg ? { von: (s.thung / s.kg + b.thung / b.kg) / 2 * m.sl + goi, thung: null } : null; }
  const tong = s[m.theo]; if (!s.thung || !tong || !m.sl) return null;
  const n = m.tron ? Math.floor(tong / m.sl + 1e-9) : tong / m.sl; if (!(n > 0)) return null;
  return { von: (m.tron ? s.thung / n : s.thung / tong * m.sl) + goi, thung: s.goiT !== undefined ? s.goiT || null : n, du: m.tron ? tong - n * m.sl : 0 };
}
function gop(cacBang, gv, cu, { nhan = [], ngay = null, sua = null } = {}) {
  const g = cacBang[0], giu = [], bo = new Set(), kyn = (b, t) => JSON.stringify([b.nhap.sp[t], Object.entries(b.nhap.ma).filter(([, m]) => m.sp === t || m.sp2 === t).sort().map(([k, m]) => [k, m, b.gia[k]])]);
  if (!Object.keys(g.nhap.sp).length) throw new Error('Bảng giá thiếu sheet "Giá vốn".');
  const loai = [...new Set(cacBang.flatMap(b => Object.keys(b.nhap.sp)))];
  for (const t of loai) {
    const a = g.nhap.sp[t], b = cu.sp[t], doiGia = a && b && a.thung != null && b.thung != null ? a.thung / b.thung - 1 : 0;
    if (cacBang.some(x => kyn(x, t) !== kyn(g, t))) { giu.push([t, 'các bảng giá ghi khác nhau: ' + [...new Set(cacBang.map(x => x.nhap.sp[t]?.thung == null ? 'trống' : Math.round(x.nhap.sp[t].thung)))].join(' / ')]); bo.add(t); }
    else if (nhan.includes(t)) continue;
    else if (b?.thung != null && a.thung == null) { giu.push([t, 'giá đang trống trên Drive, app đang dùng ' + Math.round(b.thung)]); bo.add(t); }
    else if (Math.abs(doiGia) > LECH) { giu.push([t, `${Math.round(b.thung)} → ${Math.round(a.thung)} (${doiGia > 0 ? '+' : ''}${Math.round(doiGia * 100)}%), đổi quá 30%`]); bo.add(t); }
  }
  for (const t in cu.sp) if (!g.nhap.sp[t] && !cu.sp[t].tay && !loai.includes(t)) { giu.push([t, 'không còn trong bảng giá']); bo.add(t); }
  const n = { ...cu, sp: { ...cu.sp }, ma: { ...cu.ma } }, gia = { ...gv.gia }, thung = { ...gv.thung }, dong = { ...gv.dong }, doi = [], loaiDoi = [], khac = [];
  for (const t in g.nhap.sp) {
    if (bo.has(t)) continue; const a = g.nhap.sp[t], b = cu.sp[t], cungGia = b && a.thung != null && b.thung != null && Math.abs(a.thung - b.thung) < 1;
    n.sp[t] = { ...a, ...(b?.het && a.thung == null ? { het: b.het } : {}), ...(a.goiT !== undefined && b?.goiT ? { goiT: b.goiT } : {}), ghi: b?.ghi && b.ghi.startsWith(a.ghi || '') ? b.ghi : a.ghi, dung: cungGia ? b.dung || null : null };
    if (!cungGia && (a.thung != null || b?.thung != null)) loaiDoi.push([t, b?.thung ?? null, a.thung]);
  }
  for (const m in g.nhap.ma) { const x = g.nhap.ma[m], b = cu.ma[m]; if (bo.has(x.sp) || bo.has(x.sp2)) continue; n.ma[m] = !x.goi && b?.goi ? { ...x, goi: b.goi } : x; }
  for (const m in g.nhap.ma) {
    const q = n.ma[m]; if (!q || bo.has(q.sp) || bo.has(q.sp2)) continue; const y = tinhMa(n, m); if (!y) continue;
    /* Giá tính ra phải khớp cột Tổng giá vốn của bảng; lệch thì công thức trong bảng đã đổi, giữ giá cũ. */
    const file = g.gia[m] == null ? null : g.gia[m] + (q.goi - g.nhap.ma[m].goi); if (file != null && Math.abs(file - y.von) >= 1) { khac.push([m, Math.round(file), Math.round(y.von)]); continue; }
    if (gia[m] == null || Math.abs(gia[m] - y.von) >= .5) { doi.push([T.tenMa(m), gia[m] == null ? null : Math.round(gia[m]), Math.round(y.von)]); gia[m] = y.von; }
    if (n.sp[q.sp].goiT !== undefined) { if (y.thung) dong[m] = y.thung; } else if (y.thung) thung[m] = Math.round(y.thung * 1e4) / 1e4;
  }
  const nguon = 'Bảng giá trên Drive' + (ngay ? ', sửa ' + +ngay.slice(8) + '.' + +ngay.slice(5, 7) : ''), gon = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : k === 'luc' || k === 'nguon' ? undefined : v);
  const luc = new Date().toISOString(), gv1 = { ...gv, gia, thung, dong, nguon, luc }, n1 = { ...n, nguon, luc, ...(sua ? { sua } : {}) };
  return { gv: gv1, nhap: n1, doi, loaiDoi, giu, khac, ghi: gon(gv1) !== gon(gv) || gon(n1) !== gon(cu) || nguon !== gv.nguon || nguon !== cu.nguon || !!sua && sua !== cu.sua };
}
/* Thứ Hai của tuần trước, theo ngày ở Việt Nam. */
const tuanTruoc = (luc = Date.now()) => T.luiNgay(T.dauTuan(new Date(luc + 7 * 36e5).toISOString().slice(0, 10)), -7);
const banChot = (tu, gv, ds) => ({ tu, gia: gv.gia, thung: gv.thung || {}, dong: gv.dong || {}, ds, nguon: gv.nguon || '', luc: new Date().toISOString() });
module.exports = { gop, tinhMa, tuanTruoc, banChot };

if (require.main === module) (async () => {
  const a = process.argv.slice(2), nhan = []; for (let i; (i = a.indexOf('--nhan')) >= 0;) nhan.push(a.splice(i, 2)[1]);
  const tuDrive = a.includes('--tu-drive'); if (tuDrive) a.splice(a.indexOf('--tu-drive'), 1);
  let fq = null; { const i = a.indexOf('--chot'); if (i >= 0) fq = a.splice(i, 2)[1]; }
  const [fg, fn, ra, sua, ...bang] = a; if (!bang.length || !/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(sua)) { console.error('Cách dùng: node giavon.js <giavon.txt> <gianhap.txt> <thư mục ra> <modifiedTime của Drive> <bảng giá.xlsx...> [--nhan "TÊN LOẠI"]'); process.exit(2); }
  const doc = f => JSON.parse(fs.readFileSync(f, 'utf8').split('\n').find(l => l.startsWith('{'))), G = doc(fg), N = doc(fn), so = v => v == null ? 'chưa có' : Math.round(v).toLocaleString('vi-VN');
  if (!tuDrive && N.data.nguon && !/^Bảng giá trên Drive/.test(N.data.nguon)) { console.log(`App đang dùng file người dùng tự nạp: ${N.data.nguon}, lúc ${N.data.luc}. Đây là giá chuẩn, không lấy giá Drive đè lên, không cần ghi.`); return; }
  const cac = []; for (const f of bang) { const b = fs.readFileSync(f); cac.push(T.docGiaVon(await T.docXlsx(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)))); }
  const ngay = new Date(Date.parse(sua) + 7 * 36e5).toISOString().slice(0, 10), r = gop(cac, G.data, N.data, { nhan, ngay, sua });
  console.log(`Đọc ${bang.length} bảng giá, ${Object.keys(cac[0].gia).length} mã.`);
  console.log(r.loaiDoi.length ? 'Loại hàng đổi giá thùng (chưa VAT):' : 'Không loại hàng nào đổi giá.'); for (const [t, c, m] of r.loaiDoi) console.log(`  ${t}: ${so(c)} → ${so(m)}`);
  if (r.doi.length) console.log('Mã đổi giá vốn:'); for (const [t, c, m] of r.doi) console.log(`  ${t}: ${so(c)} → ${so(m)}`);
  if (r.giu.length) console.log('GIỮ GIÁ CŨ, cần hỏi người dùng:'); for (const [t, l] of r.giu) console.log(`  ${t}: ${l}`);
  if (r.khac.length) console.log('GIỮ GIÁ CŨ, cột Tổng giá vốn không khớp cách chia:'); for (const [t, c, m] of r.khac) console.log(`  ${t}: bảng ghi ${so(c)}, tính ra ${so(m)}`);
  if (fq) { const tu = tuanTruoc(); fs.mkdirSync(ra, { recursive: true }); fs.writeFileSync(path.join(ra, 'chot.json'), JSON.stringify(banChot(tu, G.data, doc(fq).data.ds))); console.log(`CẦN CHỐT: chot/${tu} từ chot.json (mục mới, không ifVersion), ghi trước hoặc cùng lúc với giá mới.`); }
  if (r.ghi) { fs.mkdirSync(ra, { recursive: true }); fs.writeFileSync(path.join(ra, 'giavon.json'), JSON.stringify(r.gv)); fs.writeFileSync(path.join(ra, 'gianhap.json'), JSON.stringify(r.nhap)); console.log(`CẦN GHI: cfg/giavon (ifVersion ${G.version}), cfg/gianhap (ifVersion ${N.version}).`); }
  else console.log('App đã đúng, không cần ghi.');
})().catch(e => { console.error('Lỗi: ' + e.message); process.exit(1); });
