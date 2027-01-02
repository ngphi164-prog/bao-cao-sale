/* Hai trang Báo giá và Giá vốn của app Điều hành bán hàng.
   Báo giá: giá đang bán của từng kênh trong tuần, lãi net sau chiết khấu, giá đề xuất tuần sau, tác động của những lần đổi giá trước.
   Giá vốn: giá nhập từng loại hàng và cách chia ra từng mã đóng gói, để kiểm và cập nhật. Giá thật nằm ở kho riêng (cfg/giavon, cfg/gianhap), không nằm ở đây. */
{
'use strict';
const { T, KH, S, D, C, NG, cfg, ghi, tin, tinh, esc, ic, sl, tien, pt, f0, f1, f3, ngan, homNay, moiNhat, ngayXem, tatCa, giaTuan, khungTuan, soTuan, canNgay, khongDau, tonDung,  ngayChon, khongKho, tenGoi, saleCua, giaVonTuan, banChot, banGia, dsChot, tuanNay } = DH;
const cong = (m, k, v) => { m[k] = (m[k] || 0) + v; };
/* Thiếu dưới 1% so với mức lãi mỗi thùng thì coi như đủ. */
const thieu = l => l < NG().laiThung * .99;
const nghin = v => v == null ? '–' : (v < 0 && Math.round(v / 1e3) ? '−' : '') + f0.format(Math.abs(Math.round(v / 1e3)));
const so_ = v => (v < -.5 ? '−' : '') + f0.format(Math.abs(Math.round(v)));
const dauPt = x => (x > 0 ? '+' : x < 0 ? '−' : '') + pt(Math.abs(x), 1);

/* ---------- 1. Cách tính giá vốn ----------
   nhap.sp[loại] = { xx, thung (giá thùng chưa VAT), vat, hop, kg, trai, goiT (số gói một thùng khi giá nhập tính theo gói), ghi, ngay (ngày nhập), dung (ngày đánh dấu đúng) }
   nhap.ma[mã bán] = { sp, sp2 (hàng trộn nửa nửa), theo ('kg' | 'trai' | 'hop'), sl, goi (chi phí đóng gói), tron (làm tròn xuống, phần dư là hao hụt), ghi } */
function tinhMa(nhap, ten) {
  const m = nhap?.ma?.[ten], s = m && nhap.sp[m.sp]; if (!s) return null;
  const goi = m.goi || 0;
  if (m.sp2) { const b = nhap.sp[m.sp2]; return s.thung && s.kg && b?.thung && b.kg ? { von: (s.thung / s.kg + b.thung / b.kg) / 2 * m.sl + goi, thung: null } : null; }
  const tong = s[m.theo]; if (!s.thung || !tong || !m.sl) return null;
  const n = m.tron ? Math.floor(tong / m.sl + 1e-9) : tong / m.sl; if (!(n > 0)) return null;
  return { von: (m.tron ? s.thung / n : s.thung / tong * m.sl) + goi, thung: s.goiT !== undefined ? s.goiT || null : n, du: m.tron ? tong - n * m.sl : 0 };
}
/* Tính lại giá vốn đang dùng cho các mã của một loại hàng. */
function apGia(gv, nhap, cac) {
  const gia = { ...gv.gia }, thung = { ...gv.thung }, dong = { ...gv.dong };
  for (const ten of cac) { const x = tinhMa(nhap, ten); if (!x) continue; gia[ten] = x.von; if (nhap.sp[nhap.ma[ten].sp].goiT !== undefined) { if (x.thung) dong[ten] = x.thung; else delete dong[ten]; } else if (x.thung) thung[ten] = Math.round(x.thung * 1e4) / 1e4; }
  return { ...gv, gia, thung, dong, luc: new Date().toISOString() };
}
const maCuaSp = (nhap, sp) => Object.keys(nhap.ma).filter(m => nhap.ma[m].sp === sp || nhap.ma[m].sp2 === sp);

/* Một mặt hàng trong sổ Misa: giá vốn một đơn vị, lãi phải có trên một đơn vị để đủ mức mỗi thùng, số đơn vị một thùng. */
const quyDoi = (t = '') => tinh('bgq' + (t && banChot(t) || ''), () => { const m = new Map(); for (const [ten, dv, ct] of giaVonTuan(t).ds) m.set(T.gonTen(ten).toLowerCase() + '|' + dv.toLowerCase(), String(ct).split('+').map(p => { const i = p.indexOf('*'); return [(i < 0 ? p : p.slice(0, i)).trim(), i < 0 ? 1 : parseFloat(p.slice(i + 1)) || 1]; })); return m; });
/* t = thứ Hai của tuần cần giá vốn; bỏ trống là giá hiện tại. */
function vonHang(mat, dv, t = '') {
  const ct = quyDoi(t).get(mat.toLowerCase() + '|' + dv.toLowerCase()), g = giaVonTuan(t); if (!ct) return { von: null, can: null };
  let von = 0, can = 0; for (const [ma, n] of ct) { const t = g.dong?.[ma] ?? g.thung?.[ma]; von = von == null || g.gia[ma] == null ? null : von + g.gia[ma] * n; can = can == null || !t ? null : can + NG().laiThung * n / t; }
  /* Hộp, gói mà người dùng để 1 đơn vị = 1 thùng thì không xét mức lãi mỗi thùng, chỉ xét lỗ hay không. */
  if (dv !== 'Thùng' && ct.length === 1 && (g.dong?.[ct[0][0]] ?? g.thung?.[ct[0][0]]) === 1) return { von, can: null, thung: null, motT: 1, ma: ct };
  return { von, can, thung: can ? NG().laiThung / can : null, ma: ct };
}

/* ---------- 2. Giá đang bán và giá đề xuất ---------- */
const buoc = p => p >= 5e5 ? 5000 : p >= 1e5 ? 1000 : p >= 2e4 ? 500 : 100, len = p => { const b = buoc(p); return Math.ceil(p / b - 1e-6) * b; };
/* Tuần đang xem. Tuần mới nhất chưa đủ bốn ngày sổ thì lấy tuần trước đó. */
const tuanXem = () => { const n = ngayXem(), t = T.dauTuan(n), du = x => T.chuoiNgay(x, T.luiNgay(x, 6)).filter(y => D.ngay.has(y)).length; return !S.ngay && du(t) < 4 && du(T.luiNgay(t, -7)) >= 4 ? T.luiNgay(t, -7) : t; };
/* Nhóm hàng đang tồn quá lâu: { nhóm: { du: số ngày đủ bán, max } }. */
const tonLau = () => tinh('bgt', () => { const du = T.duNgay(tatCa()); return du.length ? Object.fromEntries(T.phuTon(tonDung(), du, C(), NG()).filter(x => x.du && x.max && x.du > 2 * x.max).map(x => [x.nhom, x])) : {}; });
/* sau = 1: tính theo giá vốn của tuần kế tiếp. */
const tinhLai = (x, p, sau) => { const motT = sau ? x.motS : x.motT; const von = sau ? x.vonS : x.von, can = sau ? x.canS : x.can, nhan = p * (1 - x.ck), lai = von == null ? null : nhan - von; return { gia: p, nhan, lai, motT, laiT: lai == null || !can ? null : lai / can * NG().laiThung, pct: lai == null || !nhan ? null : lai / nhan }; };
function giaKenh(tu) {
  return tinh('bg' + tu, () => {
    const w = T.chuoiNgay(tu, T.luiNgay(tu, 6)), m = new Map(), c = C(), si = c.macDinh, k = khungTuan(T.luiNgay(tu, 6)), lay = (h, mat, u) => { const id = [h, mat, u].join('|'); if (!m.has(id)) m.set(id, { id, ht: h, mat, u, sl: 0, ds: 0, kg: 0, tang: 0 }); return m.get(id); };
    for (const n of w) { const d = D.ngay.get(n); if (d) for (const r of d.r) { const h = d.T[r[0]], mat = T.gonTen(d.H[r[1]]); if (c.kenh(h) === 'Ký gửi' || !T.laHang(mat) || !(r[4] > 0)) continue; const x = lay(h, mat, d.U[r[2]]); if (r[3]) x.tang += r[4]; else if (r[6] > 0) { x.sl += r[4]; x.ds += r[6]; x.kg += r[5]; } } }
    const bo = [], ra = [];
    for (const x of m.values()) {
      if (!x.ds) continue; const bq = x.ds / x.sl, g = giaTuan(k, x.ht), v = vonHang(x.mat, x.u, tu), vs = vonHang(x.mat, x.u, T.luiNgay(tu, 7)); Object.assign(x, { motT: 0 }, v, { motS: vs.motT, vonS: vs.von, canS: vs.can, thungS: vs.thung, ck: c.theo[x.ht]?.ck || 0, nhom: T.nhomCua(x.mat), sale: c.sale(x.ht) });
      if (x.ht === si) { x.gia = Math.round(bq); x.kieu = 'bq'; if (x.von && x.gia < x.von * .4) { bo.push(x); continue; } }
      else {
        const l = Object.entries(g).filter(([q]) => q.startsWith(x.mat + '|')).flatMap(([q, a]) => a.filter(y => y.thung === (x.u === 'Thùng' && q !== x.mat + '|Thùng'))), cuoi = Math.max(...l.map(y => y.ngay.at(-1)));
        const y = l.filter(z => z.ngay.at(-1) === cuoi).sort((a, b) => b.ngay.length - a.ngay.length || Math.abs(a.gia - bq) - Math.abs(b.gia - bq))[0]; x.gia = y ? y.gia : Math.round(bq); x.kieu = !y || y.bq ? 'bq' : ''; x.cac = [...new Set(l.map(z => z.gia))].filter(p => p !== x.gia);
      }
      x.nay = tinhLai(x, x.gia); deXuat(x, tu); ra.push(x);
    }
    return { tu, sau: T.luiNgay(tu, 7), ds: ra.sort((a, b) => b.ds - a.ds), bo, so: w.filter(n => D.ngay.has(n)).length };
  });
}
/* Giá đề xuất. Lãi dưới mức thì tăng đến giá đủ mức. Lãi dày mà hàng tồn quá lâu thì giảm 5%, miễn là vẫn đủ mức và bán thêm không quá 35% là hoà. Còn lại giữ giá. */
function deXuat(x, tu) {
  const giu = tinhLai(x, x.gia, 1); /* giữ giá cũ thì tuần tới lãi bao nhiêu */
  x.san = x.vonS == null || !x.canS ? null : len((x.vonS + x.canS) / (1 - x.ck)); x.loai = x.vonS == null ? 'von' : giu.lai < 0 && !x.canS ? 'lo' : !x.canS && !x.motS ? 'dong' : 'giu'; x.goi = x.gia;
  if (x.loai === 'lo') { x.goi = len(x.vonS / (1 - x.ck)); }
  else if (x.san != null && thieu(giu.laiT)) { x.goi = x.san; x.loai = giu.lai < 0 && !(x.nay.lai >= 0) ? 'lo' : 'tang'; }
  else if (x.loai === 'giu' && x.ds >= 2e6 && tonLau()[x.nhom]) { const p = len(x.gia * .95), y = tinhLai(x, p, 1), them = giu.lai / y.lai - 1; if (p < x.gia && p >= x.san && them > 0 && them <= .35) { x.goi = p; x.loai = 'giam'; x.hoa = them; } }
  const chot = cfg('baogia')?.gia?.[T.luiNgay(tu, 7)]?.[x.id]; x.chot = chot ?? null; x.de = chot ?? x.goi; x.moi = tinhLai(x, x.de, 1); x.doi = x.de / x.gia - 1;
}
const LOAI = { lo: 'Đang lỗ', tang: 'Lãi dưới mức', giam: 'Giảm để đẩy hàng tồn', giu: 'Giữ giá', von: 'Chưa có giá vốn', dong: 'Chưa có số gói mỗi thùng' };
const canSuaGia = x => x.loai === 'lo' || x.loai === 'tang' || x.loai === 'giam' || x.chot != null && x.chot !== x.gia;

/* ---------- 3. Đổi giá rồi số lượng ra sao ----------
   So những ngày từ lúc đổi giá, nhiều nhất 7 ngày, với đúng những thứ đó của tuần liền trước. Cột kênh khác là cùng mặt hàng ở các kênh không phải ký gửi còn lại, để biết thị trường chung lên hay xuống. */
function lanDoi(tu) {
  return tinh('bgd' + tu, () => {
    const cuoi = T.luiNgay(tu, 6), dau = T.luiNgay(tu, -49), ngays = T.chuoiNgay(dau, cuoi); canNgay(ngays); const c = C(), m = new Map(), chung = {};
    for (const n of ngays) { const d = D.ngay.get(n); if (d) d.r.forEach((r, j) => { const h = d.T[r[0]], mat = T.gonTen(d.H[r[1]]); if (r[3] || !(r[4] > 0 && r[6] > 0) || c.kenh(h) === 'Ký gửi' || !T.laHang(mat)) return; cong(chung[mat + '|' + n] ||= {}, h, r[5]); if (h === c.macDinh) return;
      const id = [h, mat, d.U[r[2]]].join('|'), x = m.get(id) || { id, ht: h, mat, u: d.U[r[2]], ngay: {} }, g = d.gia?.[j], p = g ? +Object.keys(g).sort((a, b) => g[b].length - g[a].length)[0] : Math.round(r[6] / r[4]); x.ngay[n] = [p, r[4], r[6]]; m.set(id, x); }); }
    const ra = [];
    for (const x of m.values()) {
      const dem = {}; for (const [p] of Object.values(x.ngay)) cong(dem, p, 1); const co = Object.keys(x.ngay).sort().filter(n => x.ngay[n][0] % 500 === 0 || dem[x.ngay[n][0]] >= 3), doan = [];
      for (const n of co) { const p = x.ngay[n][0], u = doan.at(-1); if (u && Math.abs(u.p - p) < p * .001) u.n.push(n); else doan.push({ p, n: [n] }); }
      const g = []; for (const y of doan) { if (y.n.length < 2) continue; const u = g.at(-1); if (u && u.p === y.p) u.n.push(...y.n); else g.push(y); }
      for (let i = 1; i < g.length; i++) {
        const a = g[i - 1], b = g[i], moc = b.n[0], het = g[i + 1]?.n[0], sau = T.chuoiNgay(moc, T.luiNgay(moc, 6)).filter(n => n <= cuoi && (!het || n < het) && D.ngay.has(n) && D.ngay.has(T.luiNgay(n, -7)) && T.luiNgay(n, -7) >= dau); if (sau.length < 4 || Math.abs(b.p / a.p - 1) < .02) continue;
        const truoc = sau.map(n => T.luiNgay(n, -7)), tong = (l, q) => l.reduce((s, n) => s + (x.ngay[n]?.[q] || 0), 0), khac = l => l.reduce((s, n) => { const o = chung[x.mat + '|' + n] || {}; return s + Object.entries(o).reduce((t, [h, v]) => t + (h === x.ht ? 0 : v), 0); }, 0);
        const s0 = tong(truoc, 1), s1 = tong(sau, 1), tien_ = tong(truoc, 2) + tong(sau, 2); const v = vonHang(x.mat, x.u, T.dauTuan(moc)); if (tien_ < 3e6 || !s0 || v.von == null) continue;
        const ck = c.theo[x.ht]?.ck || 0, lai = (p, s) => s * (p * (1 - ck) - v.von), k0 = khac(truoc), k1 = khac(sau);
        ra.push({ id: x.id, ht: x.ht, mat: x.mat, u: x.u, moc, soNgay: sau.length, p0: a.p, p1: b.p, s0, s1, dp: b.p / a.p - 1, ds: s1 / s0 - 1, l0: lai(a.p, s0), l1: lai(b.p, s1), khac: k0 > 0 ? k1 / k0 - 1 : null, tien: tien_ });
      }
    }
    return ra.sort((a, b) => b.tien - a.tien);
  });
}
/* Kênh khác cũng tăng giảm: lần đổi giá chỉ được coi là có tác dụng khi số lượng đi xa hơn các kênh khác ít nhất 10 điểm. */
const hon = x => x.ds - (x.khac ?? 0);
function tomDoi(ds) { const g = ds.filter(x => x.dp < 0), t = ds.filter(x => x.dp > 0), dem = (l, f) => l.filter(f).length, lai = x => x.l0 != null && x.l1 > x.l0; return { g: g.length, gSl: dem(g, x => x.ds > .05), gHon: dem(g, x => hon(x) > .1), gLai: dem(g, lai), t: t.length, tGiu: dem(t, x => x.ds > -.05), tLai: dem(t, lai) }; }

/* ---------- 4. Ý kiến cho tuần tới ---------- */
const dvn = u => u === 'kg' ? 'kg' : u.toLowerCase();
function yKien(b, doi) {
  const ra = [], c = C(), them = (ten, chu) => ra.push([ten, chu]), nay = b.ds.filter(x => x.nay.lai != null), lo = nay.filter(x => x.nay.lai < 0).sort((a, z) => a.nay.lai * a.sl - z.nay.lai * z.sl), ten = x => `${esc(x.mat)} ở ${esc(x.ht)}`;
  if (lo.length) them('Sửa trước các mã đang lỗ', `${lo.length} mã bán ra không đủ giá vốn sau chiết khấu, tuần này mất ${tien(-lo.reduce((s, x) => s + x.nay.lai * x.sl, 0))}. <span>Mất nhiều nhất:</span> ${lo.slice(0, 3).map(x => `<span>${ten(x)}</span> <span>(${tien(-x.nay.lai * x.sl)})</span>`).join(', ')}.`);
  const manh = b.ds.filter(x => x.ht !== c.macDinh && (x.loai === 'tang' || x.loai === 'lo') && x.doi > .1).sort((a, z) => z.doi - a.doi);
  if (manh.length) them('Đừng tăng một lần quá 10%', `${manh.length} mã phải tăng hơn 10% mới đủ lãi. Siêu thị khó nhận trong một tuần. Nên đi hai bước, đổi quy cách đóng gói, hoặc xin giảm chiết khấu riêng mã đó. <span>Cao nhất:</span> ${manh.slice(0, 3).map(x => `<span>${ten(x)}</span> <span>(${dauPt(x.doi)})</span>`).join(', ')}.`);
  const tl = tonLau(), giam = b.ds.filter(x => x.loai === 'giam');
  if (giam.length) { const nh = [...new Set(giam.map(x => x.nhom))]; them('Dùng giá để đẩy hàng tồn, chỉ chạy một tuần', `${nh.map(n => `<span>${esc(n)}</span> <span>đủ bán ${f0.format(tl[n].du)} ngày</span>`).join(', ')}. App chỉ đề xuất giảm 5% ở ${giam.length} chỗ còn lãi dày. Muốn lãi không giảm thì phải bán thêm ${pt(Math.min(...giam.map(x => x.hoa)))} đến ${pt(Math.max(...giam.map(x => x.hoa)))}, nên hỏi kênh cam kết số lượng trước khi giảm.`); }
  const nhom = {}; for (const x of nay) if (x.ht !== c.macDinh && x.kieu !== 'bq') (nhom[x.mat + '|' + x.u] ||= []).push(x);
  const giua = l => { const v = l.map(x => x.nay.nhan).sort((p, q) => p - q); return v[v.length >> 1]; }, sai = Object.values(nhom).filter(l => l.length > 2).flatMap(l => { const g = giua(l); return l.filter(x => x.nay.nhan > g * 1.8 || x.nay.nhan < g * .5); });
  if (sai.length) them('Hỏi lại kế toán các giá khác hẳn kênh khác', `${sai.slice(0, 4).map(x => `<span>${ten(x)}</span> <span>${f0.format(x.gia)}/${dvn(x.u)}</span>`).join(', ')}. Có thể sổ ghi nhầm đơn vị tính. Các dòng này không dùng để so giá giữa các kênh.`);
  const lech = Object.values(nhom).map(l => l.filter(x => !sai.includes(x))).filter(l => l.length > 2).map(l => { const s = [...l].sort((a, z) => a.nay.nhan - z.nay.nhan); return { t: s[0], c: s.at(-1), d: l.reduce((q, x) => q + x.ds, 0) }; }).filter(x => x.c.nay.nhan > x.t.nay.nhan * 1.2).sort((a, z) => z.d - a.d).slice(0, 3);
  if (lech.length) them('Cùng một hàng, tiền thu về mỗi kênh khác nhau nhiều', `${lech.map(x => `<span>${esc(x.t.mat)}:</span> <span>${esc(x.t.ht)}</span> thu về <span>${f0.format(x.t.nay.nhan)}</span>, <span>${esc(x.c.ht)}</span> thu về <span>${f0.format(x.c.nay.nhan)}</span>`).join('. ')}. Khi hàng thiếu thì ưu tiên giao kênh thu về cao, và lấy kênh thấp nhất làm nơi xin tăng giá trước.`);
  const d = tomDoi(doi);
  if (d.g > 2) them('Giảm giá chưa chắc có lợi', `Tám tuần qua có ${d.g} lần giảm giá. ${d.gSl} lần bán được nhiều hơn, ${d.gHon} lần hơn hẳn mức chung của các kênh khác, chỉ ${d.gLai} lần lãi cao hơn trước. Trước khi giảm, xem cột lãi của những lần trước ở bảng bên trên.`);
  if (d.t > 2) them('Tăng giá có mất khách không', `Tám tuần qua có ${d.t} lần tăng giá. ${d.tGiu} lần số lượng giữ được hoặc tăng, ${d.tLai} lần lãi cao hơn trước.`);
  const tang = b.ds.filter(x => x.tang && x.von != null).map(x => ({ x, v: x.tang * x.von })).sort((a, z) => z.v - a.v), tv = tang.reduce((s, x) => s + x.v, 0);
  if (tv > 1e6) them('Hàng tặng cũng là giảm giá', `Tuần này tặng ${tien(tv)} giá vốn, chưa trừ vào lãi ở bảng trên. <span>Nhiều nhất:</span> ${tang.slice(0, 2).map(y => `<span>${ten(y.x)}</span> <span>(${sl(y.x.tang)} ${dvn(y.x.u)})</span>`).join(', ')}.`);
  const moc = (cfg('chienluoc')?.moc || []).filter(x => x.ngay >= b.sau && T.cachNgay(b.sau, x.ngay) <= 45).slice(0, 3);
  if (moc.length) them('Mốc cần tính vào giá', moc.map(x => `<span>${ngan(x.ngay)}</span>: <span>${esc(x.ten)}</span>`).join('. ') + '. Siêu thị thường cần báo giá mới trước một đến hai tuần, nên gửi sớm.');
  return ra;
}

/* ---------- 5. Trang Báo giá ---------- */
const tenW = t => soTuan(t), khoang = t => ngan(t) + '–' + ngan(T.luiNgay(t, 6));
/* Bảng giá theo sản phẩm: mỗi mặt hàng một nhóm, bên trong là từng kênh đang bán giá nào, lãi bao nhiêu. Cùng tên nhưng khác đơn vị tính thì tách nhóm vì giá không so được với nhau. */
/* Giá vốn tuần kế tiếp khác giá vốn của tuần đang xem. */
const vonMoi = x => x.vonS != null && (x.von == null || Math.abs(x.vonS - x.von) >= 1);
const duoiMuc = y => y.lai != null && (y.lai < 0 || y.laiT != null && thieu(y.laiT));
function bangSp() {
  const b = giaKenh(tuanXem()), k1 = tenW(b.tu), k2 = tenW(b.sau), q = khongDau(S.timbg.trim()), m = {};
  for (const x of b.ds) (m[x.mat + '|' + x.u] ||= []).push(x);
  const ds = Object.entries(m).map(([k, l]) => ({ k, l: l.sort((x, y) => y.sl - x.sl), ds: l.reduce((s, x) => s + x.ds, 0) })).filter(({ l: [x] }) => !q || q.split(/\s+/).every(t => khongDau(x.mat + ' ' + x.nhom + NGU.tim(x.mat) + NGU.tim(x.nhom)).includes(t))).sort((x, y) => y.ds - x.ds);
  const o = (v, y, moi) => `<td class="${moi ? 'moi ' : ''}${duoiMuc(y) ? 'do' : ''}">${v == null ? '–' : so_(v)}</td>`;
  const hang = x => `<tr class="${duoiMuc(x.nay) ? 'thap' : ''}" data-lam="hop" data-hop="giade" data-id="${esc(x.id)}" tabindex="0"><td class="name">${esc(x.ht)}<span class="mo"><span>${sl(x.sl)} ${dvn(x.u)}</span>, <span>CK ${pt(x.ck, 1)}</span></span></td><td>${f0.format(x.gia)}${x.kieu === 'bq' ? '<span class="mo">bình quân</span>' : ''}</td>${o(x.nay.lai, x.nay)}${o(x.nay.laiT, x.nay)}<td class="moi"><b>${x.vonS == null ? '–' : f0.format(x.de)}</b>${Math.abs(x.doi) > .0005 ? `<span class="mo ${x.doi > .1 ? 'manh' : ''}">${dauPt(x.doi)}</span>` : ''}</td></tr>`;
  if (!ds.length) return '<p class="mo">Không có mặt hàng nào khớp.</p>';
  return ds.map(({ k, l }) => { const x = l[0], g = l.map(y => y.gia), a = Math.min(...g), c = Math.max(...g), n = l.filter(y => duoiMuc(y.nay)).length, id = 'bgs|' + (q ? 'tim|' + q + '|' : '') + k, mo = S.mo[id] ?? (q && ds.length <= 3);
    return `<details class="gapl bgk" data-mo="${esc(id)}" ${mo ? 'open' : ''}><summary>${ic('phai')}<span class="t"><b>${esc(x.mat)}</b><span class="mo nho">${x.von == null ? 'chưa có giá vốn' : `<span>Giá vốn ${so_(x.von)}</span> <span>một ${dvn(x.u)}</span>`}${vonMoi(x) ? `, <span>${k2}: ${so_(x.vonS)}</span>` : ''}</span></span><span class="mo nho dem"><span>${a === c ? f0.format(a) : `<span>${f0.format(a)}</span> – <span>${f0.format(c)}</span>`}</span><span class="${n ? 'can' : 'dk'}">${n ? `${n}/${l.length} kênh dưới mức` : `${l.length} kênh`}</span></span></summary><div class="scroll"><table class="bgia sau"><thead><tr><th class="name">Kênh</th><th>Giá <span>${k1}</span></th><th>Lãi một <span>${dvn(x.u)}</span></th><th>${x.u === 'Thùng' ? 'Lãi quy ra thùng' : 'Lãi một thùng'}</th><th class="moi">Giá <span>${k2}</span></th></tr></thead><tbody>${l.map(hang).join('')}</tbody></table></div></details>`; }).join('');
}
function trangGia() {
  const tu = tuanXem(), b = giaKenh(tu), k1 = tenW(tu), k2 = tenW(b.sau), h = b.ds.some(x => x.ht === S.bgk) ? S.bgk : '', loc = b.ds.filter(x => !h || x.ht === h), co = loc.filter(x => x.nay.laiT != null), muc = NG().laiThung, thap = co.filter(x => thieu(x.nay.laiT)), lo = loc.filter(x => x.nay.lai < 0);
  const lai = (f) => loc.reduce((s, x) => s + (x.nay.lai == null ? 0 : f(x) * x.sl), 0), l0 = lai(x => x.nay.lai), l1 = lai(x => x.moi.lai), kenh = [...new Set(b.ds.map(x => x.ht))].map(t => ({ t, d: b.ds.filter(x => x.ht === t).reduce((s, x) => s + x.ds, 0) })).sort((x, y) => y.d - x.d), doi = lanDoi(tu), dd = doi.filter(x => !h || x.ht === h), yk = yKien(b, doi), dauP = ngayGia(), theoSp = S.bgx === 'sp' && !h;
  const lai_ = (y, moi) => `<td class="${moi ? 'moi ' : ''}${y.lai < 0 || y.laiT != null && thieu(y.laiT) ? 'do' : ''}">${y.lai == null ? '–' : `${so_(y.lai)}<span class="mo">${y.laiT != null ? so_(y.laiT) : y.motT ? '' : 'chưa rõ thùng'}</span>`}</td>`;
  const hang = x => `<tr data-lam="hop" data-hop="giade" data-id="${esc(x.id)}" tabindex="0"><td class="name">${esc(x.mat)}<span class="mo"><span>${sl(x.sl)} ${dvn(x.u)}</span>${x.tang ? ` <span>tặng ${sl(x.tang)}</span>` : ''}</span></td><td>${x.von == null ? '<span class="mo">chưa có</span>' : so_(x.von)}${vonMoi(x) ? `<span class="mo">${k2}: ${so_(x.vonS)}</span>` : ''}</td><td>${f0.format(x.gia)}${x.kieu === 'bq' ? '<span class="mo">bình quân</span>' : ''}</td>${lai_(x.nay)}<td class="moi"><b>${x.vonS == null ? '–' : f0.format(x.de)}</b>${Math.abs(x.doi) > .0005 ? `<span class="mo ${x.doi > .1 ? 'manh' : ''}">${dauPt(x.doi)}</span>` : ''}${x.chot != null ? '<span class="mo">đã chốt</span>' : ''}</td>${lai_(x.moi, 1)}</tr>`;
  const bang = ds => `<div class="scroll"><table class="bgia sau"><thead><tr><th class="name">Mặt hàng</th><th>Giá vốn</th><th>Giá <span>${k1}</span></th><th>Lãi <span>${k1}</span></th><th class="moi">Giá <span>${k2}</span></th><th class="moi">Lãi <span>${k2}</span></th></tr></thead><tbody>${ds.map(hang).join('')}</tbody></table></div>`;
  const nhom = h ? '' : kenh.map(x => { const l = loc.filter(y => y.ht === x.t), id = 'bg|' + x.t, can = l.filter(canSuaGia).length; return `<details class="gapl bgk" data-mo="${esc(id)}" ${S.mo[id] ? 'open' : ''}><summary>${ic('phai')}<span class="t"><b>${esc(x.t)}</b> <span class="mo nho">chiết khấu ${pt(l[0].ck, 1)}</span></span><span class="mo nho dem"><span>${l.length} mã</span>${can ? ` <span class="can">${can} cần sửa</span>` : ''}</span></summary>${bang(l)}</details>`; }).join('');
  const chuaV = loc.filter(x => x.loai === 'von'), chuaD = loc.filter(x => x.vonS != null && !x.canS && !x.motS), chotT = banChot(tu);
  return `<section class="bang"><div class="rong"><div class="dauk">${ngayChon(dauP, '', 'tuan')}<label class="chonk"><span>Kênh</span><select class="oc" data-chon="bgk"><option value="">Tất cả kênh</option>${kenh.map(x => `<option value="${esc(x.t)}" ${x.t === h ? 'selected' : ''}>${esc(x.t)}</option>`).join('')}</select>${ic('phai')}</label></div>
  <h1>${!b.ds.length ? 'Chưa có sổ trong kỳ này' : thap.length ? `${thap.length} mã lãi dưới ${f0.format(muc)} đ mỗi thùng` : 'Mọi mã đều đủ lãi mỗi thùng'}</h1>
  <p>${b.ds.length ? `<span>Giá đang bán ${k1} (${khoang(tu)}).</span> <span>Giá đề xuất cho ${k2} (${khoang(b.sau)}).</span> <span>${chotT === tu ? `Giá vốn ${k1} đã chốt.` : chotT ? `Giá vốn theo bản chốt ${tenW(chotT)}.` : `Giá vốn ${k1} chưa chốt, còn thay đổi theo file.`}</span>${cfg('giavon')?.nguon ? ` <span>Nguồn giá vốn: ${esc(cfg('giavon').nguon)}.</span>` : ''}` : 'Nạp sổ Misa để xem số.'}</p>
  ${b.ds.length ? `<dl class="bon"><div><dt>Đang lỗ</dt><dd>${lo.length} mã</dd></div><div><dt>Lãi dưới mức</dt><dd>${thap.length - lo.filter(x => x.can).length} mã</dd></div><div><dt>Lãi net <span>${k1}</span></dt><dd>${tien(l0)}<small>${loc.length - chuaV.length}/${loc.length} mã có giá vốn</small></dd></div><div><dt>Lãi net theo giá mới</dt><dd>${tien(l1)}<small>nếu số lượng giữ nguyên</small></dd></div></dl>
  <div class="hanh"><button class="nut" data-lam="xuatgia">${ic('tai')}Xuất Excel nội bộ</button>${h ? `<button class="nut phu" data-lam="xuatgui">${ic('tai')}Bảng gửi kênh</button>` : ''}</div>` : ''}</div></section>${khongKho()}
  ${!b.ds.length ? '' : `<div class="rong"><section class="cach"><div class="dautm"><h2>Bảng giá ${h ? esc(h) : theoSp ? 'theo sản phẩm' : 'các kênh'}</h2><div class="chon" role="group" aria-label="Xem theo">${[['', 'Theo kênh'], ['sp', 'Theo sản phẩm']].map(([k, t]) => `<button data-lam="bgx" data-v="${k}" aria-pressed="${(k === 'sp') === theoSp}">${t}</button>`).join('')}</div></div>
  ${theoSp ? `<label class="o"><span class="mo nho">Tìm sản phẩm</span><input id="timbg" type="search" value="${esc(S.timbg)}" autocomplete="off" placeholder="Ví dụ: nho 450g, dâu, hồng"></label>
  <p class="mo nho duoi_ tren_">Bấm vào một sản phẩm để xem từng kênh. Lãi đã trừ chiết khấu và giá vốn. Dòng tô đỏ là đang lỗ hoặc chưa đủ ${f0.format(muc)} đ mỗi thùng.</p><div id="dsbg">${bangSp()}</div>` : `<p class="mo nho duoi_">Cột lãi đã trừ chiết khấu và giá vốn: số trên là lãi một đơn vị tính, số nhỏ bên dưới là lãi một thùng. Chữ đỏ là chưa đủ ${f0.format(muc)} đ mỗi thùng. Bấm vào một dòng để xem cách tính hoặc tự chốt giá.</p>
  ${h ? bang(loc) : nhom}`}
  <p class="mo nho tren_"><span>Xếp theo doanh số tuần, lớn trước.</span> <span>Giá chưa gồm thuế.</span> <span>Không gồm ký gửi.</span>${chuaV.length ? ` <span>${chuaV.length} mã chưa có giá vốn nên chưa đề xuất được.</span>` : ''}${chuaD.length ? ` <span>${chuaD.length} mã chưa biết số gói mỗi thùng.</span>` : ''}${b.bo.length && (!h || h === C().macDinh) ? ` <span>Bỏ qua ${b.bo.length} dòng khách sỉ bán giá tượng trưng.</span>` : ''}</p>${chuaV.length + chuaD.length ? `<a class="them" href="#gia-von">Bổ sung giá vốn${ic('phai')}</a>` : ''}</section>
  <section class="cach"><div class="dautm"><h2>Đổi giá thì số lượng ra sao</h2></div>${bangDoi(dd, h)}</section>
  <section class="cach"><div class="dautm"><h2>Ý kiến cho ${k2}</h2></div><ul class="ds yk">${yk.map(([t, c]) => `<li class="cb"><h3>${t}</h3><p>${c}</p></li>`).join('')}</ul></section></div>`}`;
}
function bangDoi(ds, h) {
  if (!ds.length) return '<p class="mo">Tám tuần qua không có lần đổi giá nào đủ dài để so.</p>';
  const d = tomDoi(ds), n = S.mo.bgdoi ? ds.length : 8, m = (x, y) => y > x ? 'tot' : y < x ? 'do' : '';
  return `<p class="mo duoi_"><span>Tám tuần qua: ${d.g} lần giảm giá, ${d.gLai} lần lãi tăng.</span> <span>${d.t} lần tăng giá, ${d.tLai} lần lãi tăng.</span></p>
  <div class="scroll"><table class="bgia doig"><thead><tr><th class="name">${h ? 'Mặt hàng' : 'Kênh, mặt hàng'}</th><th>Giá</th><th>Số lượng</th><th>Lãi, triệu</th><th>Kênh khác</th></tr></thead><tbody>${ds.slice(0, n).map(x => `<tr><td class="name">${h ? '' : `<b>${esc(x.ht)}</b> `}<span>${esc(x.mat)}</span><span class="mo"><span>từ ${ngan(x.moc)}</span>, <span>${x.soNgay} ngày</span></span></td><td><span class="mo">${f0.format(x.p0)}</span>${f0.format(x.p1)}<span class="mo">${dauPt(x.dp)}</span></td><td class="${m(x.s0, x.s1)}"><span class="mo">${sl(x.s0)}</span>${sl(x.s1)}<span class="mo">${DH.chGon(x.ds)}</span></td><td class="${x.l0 == null ? '' : m(x.l0, x.l1)}">${x.l0 == null ? '–' : `<span class="mo">${f1.format(x.l0 / 1e6)}</span>${f1.format(x.l1 / 1e6)}`}</td><td>${x.khac == null ? '–' : DH.chGon(x.khac)}</td></tr>`).join('')}</tbody></table></div>
  ${ds.length > n ? `<button class="them" data-lam="mo" data-k="bgdoi">Xem cả ${ds.length} lần${ic('phai')}</button>` : ''}
  <p class="mo nho tren_">So những ngày từ lúc đổi giá, nhiều nhất 7 ngày, với đúng những thứ đó của tuần trước. Số nhỏ bên trên là trước khi đổi. Cột kênh khác là lượng bán cùng mặt hàng ở các kênh còn lại, để biết thị trường chung lên hay xuống. Đơn siêu thị hay dồn vào một ngày nên một lần đổi giá chỉ là dấu hiệu, chưa phải kết luận.</p>`;
}

/* ---------- 6. Trang Giá vốn ---------- */
const nhap = () => cfg('gianhap') || { sp: {}, ma: {} }, tenSp = t => T.tenMa(t).replace(/ (tq|nzl)$/i, x => x.toUpperCase()), hoaDau = s => s.length < 4 && s !== 'MỸ' && s !== 'ÚC' ? s : s.toLowerCase().replace(/(^|\s)\p{L}/gu, x => x.toUpperCase());
const g28 = () => tinh('bg28', () => { const n = moiNhat(); if (!n) return []; const tu = T.luiNgay(n, -27); return T.gopBan(tatCa().filter(d => d.ngay >= tu && d.ngay <= n), C()).filter(o => T.laHang(o.mat)); });
/* Chữ dùng để ghép tên hàng trong sổ với mã giá vốn: phải trùng loại, số trái, trọng lượng, và không trái xuất xứ. */
const XX = [['han', /\bhan\b|\bhq\b|\bkr\b/], ['my', /\bmy\b/], ['uc', /\buc\b/], ['chile', /\bchile\b/], ['trung', /trung\b/], ['canada', /\bcanada\b/], ['nam phi', /\bnam phi\b/], ['ba lan', /\bba ?lan\b/], ['nzl', /\bnzl\b|\bnewzealand\b|\bnew zealand\b/]];
const gonSo = s => khongDau(s).replace(/(\d)[.,](\d)/g, '$1_$2').replace(/(\d)\s*(?:gr|gram)\b/g, '$1g').replace(/(\d)\s+(kg|g|trai)\b/g, '$1$2').replace(/[^a-z0-9_]+/g, ' ').trim(), xuatXu = s => XX.filter(([, r]) => r.test(khongDau(s))).map(x => x[0]);
const LOAI_CHU = new Set(['hop', 'tui', 'kg', 'thung', 'han', 'quoc', 'tq', 'ba', 'lan', 'nzl', 'uc', 'my', 'vi', 'goi', 'tuoi']);
function doanMa(hang, dv) {
  const h = gonSo(hang), tu = new Set(h.split(' ')), so = x => (x.match(/\b\d+(?:_\d+)?(?:kg|g|trai)\b/g) || []).join(), xh = xuatXu(hang), n = nhap(); let hay = null;
  for (const ma of Object.keys(n.ma)) {
    const m = n.ma[ma], g = gonSo(ma), sp = n.sp[m.sp]; if (m.sp2 || so(g) !== so(h) || tinhMa(n, ma) == null) continue;
    const la = dv === 'kg' ? / kg$/.test(g) : dv === 'Thùng' ? / thung\b/.test(g) : !/ (kg|thung)$/.test(g); if (!la) continue;
    if (/\b(hop|tui)\b/.exec(h)?.[1] && /\b(hop|tui)\b/.exec(g)?.[1] && /\b(hop|tui)\b/.exec(h)[1] !== /\b(hop|tui)\b/.exec(g)[1]) continue;
    const chu = g.split(' ').filter(w => !/\d/.test(w) && !LOAI_CHU.has(w)); if (!chu.length || !chu.every(w => tu.has(w)) || /\b(mix|combo)\b/.test(h)) continue;
    const xs = xuatXu(sp.xx || ''); if (xh.length && xs.length && !xh.some(x => xs.includes(x)) || xuatXu(ma).length && !xh.length) continue; if (!hay || chu.length > hay.d) hay = { ma, d: chu.length };
  }
  return hay?.ma || null;
}
const chuaVon = () => tinh('bgcv', () => { const m = {}; for (const o of g28()) if (!o.tang && o.ds > 0 && !quyDoi().has(o.mat.toLowerCase() + '|' + o.dvt.toLowerCase())) { const x = m[o.mat + '|' + o.dvt] ||= { mat: o.mat, u: o.dvt, ds: 0 }; x.ds += o.ds; } return Object.values(m).sort((a, b) => b.ds - a.ds).map(x => ({ ...x, ma: doanMa(x.mat, x.u) })); });
const dsSp = () => tinh('bgsp', () => { const n = nhap(), g = cfg('giavon') || { gia: {} }, tienMa = {}, sp = {}; for (const o of g28()) for (const [ma] of quyDoi().get(o.mat.toLowerCase() + '|' + o.dvt.toLowerCase()) || []) cong(tienMa, ma, o.ds);
  for (const t in n.sp) { const ma = maCuaSp(n, t), khac = ma.filter(m => { const x = tinhMa(n, m); return x && g.gia[m] != null && Math.abs(x.von - g.gia[m]) >= 1; }); sp[t] = { t, ...n.sp[t], ma, khac, ds: ma.reduce((s, m) => s + (tienMa[m] || 0), 0) }; }
  return Object.values(sp).sort((a, b) => b.ds - a.ds || a.t.localeCompare(b.t, 'vi')); });
const MOI = 14, THEO = { kg: 'kg', trai: 'trái', hop: 'hộp' };
const cu_ = x => !x.ngay || T.cachNgay(x.ngay, homNay()) > MOI, dongGoi0 = n => Object.keys(n.ma).filter(m => /(HỘP|TÚI)/.test(m) && n.ma[m].tron && !n.ma[m].goi);
/* Một dòng giải thích cách chia: 55 trái chia 4 trái được 13 hộp, dư 3 trái. */
function giaiMa(n, ma) {
  const m = n.ma[ma], s = n.sp[m.sp], x = tinhMa(n, ma), so = v => f3.format(Math.round(v * 1000) / 1000); if (!x) return 'Chưa có giá nhập.';
  if (m.sp2) return `<span>Trộn nửa nửa với ${esc(tenSp(m.sp2))}</span>, <span>${so(m.sl)} kg</span>`;
  const u = THEO[m.theo], t = s[m.theo], c = s.goiT !== undefined ? 'Giá nhập tính theo gói' : m.tron ? `${so(t)} ${u} ÷ ${so(m.sl)} = ${so(x.thung)} mỗi thùng${x.du > .001 ? `, dư ${so(x.du)} ${u}` : ''}` : `${f0.format(s.thung)} ÷ ${so(t)} ${u}${m.sl === 1 ? '' : ' × ' + so(m.sl)}`;
  return `<span>${c}</span>${m.goi ? `, <span>đóng gói ${f0.format(m.goi)}</span>` : ''}`;
}
/* ---------- 6b. Nhóm mix: hộp trộn nhiều loại nho ----------
   Công thức nằm ở cfg/quydoi như mọi mặt hàng khác: "NHO A KG*0.1+NHO B KG*0.1". Giá nho đổi thì giá vốn hộp mix tự đổi theo.
   Mã chưa có công thức thì app đoán theo tên, chỉ tính vào giá vốn sau khi người dùng bấm áp dụng. */
const laMix = mat => /\bmix\b/.test(khongDau(mat)) && /\bnho\b/.test(khongDau(mat));
const maKg = t => (t + ' kg').toUpperCase(), tenKg = ma => T.tenMa(ma).replace(/ kg$/i, '').replace(/ (tq|nzl)$/i, x => x.toUpperCase()).replace(/ trung$/, ' Trung'), NHO_KHAC = ['Nho mẫu đơn Trung', 'Nho đỏ Trung', 'Nho đen Trung', 'Nho đỏ Hàn Quốc', 'Nho đỏ Mỹ'];
const loaiMix = () => { const g = cfg('giavon')?.gia || {}, co = Object.keys(g).filter(m => /^(NHO|CHERRY|VIỆT QUẤT|DÂU).* KG$/.test(m) && g[m] != null); return [...co, ...NHO_KHAC.map(maKg).filter(m => !co.includes(m))]; };
const laNhoSang = ma => /MẪU ĐƠN|NHO XANH/.test(ma);
function doanMix(mat) {
  const s = khongDau(mat), ba = /3 mau/.test(s), ra = [], kg = T.nang(mat) || .2;
  if (/mau don trung/.test(s)) ra.push(maKg('Nho mẫu đơn Trung')); else if (ba || /mau don|xanh/.test(s)) ra.push('NHO MẪU ĐƠN KG');
  if (/den trung/.test(s)) ra.push(maKg('Nho đen Trung')); else if (ba || /den/.test(s)) ra.push('NHO ĐEN MỸ KG');
  if (/do (han|hq)/.test(s)) ra.push(maKg('Nho đỏ Hàn Quốc')); else if (/do trung/.test(s)) ra.push(maKg('Nho đỏ Trung')); else if (ba || /\bdo\b/.test(s)) ra.push(maKg('Nho đỏ Mỹ'));
  if (/cherry/.test(s)) ra.push('CHERRY KG');
  return ra.map(m => [m, Math.round(kg / ra.length * 1e4) / 1e4]);
}
const vonMix = ct => { const g = cfg('giavon')?.gia || {}; return ct.length && ct.every(([m]) => g[m] != null) ? ct.reduce((s, [m, k]) => s + g[m] * k, 0) : null; };
const dsMix = () => tinh('bgmix', () => { const m = {}; for (const o of g28()) if (!o.tang && o.ds > 0 && laMix(o.mat)) { const id = o.mat + '|' + o.dvt, x = m[id] ||= { id, mat: o.mat, u: o.dvt, ds: 0 }; x.ds += o.ds; }
  return Object.values(m).sort((a, b) => b.ds - a.ds).map(x => { const cu = quyDoi().get(x.mat.toLowerCase() + '|' + x.u.toLowerCase()), ct = cu || doanMix(x.mat); return { ...x, ct, chay: !!cu, von: vonMix(ct), thieu: ct.filter(([k]) => cfg('giavon')?.gia?.[k] == null).map(([k]) => k) }; }); });
const keMix = ct => ct.map(([m, k]) => `<span>${esc(tenKg(m))} ${f0.format(k * 1000)} g</span>`).join(' + ');
function mucMix() {
  const ds = dsMix(); if (!ds.length) return ''; const cho = ds.filter(x => !x.chay && x.von != null), th = [...new Set(ds.flatMap(x => x.thieu))];
  return `<section class="cach"><div class="dautm"><h2>Nhóm mix</h2></div><p class="mo nho duoi_">Chọn loại nho đang đóng, app tính giá vốn từng hộp. Bấm vào một mã để sửa số gram.</p>
  <div class="hanh"><button class="nut" data-lam="hop" data-hop="mixnhom">Chọn nho và tính giá vốn</button></div>${cho.length ? `<p class="bao">${cho.length} mã đủ giá nho nhưng chưa áp dụng.</p>` : ''}
  <ul class="muc_ mix">${ds.map(x => `<li><button type="button" data-lam="hop" data-hop="mixma" data-id="${esc(x.id)}"><span><b>${esc(x.mat)}</b><span class="mo nho">${keMix(x.ct)}</span></span><span class="so_"><b>${x.von == null ? '–' : f0.format(x.von)}</b><span class="mo nho">${x.thieu.length ? 'thiếu giá nho' : x.chay ? 'đang dùng' : 'chưa áp dụng'}</span></span>${ic('phai')}</button></li>`).join('')}</ul>
  ${th.length ? `<p class="mo nho tren_">Loại chưa có giá nhập một thùng, bấm để điền:</p><div class="hanh">${th.map(m => `<button class="nut phu" data-lam="hop" data-hop="hangmoi" data-id="${esc((NHO_KHAC.find(t => maKg(t) === m) || tenKg(m)) + '|kg')}">${esc(tenKg(m))}</button>`).join('')}</div>` : ''}</section>`;
}
const chonNho = (loai, sang) => loai.map(m => [m, tenKg(m) + (cfg('giavon')?.gia?.[m] == null ? ' (chưa có giá)' : ', ' + f0.format(cfg('giavon').gia[m]) + ' đ/kg')]).filter(([m]) => !sang || /^NHO/.test(m));
/* Ghi công thức cho các mã đã chọn; hoàn tác trả lại bảng nối cũ. */
function luuMix(doi_) { const q = cfg('quydoi') || { ds: [] }, k = (a, b) => T.gonTen(a).toLowerCase() + '|' + b.toLowerCase(), moi = new Map(doi_.map(x => [k(x.mat, x.u), x])); luuNhap(null, null, 'Đã áp dụng giá vốn cho ' + doi_.length + ' mã mix.'); ghi('cfg', 'quydoi', { ...q, ds: [...q.ds.filter(([a, b]) => !moi.has(k(a, b))), ...doi_.map(x => [x.mat, x.u, x.ct.map(([m, n]) => m + '*' + n).join('+')])] }); }
function xemMix(ds, ten) {
  const cu = new Map(dsMix().map(x => [x.id, x])), chay = ds.filter(x => vonMix(x.ct) != null), hut = ds.filter(x => vonMix(x.ct) == null), gk = giaKenh(tuanXem()).ds;
  const dong = chay.map(x => { const c = cu.get(x.id), v = vonMix(x.ct), k = gk.filter(y => y.mat === x.mat && y.u === x.u).map(y => { const l = y.gia * (1 - y.ck) - v; return `<span class="mo ${l < 0 ? 'manh do' : ''}">${esc(y.ht)}: ${so_(l)}</span>`; }).join(''); return [esc(x.mat) + `<span class="mo nho">${keMix(x.ct)}</span>`, c?.chay && c.von != null ? f0.format(c.von) : 'chưa có', `<b>${f0.format(v)}</b>`, k || '–']; });
  return { ten, nut: chay.length ? 'Áp dụng' : null, than: `${dong.length ? bang2(['Mã mix', 'Đang dùng', 'Giá vốn mới', `Lãi mỗi hộp ${soTuan(tuanXem())}`], dong) : ''}${hut.length ? `<p class="bao">${hut.length} mã chưa tính được vì thiếu giá nho: ${hut.map(x => `<span>${esc(x.mat)}</span>`).join(', ')}.</p>` : ''}<p class="mo">Lãi đã trừ chiết khấu, chưa trừ hộp và công đóng gói. Giá mới tính cho tuần này. Những tuần đã chốt giữ nguyên.</p>`, luu: () => { luuMix(chay); } };
}
/* Loại hết mùa (het = ngày người dùng báo): không nhắc bổ sung giá cho tới khi có giá nhập mới. */
const hetMua = x => !!x.het && !x.thung, laHet = mat => { const n = nhap(), h = mat.toLowerCase(); return Object.keys(n.sp).some(t => hetMua(n.sp[t]) && h.startsWith(tenSp(t).toLowerCase())); };
/* ---------- 6c. Chốt giá vốn theo tuần ---------- */
/* Những mã có ở cả hai bộ giá vốn mà khác giá. Mã chỉ có ở một bên thì tuần đã chốt lấy giá bổ sung nên không tính là khác. */
const khacGia = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(m => a[m] != null && b[m] != null && Math.abs(a[m] - b[m]) >= .5).sort((x, y) => x.localeCompare(y, 'vi'));
const ngayMay = l => { const d = new Date(l); return d.getDate() + '.' + (d.getMonth() + 1); };
function mucChot() {
  const nay = tuanNay(), g = cfg('giavon')?.gia || {}, l = dsChot().filter(t => t < nay).reverse(); if (!Object.keys(g).length) return '';
  return `<section class="cach"><div class="dautm"><h2>Giá vốn theo tuần</h2></div><p class="mo nho duoi_">Mỗi tuần một bộ giá vốn. Cập nhật trong tuần nào thì chỉ tính cho tuần đó. Thứ Hai kế tiếp app tự chốt, từ đó giá của tuần cố định. Mã lúc chốt còn trống thì nhập sau vẫn được tính.</p>
  <ul class="muc_"><li><div class="dongct"><span><b>${tenW(nay)}</b><span class="mo nho">${khoang(nay)}</span></span><span class="mo nho">Đang dùng, sẽ chốt thứ Hai <span>${ngan(T.luiNgay(nay, 7))}</span></span></div></li>${l.map(t => { const c = D.chot.get(t), k = khacGia(c.gia || {}, g).length; return `<li><button type="button" data-lam="hop" data-hop="chottuan" data-id="${t}"><span><b>${tenW(t)}</b><span class="mo nho">${khoang(t)}</span></span><span class="mo nho"><span>Đã chốt ${ngayMay(c.luc)}</span>, <span>${k ? `${k} mã khác giá hiện tại` : 'giống giá hiện tại'}</span></span>${ic('phai')}</button></li>`; }).join('')}</ul></section>`;
}
/* Một loại hàng trên trang Giá vốn. mo = mở sẵn, dùng khi tìm ra ít kết quả. */
function hangGv(x, q = '', mo = false) {
  const n = nhap(), g = cfg('giavon') || { gia: {} }, id = 'gv|' + (q ? 'tim|' + q + '|' : '') + x.t; return `<details class="gapl gv" data-mo="${esc(id)}" ${S.mo[id] ?? mo ? 'open' : ''}><summary>${ic('phai')}<span class="t"><b>${esc(tenSp(x.t))}</b><span class="mo nho">${x.xx ? `<span>${esc(hoaDau(x.xx))}</span>${x.ngay || !hetMua(x) ? ', ' : ''}` : ''}${x.ngay ? `<span>nhập ${ngan(x.ngay)}</span>` : hetMua(x) ? '' : '<span>chưa ghi ngày nhập</span>'}</span></span><span class="so_"><b>${x.thung ? f0.format(x.thung) : hetMua(x) ? 'hết mùa' : 'chưa có'}</b><span class="mo nho">${x.goiT !== undefined ? 'một gói' : 'một thùng'}</span></span></summary>
    <div class="gvt"><p class="mo nho"><span>Chưa gồm VAT.</span> ${x.thung ? `<span>Gồm VAT ${pt(x.vat ?? .05)}: ${f0.format(x.thung * (1 + (x.vat ?? .05)))}.</span>` : ''} ${[x.kg && `<span>${f1.format(x.kg)} kg</span>`, x.trai && `<span>${x.trai} trái</span>`, x.goiT === undefined && x.hop && `<span>${x.hop} hộp</span>`, x.goiT && `<span>${x.goiT} gói mỗi thùng</span>`].filter(Boolean).join(', ')}</p>${x.ghi ? `<p class="mo nho">${esc(x.ghi)}</p>` : ''}
    <div class="scroll"><table class="bgia"><thead><tr><th class="name">Mã bán</th><th>Cách chia</th><th>Giá vốn</th></tr></thead><tbody>${x.ma.map(m => { const y = tinhMa(n, m), dd = g.gia[m], k = x.khac.includes(m); return `<tr><td class="name">${esc(T.tenMa(m))}</td><td class="cc">${giaiMa(n, m)}</td><td class="${k ? 'vang' : ''}"><b>${y ? f0.format(y.von) : '–'}</b>${k ? `<span class="mo">đang dùng ${f0.format(dd)}</span>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
    <div class="nutgv"><button class="nut phu" data-lam="hop" data-hop="nhapsp" data-id="${esc(x.t)}">Cập nhật giá</button>${x.khac.length ? `<button class="nut" data-lam="hop" data-hop="giamoi" data-id="${esc(x.t)}">Dùng giá mới</button>` : x.thung ? `<button class="nut ${x.dung ? 'phu' : ''}" data-lam="gvdung" data-id="${esc(x.t)}">${ic('dau')}${x.dung ? 'Bỏ đánh dấu' : 'Giá này đúng'}</button>` : ''}</div></div></details>${x.dung ? `<span class="dungr">${ic('dau')}<span>Đúng, kiểm ${ngan(x.dung)}</span></span>` : ''}`;
}
/* Tìm theo tên loại hàng, xuất xứ, mã bán hoặc tên trong sổ Misa. Gõ không dấu cũng được. */
function dsGv() {
  const q = khongDau(S.timgv.trim()), tu = q.split(/\s+/), co = (...l) => { const s = khongDau(l.join(' ') + l.map(x => NGU.tim(x)).join(' ')); return tu.every(t => s.includes(t)); }; if (!q) return '';
  const ten = {}; for (const [t, , ct] of cfg('quydoi')?.ds || []) for (const p of String(ct).split('+')) (ten[p.split('*')[0].trim()] ||= []).push(t);
  const l = dsSp().filter(x => { const d = [tenSp(x.t), x.xx || '']; return co(...d) || x.ma.some(m => co(...d, T.tenMa(m)) || (ten[m] || []).some(t => co(t))); }), mix = dsMix().filter(x => co(x.mat)), cv = chuaVon().filter(x => !laMix(x.mat) && !laHet(x.mat) && co(x.mat));
  if (!l.length && !mix.length && !cv.length) return '<p class="mo">Không có mặt hàng nào khớp.</p>';
  const dong = (hop, id, t, nho, so, chu) => `<li><button type="button" data-lam="hop" data-hop="${hop}"${id ? ` data-id="${esc(id)}"` : ''}><span><b>${esc(t)}</b><span class="mo nho">${nho}</span></span><span class="so_"><b>${so}</b><span class="mo nho">${chu}</span></span>${ic('phai')}</button></li>`;
  return `${l.length ? `<div class="gvs">${l.map(x => `<div>${hangGv(x, q, l.length <= 3)}</div>`).join('')}</div>` : ''}${mix.length ? `<h3 class="tren_">Nhóm mix</h3><ul class="muc_ mix">${mix.map(x => dong('mixma', x.id, x.mat, keMix(x.ct), x.von == null ? '–' : f0.format(x.von), x.thieu.length ? 'thiếu giá nho' : x.chay ? 'đang dùng' : 'chưa áp dụng')).join('')}</ul>` : ''}${cv.length ? `<h3 class="tren_">Đang bán, chưa có giá vốn</h3><ul class="muc_ mix">${cv.map(x => dong(x.ma ? 'noima' : 'hangmoi', x.ma ? '' : x.mat + '|' + x.u, x.mat, `Bán theo ${dvn(x.u)}`, 'chưa có', x.ma ? 'bấm để nối tên' : 'bấm để nhập giá')).join('')}</ul>` : ''}`;
}
function trangVon() {
  const n = nhap(), ds = dsSp(), g = cfg('giavon') || { gia: {} }, dung = ds.filter(x => x.dung), cv = chuaVon(), noi = cv.filter(x => x.ma), trong = cv.filter(x => !x.ma && !laHet(x.mat) && !laMix(x.mat)), khac = ds.filter(x => x.khac.length), thieuT = ds.filter(x => x.goiT === 0 && x.ds), khongGia = ds.filter(x => !x.thung && !x.het), dg = dongGoi0(n), cu = ds.filter(x => x.ds && x.thung && cu_(x)), tong = g28().filter(o => !o.tang).reduce((s, o) => s + o.ds, 0), thieuTien = cv.reduce((s, x) => s + x.ds, 0);
  const muc = [];
  if (noi.length) muc.push([noi.reduce((s, x) => s + x.ds, 0), `Nối ${noi.length} mặt hàng đã có giá vốn nhưng tên trong sổ chưa khớp`, `${noi.slice(0, 3).map(x => `<span>${esc(x.mat)}</span>`).join(', ')}${noi.length > 3 ? ` <span>và ${noi.length - 3} mã khác</span>` : ''}.`, `<button data-lam="hop" data-hop="noima">Xem và nối</button>`]);
  if (khac.length) muc.push([1e15, `${khac.length} loại có giá nhập mới, app chưa dùng`, khac.map(x => `<span>${esc(tenSp(x.t))}</span>`).join(', ') + '.', khac.map(x => `<button data-lam="hop" data-hop="giamoi" data-id="${esc(x.t)}">So giá ${esc(tenSp(x.t))}</button>`).join('')]);
  if (trong.length) muc.push([trong.reduce((s, x) => s + x.ds, 0), `${trong.length} mặt hàng đang bán chưa có giá nhập`, `<span>Bán ${tien(trong.reduce((s, x) => s + x.ds, 0))} trong 4 tuần.</span> <span>Lớn nhất:</span> ${trong.slice(0, 3).map(x => `<span>${esc(x.mat)}</span>`).join(', ')}.`, `<button data-lam="hop" data-hop="dsthieu">Nhập giá</button>`]);
  if (dg.length) muc.push([5e8, `Chi phí đóng gói của ${dg.length} mã hộp và túi đang là 0`, 'Hộp nhựa, túi, tem và công đóng gói chưa tính, nên lãi thật thấp hơn lãi đang hiện.', '<button data-lam="hop" data-hop="donggoi">Nhập chi phí đóng gói</button>']);
  if (thieuT.length) muc.push([thieuT.reduce((s, x) => s + x.ds, 0), `${thieuT.length} loại chưa có số gói mỗi thùng`, `${thieuT.map(x => `<span>${esc(tenSp(x.t))}</span>`).join(', ')}. Thiếu số này thì không tính được lãi mỗi thùng.`, `<button data-lam="hop" data-hop="nhapsp" data-id="${esc(thieuT[0].t)}">Điền ${esc(tenSp(thieuT[0].t))}</button>`]);
  if (cu.length) muc.push([1e6, `${cu.length} loại chưa rõ ngày nhập hoặc giá đã quá ${MOI} ngày`, 'Mỗi lô mới về, bấm vào loại hàng bên dưới, nhập giá và ngày nhập, kể cả khi giá không đổi.', '']);
  if (khongGia.length) muc.push([1, `${khongGia.length} loại chưa có giá thùng`, khongGia.map(x => `<span>${esc(tenSp(x.t))}</span>`).join(', ') + '.', `<button data-lam="hop" data-hop="nhapsp" data-id="${esc(khongGia[0].t)}">Điền ${esc(tenSp(khongGia[0].t))}</button>`]);
  muc.sort((a, b) => b[0] - a[0]);
  return `<section class="bang"><div class="rong"><h1>${ds.length ? `Đã kiểm ${dung.length}/${ds.filter(x => !hetMua(x)).length} loại hàng` : 'Chưa có bảng giá nhập'}</h1><p>${ds.length ? `<span>Giá vốn đang phủ ${pt(tong ? 1 - thieuTien / tong : 0)} doanh số 4 tuần gần nhất.</span> ${n.nguon ? `<span>Nguồn: ${esc(n.nguon)}.</span>` : ''}` : 'Nạp file có hai sheet Giá vốn và Quy cách bán.'}</p><div class="hanh"><button class="nut" data-lam="nap">${ic('nap')}Nạp file giá vốn</button><button class="nut phu" data-lam="xuatvon">${ic('tai')}Xuất file nhập giá</button></div></div></section>${khongKho()}
  ${ds.length ? `<div class="rong"><section class="cach"><label class="o"><span class="mo nho">Tìm sản phẩm</span><input id="timgv" type="search" value="${esc(S.timgv)}" autocomplete="off" placeholder="Ví dụ: nho 450g, dâu, hồng"></label><div id="dsgv">${dsGv()}</div></section></div>` : ''}
  <div class="rong haicot" id="gvcon" ${S.timgv.trim() ? 'hidden' : ''}><div>${mucChot()}${mucMix()}${muc.length ? `<section class="cach"><div class="dautm"><h2>Nên bổ sung theo thứ tự này</h2></div><ol class="ds yk">${muc.map(([, t, c, b]) => `<li class="cb"><h3>${t}</h3><p>${c}</p>${b ? `<div class="nuts">${b}</div>` : ''}</li>`).join('')}</ol></section>` : ''}</div>
  <section class="cach"><div class="dautm"><h2>Từng loại hàng</h2></div><p class="mo nho duoi_">Bấm vào một loại để xem cách chia ra từng mã. Đúng rồi thì bấm “Giá này đúng”. Loại bán nhiều nhất 4 tuần qua xếp trước.</p><div class="gvs">${ds.map(x => `<div>${hangGv(x)}</div>`).join('')}</div></section></div>`;
}

/* ---------- 7. Hộp thoại ---------- */
const bang2 = (dau, d) => `<div class="scroll"><table class="cts"><thead><tr>${dau.map((x, i) => `<th${i ? '' : ' class="name"'}>${x}</th>`).join('')}</tr></thead><tbody>${d.map(r => `<tr>${r.map((x, i) => `<td${i ? '' : ' class="name"'}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const timGia = id => giaKenh(tuanXem()).ds.find(x => x.id === id);
/* Lưu giá nhập và tính lại giá vốn đang dùng. Bản cũ được giữ để hoàn tác. */
function luuNhap(n, gv, chu) { const n0 = cfg('gianhap'), g0 = cfg('giavon'), q0 = cfg('quydoi'); if (n) ghi('cfg', 'gianhap', { ...n, luc: new Date().toISOString() }); if (gv) ghi('cfg', 'giavon', gv); tin(chu, 'Hoàn tác', () => { if (n && n0) ghi('cfg', 'gianhap', n0); if (gv && g0) ghi('cfg', 'giavon', g0); if (cfg('quydoi') !== q0 && q0) ghi('cfg', 'quydoi', q0); }); }
const soDoi = (g, moi, cac) => cac.filter(m => moi.gia[m] != null && (g.gia[m] == null || Math.abs(moi.gia[m] - g.gia[m]) >= .5)).map(m => [esc(T.tenMa(m)), g.gia[m] == null ? 'chưa có' : f0.format(g.gia[m]), `<b>${f0.format(moi.gia[m])}</b>`]);
/* Hai dòng về một thùng: chứa bao nhiêu đơn vị và giá vốn cả thùng. Hàng bán nguyên thùng thì giá vốn ở trên đã là một thùng nên chỉ thêm số hộp hoặc kg bên trong. */
function dongThung(x) {
  if (x.motT || x.motS) return [];
  if (x.u === 'Thùng') { const [ma, n] = x.ma?.length === 1 ? x.ma[0] : [], m = nhap().ma[ma], s = m && nhap().sp[m.sp]; if (!m || !(m.sl > 0) || n !== 1) return []; const t = [`${f1.format(m.sl)} ${m.theo === 'hop' && /túi/i.test(m.ghi || '') ? 'túi' : THEO[m.theo]}`, m.theo !== 'kg' && s?.kg && Math.abs((s[m.theo] || 0) - m.sl) < .01 ? `${f1.format(s.kg)} kg` : ''].filter(Boolean).map(y => `<span>${y}</span>`).join(', '); return [['Trong một thùng', t, t]]; }
  const c = v => v ? f1.format(v) : 'chưa có', g = (v, t) => v == null || !t ? '–' : f0.format(Math.round(v * t));
  return [[`Số ${dvn(x.u)} mỗi thùng`, c(x.thung), c(x.thungS)], ['Giá vốn mỗi thùng', g(x.von, x.thung), g(x.vonS, x.thungS)]];
}
const HOP = {
  chottuan: a => { const c = D.chot.get(a.id), g = cfg('giavon')?.gia || {}, t = tenW(a.id); if (!c) return { ten: 'Giá vốn theo tuần', than: '<p>Tuần này chưa chốt.</p>' };
    const k = khacGia(c.gia || {}, g), s = v => v == null ? 'chưa có' : f0.format(Math.round(v)), cuoi = a.id === T.luiNgay(tuanNay(), -7), nay = banGia(a.id) || {}, moi = k.length > 0 || ['thung', 'dong'].some(q => Object.keys(c[q] || {}).some(m => nay[q]?.[m] != null && Math.abs(nay[q][m] - c[q][m]) > .001)) || (c.ds || []).some(x => { const y = nay.ds?.find(z => z[0] === x[0] && z[1] === x[1]); return y && y[2] !== x[2]; }), bu = Object.keys(g).filter(m => g[m] != null && c.gia?.[m] == null).length;
    return { ten: `Giá vốn ${t}`, than: `<p><span>Đã chốt lúc ${DH.gioPhut(c.luc)} ngày ${ngayMay(c.luc)}, ${Object.keys(c.gia || {}).length} mã.</span> ${c.nguon ? `<span>Nguồn: ${esc(c.nguon)}.</span>` : ''}</p>${k.length ? `<h3>${k.length} mã khác giá hiện tại</h3>${bang2(['Mã bán', `Giá ${t}`, 'Hiện tại'], k.map(m => [esc(T.tenMa(m)), `<b>${s(c.gia[m])}</b>`, s(g[m])]))}` : '<p>Mọi mã giống giá hiện tại.</p>'}${bu ? `<p class="mo">${bu} mã lúc chốt chưa có giá, đã lấy theo giá nhập sau.</p>` : ''}${cuoi && moi ? `<p class="mo">Cập nhật file trễ sang thứ Hai mà giá đó là của ${t} thì bấm chốt lại. Lãi ${t} sẽ tính theo giá hiện tại.</p>` : ''}`,
      ...(cuoi && moi ? { nut: `Chốt lại ${t} theo giá hiện tại`, luu: () => { ghi('chot', a.id, banGia(a.id, 1)); tin(`Đã chốt lại giá vốn ${t}.`, 'Hoàn tác', () => ghi('chot', a.id, c)); } } : {}) }; },
  giade: a => { const x = timGia(a.id); if (!x) return { ten: 'Báo giá', than: '<p>Không còn dòng này trong tuần đang xem.</p>' };
    const tu = tuanXem(), k1 = tenW(tu), k2 = tenW(T.luiNgay(tu, 7)), o = v => v == null ? '–' : f0.format(Math.round(v)), dong = (t, f) => [t, o(f(x.nay)), `<b>${o(f(x.moi))}</b>`], ls = [];
    for (let i = 0; i < 6; i++) { const t = T.luiNgay(tu, -7 * i); if (!T.chuoiNgay(t, T.luiNgay(t, 6)).some(n => D.ngay.has(n))) break; const y = giaKenh(t).ds.find(z => z.id === x.id); ls.push([soTuan(t), y ? f0.format(y.gia) : '–', y ? sl(y.sl) : '0', y?.nay.laiT == null ? '–' : nghin(y.nay.laiT)]); }
    return { ten: x.mat, nut: x.vonS == null ? 'Lưu giá' : 'Chốt giá này', xoa: x.chot != null && 'Về giá đề xuất', than: `<p><span>${esc(x.ht)}</span>. <span>${LOAI[x.loai]}.</span> ${x.loai === 'giam' ? `<span>Phải bán thêm ${pt(x.hoa)} thì lãi mới bằng lúc chưa giảm.</span>` : x.doi > .1 && x.chot == null ? '<span>Mức tăng hơn 10%, nên đi hai bước hoặc xin giảm chiết khấu.</span>' : ''}</p>
      ${bang2([`<span>Một ${dvn(x.u)}</span>`, k1, k2], [dong('Giá chào', y => y.gia), dong(`Thu về sau chiết khấu ${pt(x.ck, 1)}`, y => y.nhan), ['Giá vốn', o(x.von), o(x.vonS)], ...dongThung(x), dong('Lãi net', y => y.lai), ['Lãi net, %', pt(x.nay.pct, 1), `<b>${pt(x.moi.pct, 1)}</b>`], dong('Lãi net mỗi thùng', y => y.laiT)])}
      <p class="mo nho">${x.san ? `<span>Giá thấp nhất để lãi đủ ${f0.format(NG().laiThung)} đ mỗi thùng: ${f0.format(x.san)}.</span> ` : ''}${x.cac?.length ? `<span>Trong tuần còn bán giá ${x.cac.map(p => f0.format(p)).join(', ')}.</span>` : ''}</p>
      ${DH.o('gia', `Giá chốt cho ${k2}, đồng`, f0.format(x.de), { so: 1, can: 1 })}<h3>Các tuần trước</h3>${bang2(['Tuần', 'Giá', 'Số lượng', 'Lãi mỗi thùng, nghìn'], ls)}`,
      luu: f => { const v = DH.soGo(f.gia); if (!v) return 'Nhập giá bằng số.'; chotGia(x, v); }, boXoa: () => chotGia(x, null) }; },
  nhapsp: a => { const n = nhap(), s = n.sp[a.id] || {}, theoGoi = s.goiT !== undefined, moi = a.moi; if (moi) { const n1 = { ...n, sp: { ...n.sp, [a.id]: moi } }, cac = maCuaSp(n, a.id), g = cfg('giavon'), gv = apGia(g, n1, cac), d = soDoi(g, gv, cac);
      return { ten: tenSp(a.id), nut: 'Xác nhận', than: `${s.thung ? `<table><tbody><tr><td>Giá nhập cũ</td><td>${f0.format(s.thung)}</td></tr><tr><td>Giá nhập mới</td><td><b>${f0.format(moi.thung)}</b></td></tr><tr class="tong"><td>Chênh</td><td>${moi.thung >= s.thung ? '+' : '−'}${f0.format(Math.abs(moi.thung - s.thung))} <span>(${dauPt(moi.thung / s.thung - 1)})</span></td></tr></tbody></table>` : ''}${d.length ? `<h3>${d.length} mã đổi giá vốn</h3>${bang2(['Mã bán', 'Đang dùng', 'Giá mới'], d)}` : '<p>Giá vốn các mã không đổi, chỉ cập nhật ngày nhập và quy cách.</p>'}<p class="mo">Giá mới tính cho tuần này. Những tuần đã chốt giữ nguyên.</p>`, luu: () => { luuNhap(n1, gv, 'Đã cập nhật ' + tenSp(a.id) + '.'); } }; }
    const so = v => v ? f3.format(Math.round(v * 1000) / 1000) : '';
    return { ten: tenSp(a.id), nut: 'Xem thay đổi', giu: true, than: `<p class="bao">${s.thung ? `<span>Giá đang ghi: ${f0.format(s.thung)} chưa VAT, ${f0.format(s.thung * (1 + (s.vat ?? .05)))} gồm VAT.</span>` : 'Chưa có giá nhập.'}</p>${DH.doiO(DH.o('gia', theoGoi ? 'Giá nhập một gói, đồng' : 'Giá nhập một thùng, đồng', s.thung ? f0.format(s.thung) : '', { so: 1, can: 1 }), DH.o('vat', 'Giá này', '0', { ds: [['0', 'Chưa gồm VAT'], ['1', 'Đã gồm VAT']] }))}${DH.doiO(DH.o('ngay', 'Ngày nhập', homNay(), { kieu: 'date' }), theoGoi ? DH.o('goiT', 'Số gói một thùng', so(s.goiT), { so: 1 }) : DH.o('kg', 'Số kg một thùng', so(s.kg), { so: 1 }))}${theoGoi ? '' : DH.doiO(DH.o('trai', 'Số trái một thùng', so(s.trai), { so: 1 }), DH.o('hop', 'Số hộp hoặc túi một thùng', so(s.hop), { so: 1 }))}${DH.o('ghi', 'Ghi chú', s.ghi || '', { dai: 2 })}`,
      luu: f => { const v = DH.soGo(f.gia), L = k => DH.soGo(f[k], 1) || null, vat = s.vat ?? .05; if (!v) return 'Nhập giá bằng số.'; const goc = !+f.vat && s.thung && Math.round(s.thung) === v, m = { ...s, thung: goc ? s.thung : +f.vat ? v / (1 + vat) : v, vat, ngay: f.ngay || null, ghi: f.ghi.trim(), dung: homNay() }; if (theoGoi) m.goiT = L('goiT') || 0; else { m.kg = L('kg'); m.trai = L('trai'); m.hop = L('hop'); const mat = maCuaSp(n, a.id).find(k => n.ma[k].sp === a.id && !m[n.ma[k].theo]); if (mat) return 'Cần số ' + THEO[n.ma[mat].theo] + ' một thùng để tính mã ' + T.tenMa(mat) + '.'; } DH.moHop('nhapsp', { id: a.id, moi: m }, S.hop.ve); } }; },
  mixnhom: a => { if (a.ds) return xemMix(a.ds, 'Giá vốn nhóm mix'); const ds = dsMix(), loai = loaiMix(), sang = x => x.ct.findIndex(([m]) => laNhoSang(m)), co = ds.filter(x => sang(x) >= 0);
    return { ten: 'Chọn nho cho nhóm mix', nut: 'Tính giá vốn', giu: true, than: `<p>Chọn loại nho đang đóng cho phần nho xanh, nho mẫu đơn. Các loại còn lại trong hộp giữ nguyên.</p>${DH.o('ca', 'Đổi cả nhóm sang', '', { ds: [['', 'Theo từng mã bên dưới'], ...chonNho(loai, 1)] })}<ul class="noi">${co.map(x => { const i = sang(x), k = x.ct.filter((_, j) => j !== i); return `<li>${DH.o('x' + ds.indexOf(x), x.mat + (k.length ? ', cùng ' + k.map(([m]) => tenKg(m)).join(', ') : ''), x.ct[i][0], { ds: chonNho(loai, 1) })}</li>`; }).join('')}</ul>`,
      luu: f => { DH.moHop('mixnhom', { ds: ds.map((x, j) => { const i = sang(x), m = i < 0 ? null : f.ca || f['x' + j]; return { id: x.id, mat: x.mat, u: x.u, ct: m ? x.ct.map((c, n) => n === i ? [m, c[1]] : c) : x.ct }; }) }, S.hop.ve); } }; },
  mixma: a => { if (a.ds) return xemMix(a.ds, a.ds[0].mat); const x = dsMix().find(y => y.id === a.id); if (!x) return { ten: 'Nhóm mix', than: '<p>Mã này không còn bán trong 4 tuần gần nhất.</p>' }; const loai = loaiMix(), n = Math.max(3, x.ct.length);
    return { ten: x.mat, nut: 'Tính giá vốn', giu: true, than: `<p>Chọn từng loại trong một ${dvn(x.u)} và số gram của loại đó.</p>${Array.from({ length: n }, (_, i) => DH.doiO(DH.o('m' + i, 'Loại ' + (i + 1), x.ct[i]?.[0] || '', { ds: [['', 'Không có'], ...new Map([...chonNho(loai), ...(x.ct[i] ? [[x.ct[i][0], chonNho([x.ct[i][0]])[0][1]]] : [])])] }), DH.o('g' + i, 'Số gram', x.ct[i] ? f1.format(x.ct[i][1] * 1000) : '', { so: 1 }))).join('')}`,
      luu: f => { const ct = new Map(); for (let i = 0; i < n; i++) { const m = f['m' + i], g = DH.soGo(f['g' + i], 1); if (!m && !g) continue; if (!m) return 'Chọn loại cho dòng ' + (i + 1) + '.'; if (!(g > 0)) return 'Nhập số gram cho ' + tenKg(m) + '.'; ct.set(m, (ct.get(m) || 0) + g / 1000); } if (!ct.size) return 'Chọn ít nhất một loại.'; const kg = T.nang(x.mat), tong = [...ct.values()].reduce((s, v) => s + v, 0); if (kg && Math.abs(tong - kg) > kg * .1) return 'Tổng đang là ' + f0.format(tong * 1000) + ' g, tên hàng ghi ' + f0.format(kg * 1000) + ' g. Kiểm lại số gram.'; DH.moHop('mixma', { ds: [{ id: x.id, mat: x.mat, u: x.u, ct: [...ct] }] }, S.hop.ve); } }; },
  giamoi: a => { const n = nhap(), g = cfg('giavon'), x = dsSp().find(y => y.t === a.id), gv = apGia(g, n, x.khac), d = soDoi(g, gv, x.khac); return { ten: tenSp(a.id), nut: d.length ? 'Dùng giá mới' : null, than: `${x.ghi ? `<p>${esc(x.ghi)}</p>` : ''}${bang2(['Mã bán', 'Đang dùng', 'Giá mới'], d)}<p class="mo">Giá mới tính cho tuần này. Những tuần đã chốt giữ nguyên.</p>`, luu: () => { luuNhap({ ...n, sp: { ...n.sp, [a.id]: { ...n.sp[a.id], dung: homNay() } } }, gv, 'Đã dùng giá mới của ' + tenSp(a.id) + '.'); } }; },
  noima: () => { const ds = chuaVon().filter(x => x.ma), g = cfg('giavon'); return { ten: 'Nối tên hàng với mã giá vốn', nut: ds.length ? 'Nối các dòng đã chọn' : null, than: ds.length ? `<p>App tìm mã theo tên, số trái, trọng lượng và xuất xứ. Dòng nào sai thì chuyển sang “Không nối”.</p><ul class="noi">${ds.map((x, i) => `<li>${DH.o('n' + i, x.mat + ', ' + dvn(x.u), '1', { ds: [['1', T.tenMa(x.ma) + ', ' + f0.format(g.gia[x.ma] ?? tinhMa(nhap(), x.ma).von)], ['0', 'Không nối']] })}</li>`).join('')}</ul>` : '<p>Mọi mặt hàng app nhận ra đều đã nối.</p>',
      luu: f => { const chon = ds.filter((_, i) => f['n' + i] === '1'); if (!chon.length) return 'Chưa chọn dòng nào.'; const q = cfg('quydoi'), n = nhap(), gv = apGia(g, n, chon.map(x => x.ma).filter(m => g.gia[m] == null)); luuNhap(null, gv, 'Đã nối ' + chon.length + ' mặt hàng.'); ghi('cfg', 'quydoi', { ...q, ds: [...q.ds, ...chon.map(x => [x.mat, x.u, x.ma])] }); } }; },
  dsthieu: () => { const ds = chuaVon().filter(x => !x.ma && !laHet(x.mat) && !laMix(x.mat)); return { ten: 'Hàng chưa có giá nhập', than: `<p class="mo">Xếp theo doanh số 4 tuần gần nhất. Làm từ trên xuống.</p><ul class="muc_">${ds.map(x => `<li><button type="button" data-lam="hop" data-hop="hangmoi" data-id="${esc(x.mat + '|' + x.u)}" data-ve="dsthieu"><span><b>${esc(x.mat)}</b><span class="mo nho">Bán theo ${dvn(x.u)}</span></span><span>${tien(x.ds)}</span></button></li>`).join('')}</ul>` }; },
  hangmoi: a => { const [mat, u] = a.id.split('|'); return { ten: mat, nut: 'Lưu giá', than: `<p>Nhập giá một thùng và số ${dvn(u)} trong thùng, app tự chia ra giá vốn.</p>${DH.doiO(DH.o('gia', 'Giá nhập một thùng, đồng', '', { so: 1, can: 1 }), DH.o('vat', 'Giá này', '0', { ds: [['0', 'Chưa gồm VAT'], ['1', 'Đã gồm VAT']] }))}${DH.doiO(DH.o('sl', `Số ${dvn(u)} một thùng`, u === 'Thùng' ? '1' : '', { so: 1, can: 1 }), DH.o('goi', `Chi phí đóng gói mỗi ${dvn(u)}`, '', { so: 1 }))}${DH.o('ngay', 'Ngày nhập', homNay(), { kieu: 'date' })}`,
      luu: f => { const v = DH.soGo(f.gia), k = DH.soGo(f.sl, 1); if (!v) return 'Nhập giá bằng số.'; if (!k) return 'Nhập số đơn vị trong một thùng.'; const ma = (mat + (u === 'Thùng' ? ' THÙNG' : u === 'kg' ? ' KG' : '')).toUpperCase(), n = nhap(), n1 = { ...n, sp: { ...n.sp, [ma]: { xx: '', thung: +f.vat ? v / 1.05 : v, vat: .05, hop: k, kg: null, trai: null, ghi: '', ngay: f.ngay || null, dung: homNay(), tay: 1 } }, ma: { ...n.ma, [ma]: { sp: ma, theo: 'hop', sl: 1, goi: DH.soGo(f.goi) || 0, tron: false, ghi: '' } } }, q = cfg('quydoi'); luuNhap(n1, apGia(cfg('giavon'), n1, [ma]), 'Đã lưu giá vốn ' + mat + '.'); ghi('cfg', 'quydoi', { ...q, ds: [...q.ds, [mat, u, ma]] }); } }; },
  donggoi: () => { const n = nhap(), ds = dongGoi0(n), h = ds.filter(m => /HỘP/.test(m)), t = ds.filter(m => !/HỘP/.test(m)); return { ten: 'Chi phí đóng gói', nut: 'Áp dụng', than: `<p>Gồm hộp hoặc túi, tem, màng bọc và công đóng cho một đơn vị. App cộng vào giá vốn các mã tự đóng gói đang ghi 0 đồng.</p>${DH.o('hop', `Mỗi hộp, đồng (${h.length} mã)`, '', { so: 1 })}${DH.o('tui', `Mỗi túi, đồng (${t.length} mã)`, '', { so: 1 })}<p class="mo">Mã nào khác mức chung thì báo Điều hành sửa riêng.</p>`,
      luu: f => { const a = DH.soGo(f.hop) || 0, b = DH.soGo(f.tui) || 0; if (!a && !b) return 'Nhập ít nhất một số.'; const cac = [...(a ? h : []), ...(b ? t : [])], ma = { ...n.ma }; for (const m of cac) ma[m] = { ...ma[m], goi: h.includes(m) ? a : b }; const n1 = { ...n, ma }, g = cfg('giavon'), khac = new Set(dsSp().flatMap(x => x.khac)), gia = { ...g.gia }; for (const m of cac) { const x = tinhMa(n1, m); if (x) gia[m] = khac.has(m) ? g.gia[m] + ma[m].goi : x.von; } luuNhap(n1, { ...g, gia, luc: new Date().toISOString() }, 'Đã cộng chi phí đóng gói cho ' + cac.length + ' mã.'); } }; }
};
/* Giữ giá chốt của tám tuần gần nhất. */
function chotGia(x, v) {
  const t = T.luiNgay(tuanXem(), 7), c = cfg('baogia') || {}, gia = { ...c.gia }, w = { ...gia[t] }; if (v == null) delete w[x.id]; else w[x.id] = v; gia[t] = w; for (const k of Object.keys(gia).sort().slice(0, -8)) delete gia[k];
  ghi('cfg', 'baogia', { gia, luc: new Date().toISOString() }); tin(v == null ? 'Đã về giá đề xuất.' : 'Đã chốt giá ' + x.mat + '.');
}

/* ---------- 8. Xuất Excel ---------- */
const DAU = { dam: 1, mau: 'FFFFFF', nen: '1D5B3A', xuong: 1, giua: 1 }, SO = { so: '#,##0' }, PT = { so: '0.0%' }, NHAP = { so: '#,##0', nen: 'FFF4C2', dam: 1 }, DO = { so: '#,##0', mau: 'C8102E', dam: 1 }, TIEU = { dam: 1, co: 15 }, MO = { mau: '5C6F63' };
const V = (v, s) => ({ v: v ?? null, s }), F = (f, v, s) => ({ v: v ?? null, f, s }), tenFile = s => s.replace(/[\\/:*?"<>|]/g, '-') + '.xlsx';
const ngayLuc = l => { const d = new Date(l); return T.iso(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
function xuatGia() {
  const tu = tuanXem(), b = giaKenh(tu), k1 = tenW(tu), k2 = tenW(b.sau), h = b.ds.some(x => x.ht === S.bgk) ? S.bgk : '', muc = NG().laiThung, tt = {}; for (const x of b.ds) cong(tt, x.ht, x.ds);
  const ds = b.ds.filter(x => !h || x.ht === h).sort((x, y) => tt[y.ht] - tt[x.ht] || (x.ht < y.ht ? -1 : x.ht > y.ht ? 1 : 0) || y.ds - x.ds), D0 = 6;
  const dau = ['Kênh', 'Sale', 'Mặt hàng', 'Đơn vị', 'Số lượng ' + k1, 'Hàng tặng', 'Chiết khấu', 'Giá vốn', 'Số đơn vị mỗi thùng', 'Giá ' + k1, 'Thu về ' + k1, 'Lãi net ' + k1, 'Lãi net mỗi thùng ' + k1, 'Giá đề xuất ' + k2, 'Thay đổi giá', 'Giá vốn ' + k2, 'Thu về ' + k2, 'Lãi net ' + k2, 'Lãi net, %', 'Lãi net mỗi thùng ' + k2, 'Giá thấp nhất đủ lãi', 'Ghi chú'];
  const dong = ds.map((x, i) => { const r = D0 + 1 + i, cv = x.von != null, ct = cv && x.thung, cs = x.vonS != null, cst = cs && x.thungS; return [x.ht, tenGoi(x.sale), x.mat, x.u, V(x.sl, { so: '#,##0.##' }), V(x.tang || null, { so: '#,##0.##' }), V(x.ck, PT), V(cv ? Math.round(x.von) : null, SO), V(ct ? Math.round(x.thung * 100) / 100 : null, { so: '#,##0.##' }), V(x.gia, SO), F(`J${r}*(1-G${r})`, x.nay.nhan, SO), cv ? F(`K${r}-H${r}`, x.nay.nhan - Math.round(x.von), x.nay.lai < 0 ? DO : SO) : null, ct ? F(`L${r}*I${r}`, x.nay.laiT, thieu(x.nay.laiT) ? DO : SO) : null, V(cs ? x.de : null, NHAP), cs ? F(`N${r}/J${r}-1`, x.doi, PT) : null, V(cs ? Math.round(x.vonS) : null, SO), cs ? F(`N${r}*(1-G${r})`, x.moi.nhan, SO) : null, cs ? F(`Q${r}-P${r}`, x.moi.nhan - Math.round(x.vonS), SO) : null, cs ? F(`R${r}/Q${r}`, x.moi.pct, PT) : null, cst ? F(ct && Math.abs(x.thung - x.thungS) < .005 ? `R${r}*I${r}` : `R${r}*${Math.round(x.thungS * 100) / 100}`, x.moi.laiT, { so: '#,##0', dam: 1 }) : null, V(x.san, SO), LOAI[x.loai] + (x.loai === 'giam' ? ', cần bán thêm ' + pt(x.hoa) : '') + (x.doi > .1 ? ', tăng hơn 10% nên đi hai bước' : '') + (x.chot != null ? ', giá đã chốt' : '') + (x.kieu === 'bq' ? ', giá hiện tại là bình quân' : '')]; });
  const A = D0 + 1, Z = D0 + dong.length, sum = (c, d) => `SUMPRODUCT(E${A}:E${Z},${c}${A}:${c}${Z})`, t0 = ds.reduce((s, x) => s + (x.nay.lai || 0) * x.sl, 0), t1 = ds.reduce((s, x) => s + (x.moi.lai || 0) * x.sl, 0);
  const doi = lanDoi(tu).filter(x => !h || x.ht === h), g = cfg('giavon') || { gia: {} };
  return { ten: tenFile(`Báo giá ${k2}${h ? ' ' + h : ''} (nội bộ)`), sheets: [
    { ten: 'Báo giá ' + k2, dinh: [D0, 3], loc: [D0, Z], rong: [15, 10, 34, 8, 10, 8, 9, 11, 10, 11, 11, 11, 12, 13, 9, 11, 11, 11, 9, 13, 12, 46], cao: { [D0 - 1]: 48 }, dong: [[V(`Báo giá ${k2} (${khoang(b.sau)})`, TIEU)], [V(`Giá đang bán lấy từ sổ Misa ${k1} (${khoang(tu)}). Giá chưa gồm VAT. Lãi net đã trừ chiết khấu và giá vốn. Mục tiêu ${f0.format(muc)} đồng mỗi thùng.`, MO)], [V(`Ô vàng là giá đề xuất, sửa vào đó thì các cột sau tự tính lại. ${g.nguon ? `Giá vốn theo ${/^Bảng/.test(g.nguon) ? '' : 'file '}${g.nguon}${g.luc ? ', cập nhật ' + ngan(ngayLuc(g.luc)) : ''}, xem sheet Nhập giá thùng và Giá vốn. ` : ''}File có giá vốn, không gửi ra ngoài.`, MO)], [V('Lãi net tuần nếu số lượng giữ nguyên', { dam: 1 }), null, null, null, null, null, null, null, null, null, V(k1, { dam: 1 }), F(sum('L'), t0, { so: '#,##0', dam: 1 }), null, null, null, null, V(k2, { dam: 1 }), F(sum('R'), t1, { so: '#,##0', dam: 1 })], [null], dau.map(x => V(x, DAU)), ...dong] },
    { ten: 'Đổi giá và số lượng', dinh: [3, 2], loc: [3, 3 + doi.length], rong: [15, 34, 8, 11, 8, 11, 11, 9, 11, 11, 10, 14, 14, 12], cao: { 2: 40 }, dong: [[V('Đổi giá thì số lượng ra sao, 8 tuần gần nhất', TIEU)], [V('So những ngày từ lúc đổi giá, nhiều nhất 7 ngày, với đúng những thứ đó của tuần trước.', MO)], ['Kênh', 'Mặt hàng', 'Đơn vị', 'Đổi từ ngày', 'Số ngày so', 'Giá cũ', 'Giá mới', 'Đổi giá', 'Số lượng trước', 'Số lượng sau', 'Đổi số lượng', 'Lãi net trước', 'Lãi net sau', 'Kênh khác'].map(x => V(x, DAU)), ...doi.map((x, i) => { const r = 4 + i; return [x.ht, x.mat, x.u, ngan(x.moc), x.soNgay, V(x.p0, SO), V(x.p1, SO), F(`G${r}/F${r}-1`, x.dp, PT), V(x.s0, { so: '#,##0.##' }), V(x.s1, { so: '#,##0.##' }), F(`J${r}/I${r}-1`, x.ds, PT), V(x.l0 == null ? null : Math.round(x.l0), SO), V(x.l1 == null ? null : Math.round(x.l1), x.l1 < x.l0 ? DO : SO), V(x.khac, PT)]; })] },
    /* Đúng hai sheet của file giá vốn người dùng cập nhật: một sheet điền theo thùng, một sheet từng mã đóng gói. */
    sheetNhap(), sheetVon()] };
}
function sheetVon() {
  const n = nhap(), g = cfg('giavon') || { gia: {} }, dong = dsSp().flatMap(x => x.ma.filter(m => n.ma[m].sp === x.t).map(m => { const y = tinhMa(n, m), q = n.ma[m]; return [T.tenMa(m), tenSp(x.t), x.xx || null, V(x.thung ? Math.round(x.thung) : null, SO), V(x.kg, { so: '#,##0.##' }), V(x.trai, SO), V(x.goiT !== undefined ? x.goiT || null : x.hop, SO), THEO[q.theo], V(q.sl, { so: '#,##0.###' }), V(q.goi || 0, SO), V(y?.thung ? Math.round(y.thung * 100) / 100 : null, { so: '#,##0.##' }), V(y ? Math.round(y.von) : null, SO), V(g.gia[m] == null ? null : Math.round(g.gia[m]), { so: '#,##0', dam: 1 }), x.ngay ? ngan(x.ngay) : null, x.dung ? ngan(x.dung) : null, x.ghi || null]; }));
  return { ten: 'Giá vốn', dinh: [2, 1], loc: [2, 2 + dong.length], rong: [34, 24, 12, 12, 8, 8, 10, 9, 9, 10, 11, 12, 12, 10, 10, 60], cao: { 1: 40 }, dong: [[V('Giá vốn từng mã đóng gói, chưa gồm VAT', TIEU)], ['Mã bán', 'Loại hàng', 'Xuất xứ', 'Giá nhập', 'Kg một thùng', 'Trái một thùng', 'Hộp hoặc gói một thùng', 'Chia theo', 'Số lượng', 'Chi phí đóng gói', 'Số đơn vị mỗi thùng', 'Giá vốn tính ra', 'Giá vốn đang dùng', 'Ngày nhập', 'Đã kiểm', 'Ghi chú'].map(x => V(x, DAU)), ...dong] };
}
/* File nhập giá: mỗi dòng là một thùng hàng nhập, bấm + thì xổ ra các mã đóng gói từ thùng đó. Gõ giá thùng, giá từng hộp, túi tự tính.
   Các mã nhập tay cùng một loại trái và cùng giá thùng được gom về một dòng. Cột ẩn giữ mã và số lúc xuất, để khi nạp lại chỉ nhận ô đã sửa. */
const NHAPGIA = 'Nhập giá thùng', DUOI = /\s+(?:(?:HỘP|TÚI|ỐNG|VỈ|GÓI)(?:\s.*)?|\d+\s*TRÁI(?:\s+KG)?|\d+(?:[.,]\d+)?\s*(?:KG|GR|G)|KG|THÙNG)$/;
const gocTen = t => { let s = t, x; while ((x = s.replace(DUOI, '')) !== s && x) s = x; return s; };
/* Một mã nhập tay chứa mấy trái hoặc mấy kg, đọc từ tên. */
const chuaMay = ma => { let m; if (/^.*\sTRÁI\sKG$/.test(ma)) return null; if (m = /(\d+)\s*TRÁI/.exec(ma)) return { theo: 'trai', sl: +m[1], tron: +m[1] > 1 }; if (m = /(\d+(?:[.,]\d+)?)\s*(KG|GR?)$/.exec(ma)) return { theo: 'kg', sl: parseFloat(m[1].replace(',', '.')) / (m[2] === 'KG' ? 1 : 1000), tron: true }; return /\sKG$/.test(ma) ? { theo: 'kg', sl: 1, tron: false } : null; };
function nhomThung() {
  const n = nhap(), m = new Map();
  for (const x of dsSp()) { const k = x.tay ? 'tay|' + gocTen(x.t) + '|' + Math.round(x.thung || 0) : x.t, g = m.get(k) || m.set(k, { cac: [], ds: 0, tay: !!x.tay, goc: x.tay ? gocTen(x.t) : x.t }).get(k); g.cac.push(x); g.ds += x.ds; }
  const ds = [...m.values()];
  for (const g of ds) { const x = g.cac[0]; g.goiT = x.goiT; g.gia = x.thung ? x.thung * (x.goiT || 1) : null; g.kg = x.kg || null; g.trai = x.trai || null;
    if (g.tay) for (const y of g.cac) { const c = chuaMay(y.t); if (c && c.sl === 1 && !(c.theo === 'kg' && c.tron)) g[c.theo] ||= y.hop; }
    g.ten = tenSp(g.cac.length === 1 && g.tay ? x.t : g.goc).replace(/ (newzealand|nam phi|rockit|cripps|dazzle|queen|chile|red|trung)(?![\p{L}])/gu, s => s.replace(/ \p{L}/gu, c => c.toUpperCase())); g.nhom = T.nhomCua(g.goc); g.ma = g.cac.flatMap(y => y.ma.filter(k => n.ma[k].sp === y.t)); }
  return ds;
}
/* Mã bán nguyên thùng: luôn bằng cả thùng, kể cả khi số kg, số trái đổi. */
const nguyenThung = (ma, m, s) => /THÙNG/.test(ma) && !m.sp2 && s.goiT === undefined && !s.tay && s[m.theo] > 0 && Math.abs(m.sl - s[m.theo]) < 1e-6;
function sheetNhap() {
  const n = nhap(), g0 = cfg('giavon') || { gia: {} }, tat = nhomThung(), D1 = 6, moi = chuaVon().filter(x => !x.ma && !laHet(x.mat) && !laMix(x.mat)), het = x => x.cac.every(hetMua);
  const tn = {}; for (const x of tat) cong(tn, x.nhom, x.ds); const ban = tat.filter(x => x.ds > 0 && !het(x)), nghi = tat.filter(x => !ban.includes(x)), tg = {}; for (const x of tat) cong(tg, x.goc, x.ds);
  const xep = (a, b) => tn[b.nhom] - tn[a.nhom] || a.nhom.localeCompare(b.nhom, 'vi') || tg[b.goc] - tg[a.goc] || a.goc.localeCompare(b.goc, 'vi') || b.ds - a.ds; ban.sort(xep); nghi.sort((a, b) => a.goc.localeCompare(b.goc, 'vi'));
  const MUC = { dam: 1, nen: 'DCE9DF' }, CHA = { dam: 1 }, OV = { so: '#,##0', nen: 'FFF4C2', dam: 1 }, OL = { so: '#,##0.##', nen: 'FFF4C2' }, OG = { nen: 'FFF4C2', giua: 1 }, KET = { so: '#,##0', dam: 1 }, LE = { so: '#,##0.##' }, NHAT = { mau: '5C6F63' }, dong = [], cap = [], hang = {};
  const them = (r, c) => { dong.push(r); cap[D1 + dong.length - 1] = c; return D1 + dong.length; }, muc = t => them([V(t, MUC), ...Array.from({ length: 11 }, () => V(null, MUC))], 0);
  const loai = [], ghepSau = [];
  const vietThung = x => {
    const s = x.cac[0], dungHop = !x.tay && x.goiT === undefined && x.ma.some(m => n.ma[m].theo === 'hop'), h0 = dungHop ? s.hop : null, khac = tat.filter(y => y !== x && x.tay && y.goc === x.goc && y.gia), r = D1 + dong.length + 1, vat = s.vat ?? .05;
    const ghi = [x.goiT !== undefined ? x.goiT > 1 ? 'Giá cả thùng ' + x.goiT + ' gói' : 'Đang ghi giá một gói. Có giá cả thùng thì gõ ở cột D, số gói ở cột H' : '', s.ghi && !/^Giá 1 (gói|hộp)/.test(s.ghi) ? s.ghi : '', khac.length ? 'Cùng loại nhưng đang có giá thùng khác: ' + [...new Set(khac.map(y => f0.format(y.gia)))].join(', ') : ''].filter(Boolean).join('. ');
    const ngay = x.cac.map(y => y.ngay || '').sort().pop();
    them([V(x.ten, CHA), s.xx ? hoaDau(s.xx) : null, V(x.gia ? Math.round(x.gia) : null, SO), V(null, OV), V(null, OG), V(x.kg, OL), V(x.trai, OL), dungHop ? V(h0, OL) : null, F(`IF(OR(D${r}="",C${r}=""),"",N${r}/C${r}-1)`, '', PT), V(x.ds ? Math.round(x.ds) : null, SO), ngay ? ngan(ngay) : null, V(ghi || null, NHAT), x.cac.map(y => y.t).join('|'), F(`IF(D${r}="",${x.gia || '""'},IF(E${r}="",D${r},D${r}/${1 + vat}))`, x.gia ?? ''), x.kg, x.trai, h0], 2);
    for (const y of x.cac) hang[y.t] = r;
    for (const m of x.ma) {
      const q = n.ma[m], y = tinhMa(n, m), i = D1 + dong.length + 1, s1 = n.sp[q.sp], c = x.tay && chuaMay(m), P = { kg: 'F', trai: 'G', hop: 'H' }[q.theo] + r, ca = nguyenThung(m, q, s1); let H, h, sua = 0;
      if (x.goiT !== undefined) { h = x.goiT || 1; H = V(h, OL); sua = 1; }
      else if (x.tay) { h = s1.hop; sua = 1; const o = c && (c.theo === 'kg' ? 'F' : 'G') + r, chia = c && (c.tron ? `INT(${o}/${c.sl}+0.000001)` : `${o}/${c.sl}`), co = c && x[c.theo], thu = co ? c.tron ? Math.floor(co / c.sl + 1e-6) : co / c.sl : null; H = !c || co && Math.abs(thu - h) > .001 ? V(h, OL) : F(co ? chia : `IF(${o}="",${h},${chia})`, h, OL); }
      else if (ca) { h = 1; H = V(1, LE); }
      else { h = q.sp2 ? null : y?.thung ?? null; H = q.sp2 ? null : F(q.tron ? `IFERROR(INT(${P}/${q.sl}+0.000001),"")` : `IFERROR(${P}/${q.sl},"")`, h ?? '', LE); }
      const goi = q.goi ? '+' + q.goi : '', f = q.sp2 ? null : ca ? `N${r}${goi}` : q.tron || x.tay || x.goiT !== undefined ? `N${r}/H${i}*${x.tay || x.goiT !== undefined ? q.sl : 1}${goi}` : `N${r}/${P}*${q.sl}${goi}`;
      const ten = T.tenMa(m), rut = ten.toLowerCase().startsWith(x.ten.toLowerCase() + ' ') ? ten.slice(x.ten.length + 1) : ten, chu = /^kg$/i.test(rut) ? 'Bán theo kg' : /^thùng$/i.test(rut) ? 'Nguyên thùng' : rut[0].toUpperCase() + rut.slice(1), cu = g0.gia[m];
      them([V('      ' + chu), null, V(cu == null ? null : Math.round(cu), SO), q.sp2 ? null : F(`IFERROR(${f},"")`, y ? y.von : '', KET), null, null, null, H, F(`IFERROR(IF(ABS(D${i}/C${i}-1)<0.0005,"",D${i}/C${i}-1),"")`, '', PT), null, null, V([q.sp2 ? 'Trộn nửa nửa với ' + tenSp(q.sp2) : '', q.goi ? 'Đã cộng đóng gói ' + f0.format(q.goi) : '', q.ghi || ''].filter(Boolean).join('. ') || null, NHAT), 'ma|' + m, null, null, null, sua ? h : null], 1);
      if (q.sp2) ghepSau.push([dong.length - 1, r, q, y, goi]);
    }
  };
  const vietMoi = () => { if (!moi.length) return; muc(`Đang bán nhưng chưa có giá vốn: ${moi.length} mặt hàng, bấm + để xem`); cap[D1 + dong.length - 1] = 2; for (const x of moi) { const r = D1 + dong.length + 1; them([V(x.mat, CHA), null, null, V(null, OV), V(null, OG), null, null, V(x.u === 'Thùng' ? 1 : null, OL), null, V(Math.round(x.ds), SO), null, V(x.u === 'Thùng' ? 'Gõ giá thùng ở cột D' : `Gõ giá thùng ở cột D và số ${dvn(x.u)} trong thùng ở cột H`, NHAT), 'moi|' + x.mat + '|' + x.u, null, null, null, null], 1); } };
  let truoc = null; for (const x of ban) { if (x.nhom !== truoc) muc((truoc = x.nhom) === 'Khác' ? 'Trái cây khác' : x.nhom); vietThung(x); }
  if (nghi.length) { muc('Bốn tuần qua không bán hoặc hết mùa'); nghi.forEach(vietThung); }
  vietMoi();
  for (const [i, r, q, y, goi] of ghepSau) { const b = hang[q.sp2]; if (b) dong[i][3] = F(`IFERROR((N${r}/F${r}+N${b}/F${b})/2*${q.sl}${goi},"")`, y ? y.von : '', KET); }
  const dau = ['Thùng hàng, mã đóng gói', 'Xuất xứ', 'Đang dùng', 'GIÁ MỚI', 'Đã gồm VAT? gõ x', 'Kg một thùng', 'Số trái một thùng (size)', 'Đóng được mỗi thùng', 'Tăng giảm', 'Doanh số 4 tuần', 'Ngày nhập', 'Ghi chú', 'ma', 'gia', 'kg', 'trai', 'hop'];
  return { soThung: ban.length, ten: NHAPGIA, dinh: [D1, 1], cap, anCot: [12, 13, 14, 15, 16], rong: [36, 12, 13, 14, 10, 9, 11, 12, 9, 15, 10, 70, 8, 8, 8, 8, 8], cao: { [D1]: 48 }, dong: [[V('Nhập giá vốn theo thùng', TIEU)], [V('1. Lô nào có giá mới thì gõ giá thùng vào ô vàng cột D. Không đổi thì để trống. Giá đã gồm VAT thì gõ x ở cột E.', MO)], [V('2. Bấm dấu + bên trái để xem thùng đó đóng ra hộp, túi nào, giá bao nhiêu. Bấm số 2 ở góc trên bên trái để mở hết, số 1 để gom lại.', MO)], [V('3. Kg, size hoặc số hộp mỗi thùng thay đổi thì sửa ô vàng cột F, G, H.', MO)], [V('4. Lưu file, vào app, mục Giá vốn, bấm Nạp file giá vốn. App cho xem lại rồi mới đổi giá.', MO)], dau.map(x => V(x, DAU)), ...dong] };
}
/* Đọc lại file nhập giá. Chỉ nhận ô đã sửa so với lúc xuất, phần còn lại giữ theo app. */
const laNhap = sh => sh.find(s => s.dong.some(r => r?.[12] === 'ma' && r[16] === 'hop'));
function docNhap(sh, tenF) {
  const s = laNhap(sh), n = nhap(), g = cfg('giavon'), q = cfg('quydoi'), sp = { ...n.sp }, ma = { ...n.ma }, doi = [], canh = [], loaiDoi = new Set(), maMoi = [], noi = [], o = v => v == null || v === '' ? null : typeof v === 'number' ? v : DH.soGo(v, 1), w = v => v == null ? 'chưa có' : f1.format(v), khac = (a, b) => a != null && Math.abs(a - (b ?? 0)) > 1e-6;
  const bat = s.dong.findIndex(r => r?.[12] === 'ma' && r[16] === 'hop'); let cha = null; const hop = (r, ten) => { const v = o(r[7]); if (v != null && !(v > 0)) throw new Error(`Số đóng được mỗi thùng của ${ten} phải là số lớn hơn 0. Nếu ô đó vẫn có số thì mở file bằng Excel, lưu lại rồi nạp.`); return v; };
  s.dong.slice(bat + 1).forEach((r, i) => {
    const id = r?.[12], dongSo = bat + 2 + i; if (typeof id !== 'string') return; const ten = T.sach(r[0]), moi = id.startsWith('ma|') ? null : o(r[3]), coVat = T.sach(r[4]) !== '';
    if (Number.isNaN(moi) || moi != null && !(moi > 0)) throw new Error(`Giá ở dòng ${dongSo} (${ten}) không phải là số.`);
    if (id.startsWith('moi|')) { const [, mat, u] = id.split('|'), h = hop(r, ten); if (moi == null) return; if (!h) throw new Error(`Dòng ${dongSo} (${mat}): cần số ${dvn(u)} trong một thùng ở cột H.`); if (q.ds.some(x => x[0] === mat && x[1] === u)) return; const k = (mat + (u === 'Thùng' ? ' THÙNG' : u === 'kg' ? ' KG' : '')).toUpperCase(); sp[k] = { xx: '', thung: coVat ? moi / 1.05 : moi, vat: .05, hop: h, kg: null, trai: null, ghi: '', ngay: homNay(), dung: homNay(), tay: 1 }; ma[k] = { sp: k, theo: 'hop', sl: 1, goi: 0, tron: false, ghi: '' }; loaiDoi.add(k); noi.push([mat, u, k]); doi.push([mat + ', giá một thùng', 'chưa có', f0.format(Math.round(sp[k].thung))]); return; }
    if (id.startsWith('ma|')) { const k = id.slice(3), x = ma[k], h = hop(r, ten); if (!x || !cha || r[16] == null || !khac(h, r[16])) return; const t = x.sp, a = sp[t], F_ = a.goiT !== undefined ? 'goiT' : 'hop'; if (!khac(h, a[F_])) return; doi.push([T.tenMa(k) + ', số mỗi thùng', w(a[F_]), w(h)]); if (F_ === 'goiT' && cha.gia == null) { sp[t] = { ...a, goiT: h, thung: a.goiT > 1 ? a.thung * a.goiT / h : a.thung }; } else sp[t] = { ...a, [F_]: h, ...(F_ === 'goiT' ? { thung: cha.gia / h } : {}) }; loaiDoi.add(t); return; }
    const cac = id.split('|').filter(t => sp[t]); cha = null; if (!cac.length) return; const x0 = sp[cac[0]], vat = x0.vat ?? .05, gia = moi == null ? null : coVat ? moi / (1 + vat) : moi, cu = x0.thung ? x0.thung * (x0.goiT || 1) : null; cha = { gia };
    if (gia != null) { const d = cu ? gia / cu - 1 : 0, cung = cu && Math.abs(gia - cu) < 1; if (Math.abs(d) > .3) canh.push(ten); doi.push([ten + ', giá một thùng' + (coVat ? ' chưa VAT' : '') + (Math.abs(d) > .3 ? ' (kiểm lại)' : ''), cu ? f0.format(Math.round(cu)) : 'chưa có', f0.format(Math.round(gia)) + (cung ? ', không đổi' : cu ? ' (' + dauPt(d) + ')' : '')]); for (const t of cac) { sp[t] = { ...sp[t], thung: gia / (sp[t].goiT || 1), ngay: homNay(), dung: homNay() }; if (sp[t].het) sp[t] = { ...sp[t], het: null }; loaiDoi.add(t); } }
    for (const [c, k, u, c0] of [[5, 'kg', 'kg một thùng', 14], [6, 'trai', 'số trái một thùng', 15], [7, 'hop', 'số hộp một thùng', 16]]) { const v = o(r[c]); if (Number.isNaN(v) || v != null && !(v > 0)) throw new Error(`Ô ${'ABCDEFGH'[c]}${dongSo} (${ten}) không phải là số lớn hơn 0.`); if (!khac(v, r[c0])) continue; doi.push([ten + ', ' + u, w(r[c0]), w(v)]); for (const t of cac) { for (const m in ma) if (ma[m].sp === t && ma[m].theo === k && nguyenThung(m, ma[m], sp[t])) ma[m] = { ...ma[m], sl: v }; sp[t] = { ...sp[t], [k]: v }; loaiDoi.add(t); } }
  });
  const n1 = { ...n, sp, ma, nguon: tenF, luc: new Date().toISOString() }, cac = [...new Set([...loaiDoi].flatMap(t => maCuaSp(n1, t)))], gv = apGia(g, n1, cac), so = cac.filter(m => gv.gia[m] != null && (g.gia[m] == null || Math.abs(gv.gia[m] - g.gia[m]) >= .5));
  for (const m of so) maMoi.push([T.tenMa(m) + ', giá vốn', g.gia[m] == null ? 'chưa có' : f0.format(Math.round(g.gia[m])), f0.format(Math.round(gv.gia[m]))]);
  if (!doi.length) return ['xacnhan', { ten: 'File nhập giá vốn', doi: [], ghi: [] }];
  return ['xacnhan', { ten: 'File nhập giá vốn', dau: `${doi.length} ô đã sửa, ${so.length} mã đóng gói đổi giá vốn.${canh.length ? ` ${canh.length} thùng lệch hơn 30%, kiểm lại trước khi áp dụng.` : ''}`, doi: [...doi, ...maMoi], ghi: [['cfg', 'gianhap', n1], ['cfg', 'giavon', { ...gv, nguon: tenF }], ...(noi.length ? [['cfg', 'quydoi', { ...q, ds: [...q.ds, ...noi] }]] : [])] }];
}
/* Bảng gửi cho một kênh: chỉ có giá chào, không có giá vốn, chiết khấu hay lãi. */
function xuatGui() {
  const tu = tuanXem(), b = giaKenh(tu), k2 = tenW(b.sau), h = S.bgk, ds = b.ds.filter(x => x.ht === h);
  return { ten: tenFile(`Bảng giá ${h} ${k2}`), sheets: [{ ten: 'Bảng giá', dinh: [4, 0], rong: [6, 44, 10, 16, 16, 12], cao: { 3: 32 }, dong: [[V(`Bảng giá ${h}`, TIEU)], [V(`Áp dụng ${khoang(b.sau)}.${b.sau.slice(0, 4)}. Giá chưa gồm VAT.`, MO)], [null], ['STT', 'Mặt hàng', 'Đơn vị', 'Giá hiện tại', 'Giá áp dụng', 'Thay đổi'].map(x => V(x, DAU)), ...ds.map((x, i) => [i + 1, x.mat, x.u, V(x.gia, SO), V(x.de, { so: '#,##0', dam: 1 }), F(`E${5 + i}/D${5 + i}-1`, x.doi, PT)])] }] };
}
const LAM = {
  bgx: e => { S.bgx = e.dataset.v; if (S.bgx) S.bgk = ''; DH.ve(); },
  xuatgia: () => DH.xuat(xuatGia), xuatgui: () => DH.xuat(xuatGui), xuatvon: () => DH.xuat(() => ({ ten: tenFile('Nhập giá vốn ' + ngan(homNay())), sheets: [sheetNhap(), sheetVon()] })),
  gvdung: e => { const n = nhap(), t = e.dataset.id, s = n.sp[t], cu = cfg('gianhap'); ghi('cfg', 'gianhap', { ...n, sp: { ...n.sp, [t]: { ...s, dung: s.dung ? null : homNay() } } }); tin(s.dung ? 'Đã bỏ đánh dấu.' : 'Đã đánh dấu đúng: ' + tenSp(t) + '.', 'Hoàn tác', () => ghi('cfg', 'gianhap', cu)); }
};
/* Ngày đại diện của tuần trang Báo giá đang xem. */
const ngayGia = () => T.dauTuan(ngayXem()) === tuanXem() ? ngayXem() : T.luiNgay(tuanXem(), 6);
DH.BG = { ngayGia, trangGia, bangSp, dsGv, trangVon, HOP, LAM, giaKenh, lanDoi, tuanXem, vonHang, tinhMa, apGia, chuaVon, dsSp, dsMix, doanMa, xuatGia, xuatGui, sheetVon, sheetNhap, laNhap, docNhap };
}
