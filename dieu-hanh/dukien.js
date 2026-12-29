/* Trang Dự kiến: từng sản phẩm còn bao nhiêu, bán bao nhiêu mỗi ngày, hàng nào sắp về, và tới ngày nào thì hết.
   Mọi số tính bằng thùng của sản phẩm đó. Tồn là tổng ba kho theo file mới nhất, đếm buổi sáng, nên bảng chạy từ chính ngày của file.
   Số bán mỗi ngày (cach) lấy theo một trong bốn cách:
     misa   số bán đúng thứ đó của tuần gần nhất đủ sổ, gồm hàng tặng, không gồm ký gửi
     kho    số kho giao hàng đã xuất, bình quân những ngày có file trong 7 ngày gần nhất, gồm cả hàng đi ký gửi
     ngay   bạn nhập một số cho mỗi ngày
     kenh   bạn nhập số thùng một tuần cho từng kênh, ô trống dùng số 7 ngày qua của kênh đó
   Ngày nào bạn gõ số ở bảng tuần thì ngày đó dùng số bạn gõ, thẻ sản phẩm cũng tính theo.
   Lô hàng về nằm ở bảng lo: { sp, eta, sl: [[loại, số thùng, kg mỗi thùng]] }. Ngày về trước ngày của file kho thì coi như file kho đã có lô đó, không cộng nữa.
   Phần nhập tay nằm ở cfg/dukien: { sp: { tên: { cach, ngay, kenh: { kênh: số } } }, them: [{ ten, nhom, kg, ton }], tuan: { thứ Hai: { tên: { 0–6: số } } } }. */
{
'use strict';
const { T, S, D, C, cfg, doc, ghi, tin, tinh, esc, ic, hinh, sl, ngan, thu, homNay, moiNhat, tatCa, khoKQ, gopMot, quyThung, khongKho, maMoi, maKhoa, abc, soTuan, duTuan, khoangTuan, saleCua, tenGoi, THN, $ } = DH;
const HET = 60, KY = 7, LECH = '#lech', p = t => `<span>${t}</span>`, ngayT = n => `<span>${THN[T.thuCua(n)]}</span> <span>${ngan(n)}</span>`, ngayC = n => THN[T.thuCua(n)] + ' ' + ngan(n);
const sth = v => sl(v >= 20 ? Math.round(v) : Math.round(v * 10) / 10), so = v => { const x = DH.soGo(v); return x == null || Number.isNaN(x) ? null : x; }, o_ = v => v == null ? '' : String(v).replace('.', ',');
/* Năm sản phẩm chủ lực, dâu tách hai loại hộp vì thùng khác nhau. la: hàng nào trong kho và trong sổ thuộc sản phẩm này. */
const g_ = t => /(\d{3})\s*g/i.exec(t)?.[1];
const GOC = [{ ten: 'Dâu 250g', nhom: 'Dâu tây', kg: 2, la: t => g_(t) === '250' }, { ten: 'Dâu 330g', nhom: 'Dâu tây', kg: 1.32, la: t => g_(t) !== '250' }, { ten: 'Hồng giòn', nhom: 'Hồng giòn', kg: 10 }, { ten: 'Lê', nhom: 'Lê', kg: 15 }, { ten: 'Nho mẫu đơn', nhom: 'Nho mẫu đơn', kg: 0 }, { ten: 'Việt quất', nhom: 'Việt quất', kg: 1.5 }];

/* ---------- Phần nhập tay. nhap là bản đang gõ, giữ tới khi kho dữ liệu trả về đúng bản đó ---------- */
let nhap = null;
const kh = () => { const c = cfg('dukien') || {}; if (nhap && JSON.stringify(nhap) === JSON.stringify(c)) nhap = null; return nhap || c; };
const sua = (ten, f) => { const k = structuredClone(kh()); f((k.sp ||= {})[ten] ||= {}, k); nhap = k; }, luu = () => nhap && ghi('cfg', 'dukien', nhap);

/* ---------- Số có sẵn ---------- */
const bayNgay = () => tinh('dk7', () => { const d = T.duNgay(tatCa()).map(x => x.ngay).sort().pop(); return d ? T.chuoiNgay(T.luiNgay(d, 1 - KY), d).filter(n => D.ngay.has(n) && !D.ngay.get(n).dodang) : []; });
/* Tuần mẫu: tuần gần nhất trước tuần này đã đủ sổ bảy ngày; chưa có tuần nào đủ thì tuần liền trước. */
const tuanMau = () => tinh('dkm', () => { const t = T.dauTuan(homNay()); for (let i = 1; i < 9; i++) { const x = T.luiNgay(t, -7 * i); if (duTuan(x)) return x; } return T.luiNgay(t, -7); });
const banCua = (r, n) => D.ngay.has(n) ? gopMot(n).reduce((s, o) => o.kenh !== 'Ký gửi' && r.la_(o) ? s + o.kgq / r.kg : s, 0) : 0;
const fileMoi = () => { const q = khoKQ(), n = [...q.theo.keys()].filter(x => q.theo.get(x).tinhBan).sort().pop(); return n ? q.theo.get(n) : null; };
const khoXuat = () => tinh('dkx', () => { const q = khoKQ(), m = fileMoi(); if (!m) return { ngay: 0, ds: [] }; const ds = [...q.theo.values()].filter(x => x.tinhBan && T.cachNgay(x.den, m.den) < KY); return { ngay: ds.reduce((s, x) => s + T.cachNgay(x.tu, x.den) + 1, 0), ds }; });
/* Cả danh sách sản phẩm kèm số tồn, số bán, theo bảng chữ cái. */
const sanPham = () => tinh('dksp', () => {
  const f = fileMoi(), n7 = bayNgay(), x7 = khoXuat(), them = (cfg('dukien')?.them || []).map(x => ({ ...x, them: 1 }));
  return [...GOC, ...them].map(s => {
    const la = x => x.nhom === s.nhom && (!s.la || s.la(x.ten || x.mat)), r = { ...s, ngay: f?.ngay || homNay(), loai: [], tonKg: 0, kenh: {}, gui: {}, ban: 0, tang: 0 };
    if (s.moi) { r.loai = s.ton ? [{ ten: s.ten, thung: s.ton, kg: s.kg }] : []; r.ngay = s.luc || r.ngay; }
    else for (const x of f?.ds || []) if (la(x) && x.tong > 0) r.loai.push({ ten: x.ten, thung: x.tong, kg: x.kg, goi: x.goi, lanh: x.tong - (x.ton[T_GIAO()] || 0) });
    r.loai.sort((a, b) => abc(a.ten, b.ten)); r.tonKg = r.loai.reduce((a, x) => a + x.thung * x.kg, 0);
    /* Thùng chuẩn của sản phẩm: nho theo quy cách chung của app, hàng thêm vào theo loại thùng nhiều nhất trong kho. */
    if (s.nhom === 'Nho mẫu đơn' && !s.moi) r.kg = quyThung().get('nho mẫu đơn hàn quốc|kg') || 4; else if (s.them && !s.moi) r.kg = [...r.loai].sort((a, b) => b.thung * b.kg - a.thung * a.kg)[0]?.kg || s.kg || 1;
    r.goi = r.loai.find(x => x.goi && Math.abs(x.kg - r.kg) < .01)?.goi || { 'Dâu 250g': 8, 'Dâu 330g': 4 }[s.ten] || 0; r.ton = r.tonKg / r.kg;
    r.la_ = o => !s.moi && T.nhomCua(o.mat) === s.nhom && T.laHang(o.mat) && (!s.la || s.la(o.mat)); r.mau = T.chuoiNgay(tuanMau(), T.luiNgay(tuanMau(), 6)).map(n => banCua(r, n));
    if (!s.moi) {
      for (const n of n7) for (const o of gopMot(n)) { if (!r.la_(o)) continue; const gui = o.kenh === 'Ký gửi'; if (o.tang) { if (!gui) r.tang += o.kgq / r.kg; continue; }
        const y = (gui ? r.gui : r.kenh)[o.ht] ||= { ht: o.ht, th: 0, dv: {}, ngay: new Set() }; y.th += o.kgq / r.kg; y.dv[o.dvq] = (y.dv[o.dvq] || 0) + o.slq; if (o.slq > 0) y.ngay.add(n); if (!gui) r.ban += o.kgq / r.kg; }
      let k = 0; for (const x of x7.ds) for (const y of x.ds) if (la(y)) k += y.kgBan; r.kho = x7.ngay ? Math.max(0, k / r.kg / x7.ngay) : null;
    }
    r.misa = r.mau.reduce((a, b) => a + b, 0) / 7; r.tuan = n7.length;
    return r;
  }).sort((a, b) => abc(a.ten, b.ten));
});
const T_GIAO = () => DH.KH.GIAO;
/* Lô về: ngày thật là ngày bạn đánh dấu đã về, chưa đánh dấu thì là ngày dự kiến. */
const cuaLo = (r, l) => l.sp ? l.sp === r.ten : !r.them && l.nhom === r.nhom && (!r.la || (g_(l.hang || l.ten) ? r.la(l.hang || l.ten) : r.ten === 'Dâu 330g'));
const ngayLo = l => l.tt === 've' && l.ngayVe || l.eta || null, thungLo = (r, l) => (l.sl || []).reduce((s, x) => s + x[1] * (x[2] || r.kg) / r.kg, 0);
const loCua = r => doc('lo', l => cuaLo(r, l) && (ngayLo(l) ? ngayLo(l) >= r.ngay : l.tt !== 've')).sort((a, b) => (ngayLo(a) || '9') < (ngayLo(b) || '9') ? -1 : 1);

/* ---------- Tính tới ngày hết hàng ---------- */
const nhapSp = r => kh().sp?.[r.ten] || {}, cachCua = r => nhapSp(r).cach || (r.moi ? 'ngay' : 'misa');
const tuanKenh = (r, h) => nhapSp(r).kenh?.[h] ?? (h === LECH ? 0 : (r.kenh[h]?.th || 0) * 7 / (r.tuan || 7));
const cacKenh = r => { const k = nhapSp(r).kenh || {}; return [...new Set([...Object.keys(r.kenh), ...Object.keys(k)])].filter(h => h !== LECH).sort((a, b) => (r.kenh[b]?.th || 0) - (r.kenh[a]?.th || 0) || abc(a, b)); };
/* Chọn tự nhập mà chưa gõ số nào thì vẫn theo tuần mẫu, không coi là bán 0. */
const chuaGo = r => { const x = nhapSp(r), c = cachCua(r); return !r.moi && (c === 'misa' || c === 'ngay' && x.ngay == null || c === 'kenh' && !Object.keys(x.kenh || {}).length); };
const banNgay = r => { const x = nhapSp(r), c = cachCua(r); return chuaGo(r) ? r.misa : c === 'kho' ? r.kho || 0 : c === 'ngay' ? x.ngay || 0 : [...cacKenh(r), LECH].reduce((s, h) => s + tuanKenh(r, h), 0) / 7; };
/* Số bán dự kiến của một ngày: số bạn gõ ở bảng tuần, không gõ thì theo cách tính của thẻ. */
const goTuan = (r, n) => kh().tuan?.[T.dauTuan(n)]?.[r.ten]?.[T.thuCua(n)], theoMau = r => n => r.mau[T.thuCua(n)], keNen = r => { if (chuaGo(r)) return theoMau(r); const b = banNgay(r); return () => b; }, keNgay = r => { const f = keNen(r); return n => goTuan(r, n) ?? f(n); };
/* can: những ngày bán hết sạch hàng; doan: các khoảng không còn gì để bán [từ ngày, tới ngày]; dau: ngày hết đầu tiên; het: ngày hết hẳn, sau mọi lô đã nhập. */
function chay(r, ke = keNgay(r)) {
  const banN = typeof ke === 'number' ? () => ke : ke; let ban = 0; for (let i = 0; i < 7; i++) ban += banN(T.luiNgay(r.ngay, i)) / 7;
  const ve = {}; for (const l of loCua(r)) if (ngayLo(l)) ve[ngayLo(l)] = (ve[ngayLo(l)] || 0) + thungLo(r, l);
  const cuoiLo = Object.keys(ve).sort().pop() || '', d = [], doan = [], can = []; let ton = r.ton;
  for (let i = 0; i < HET || T.luiNgay(r.ngay, i) <= cuoiLo; i++) {
    const n = T.luiNgay(r.ngay, i), v = ve[n] || 0, co = ton + v, can_ = banN(n), b = Math.min(co, can_), con = co - b < .05 ? 0 : co - b; d.push({ n, dau: ton, ve: v, ban: b, thieu: can_ - b, con });
    if (ban > 0 && co && !con) can.push(n); if (ban > 0 && !co) { const u = doan.at(-1); u && T.luiNgay(u[1], 1) === n ? u[1] = n : doan.push([n, n]); } ton = con;
    if (!con && n >= cuoiLo) break;
  }
  const cuoi = d.at(-1); return { d, ban, doan, dau: [can[0], doan[0]?.[0]].filter(Boolean).sort()[0] || null, het: ban > 0 && !cuoi.con ? can.at(-1) || null : null, conCuoi: cuoi.con };
}

/* ---------- Vẽ ---------- */
const id = r => 'dk' + maKhoa(r.ten), hop_ = (r, th) => r.goi ? ` (${sl(Math.round(th * r.goi))} hộp)` : '';
const muc = (r, k) => !k.ban ? '' : !k.dau ? '' : T.cachNgay(homNay(), k.dau) <= 2 ? 'do' : T.cachNgay(homNay(), k.dau) <= 5 ? 'vang' : '';
const cauHet = (r, k) => !r.ton && !k.d.some(x => x.ve) ? 'Hết hàng' : !k.ban ? 'Chưa có số bán' : k.dau ? 'Hết ' + ngayC(k.dau) : 'Còn trên ' + HET + ' ngày';
const dauThe = (r, k) => `<span class="t"><b>${esc(r.ten)}</b><span class="mo nho">${p(`Còn ${sth(r.ton)} thùng`)}, ${p(`bán ${sth(k.ban)} thùng mỗi ngày`)}</span></span><span class="so_"><b class="${muc(r, k)}">${cauHet(r, k)}</b><span class="mo nho">${k.d.some(x => x.ve) ? p(`sắp về ${sth(k.d.reduce((s, x) => s + x.ve, 0))} thùng`) : ''}</span></span>`;
const bang = (dau, dong, lop = '') => `<div class="scroll"><table class="cts dkb ${lop}"><thead><tr>${dau.map((x, i) => `<th${i ? '' : ' class="name"'}>${x}</th>`).join('')}</tr></thead><tbody>${dong.join('')}</tbody></table></div>`;
/* Phần kết quả, vẽ lại riêng khi đang gõ số để ô nhập không mất con trỏ. */
function ketQua(r) {
  const k = chay(r), mo_ = S.mo[id(r) + 'd'], hien = mo_ ? k.d : k.d.slice(0, 14), lo2 = k.dau && k.d.some(x => x.ve && x.n > k.dau);
  const khac = !r.moi && chuaGo(r) && r.kho > r.misa * 1.2 ? chay(r, r.kho) : null;
  const cau = !k.ban ? 'Nhập số bán dự kiến để tính ngày hết hàng.' : !k.dau ? `Bán ${sth(k.ban)} thùng mỗi ngày thì sau ${k.d.length} ngày vẫn còn ${sth(k.conCuoi)} thùng.` : '';
  return `<div class="dkkq"><p>${cau || `${p(`Bán ${sth(k.ban)} thùng mỗi ngày${hop_(r, k.ban)}`)}: <b class="${muc(r, k)}">${p(`hết hàng ${ngayC(k.dau)}`)}</b>.${lo2 ? k.doan.map(([a, b]) => ` ${p(a === b ? `Trống hàng ngày ${ngan(a)}.` : `Trống hàng từ ${ngan(a)} tới ${ngan(b)}.`)}`).join('') + (k.het ? ` ${p(`Tính cả hàng về thì hết hẳn ${ngayC(k.het)}.`)}` : ` ${p(`Sau ${k.d.length} ngày còn ${sth(k.conCuoi)} thùng.`)}`) : ''}`}</p>
  ${k.dau && k.dau > homNay() ? `<p class="mo nho">${p(`Muốn không trống hàng, lô kế tiếp cần về chậm nhất ${ngayC(k.dau)}.`)}</p>` : ''}${khac?.dau ? `<p class="mo nho">${p(`Kho xuất nhiều hơn số bán, bình quân ${sth(r.kho)} thùng mỗi ngày gồm cả ký gửi. Tính theo kho thì hết ${ngayC(khac.dau)}.`)}</p>` : ''}
  <h4>Tồn dự kiến từng ngày</h4>${bang(['Ngày', 'Đầu ngày', 'Hàng về', 'Bán', 'Còn lại'], hien.map(x => `<tr class="${x.con ? '' : 'thap'}"><td class="name">${ngayT(x.n)}</td><td>${sth(x.dau)}</td><td>${x.ve ? `<b class="tot">+${sth(x.ve)}</b>` : ''}</td><td>${sth(x.ban)}${x.thieu > .05 ? `<span class="mo">${p(`thiếu ${sth(x.thieu)}`)}</span>` : ''}</td><td><b>${sth(x.con)}</b></td></tr>`))}
  ${k.d.length > 14 ? `<button class="them" data-lam="mo" data-k="${id(r)}d">${mo_ ? 'Thu gọn' : `Xem đủ ${k.d.length} ngày`}</button>` : ''}</div>`;
}
const tongNhap = r => p(`Cộng các kênh: ${sth(banNgay(r) * 7)} thùng một tuần, ${sth(banNgay(r))} thùng mỗi ngày.`);
const luong = y => Object.entries(y.dv).filter(x => Math.abs(x[1]) > .04).sort((a, b) => b[1] - a[1]).map(([d, v]) => `${sl(Math.round(v * 10) / 10)} ${esc(d.toLowerCase())}`).join(' + ');
function phanBan(r) {
  const c = cachCua(r), x = nhapSp(r), cac = [...(r.moi ? [] : [['misa', `Theo số bán ${soTuan(tuanMau())}: ${sth(r.misa)} thùng mỗi ngày`], ...(r.kho != null ? [['kho', `Theo kho xuất: ${sth(r.kho)} thùng mỗi ngày`]] : [])]), ['ngay', 'Tôi nhập số bán mỗi ngày'], ['kenh', 'Tôi nhập theo từng kênh']];
  const o = (k, v, goi, nhan) => `<input class="dko" inputmode="decimal" autocomplete="off" data-dk="${esc(r.ten)}" data-o="${esc(k)}" value="${o_(v)}" placeholder="${o_(goi)}" aria-label="${esc(nhan)}">`, l = r.kho != null && !r.moi ? (r.kho - r.misa) * 7 : 0;
  return `<h4>Số bán dự kiến</h4><select class="oc dkc" data-dkc="${esc(r.ten)}" aria-label="Cách tính số bán">${cac.map(([a, b]) => `<option value="${a}" ${a === c ? 'selected' : ''}>${b}</option>`).join('')}</select>
  ${c === 'ngay' ? `<label class="dkl"><span>Thùng mỗi ngày</span>${o('#ngay', x.ngay, r.moi ? '' : Math.round(r.misa * 10) / 10, 'Thùng mỗi ngày')}</label>` : ''}
  ${c === 'kenh' ? `<p class="mo nho">Số thùng một tuần. Ô để trống thì dùng số 7 ngày qua, là số mờ trong ô.</p>${bang(['Kênh', '7 ngày qua', 'Dự kiến, thùng một tuần'], [...cacKenh(r).map(h => `<tr><td class="name">${esc(h)}<span class="mo">${saleCua(h) ? `<span translate="no">${esc(tenGoi(saleCua(h)))}</span>` : ''}</span></td><td>${r.kenh[h] ? `${p(`${sth(r.kenh[h].th)} thùng`)}<span class="mo">${p(luong(r.kenh[h]))}</span>` : ''}</td><td>${o(h, x.kenh?.[h], Math.round((r.kenh[h]?.th || 0) * 10) / 10, h + ', thùng một tuần')}</td></tr>`), ...(r.moi ? [] : [`<tr><td class="name">Ký gửi và hàng xuất khác</td><td>${l > .5 ? `<span class="mo">${p(`khoảng ${sth(l)} thùng`)}</span>` : ''}</td><td>${o(LECH, x.kenh?.[LECH], 0, 'Ký gửi và hàng xuất khác, thùng một tuần')}</td></tr>`])], 'dkn')}<p class="nho" id="${id(r)}t">${tongNhap(r)}</p><button class="them" data-lam="hop" data-hop="dkkenh" data-id="${esc(r.ten)}">${ic('cong')}Thêm kênh</button>` : ''}
  ${r.moi || !Object.keys(r.kenh).length ? '' : `<button class="them dkls" data-lam="hop" data-hop="dkls" data-id="${esc(r.ten)}">Kênh nào đã đặt trong tuần qua${ic('phai')}</button>`}`;
}
const chuLo = (r, l) => l.sl?.length ? l.sl.map(x => `${sth(x[1])} thùng ${x[0] === r.ten ? '' : x[0].replace(/^(Nho mẫu đơn|Lê|Hồng|Việt quất) /, '')}`.trim()).join(', ') : l.hang || '';
function the(r) {
  const k = chay(r), mo_ = S.mo[id(r)], lo = loCua(r);
  return `<details class="gapl bgk dkt" data-mo="${id(r)}" data-dkt="${esc(r.ten)}" ${mo_ ? 'open' : ''}><summary>${ic('phai')}${hinh(r.nhom)}<span class="dkd" id="${id(r)}h">${dauThe(r, k)}</span></summary>${mo_ ? than(r, lo) : ''}</details>`;
}
function than(r, lo = loCua(r)) {
  const khac = r.loai.some(x => Math.abs(x.kg - r.kg) > .01);
  return `<div class="dktb"><h4>Tồn hiện tại <span class="mo nho">${p(`sáng ${ngan(r.ngay)}, cả ba kho`)}</span></h4>${r.loai.length ? bang(['Loại', 'Thùng', 'Trong đó kho lạnh', 'Kg'], [...r.loai.map(x => `<tr><td class="name">${esc(x.ten)}</td><td><b>${sth(x.thung)}</b></td><td>${x.lanh ? sth(x.lanh) : ''}</td><td>${sth(x.thung * x.kg)}</td></tr>`), ...(r.loai.length > 1 ? [`<tr class="tong"><td class="name">Tổng</td><td>${sth(r.loai.reduce((s, x) => s + x.thung, 0))}</td><td>${sth(r.loai.reduce((s, x) => s + (x.lanh || 0), 0))}</td><td>${sth(r.tonKg)}</td></tr>`] : [])]) : '<p class="mo">Kho đang không có hàng này.</p>'}${khac ? `<p class="mo nho">${p(`Thùng nặng nhẹ khác nhau nên phần dự kiến quy hết ra thùng ${sl(r.kg)} kg: ${sth(r.ton)} thùng.`)}</p>` : ''}
  <h4>Hàng sắp về</h4>${lo.length ? `<ul class="ds dklo">${lo.map(l => `<li><button type="button" data-lam="hop" data-hop="dkve" data-id="${esc(r.ten)}" data-lo="${esc(l.id)}"><b>${ngayLo(l) ? ngayT(ngayLo(l)) : 'Chưa có ngày về'}</b><span>${p(esc(chuLo(r, l)))}${l.sl?.length ? '' : ' <span class="mo">chưa nhập số thùng nên chưa cộng vào tồn</span>'}</span>${ic('phai')}</button></li>`).join('')}</ul>` : '<p class="mo">Chưa có lô nào sắp về.</p>'}<button class="nut phu" data-lam="hop" data-hop="dkve" data-id="${esc(r.ten)}">${ic('cong')}Thêm hàng về</button>
  ${phanBan(r)}<div id="${id(r)}q">${ketQua(r)}</div>${r.them ? `<button class="them do" data-lam="dkbo" data-id="${esc(r.ten)}">Bỏ sản phẩm này khỏi trang</button>` : ''}</div>`;
}
/* ---------- Hai bảng của một tuần, thứ Hai đến Chủ nhật ---------- */
const TOI = 5, tuanXem = () => T.luiNgay(T.dauTuan(homNay()), 7 * (S.dktuan || 0)), tuanCua = m => T.chuoiNgay(m, T.luiNgay(m, 6));
const tonDen = (r, k) => `<b class="${muc(r, k)}">${!r.ton && !k.d.some(x => x.ve) ? 'Hết hàng' : !k.ban ? '' : k.dau ? ngayT(k.dau) : 'Trên ' + HET + ' ngày'}</b>${k.dau && k.het > k.dau ? `<span class="mo">${p(`có hàng về thì tới ${ngayC(k.het)}`)}</span>` : k.dau && !k.het ? `<span class="mo">${p('có hàng về thì còn')}</span>` : ''}`;
const tongGo = (r, w) => { const f = keNgay(r); return w.reduce((s, n) => s + (n < r.ngay && D.ngay.has(n) ? banCua(r, n) : f(n)), 0); };
function bangTuan(ds) {
  const m = tuanXem(), w = tuanCua(m), mau = tuanMau(), i_ = S.dktuan || 0, dau = ['Sản phẩm', ...w.map(n => `<span>${THN[T.thuCua(n)]}</span><span class="mo">${ngan(n)}</span>`), 'Tổng', 'Tồn đến'];
  const ten = r => `<td class="name">${p(esc(r.ten))}<span class="mo">${p(`còn ${sth(r.ton)} thùng`)}</span></td>`, o = v => `<td>${v > .04 ? sth(v) : '<span class="mo">0</span>'}</td>`;
  const mot = ds.filter(r => !r.moi).map(r => { const k = chay(r, theoMau(r)); return `<tr>${ten(r)}${r.mau.map(o).join('')}<td><b>${sth(r.misa * 7)}</b></td><td class="den">${tonDen(r, k)}</td></tr>`; });
  const hai = ds.map(r => { const f = keNen(r); return `<tr data-dkr="${esc(r.ten)}">${ten(r)}${w.map((n, i) => n < r.ngay && D.ngay.has(n) ? `<td>${sth(banCua(r, n))}<span class="mo">đã bán</span></td>` : `<td><input class="dko" inputmode="decimal" autocomplete="off" data-dk="${esc(r.ten)}" data-o="@${m}|${i}" value="${o_(goTuan(r, n))}" placeholder="${o_(sth(f(n)))}" aria-label="${esc(r.ten)}, ${ngayC(n)}, số thùng"></td>`).join('')}<td class="tg"><b>${sth(tongGo(r, w))}</b></td><td class="den">${tonDen(r, chay(r))}</td></tr>`; });
  return `<section class="cach dkw"><div class="dautm"><h2>${p(`${soTuan(m)}, ${khoangTuan(m)}`)}</h2><span class="dkm"><button type="button" class="tron" data-lam="dktuan" data-d="-1" aria-label="Tuần trước đó" ${i_ ? '' : 'disabled'}>${ic('trai')}</button><button type="button" class="tron" data-lam="dktuan" data-d="1" aria-label="Tuần kế tiếp" ${i_ < TOI ? '' : 'disabled'}>${ic('phai')}</button></span></div>
  <h3>${p(`Theo số bán ${soTuan(mau)}`)}</h3><p class="mo nho duoi_">${p(`Số thùng đã bán đúng thứ đó của tuần ${khoangTuan(mau)}.`)}</p>${bang(dau, mot, 'dkw1')}
  <h3>Theo số bạn nhập</h3><p class="mo nho duoi_">Gõ số thùng dự kiến bán vào từng ngày. Ô để trống thì dùng số mờ trong ô.</p>${bang(dau, hai, 'dkw2')}</section>`;
}
const hienCo = () => sanPham().filter(r => r.them || r.ton > 0 || r.ban > 0 || loCua(r).length);
function trang() {
  const ds = hienCo(), k = ds.map(r => ({ r, k: chay(r) })), gap = k.filter(x => x.k.dau).sort((a, b) => a.k.dau < b.k.dau ? -1 : 1), g = gap[0], mau = tuanMau(), f = fileMoi(), cu = f && T.cachNgay(f.ngay, homNay());
  const cung = g ? gap.filter(x => x.k.dau === g.k.dau) : [];
  return `<section class="bang"><div class="rong"><h1>${!f ? 'Chưa có số tồn kho' : g ? `${cung.map(x => p(esc(x.r.ten))).join(', ')} ${p(`hết hàng sớm nhất, ${ngayC(g.k.dau)}`)}` : 'Chưa có sản phẩm nào sắp hết'}</h1><p>${f ? p(`Tồn kho sáng ${ngan(f.ngay)}.`) : 'Nạp file kho để tính.'} ${p(`Số bán theo ${soTuan(mau)}, ${khoangTuan(mau)}.`)}</p>${cu > 1 ? `<p>${p(`File kho đã ${cu} ngày, nạp file mới để số đúng hơn.`)}</p>` : ''}<div class="hanh"><button class="nut" data-lam="hop" data-hop="dkve">${ic('cong')}Thêm hàng về</button><button class="nut phu" data-lam="hop" data-hop="dkthem">Thêm sản phẩm</button></div></div></section>${khongKho()}
  <div class="rong">${ds.length ? bangTuan(ds) : ''}<section class="cach dks"><div class="dautm"><h2>Dự kiến từng sản phẩm</h2></div><p class="mo nho duoi_">Bấm vào một sản phẩm để xem tồn từng ngày, nhập hàng về và số bán dự kiến.</p>${ds.map(the).join('') || '<p class="mo">Chưa có sản phẩm nào.</p>'}<p class="mo nho tren_">Số thùng bán lấy từ sổ Misa quy ra thùng, gồm hàng tặng, không gồm ký gửi. Các tuần sau bảng tuần cũng tính theo số bán của tuần mẫu.</p></section></div>`;
}

/* ---------- Hộp thoại ---------- */
const tim = t => sanPham().find(r => r.ten === t);
const HOP = {
  dkls: a => { const r = tim(a.id), n7 = bayNgay(); if (!r) return { ten: '', than: '' }; const hang = y => `<tr><td class="name">${esc(y.ht)}</td><td>${p(luong(y))}</td><td><b>${sth(y.th)}</b></td><td>${y.ngay.size}</td></tr>`, xep = m => Object.values(m).sort((x, y) => y.th - x.th), g = xep(r.gui);
    return { ten: esc(r.ten) + ': các kênh đã đặt', than: `<p class="mo">${p(`Từ ${ngan(n7[0])} tới ${ngan(n7.at(-1))}, ${n7.length} ngày.`)}${r.goi ? ' ' + p(`Một thùng là ${r.goi} hộp.`) : ' ' + p(`Quy ra thùng ${sl(r.kg)} kg.`)}</p>${bang(['Kênh', 'Số đặt', 'Thùng', 'Số ngày đặt'], [`<tr class="tong"><td class="name">Tổng</td><td></td><td>${sth(r.ban)}</td><td></td></tr>`, ...xep(r.kenh).map(hang), ...(r.tang > .05 ? [`<tr><td class="name">Hàng tặng</td><td></td><td>${sth(r.tang)}</td><td></td></tr>`] : [])])}${g.length ? `<h4>Ký gửi, không cộng vào tổng</h4>${bang(['Kênh', 'Số đối soát', 'Thùng', 'Số ngày ghi sổ'], g.map(hang))}` : ''}` }; },
  dkve: a => {
    const l = a.lo ? D.lo.get(a.lo) || {} : {}, ds = sanPham(), r = tim(a.sp || a.id) || hienCo()[0] || ds[0], cu = new Map((l.sl || []).map(x => [x[0], x])), loai = [...r.loai.map(x => [x.ten, x.kg])]; for (const x of l.sl || []) if (!loai.some(y => y[0] === x[0])) loai.push([x[0], x[2] || r.kg]); if (!loai.length) loai.push([r.ten, r.kg]);
    return { ten: a.lo ? 'Sửa hàng về' : 'Thêm hàng về', nut: 'Lưu', xoa: a.lo && 'Xoá',
      than: (a.id ? `<p><b>${esc(r.ten)}</b></p>` : `<label class="o"><span>Sản phẩm</span><select data-dksp id="o-sp">${ds.map(x => `<option ${x.ten === r.ten ? 'selected' : ''}>${esc(x.ten)}</option>`).join('')}</select></label>`) + DH.o('eta', 'Ngày về kho', ngayLo(l), { kieu: 'date', can: 1 }) + `<fieldset class="dkf"><legend>Số thùng từng loại</legend>${loai.map(([t, kg], i) => `<label class="dkl"><span>${esc(t)} <span class="mo nho">${p(`${o_(kg)} kg một thùng`)}</span></span><input name="t${i}" inputmode="decimal" autocomplete="off" value="${o_(cu.get(t)?.[1])}" aria-label="${esc(t)}, số thùng"></label>`).join('')}</fieldset><details class="gapl"><summary>${ic('phai')}Loại khác chưa có trong kho</summary>${DH.o('kt', 'Tên loại', '', { vd: 'Ví dụ: size 24' })}${DH.doiO(DH.o('ks', 'Số thùng', '', { so: 1 }), DH.o('kk', 'Kg một thùng', o_(r.kg), { so: 1 }))}</details>` + DH.o('ghiChu', 'Ghi chú', l.ghiChu, { vd: 'Tên lô, nhà cung cấp' }) + (l.hang && !l.sl ? `<p class="mo nho">${esc(l.ten || '')}. ${esc(l.hang)}</p>` : '') + '<p class="mo nho">Tới ngày về, số này tự cộng vào tồn dự kiến. Khi nạp file kho của ngày sau đó thì app dùng số thật trong file.</p>',
      luu: f => {
        if (!f.eta) return 'Chọn ngày về kho.'; const sl_ = loai.map(([t, kg], i) => [t, so(f['t' + i]) || 0, kg]).filter(x => x[1] > 0), ks = so(f.ks); if (ks > 0) { if (!f.kt.trim()) return 'Ghi tên loại mới.'; if (!(so(f.kk) > 0)) return 'Ghi số kg một thùng.'; sl_.push([f.kt.trim(), ks, so(f.kk)]); }
        if (!sl_.length) return 'Nhập số thùng của ít nhất một loại.'; const hang = sl_.map(x => `${sth(x[1])} thùng ${x[0]}`).join(', ');
        const cuL = a.lo ? D.lo.get(a.lo) : null, doiNgay = f.eta !== ngayLo(l); ghi('lo', a.lo || maMoi(), { ...l, sp: r.ten, nhom: r.nhom, ten: l.ten && !l.sp ? l.ten : `${r.ten} về ${ngan(f.eta)}`, eta: f.eta, sl: sl_, hang, tt: doiNgay ? 'cho' : l.tt || 'cho', ghiChu: f.ghiChu.trim(), ...(doiNgay ? { ngayVe: null } : {}) }); S.mo[id(r)] = true;
        tin(f.eta < r.ngay ? `Đã lưu. Ngày về trước file kho ${ngan(r.ngay)} nên không cộng thêm vào tồn.` : 'Đã lưu hàng về.', cuL && 'Hoàn tác', () => ghi('lo', a.lo, cuL));
      },
      boXoa: () => { ghi('lo', a.lo, null); tin('Đã xoá lô hàng.', 'Hoàn tác', () => ghi('lo', a.lo, l)); } };
  },
  dkkenh: a => { const r = tim(a.id), co = cacKenh(r), con = C().he.map(h => h.ten).filter(h => !co.includes(h)).sort(abc); return { ten: 'Thêm kênh', nut: 'Thêm', than: DH.o('ht', 'Kênh', con[0], { ds: con }) + DH.o('v', 'Dự kiến, thùng một tuần', '', { so: 1, can: 1 }), luu: f => { const v = so(f.v); if (v == null) return 'Nhập số thùng.'; sua(r.ten, x => { (x.kenh ||= {})[f.ht] = v; }); luu(); } }; },
  dkthem: () => {
    const co = new Set(sanPham().map(r => r.nhom)), m = {}; for (const x of fileMoi()?.ds || []) if (x.tong > 0 && !co.has(x.nhom) && x.nhom !== 'Khác') m[x.nhom] = (m[x.nhom] || 0) + x.tong; const ds = Object.entries(m).sort((a, b) => abc(a[0], b[0]));
    return { ten: 'Thêm sản phẩm', nut: 'Thêm', than: DH.o('nhom', 'Sản phẩm đang có trong kho', ds[0]?.[0] || '', { ds: [...ds.map(([n, t]) => [n, `${n}: ${sth(t)} thùng`]), ['', 'Sản phẩm mới, chưa có trong kho']] }) + `<p class="mo nho">Sản phẩm mới thì ghi thêm ba ô dưới đây.</p>` + DH.o('ten', 'Tên sản phẩm mới', '', { vd: 'Ví dụ: Cherry Chile' }) + DH.doiO(DH.o('kg', 'Kg một thùng', '', { so: 1 }), DH.o('ton', 'Tồn hiện tại, thùng', '', { so: 1 })),
      luu: f => {
        const ten = f.ten.trim(), moi = !f.nhom || ten; if (moi && !ten) return 'Ghi tên sản phẩm mới.'; if (moi && !(so(f.kg) > 0)) return 'Ghi số kg một thùng.'; const t = moi ? ten : f.nhom; if (sanPham().some(r => r.ten.toLowerCase() === t.toLowerCase())) return 'Sản phẩm này đã có trên trang.';
        sua(t, (x, k) => { (k.them ||= []).push(moi ? { ten: t, nhom: T.nhomCua(t), kg: so(f.kg), ton: so(f.ton) || 0, moi: 1, luc: homNay() } : { ten: t, nhom: f.nhom }); }); luu(); S.mo['dk' + maKhoa(t)] = true; tin('Đã thêm ' + t + '.');
      } };
  }
};
const LAM = { dktuan: e => { S.dktuan = Math.min(TOI, Math.max(0, (S.dktuan || 0) + +e.dataset.d)); DH.ve(); }, dkbo: e => { const t = e.dataset.id, cu = structuredClone(kh()); sua(t, (x, k) => { k.them = k.them.filter(y => y.ten !== t); delete k.sp[t]; }); luu(); tin('Đã bỏ ' + t + ' khỏi trang.', 'Hoàn tác', () => { nhap = cu; luu(); }); } };
/* Đang gõ số: chỉ vẽ lại phần kết quả của thẻ đó. Rời ô thì lưu. */
function veKQ() { for (const e of document.querySelectorAll('[data-dkr]')) { const r = tim(e.dataset.dkr); if (!r) continue; e.querySelector('.tg b').textContent = sth(tongGo(r, tuanCua(tuanXem()))); e.querySelector('.den').innerHTML = tonDen(r, chay(r)); } for (const e of document.querySelectorAll('.dkt[open]')) { const r = tim(e.dataset.dkt); if (!r) continue; const q = document.getElementById(id(r) + 'q'); if (q) q.innerHTML = ketQua(r); const h = document.getElementById(id(r) + 'h'); if (h) h.innerHTML = dauThe(r, chay(r)); const t = document.getElementById(id(r) + 't'); if (t) t.innerHTML = tongNhap(r); } }
const nhanO = e => { const v = so(e.value), sai = e.value.trim() && (v == null || v < 0); e.setAttribute('aria-invalid', sai); if (sai) return false; sua(e.dataset.dk, (x, k0) => { if (e.dataset.o[0] === '@') { const [m, i] = e.dataset.o.slice(1).split('|'), t = ((k0.tuan ||= {})[m] ||= {})[e.dataset.dk] ||= {}; if (v == null) delete t[i]; else t[i] = v; } else if (e.dataset.o === '#ngay') { if (v == null) delete x.ngay; else x.ngay = v; } else { const k = x.kenh ||= {}; if (v == null) delete k[e.dataset.o]; else k[e.dataset.o] = v; } }); return true; };
document.addEventListener('input', e => { if (e.target.dataset?.dk && nhanO(e.target)) veKQ(); });
document.addEventListener('change', e => { const t = e.target; if (t.dataset?.dk) { if (nhanO(t)) luu(); else tin('Ô này cần là số, ví dụ 1.200 hoặc 12,5.'); } if (t.dataset?.dkc) { sua(t.dataset.dkc, x => { x.cach = t.value; }); luu(); DH.ve(); } if (t.matches?.('[data-dksp]')) { S.hop.args = { sp: t.value }; DH.moHop('dkve', S.hop.args); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.dk) e.target.blur(); });
document.addEventListener('focusout', e => { if (e.target.dataset?.dk) setTimeout(() => { if (!document.activeElement?.dataset?.dk) DH.xinVe(); }, 60); });
document.addEventListener('toggle', e => { const d = e.target; if (d.open && d.dataset?.dkt && !d.querySelector('.dktb')) { const r = tim(d.dataset.dkt); if (r) d.insertAdjacentHTML('beforeend', than(r)); } }, true);
DH.DK = { trang, veKQ, sanPham, chay, tim, HOP, LAM };
}
