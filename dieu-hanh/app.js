/* Giao diện app Điều hành bán hàng. Số tính ở tinhso.js; dữ liệu nằm trong kho riêng, không nằm trong file này. */
{
'use strict';
const T = TinhSo, KH = KhoHang, $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = k => `<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const HINH = { 'Dâu tây': 'dau', 'Nho mẫu đơn': 'mau', 'Nho khác': 'nho', 'Việt quất': 'viet', 'Hồng giòn': 'hong', 'Lê': 'le', 'Nấm': 'nam', 'Táo': 'tao', 'Cherry': 'che', 'Cam quýt chanh': 'cam', 'Sâm': 'sam' };
const hinh = n => `<svg class="hinh" viewBox="0 0 48 48" aria-hidden="true"><use href="#t-${HINH[n] || 'khac'}"/></svg>`;

const f0 = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }), f1 = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 }), f3 = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 });
const sl = n => n == null ? '–' : Math.abs(n) >= 100 || Math.abs(n % 1) < .05 ? f0.format(n) : f1.format(n);
const tien = T.tienGon, pt = (x, k) => x == null ? '–' : (k ? f1 : f0).format(x * 100) + '%';
const THU = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'], THN = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const ngan = n => +n.slice(8) + '.' + +n.slice(5, 7), thu = n => THU[T.thuCua(n)], thuNho = n => { const s = thu(n); return s === 'Chủ nhật' ? s : s[0].toLowerCase() + s.slice(1); };
const gioPhut = l => { const d = new Date(l); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const homNay = () => { const d = new Date(); return T.iso(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
const thangSau = t => { const [y, m] = t.split('-').map(Number); return m === 12 ? (y + 1) + '-01' : y + '-' + String(m + 1).padStart(2, '0'); };
const tenThang = t => 'tháng ' + +t.slice(5) + '/' + t.slice(0, 4);
const maMoi = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const khongDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const doiDo = (moi, cu) => cu > 0 ? moi / cu - 1 : null;
/* Mức tăng giảm: mũi tên kèm chữ, không chỉ dựa vào màu. */
const chenh = (x, cu) => x == null ? (cu === 0 ? '<span class="do_">kỳ trước không bán</span>' : '') : Math.abs(x) < .005 ? '<span class="do_">bằng kỳ trước</span>'
  : x > 0 ? `<span class="do_ len">${ic('len')}${x >= 2 ? 'gấp ' + f0.format(x + 1) + ' lần' : 'tăng ' + pt(x)}</span>` : `<span class="do_ xuong">${ic('xuong')}giảm ${pt(-x)}</span>`;

const chGon = x => Math.abs(x) < .005 ? '0%' : x >= 2 ? 'gấp ' + f0.format(x + 1) : (x >= 0 ? '+' : '−') + pt(Math.abs(x)); // dạng ngắn cho bảng

/* ---------- Kho dữ liệu: kho chung của trang trên Claude, hoặc bộ nhớ của máy này khi không có ---------- */
const BO = ['cfg', 'viec', 'lo', 'loi', 'ton', 'kho', 'nhip', 'tat', 'ngay'];
const D = Object.fromEntries(BO.map(k => [k, new Map()])); // tên bộ -> (id -> dữ liệu)
const K = { loai: null, db: null, da: new Set(), loi: '', cham: false, hang: {} };
/* Kết quả tính được nhớ lại đến khi dữ liệu đổi hoặc sang ngày mới. */
let nho = new Map(), nhoNgay = '';
const doi = () => { nho = new Map(); KH.dungKho(D.cfg.get('kho')); NGU.nap(D.cfg.get('dich')?.ds, (D.cfg.get('hethong')?.ds || []).flatMap(h => [h.ten, h.sale]), [...D.viec.values(), ...D.lo.values(), ...D.loi.values()].flatMap(v => [v.ten, v.ghiChu, v.ai, v.ht, v.hang, v.noi, v.moTa])); xinVe(); };
const tinh = (k, f) => { const h = homNay(); if (h !== nhoNgay) { nho = new Map(); nhoNgay = h; } if (!nho.has(k)) nho.set(k, f()); return nho.get(k); };

const MAY = 'dhbh/', NGAY_GAN = 45; // số ngày bán hàng luôn nạp sẵn, ngày cũ hơn thì xem mới nạp
function moMay() {
  K.loai = 'may';
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(MAY)) { const [b, id] = k.slice(MAY.length).split('/'); if (D[b]) D[b].set(id, JSON.parse(localStorage.getItem(k))); } } } catch (e) { K.loi = 'Máy này không cho lưu dữ liệu, số sẽ mất khi đóng trang.'; }
  BO.forEach(b => K.da.add(b)); doi();
}
function nghe(b, q) {
  const cho = setTimeout(() => { K.cham = true; xinVe(); }, 10000);
  q.onSnapshot(s => {
    if (!s.metadata.fromCache) { K.da.add(b); clearTimeout(cho); K.cham = false; }
    if (b === 'ngay') { for (const c of s.docChanges()) if (c.type === 'removed') { if (!K.giu?.has(c.doc.id)) D.ngay.delete(c.doc.id); } else D.ngay.set(c.doc.id, c.doc.data()); }
    else D[b] = new Map(s.docs.map(d => [d.id, d.data()]));
    doi();
  }, e => { clearTimeout(cho); K.da.add(b); K.loi = 'Mất kết nối với kho dữ liệu (' + e.code + '). Đóng app và mở lại để thử tiếp.'; doi(); });
}
async function moKho() {
  if (!window.claude?.use) return moMay();
  const cho = setTimeout(() => { K.cham = true; xinVe(); }, 10000);
  let db = null; try { db = await window.claude.use('db'); } catch { }
  clearTimeout(cho); K.cham = false;
  if (!db) return moMay();
  K.loai = 'db'; K.db = db;
  for (const b of BO) nghe(b, b === 'ngay' ? db.collection('ngay').orderBy('ngay', 'desc').limit(NGAY_GAN) : b === 'kho' ? db.collection('kho').orderBy('ngay', 'desc').limit(45) : b === 'nhip' ? db.collection('nhip').orderBy('ngay', 'desc').limit(14) : db.collection(b));
}
/* Ghi lần lượt từng lần cho mỗi mục. d = null là xoá. */
function ghi(b, id, d) {
  if (K.loai !== 'db') {
    if (d) D[b].set(id, d); else D[b].delete(id);
    try { d ? localStorage.setItem(MAY + b + '/' + id, JSON.stringify(d)) : localStorage.removeItem(MAY + b + '/' + id); } catch { tin('Bộ nhớ của máy đã đầy, chưa lưu được.'); }
    doi(); return Promise.resolve(true);
  }
  const r = K.db.doc(b + '/' + id), k = b + '/' + id, cu = D[b].get(id) || null;
  if (b === 'ngay') { if (d) D.ngay.set(id, d); else D.ngay.delete(id); doi(); }
  const lam = async () => {
    for (let i = 0; ; i++) try { d ? await r.set(d) : await r.delete(); return true; } catch (e) {
      const cho = e?.code === 'resource_exhausted' && i < 5 ? 1500 * (i + 1) : e?.code === 'unavailable' && i < 2 ? 600 : 0;
      if (cho) { await new Promise(x => setTimeout(x, cho + Math.random() * 700)); continue; }
      if (b === 'ngay' && D.ngay.get(id) === d) { if (cu) D.ngay.set(id, cu); else D.ngay.delete(id); doi(); }
      tin(e?.code === 'quota_exceeded' ? 'Kho dữ liệu đã đầy, chưa lưu được. Xoá bớt ngày cũ trong phần Dữ liệu.' : ['revoked', 'not_granted', 'capability_disabled'].includes(e?.code) ? 'App đã mất kết nối với kho, chưa lưu được. Đóng app và mở lại.' : 'Chưa lưu được, kiểm tra mạng rồi thử lại.'); return false;
    }
  };
  return K.hang[k] = (K.hang[k] || Promise.resolve()).then(lam);
}
/* Lấy thêm những ngày cũ nằm ngoài 45 ngày đang theo dõi. */
const daHoi = new Set();
function canNgay(ds) {
  if (K.loai !== 'db' || !K.da.has('ngay') || D.ngay.size < NGAY_GAN) return;
  const dau = [...D.ngay.keys()].sort()[0];
  for (const n of ds) if (n < dau && !D.ngay.has(n) && !daHoi.has(n)) { daHoi.add(n); (K.giu ||= new Set()).add(n); K.db.doc('ngay/' + n).get().then(s => { if (s.exists) { D.ngay.set(n, s.data()); doi(); } }).catch(() => daHoi.delete(n)); }
}

/* ---------- Trạng thái đang xem ---------- */
const S = { tab: 'hom-nay', ngay: null, ky: 'ngay', xep: 'ds', kieu: 'ds', tuan: 'mat', tdo: 'sl', kho: null, kdo: 'thung', hdv: '', xemk: '', xkho: '', timkho: '', nkho: '', kenh: '', cua: '', ban: '', sp: '', nhom: '', lui: {}, loc: '', tim: '', mo: {}, hop: null };
const cfg = id => D.cfg.get(id) || null;
const C = () => tinh('C', () => {
  const h = cfg('hethong') || {}, g = cfg('giavon') || {}, t = cfg('tach') || {};
  return T.dungCfg({ he: h.ds || [], ma: (cfg('makhach') || {}).ds || [], quydoi: (cfg('quydoi') || {}).ds || [], gia: g.gia || {}, tach: t.tach || [], vung: t.vung || {}, macDinh: t.macDinh, ch: (cfg('cuahang') || {}).ds });
});
const NG = () => ({ giam: 30, lai: 10, tang: 5e6, tonCu: 2, laiThung: 1e5, nhom: {}, ...(cfg('nguong') || {}) });
const moiNhat = () => tinh('moi', () => [...D.ngay.keys()].sort().pop() || null);
const ngayXem = () => S.ngay || moiNhat() || homNay();
const tatCa = () => tinh('tc', () => [...D.ngay.values()]);
const gopMot = n => tinh('g1' + n, () => { const d = D.ngay.get(n); return d ? T.gopKy([d], C()) : []; });
const kgCua = n => tinh('kg' + n, () => { let k = 0; for (const o of gopMot(n)) if (!o.tang && T.laHang(o.mat) && o.kenh !== 'Ký gửi') k += o.kgq; return k; });
const doc = (b, loc) => [...D[b]].map(([id, x]) => ({ ...x, id })).filter(loc || (() => true));

/* Một kỳ xem: ngày, tuần (từ thứ Hai) hoặc tháng (từ mùng 1), đến ngày đang chọn. So với đúng những thứ đó của tuần trước (tháng: lùi 4 tuần). */
/* Quy ước tuần: thứ Hai đến Chủ nhật, đánh số 1–53 theo chuẩn ISO (21–27.12.2026 là WK52). Đủ sổ cả 7 ngày thì ghi WK51, chưa đủ thì ghi từ ngày nào đến ngày nào. */
const soTuan = n => { const nam5 = T.luiNgay(T.dauTuan(n), 3); return 'WK' + Math.ceil((Date.parse(nam5) - Date.parse(nam5.slice(0, 4) + '-01-01') + 864e5) / 6048e5); };
const duTuan = n => { const a = T.dauTuan(n); return T.chuoiNgay(a, T.luiNgay(a, 6)).every(x => D.ngay.has(x) && !D.ngay.get(x).dodang); };
const khoangTuan = n => ngan(T.dauTuan(n)) + '–' + ngan(T.luiNgay(T.dauTuan(n), 6)), tenTuan = n => duTuan(n) ? soTuan(n) : 'Tuần ' + khoangTuan(n);
function kyXem(kieu, n) {
  return tinh('ky' + kieu + n, () => {
    const lui = kieu === 'thang' ? -28 : -7, tu = kieu === 'ngay' ? n : kieu === 'tuan' ? T.dauTuan(n) : n.slice(0, 8) + '01', ds = T.chuoiNgay(tu, n), coHet = ds.filter(x => D.ngay.has(x)), coDu = coHet.filter(x => !D.ngay.get(x).dodang), dodang = coHet.filter(x => D.ngay.get(x).dodang), co = coDu.length ? coDu : coHet, can = co.map(x => T.luiNgay(x, lui));
    canNgay(ds.concat(ds.map(x => T.luiNgay(x, lui))));
    const thieuTruoc = can.filter(x => !D.ngay.has(x)), truoc = co.length && coDu.length && !thieuTruoc.length ? can.map(x => D.ngay.get(x)) : null, ngays = co.map(x => D.ngay.get(x));
    const g = T.gopKy(ngays, C()), gt = truoc && T.gopKy(truoc, C()), sl_ = T.soLuong(g, gt, C()), thang = (co[co.length - 1] || n).slice(0, 7);
    const he = T.theoNguon(ngays, g, truoc, C(), thang, co.length, 'ht'), sale = T.theoNguon(ngays, g, truoc, C(), thang, co.length, 'sale');
    const t = { kg: 0, kgTruoc: gt ? 0 : null, ds: 0, kyGui: 0, net: 0, von: 0, netVon: 0, target: 0, tinhTarget: 0, don: 0 };
    for (const o of g) { if (o.kenh === 'Ký gửi') { t.kyGui += o.ds; continue; } t.ds += o.ds; t.net += o.net; t.von += o.von; t.netVon += o.netVon; if (!o.tang && T.laHang(o.mat)) t.kg += o.kgq; }
    if (gt) for (const o of gt) if (!o.tang && T.laHang(o.mat) && o.kenh !== 'Ký gửi') t.kgTruoc += o.kgq;
    for (const x of he) { t.target += x.target; t.tinhTarget += x.tinhTarget; t.don += x.don; }
    return { kieu, n, tu, ds, co, thieu: ds.filter(x => !D.ngay.has(x) && x <= homNay()), thieuTruoc, ngays, truoc, g, gt, sl: sl_, nhom: T.theoNhom(g, gt), he, sale, t, thang, lui,
      ten: kieu === 'ngay' ? thu(n) + ' ' + ngan(n) : kieu === 'tuan' ? tenTuan(tu) : 'Tháng ' + +n.slice(5, 7),
      soVoi: kieu === 'ngay' ? thuNho(n) + ' tuần trước' : kieu === 'tuan' ? 'cùng những ngày này tuần trước' : 'bốn tuần trước đó', dodang };
  });
}
/* Tồn kho ba nơi, tính từ file kiểm kê; sức bán kg mỗi ngày theo sổ Misa 7 ngày gần nhất. */
const khoKQ = () => tinh('kho', () => KH.tinhKho([...D.kho.values()]));
const nhipNhom = () => tinh('nn', () => { const du = T.duNgay(tatCa()); return du.length ? T.sucBan(du, du.reduce((a, d) => d.ngay > a ? d.ngay : a, ''), 7, C())?.nhom || null : null; });
const hanKho = n => tinh('hk' + n, () => n && nhipNhom() ? KH.duHan(khoKQ().theo.get(n).lo, nhipNhom(), n) : []);
const tonDung = () => tinh('td', () => KH.tonDung(khoKQ(), doc('ton')));
const canh = () => tinh('cb', () => {
  const an = D.tat, hn = homNay();
  const ds = T.canhBao({ ngays: tatCa(), den: moiNhat(), homNay: hn, C: C(), ton: tonDung(), lo: doc('lo'), loi: doc('loi'), giaban: cfg('giaban'), ng: NG(), han: hanKho(khoKQ().moiGiao) });
  return ds.concat(canhLich()).filter(x => !(an.get(maKhoa(x.khoa))?.den >= hn));
});
const maKhoa = k => khongDau(k).replace(/[^a-z0-9]+/g, '-').slice(0, 90) + '-' + [...k].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 7).toString(36);
/* Việc theo lịch: chưa có target của tuần tới. */
function canhLich() {
  if (!C().he.length) return [];
  const t = T.luiNgay(T.dauTuan(homNay()), 13).slice(0, 7), co = C().he.some(h => (h.target || {})[t]);
  return co ? [] : [{ khoa: 'target-' + t, loai: 'dulieu', muc: 'vang', tien: 0, sale: '', ten: 'Chưa có target ' + tenThang(t), ct: 'Tuần tới kết thúc trong ' + tenThang(t) + ' nên cần target tháng đó để tính % đạt.', viec: 'Chốt target tuần ' + tenThang(t), hop: 'he' }];
}
const soDo = () => canh().filter(x => x.muc === 'do').length;
const viecMo = () => tinh('vm', () => doc('viec', v => !v.xong).sort((a, b) => (a.han || '9') < (b.han || '9') ? -1 : (a.han || '9') > (b.han || '9') ? 1 : (BAC[a.muc] ?? 2) - (BAC[b.muc] ?? 2)));
const BAC = { gap: 0, quantrong: 1, thuong: 2 };

/* Vì sao kỳ này chưa so được với kỳ trước. */
const chuaSoVi = k => k.kieu === 'ngay' && k.dodang.length ? 'Sổ nạp lúc ' + gioPhut(k.ngays[0].luc) + ', chưa đủ ngày nên chưa so với tuần trước.' : k.thieuTruoc.length ? 'Cần thêm sổ ' + k.thieuTruoc.slice(0, 5).map(ngan).join(', ') + (k.thieuTruoc.length > 5 ? '…' : '') + ' để so.' : 'Chưa đủ sổ để so.';

/* ---------- Mảnh giao diện dùng lại ---------- */
/* Đầu kỳ, cuối kỳ của một ngày; ngày cuối có sổ trong kỳ là ngày được chọn khi xem cả tuần hoặc cả tháng. */
const dauKy = (ky, n) => ky === 'tuan' ? T.dauTuan(n) : ky === 'thang' ? n.slice(0, 8) + '01' : n;
const hetKy = (ky, n) => ky === 'tuan' ? T.luiNgay(T.dauTuan(n), 6) : ky === 'thang' ? T.luiNgay(T.luiNgay(n.slice(0, 8) + '01', 31).slice(0, 8) + '01', -1) : n;
const cuoiKy = (ky, n) => { const h = hetKy(ky, n), ds = T.chuoiNgay(dauKy(ky, n), h > homNay() ? homNay() : h).reverse(); return ds.find(x => D.ngay.has(x)) || ds[0] || n; };
const tenKy = (ky, n) => ky === 'tuan' ? tenTuan(n) + (duTuan(n) ? ' (' + khoangTuan(n) + ')' : '') : ky === 'thang' ? 'Tháng ' + +n.slice(5, 7) + '/' + n.slice(0, 4) : thu(n) + ', ' + ngan(n);
const ngayChon = (n, them = '', ky = 'ngay') => { const g = { ngay: 'ngày', tuan: 'tuần', thang: 'tháng' }[ky]; return `<div class="ngaychon"><button data-lam="lui" data-v="${ky}" aria-label="Lùi một ${g}">${ic('trai')}</button><button class="moichon" data-lam="lich" aria-haspopup="dialog">${ic('nay')}<span>${tenKy(ky, n)}</span></button><button data-lam="toi" data-v="${ky}" aria-label="Tới một ${g}" ${hetKy(ky, n) >= homNay() ? 'disabled' : ''}>${ic('phai')}</button>${them}</div>`; };
const nutChon = (ten, dang, ds) => `<div class="chon" role="group" aria-label="${{ ky: 'Kỳ xem', xep: 'Cách xếp', kieu: 'Cách xem', tuan: 'Xem theo', tdo: 'Đo bằng', kdo: 'Đo bằng', hdv: 'Đơn vị', xemk: 'Cách xem', xkho: 'Phần tồn kho', loc: 'Lọc việc' }[ten] || ten}">${ds.map(([k, t]) => `<button data-lam="chon" data-k="${ten}" data-v="${k}" aria-pressed="${k === dang}">${t}</button>`).join('')}</div>`;
const cotNgay = (n) => {
  const moi = moiNhat(), cuoi = moi && n <= moi && T.cachNgay(n, moi) < 14 ? moi : n, ds = T.chuoiNgay(T.luiNgay(cuoi, -13), cuoi), so = T.luiNgay(n, -7), v = ds.map(x => D.ngay.has(x) ? kgCua(x) : null), max = Math.max(...v.map(x => x || 0), 1);
  return `<div class="cot" role="group" aria-label="Số kg bán ra 14 ngày, chạm một cột để xem ngày đó">${ds.map((x, i) => { const on = x === n, s = x === so, co = v[i] !== null; return `<button data-lam="ngay" data-n="${x}" class="${on ? 'on' : s ? 'so' : ''} ${co ? D.ngay.get(x).dodang ? 'nua' : '' : 'trong'}" title="${thu(x)} ${ngan(x)}: ${co ? sl(v[i]) + ' kg' : 'chưa có sổ'}" aria-label="${thu(x)} ${ngan(x)}, ${co ? sl(v[i]) + ' kg' : 'chưa có sổ'}" ${on ? 'aria-current="date"' : ''}>${(on || s) && co ? `<b style="--c:${cao3(v, i, max, .82)}">${v[i] >= 1e4 ? f1.format(v[i] / 1000) + ' tấn' : sl(v[i])}</b>` : ''}<i style="--h:${co ? (v[i] / max * .82).toFixed(3) : 0}"></i><u>${+x.slice(8)}</u></button>`; }).join('')}</div>`;
};
/* Chiều cao đặt nhãn: bằng cột cao nhất trong ba cột kề nhau, để nhãn không đè lên cột bên cạnh. */
const cao3 = (v, i, max, k) => (Math.max(v[i - 1] || 0, v[i] || 0, v[i + 1] || 0) / max * k).toFixed(3);
const nhipHang = (mat, n) => { const v = T.chuoiNgay(T.luiNgay(n, -13), n).map(x => { let k = 0; for (const o of gopMot(x)) if (o.mat === mat && !o.tang && o.kenh !== 'Ký gửi') k += o.kgq; return k; }), m = Math.max(...v, 1e-9); return `<div class="nhip" role="img" aria-label="Lượng bán 14 ngày của ${esc(mat)}, cột cuối là ngày đang xem">${v.map(k => `<i style="height:${k > 0 ? Math.max(6, k / m * 100) : 0}%"></i>`).join('')}</div>`; };
const kenhTop = (x, k = 3) => Object.entries(x.kenh).filter(([h, v]) => v > 0 && !C().kyGui(h)).sort((a, b) => b[1] - a[1]).slice(0, k).map(([h, v]) => esc(h) + ' ' + sl(v)).join(', ');
const muc = m => m === 'do' ? `<span class="muc m-do">${ic('canh')}Xử lý ngay</span>` : m === 'vang' ? `<span class="muc m-vang">${ic('canh')}Cần xem</span>` : `<span class="muc m-xanh">${ic('mat')}Theo dõi</span>`;
const hanChu = h => { if (!h) return ''; const k = T.cachNgay(homNay(), h); return k < 0 ? `<span class="gap">Quá hạn ${-k} ngày</span>` : k === 0 ? '<span class="gap">Hạn hôm nay</span>' : k === 1 ? '<span class="sat">Hạn ngày mai</span>' : `<span class="${k < 4 ? 'sat' : ''}">Hạn ${thuNho(h)} ${ngan(h)}</span>`; };
const hangViec = v => `<li class="viec ${v.xong ? 'xong' : ''}"><button class="tick" data-lam="xong" data-id="${esc(v.id)}" aria-pressed="${!!v.xong}" aria-label="${v.xong ? 'Mở lại việc này' : 'Đánh dấu đã xong'}">${ic('dau')}</button><button class="nd" data-lam="hop" data-hop="viec" data-id="${esc(v.id)}"><b>${esc(v.ten)}</b><span class="meta">${v.xong ? 'Xong ' + ngan(v.xong.slice(0, 10)) : hanChu(v.han)}${v.muc === 'gap' && !v.xong ? '<span class="gap">Gấp</span>' : ''}${[v.ai, v.ht && !v.ten.includes(v.ht) ? v.ht : ''].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</span></button></li>`;
const hangCanh = (x, gon) => { const co = [...D.viec.values()].some(v => v.khoa === x.khoa && !v.xong); return `<li class="cb">${muc(x.muc)}<h3>${esc(x.ten)}</h3><p>${esc(x.ct)}</p>${gon ? '' : `<div class="nuts">${co ? `<span>${ic('dau')}Đã có trong kế hoạch</span>` : x.viec ? `<button data-lam="themviec" data-k="${esc(x.khoa)}">Đưa vào kế hoạch</button>` : ''}${x.loiId ? `<button data-lam="loixong" data-id="${esc(x.loiId)}">Đã xử lý</button>` : ''}${x.loId ? `<button data-lam="love" data-id="${esc(x.loId)}">Đã về kho</button>` : ''}${x.hop ? `<button data-lam="hop" data-hop="${x.hop}">Nhập target</button>` : ''}<button class="mo" data-lam="an" data-k="${esc(x.khoa)}">Ẩn 7 ngày</button></div>`}</li>`; };
const chuaSo = () => `<div class="trong_"><h3>Cách lấy sổ từ Misa</h3><p>Bán hàng, Báo cáo, Sổ chi tiết bán hàng. Chọn khoảng ngày, tích Chọn tất cả cho hàng hóa và khách hàng, bấm Xem báo cáo rồi Xuất ra Excel.</p><p>Lần đầu nên xuất một file từ đầu tháng đến hôm nay. App cần số tuần trước để so và cần khoảng 10 ngày để nhận ra kênh ngừng đặt.</p></div>`;
const khongKho = () => (K.loi ? `<div class="rong"><p class="bao loi" style="margin-top:16px">${esc(K.loi)}</p></div>` : '') + (K.loai === 'may' ? `<div class="rong"><p class="bao chuy" style="margin-top:16px">Dữ liệu đang lưu trên riêng máy này, không đồng bộ sang máy khác. Mở app từ tài khoản Claude của bạn để dùng chung điện thoại và laptop.</p></div>` : '') + (K.cham ? '<div class="rong"><p class="bao chuy" style="margin-top:16px">Chưa nối được kho dữ liệu, số bên dưới có thể chưa mới. App vẫn đang thử lại.</p></div>' : '');

/* ---------- Trang 1: Hôm nay ---------- */
function veHomNay() {
  const n = ngayXem(), k = kyXem('ngay', n), t = k.t, co = k.co.length > 0, dd = doiDo(t.kg, t.kgTruoc), d = D.ngay.get(n);
  const nua = k.dodang.length > 0, tieu = !D.ngay.size ? 'Chưa có sổ bán hàng nào' : !co ? 'Chưa có sổ ' + thuNho(n) + ' ' + ngan(n) : t.kg <= 0 ? 'Không có hàng bán ra' : nua ? sl(t.kg) + (n < homNay() ? ' kg, sổ chưa đủ ngày' : ' kg, chưa hết ngày') : sl(t.kg) + ' kg bán ra' + (dd == null ? '' : Math.abs(dd) < .005 ? ', bằng tuần trước' : dd >= 2 ? ', gấp ' + f0.format(dd + 1) + ' lần' : dd > 0 ? ', tăng ' + pt(dd) : ', giảm ' + pt(-dd));
  const phu = !D.ngay.size ? 'Nạp Sổ chi tiết bán hàng của Misa để bắt đầu. Kế hoạch, cảnh báo giá vốn và cấu hình đã có sẵn.' : !co ? 'Nạp sổ Misa của ngày này để xem số.' : nua ? n < homNay() ? `Sổ này nạp lúc ${gioPhut(d.luc)} hôm đó nên còn thiếu đơn. Nạp lại sổ ${ngan(n)} để có số đủ ngày.` : `Sổ nạp lúc ${gioPhut(d.luc)} nên chưa so với tuần trước. ${D.ngay.has(T.luiNgay(n, -7)) ? thu(n) + ' tuần trước cả ngày bán ' + sl(kgCua(T.luiNgay(n, -7))) + ' kg.' : ''}` : k.gt ? `So với ${k.soVoi}, ${ngan(T.luiNgay(n, -7))}. Quy về kg, không gồm hàng tặng và ký gửi.` : `Chưa có sổ ${ngan(T.luiNgay(n, -7))} để so. Quy về kg, không gồm hàng tặng và ký gửi.`;
  const the = co ? `<span class="the">${d.tam ? 'Tạm tính' : 'Đã đủ ngày'}</span>` : '';
  const viec = viecMo().slice(0, 3), cb = canh(), w = T.nhipTuan(tatCa(), n, C());
  return `<section class="bang"><div class="rong">${ngayChon(n, the)}<div class="${D.ngay.size ? 'hai' : ''}"><div><h1>${tieu}</h1><p>${phu}</p>
  ${co ? `<dl class="bon"><div><dt>Doanh số</dt><dd>${tien(t.ds)}${t.kyGui ? `<small>chưa gồm ${tien(t.kyGui)} ký gửi</small>` : ''}</dd></div><div><dt>Target ngày</dt><dd>${t.target ? pt(t.tinhTarget / t.target) : '–'}<small>${t.target ? 'của ' + tien(t.target) : 'chưa có target'}</small></dd></div><div><dt>Lãi gộp ước tính</dt><dd>${t.netVon > 0 ? pt((t.netVon - t.von) / t.netVon) : '–'}<small>${t.net > 0 ? 'trên ' + pt(t.netVon / t.net) + ' doanh số có giá vốn' : ''}</small></dd></div><div><dt>Số đơn</dt><dd>${sl(t.don)}</dd></div></dl>` : ''}
  <div class="hanh"><button class="nut" data-lam="nap">${ic('nap')}Nạp sổ Misa</button>${co ? `<button class="nut phu" data-lam="hop" data-hop="soan">${ic('chep')}Soạn báo cáo</button>` : ''}</div></div>${D.ngay.size ? cotNgay(n) : ''}</div></div></section>${khongKho()}
  <div class="rong">${co ? veTop3(k) : D.ngay.size ? '' : `<section class="cach">${chuaSo()}</section>${veNen()}`}
  <div class="cap cach"><section><div class="dautm"><h2>Việc tiếp theo</h2><a class="them" href="#ke-hoach">Kế hoạch${ic('phai')}</a></div>${viec.length ? `<ul class="ds">${viec.map(hangViec).join('')}</ul>` : '<p class="mo">Không còn việc nào đang mở.</p>'}</section>
  <section><div class="dautm"><h2>Nguy cơ hàng hóa</h2><a class="them" href="#canh-bao">${cb.length ? 'Tất cả ' + cb.length : 'Mở trang'}${ic('phai')}</a></div>${cb.length ? `<ul class="ds">${chonRui(cb, 3).map(x => hangCanh(x, true)).join('')}</ul>` : '<p class="mo">Chưa có cảnh báo nào.</p>'}</section></div>
  <section class="cach"><div class="dautm"><h2>Nhịp tuần ${duTuan(w.dau) ? soTuan(w.dau) : khoangTuan(w.dau)}</h2><a class="them" href="#ban-hang" data-lam="xemtuan">Đối chiếu tuần${ic('phai')}</a></div>${veNhip(w)}</section></div>`;
}
/* Ba cảnh báo đại diện, ưu tiên khác loại để thấy đủ các mặt. */
const chonRui = (cb, n) => { const ra = [], l = new Set(); for (const x of cb) if (ra.length < n && x.loai !== 'dulieu' && !l.has(x.loai)) { ra.push(x); l.add(x.loai); } for (const x of cb) if (ra.length < n && !ra.includes(x)) ra.push(x); const B = { do: 0, vang: 1, xanh: 2 }; return ra.sort((a, b) => B[a.muc] - B[b.muc]); };
const veNhip = w => !w.target ? '<p class="mo">Chưa có target cho tháng này. Mở Dữ liệu, Phân công và target để nhập.</p>' : !w.so ? '<p class="mo">Tuần này chưa có sổ nào.</p>' : `<ul class="thanhn trangs" style="margin:0"><li style="grid-template-columns:minmax(0,1fr) auto"><span class="t">Đạt ${pt(w.dat)} target tuần sau ${w.so} ngày${w.dodang ? ' đủ sổ' : ''}, nhịp chuẩn ${pt(w.chuan)}</span><span class="v">${tien(w.luy)}</span><span class="ray" style="grid-column:1/-1"><i class="${w.dat < w.chuan * .7 ? 'do' : w.dat < w.chuan ? 'vang' : ''}" style="width:${Math.min(100, w.dat * 100)}%"></i><u style="left:calc(${w.chuan * 100}% - 1px)"></u></span></li></ul><p class="mo nho" style="margin-top:9px">Vạch đứng là nhịp chuẩn. Nếu giữ mức bán này, cả tuần đạt khoảng ${pt(w.duBao)}.</p>`;
function veTop3(k) {
  const co = k.sl.filter(x => x.ban > 0), ds = S.xep === 'kg' ? [...co].sort((a, b) => b.kg - a.kg) : S.xep === 'tang' ? co.filter(x => x.truoc != null && x.kg > x.kgTruoc).sort((a, b) => (b.kg - b.kgTruoc) - (a.kg - a.kgTruoc)) : co;
  const ghi_ = S.xep === 'kg' ? 'Xếp theo số kg bán ra.' : S.xep === 'tang' ? 'Xếp theo số kg tăng thêm so với ' + k.soVoi + '.' : 'Xếp theo doanh số, giống báo cáo ngày của đội.';
  const theo = x => S.xep === 'tang' ? `Tăng thêm ${sl(x.kg - x.kgTruoc)} kg.` : S.xep !== 'kg' ? `Doanh số ${tien(x.ds)}.` : /^kg$/i.test(x.dv) ? '' : `Quy ra ${sl(x.kg)} kg.`; // con số dùng để xếp hạng
  return `<section class="cach"><div class="dautm"><h2>Top 3 chạy nhất</h2>${nutChon('xep', S.xep, [['ds', 'Doanh số'], ['kg', 'Số kg'], ['tang', 'Tăng mạnh']])}</div>
  ${ds.length ? `<ol class="top">${ds.slice(0, 3).map(x => `<li>${hinh(x.nhom)}<h3>${esc(x.mat)}</h3><p class="so">${sl(x.ban)}<span>${esc(x.dv.toLowerCase())}</span>${k.gt ? chenh(doiDo(x.ban, x.truoc), x.truoc) : ''}</p><div class="duoi">${nhipHang(x.mat, k.n)}<p class="mo nho"><span>${theo(x)}</span> <span>${kenhTop(x)}</span></p></div></li>`).join('')}</ol>` : `<p class="mo">${S.xep === 'tang' ? (k.gt ? 'Không có mặt hàng nào tăng so với ' + k.soVoi + '.' : chuaSoVi(k)) : 'Chưa có hàng bán ra.'}</p>`}
  <p class="mo nho" style="margin-top:10px">${ghi_} Hàng tặng và ký gửi không tính. Cột nhỏ là 14 ngày gần nhất.</p></section>`;
}
function veNen() {
  const n = cfg('chienluoc')?.nen; if (!n?.ds?.length) return '';
  return `<section class="cach"><div class="dautm"><h2>Mức bán làm mốc, ${ngan(n.tu)}–${ngan(n.den)}</h2></div><ol class="top">${n.ds.slice(0, 3).map(x => `<li>${hinh(x.nhom)}<h3>${esc(x.ten)}</h3><p class="so">${sl(x.sl / n.soNgay)}<span>${esc(x.dv)} mỗi ngày</span></p><div class="duoi"><p class="mo nho">Tổng ${sl(x.sl)} ${esc(x.dv)}, ${tien(x.doanhSo)}, lãi ${f1.format(x.lai)}%</p></div></li>`).join('')}</ol><p class="mo nho" style="margin-top:10px">${esc(n.nguon)} Đây là bình quân ngày, để biết mức nào là bình thường khi có số mới.</p></section>`;
}

/* Mọi bảng có số đều xếp theo số đang hiện, lớn trước nhỏ sau. Bảng rút gọn giữ n dòng đầu của ds, kèm những dòng kỳ trước nằm trong n dòng đầu mà nay giảm, để hàng vừa tụt mạnh không bị khuất. */
const rutGon = (ds, n, nay, truoc) => { const cao = [...ds].sort((x, y) => Math.max(nay(y), truoc(y)) - Math.max(nay(x), truoc(x))).slice(0, n); return ds.filter((x, i) => i < n || cao.includes(x)); };
/* Dòng hoặc ô bấm vào thì mở bảng chi tiết (hộp 'ct' trong hop.js). Ô ghi thêm phần riêng của nó lên phần của dòng. */
const ct = o => ` data-ct="${esc(JSON.stringify(o))}"`, ctr = o => ct(o) + ' tabindex="0"';

/* ---------- Trang 2: Bán hàng ---------- */
function veBanHang() {
  const n = ngayXem(), k = kyXem(S.ky, n), co = k.co.length > 0, nh = k.nhom.filter(x => x.kg > 0), max = Math.max(...k.nhom.map(x => Math.max(x.kg, x.truoc || 0)), 1), dau = nh[0];
  return `<section class="bang"><div class="rong">${ngayChon(n, '', S.ky)}${nutChon('ky', S.ky, [['ngay', 'Ngày'], ['tuan', 'Tuần'], ['thang', 'Tháng']])}
  <h1>${!co ? 'Chưa có sổ trong kỳ này' : dau ? esc(dau.nhom) + ' bán nhiều nhất, ' + sl(dau.kg) + ' kg' : 'Không có hàng bán ra'}</h1>
  <p>${co ? k.ten + (S.ky === 'ngay' ? '' : ', đến ' + ngan(k.co[k.co.length - 1])) + (k.thieu.length ? '. Thiếu sổ ' + k.thieu.slice(0, 6).map(ngan).join(', ') : '') + (S.ky !== 'ngay' && k.dodang.length && !k.co.includes(k.dodang[0]) ? '. Chưa gồm ' + ngan(k.dodang[0]) + ' vì chưa hết ngày' : '') + '. ' + (k.gt ? 'Vạch trắng là ' + k.soVoi + '.' : chuaSoVi(k)) : 'Nạp sổ Misa để xem số.'}</p>
  ${co ? `${tienKy(k)}<ul class="thanhn">${nh.slice(0, 8).map(x => `<li>${hinh(x.nhom)}<span class="t">${esc(x.nhom)}</span><span class="v">${sl(x.kg)} <small>kg${x.truoc != null && x.truoc > 0 ? ', ' + chGon(x.kg / x.truoc - 1) : ''}</small></span><span class="ray"><i style="width:${x.kg / max * 100}%"></i>${x.truoc ? `<u style="left:calc(${x.truoc / max * 100}% - 2px)"></u>` : ''}</span></li>`).join('')}</ul>` : `<div class="hanh"><button class="nut" data-lam="nap">${ic('nap')}Nạp sổ Misa</button></div>`}</div></section>${khongKho()}
  ${co ? `<div class="rong">${S.ky === 'tuan' ? veTuan(n) : ''}${S.ky === 'ngay' ? '' : veTop3(k)}<div class="${S.kieu === 'ds' ? 'haicot' : ''}"><section class="cach"><div class="dautm"><h2>Từng mặt hàng</h2>${nutChon('hdv', S.hdv, [['', 'Đơn vị bán'], ['thung', 'Thùng']])}${nutChon('kieu', S.kieu, [['ds', 'Danh sách'], ['bang', 'Bảng theo kênh']])}</div>
  <label class="o"><span class="mo nho">Tìm mặt hàng hoặc kênh</span><input id="tim" type="search" value="${esc(S.tim)}" autocomplete="off" placeholder="Ví dụ: dâu, nho 450g"></label><div id="dsh" style="margin-top:14px">${veDsHang(k)}</div></section>
  <div><section class="cach"><div class="dautm"><h2>Theo kênh</h2></div>${bangKenh(k)}</section>${bangSi(k)}</div></div></div>` : `<div class="rong"><section class="cach">${chuaSo()}</section></div>`}`;
}
/* Doanh số của ngày đang xem và cộng dồn từ đầu tuần, đầu tháng, cho dù đang xem theo ngày, tuần hay tháng. */
function tienKy(k) {
  const n = k.co[k.co.length - 1], o = (ten, kieu, so) => { const y = kyXem(kieu, n), cu = y.gt && y.gt.reduce((s, x) => s + (x.kenh === 'Ký gửi' ? 0 : x.ds), 0); return `<div><dt>${ten}</dt><dd>${tien(y.t.ds)}${cu > 0 ? `<small>${chGon(y.t.ds / cu - 1)} so với ${so}</small>` : ''}${y.t.kyGui ? `<small>chưa gồm ${tien(y.t.kyGui)} ký gửi</small>` : ''}</dd></div>`; };
  return `<dl class="bon bon3">${o('Doanh số ' + thuNho(n) + ' ' + ngan(n), 'ngay', thuNho(n) + ' tuần trước')}${o('Tổng tuần, đến ' + ngan(n), 'tuan', 'cùng ngày tuần trước')}${o('Tổng tháng ' + +n.slice(5, 7) + ', đến ' + ngan(n), 'thang', 'bốn tuần trước đó')}</dl>`;
}
/* Doanh số của một mặt hàng trong danh sách; mặt hàng chỉ có ký gửi thì là tiền ký gửi. */
const tienMat = x => x.ban ? x.ds : x.ds + x.dsKyGui;
/* Bảng đối chiếu tuần: tuần đang xem so với đúng những thứ đó của tuần trước, kèm các tuần trước nữa. */
function veTuan(n) {
  const k = kyXem('tuan', n), theo = S.tuan, do_ = S.tdo, gom = ds => T.gomTuan(T.gopKy(ds, C()), C(), theo), du = k.co.length === 7;
  const cot = [], nhan = ds => { const a = ds[0], b = ds[ds.length - 1]; return a === b ? ngan(a) : (a.slice(0, 7) === b.slice(0, 7) ? +a.slice(8) : ngan(a)) + '–' + ngan(b); };
  cot.push({ ten: du ? soTuan(k.tu) : k.tu === T.dauTuan(homNay()) ? 'Tuần này' : 'Tuần đang xem', phu: nhan(k.co), so: gom(k.ngays) });
  if (k.gt) cot.push({ ten: du ? duTuan(T.luiNgay(k.tu, -7)) ? soTuan(T.luiNgay(k.tu, -7)) : 'Tuần trước' : 'Cùng ngày tuần trước', phu: nhan(k.co.map(x => T.luiNgay(x, -7))), so: gom(k.truoc) });
  for (let i = 1; i <= 3; i++) {
    const w = T.chuoiNgay(T.luiNgay(k.tu, -7 * i), T.luiNgay(k.tu, -7 * i + 6)); canNgay(w); if (i === 1 && du && k.gt) continue;
    const co = w.filter(x => D.ngay.has(x)); if (co.length) cot.push({ cu: true, n: w[6], ten: duTuan(w[0]) ? soTuan(w[0]) : i === 1 ? 'Cả tuần trước' : 'Tuần ' + nhan(w), phu: co.length < 7 ? 'mới có ' + co.length + ' ngày' : nhan(w), so: gom(co.map(x => D.ngay.get(x))) });
  }
  const [a, b] = [cot[0].so, k.gt ? cot[1].so : null], v = (c, id) => c?.m[id]?.[do_] || 0;
  const goc = {}; for (const c of [a, b]) if (c) for (const id in c.m) goc[id] ||= c.m[id];
  const ds = Object.values(goc).filter(x => Math.abs(v(a, x.k)) > .001 || b && Math.abs(v(b, x.k)) > .001).sort((x, y) => v(a, y.k) - v(a, x.k) || v(b, y.k) - v(b, x.k)), top = S.mo.tuan ? ds.slice(0, 300) : rutGon(ds, 15, x => v(a, x.k), x => v(b, x.k)), so = q => !q ? '' : do_ === 'ds' ? tien(q) : sl(q);
  const lech = (x, y) => { const d = x - y, p = y > 0 ? d / y : null, m = p != null && Math.abs(p) * 100 >= NG().giam ? d < 0 ? 'do' : 'tot' : ''; const pc = x <= 0 && y > 0 ? 'hết bán' : p == null ? x > 0 ? 'mới bán' : '' : chGon(p) + (p >= 2 ? ' lần' : ''); return `<td class="${m}">${Math.abs(d) < .05 ? '0' : (d > 0 ? '+' : '−') + (do_ === 'ds' ? tien(Math.abs(d)) : sl(Math.abs(d)))}<span class="pc">${pc}</span></td><td class="cp ${m}">${pc}</td>`; };
  const dat = theo !== 'mat' && do_ === 'ds' && k.t.target ? Object.fromEntries((theo === 'kenh' ? k.he : k.sale).map(x => [x.ten, x.dat])) : null;
  const tenC = theo === 'mat' ? 'Mặt hàng' : theo === 'kenh' ? 'Kênh' : 'Sale', dong = (ten, dv, f, dt, bam = true) => `<td class="name">${ten}${dv ? `<span class="mo">${esc(dv)}</span>` : ''}</td>` + cot.map((c, i) => `<td${c.cu ? ' class="cu"' + (bam ? ct({ n: c.n }) : '') : ''}>${i ? so(f(c.so)) : `<b>${so(f(c.so)) || '0'}</b>`}</td>${b && i === 1 ? lech(f(a), f(b)) + (dat ? `<td>${dt == null ? '' : pt(dt)}</td>` : '') : ''}`).join('');
  return `<section class="cach" id="dctuan"><div class="dautm"><h2>Đối chiếu theo tuần</h2>${nutChon('tuan', theo, [['mat', 'Mặt hàng'], ['kenh', 'Kênh'], ['sale', 'Sale']])}${nutChon('tdo', do_, [['sl', 'Số lượng'], ['ds', 'Doanh số']])}</div>
  ${b ? '' : `<p class="mo" style="margin-bottom:10px">${chuaSoVi(k)}</p>`}<div class="scroll"><table class="tuan"><thead><tr><th class="name">${tenC}</th>${cot.map((c, i) => `<th${c.cu ? ' class="cu"' : ''}>${c.ten}<br><span class="ng">${c.phu}</span></th>${b && i === 1 ? '<th>Chênh</th><th class="cp">%</th>' + (dat ? '<th>Đạt<br>target</th>' : '') : ''}`).join('')}</tr></thead><tbody><tr class="tong"${ctr({ l: 'ng', theo: '', k: '', ky: 'tuan', d: do_ })}>${dong('Tổng', do_ === 'ds' ? '' : 'kg', c => do_ === 'ds' ? c.t.ds : c.t.kg, k.t.target ? k.t.tinhTarget / k.t.target : null)}</tr>${top.map(x => `<tr${theo !== 'mat' ? ctr({ l: theo === 'kenh' && do_ === 'sl' ? 'kn' : 'ng', theo, k: x.ten, ky: 'tuan', d: do_ }) : x.dv ? ctr({ l: 'sp', k: x.k, ky: 'tuan', d: do_ }) : ''}>${dong(esc(x.ten), do_ === 'ds' || theo !== 'mat' ? '' : x.dv.toLowerCase(), c => v(c, x.k), dat?.[x.ten], theo !== 'mat' || x.dv)}</tr>`).join('')}</tbody></table></div>
  ${ds.length > top.length ? `<button class="them" data-lam="mo" data-k="tuan">Xem đủ ${ds.length} dòng</button>` : ''}<p class="mo nho" style="margin-top:8px">Bấm vào một con số để xem chi tiết. Tuần tính từ thứ Hai. ${b ? (du ? '' : 'Chênh so đúng những ngày đã có sổ trong tuần. ') + `Đỏ là giảm, xanh là tăng từ ${NG().giam}% trở lên. ` : ''}Xếp theo tuần đang xem, lớn trước nhỏ sau. ${!S.mo.tuan && top.length > 15 ? 'Cuối bảng kèm những dòng tuần trước bán nhiều mà tuần này giảm. ' : ''}${do_ === 'sl' ? (theo === 'mat' ? 'Thùng đã quy về hộp, gói hoặc kg. ' : 'Số lượng quy về kg. ') + 'Không gồm hàng tặng và ký gửi.' : 'Không gồm ký gửi.' + (dat && b ? ' Đạt target tính theo số ngày đã có sổ.' : '')}</p></section>`;
}
/* Số lệch theo hộp (kho xuất trừ số bán) cho từng loại dâu trong kỳ đang xem. Xem một ngày thì vẫn cộng dồn tới 7 ngày, vì chênh của riêng một ngày không đáng tin. */
function kyGuiDau(k) {
  const m = [...khoKQ().theo.values()].find(x => x.tinhBan && x.den === k.co[k.co.length - 1])?.ngay, g = m && kyGuiKho(m, S.ky === 'ngay' ? '' : k.tu, S.ky === 'thang' ? 31 : 7);
  if (!g || !Object.keys(g.dau).length) return { cua: () => null, chu: '', ngay: '' };
  return { cua: x => /^hộp$/i.test(x.dv) ? g.dau[coDau(x.nhom, x.mat)] || null : null, g, ngay: banNgay(g), chu: '<p class="mo nho" id="kgdau" style="margin-top:10px">Số lệch là kho xuất trừ số bán, chỉ tính những ngày có đủ file kho và sổ Misa.</p>' };
}
/* Số đơn vị bán (hộp, gói, kg) trong một thùng: theo file giá vốn, nếu không có thì theo những lần bán nguyên thùng trong sổ. */
const quyThung = () => tinh('qt', () => {
  const m = new Map(), th = cfg('giavon')?.thung || {};
  for (const [h, d, ct] of cfg('quydoi')?.ds || []) { const u = d === 'Vỉ' ? 'Gói' : d, n = th[T.sach(ct)]; if (n > 0 && u && u !== 'Thùng') m.set(T.gonTen(h).toLowerCase() + '|' + u.toLowerCase(), n); }
  const s = new Map(); for (const o of T.gopKy(tatCa(), C())) if (o.dvt === 'Thùng' && o.sl > 0 && o.slq > 0) { const k = o.mat.toLowerCase() + '|' + o.dvq.toLowerCase(), q = s.get(k) || [0, 0]; q[0] += o.slq; q[1] += o.sl; s.set(k, q); }
  for (const [k, [a, b]] of s) if (!m.has(k)) m.set(k, a / b);
  return m;
});
const trd = v => tru(sl(v / 1e6)); // triệu đồng
const bacDv = x => { const i = ['thùng', 'kg', 'hộp', 'gói', 'vỉ', 'trái'].indexOf(String(dvHien(x)).toLowerCase()); return i < 0 ? 6 : i; };
const heSo = x => S.hdv === 'thung' ? quyThung().get(x.mat.toLowerCase() + '|' + x.dv.toLowerCase()) || 0 : 0, dvHien = x => heSo(x) ? 'Thùng' : x.dv, qd = (x, v) => heSo(x) ? v / heSo(x) : v;
const NHO_KG = () => { const q = quyThung().get('nho mẫu đơn hàn quốc|kg'); return q ? ` Nho mẫu đơn bán theo kg quy hết ra thùng ${sl(q)} kg, vì sổ Misa chưa tách thùng 2 kg và 4 kg.` : ''; };
const ghiDv = () => S.hdv === 'thung' ? 'Quy thùng theo số đơn vị mỗi thùng trong file giá vốn, hoặc theo những lần bán nguyên thùng trong sổ. Mặt hàng chưa rõ quy cách giữ đơn vị bán.' + NHO_KG() : 'Thùng đã quy về hộp, gói hoặc kg.';
function veDsHang(k) {
  const q = khongDau(S.tim.trim()), ds = k.sl.filter(x => (x.ban || x.kyGui || x.tang || x.truoc) && (!q || khongDau(x.mat + ' ' + x.nhom + ' ' + Object.keys(x.kenh).join(' ') + NGU.tim(x.mat) + NGU.tim(x.nhom)).includes(q)));
  if (!ds.length) return '<p class="mo">Không có mặt hàng nào khớp.</p>';
  const kd = kyGuiDau(k);
  if (S.kieu === 'bang') {
    const h = k.he.filter(x => x.ds > 0).sort((a, b) => a.kyGui - b.kyGui || b.ds - a.ds).map(x => x.ten), top = ds.sort((a, b) => qd(b, b.ban) - qd(a, a.ban) || qd(b, b.kyGui) - qd(a, a.kyGui)).slice(0, S.mo.bang ? 500 : 25);
    return `<div class="scroll"><table class="kenhb"><thead><tr><th class="name">Mặt hàng</th><th>ĐVT</th><th>Tổng bán</th><th>Doanh số</th>${k.gt ? '<th>Kỳ trước</th>' : ''}${h.map(x => `<th>${esc(x)}${C().kyGui(x) ? '<br>ký gửi' : ''}</th>`).join('')}</tr></thead><tbody>${q ? '' : `<tr class="tong"><td class="name">Tổng doanh số</td><td>triệu đồng</td><td></td><td>${trd(k.t.ds)}</td>${k.gt ? '<td></td>' : ''}${h.map(t => `<td>${trd(k.he.find(x => x.ten === t).ds)}</td>`).join('')}</tr>`}${top.map(x => `<tr${ctr({ l: 'sp', k: x.k, u: 1 })}><td class="name">${esc(x.mat)}</td><td>${esc(dvHien(x))}</td><td><b>${x.ban ? sl(qd(x, x.ban)) : ''}</b></td><td>${x.ban && x.ds ? trd(x.ds) : ''}</td>${k.gt ? `<td>${x.truoc ? sl(qd(x, x.truoc)) : ''}</td>` : ''}${h.map(t => `<td${ct({ h: t })}>${x.kenh[t] ? sl(qd(x, x.kenh[t])) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mo nho" style="margin-top:8px">Bấm vào một con số để xem chi tiết. Tổng bán không gồm hàng tặng và ký gửi. Cột Doanh số tính bằng triệu đồng. ${ghiDv()}</p>${ds.length > 25 && !S.mo.bang ? `<button class="them" data-lam="mo" data-k="bang">Xem đủ ${ds.length} mặt hàng</button>` : ''}`;
  }
  const so = x => qd(x, x.ban || x.kyGui), top = ds.sort((a, b) => so(b) - so(a) || qd(b, b.truoc || 0) - qd(a, a.truoc || 0)).slice(0, S.mo.ds ? 500 : 15);
  return `<p class="tongds"><span>${q ? 'Doanh số các mặt hàng này' : 'Tổng doanh số'}</span> <b>${tien(q ? ds.reduce((s, x) => s + x.ds, 0) : k.t.ds)}</b></p><ul class="ds">${top.map(x => { const id = 'mh' + maKhoa(x.k), mo_ = S.mo[id]; return `<li><details class="mh" data-mo="${id}" ${mo_ ? 'open' : ''}><summary>${hinh(x.nhom)}<span><h3>${esc(x.mat)}</h3><span class="mo nho">${kenhTop(x, 2) || (x.kyGui ? 'chỉ có ký gửi' : 'không bán trong kỳ')}</span></span><span class="v"><b>${sl(so(x))}</b> <span class="nho">${esc(dvHien(x).toLowerCase())}</span><br>${k.gt && x.truoc !== null && x.ban ? chenh(doiDo(x.ban, x.truoc), x.truoc) : ''}${tienMat(x) ? `<span class="tienm">${tien(tienMat(x))}</span>` : ''}</span>${kd.cua(x) ? `<span class="kgd"${ct({ l: 'lech', k: coDau(x.nhom, x.mat), sp: x.k })}><span>Số lệch ${kd.ngay}</span><span><b>${tru(sl(qd(x, kd.cua(x).sl)))}</b> ${esc(dvHien(x).toLowerCase())}</span></span>` : ''}</summary>${mo_ ? chiTietHang(x, k) : ''}</details></li>`; }).join('')}</ul>${S.hdv === 'thung' ? `<p class="mo nho" style="margin-top:8px">${ghiDv()}</p>` : ''}${top.some(x => kd.cua(x)) ? kd.chu : ''}${ds.length > top.length ? `<button class="them" data-lam="mo" data-k="ds">Xem đủ ${ds.length} mặt hàng</button>` : ''}`;
}
function chiTietHang(x, k) {
  const ten = [...new Set([...Object.keys(x.kenh), ...Object.keys(x.kenhTruoc)])].sort((a, b) => (x.kenh[b] || 0) - (x.kenh[a] || 0) || (x.kenhTruoc[b] || 0) - (x.kenhTruoc[a] || 0)), max = Math.max(...ten.map(h => Math.max(x.kenh[h] || 0, x.kenhTruoc[h] || 0)), 1), lai = x.netVon > 0 ? (x.netVon - x.von) / x.netVon : null;
  return `<div>${nhipHang(x.mat, k.n)}<ul class="thanhn trangs" style="margin-top:12px">${ten.map(h => `<li style="grid-template-columns:minmax(0,1fr) auto"><span class="t nho">${esc(h)}${C().kyGui(h) ? ' (ký gửi)' : ''}</span><span class="v">${sl(qd(x, x.kenh[h] || 0))}${k.gt && !C().kyGui(h) ? ` <small class="mo">trước ${sl(qd(x, x.kenhTruoc[h] || 0))}</small>` : ''}</span><span class="ray" style="grid-column:1/-1;height:9px"><i style="width:${(x.kenh[h] || 0) / max * 100}%"></i>${k.gt && x.kenhTruoc[h] ? `<u style="left:calc(${x.kenhTruoc[h] / max * 100}% - 2px)"></u>` : ''}</span></li>`).join('')}</ul><p class="mo nho" style="margin-top:10px">${x.tang ? 'Tặng 0đ ' + sl(qd(x, x.tang)) + ' ' + esc(dvHien(x).toLowerCase()) + '. ' : ''}Doanh số ${tien(x.ds)}${lai != null ? ', lãi gộp ước tính ' + pt(lai, 1) : ', chưa có giá vốn'}.</p></div>`;
}
const tongKenh = k => { const t = k.t, cu = k.gt && k.gt.reduce((s, x) => s + (x.kenh === 'Ký gửi' ? 0 : x.ds), 0); return `<tr class="tong"><td class="name">Tổng${t.kyGui ? '<span class="mo">chưa gồm ký gửi</span>' : ''}</td><td>${tien(t.ds)}</td>${k.gt ? `<td>${cu > 0 ? chGon(t.ds / cu - 1) : ''}</td>` : ''}<td>${t.target ? pt(t.tinhTarget / t.target) : ''}</td><td>${t.netVon > 0 ? pt((t.netVon - t.von) / t.netVon, 1) : ''}</td><td>${sl(k.he.reduce((s, x) => s + (x.kyGui ? 0 : x.don), 0))}</td><td></td></tr>`; };
function bangKenh(k) {
  const ds = k.he.filter(x => x.ds || x.truoc).sort((a, b) => a.kyGui - b.kyGui || b.ds - a.ds || (b.truoc || 0) - (a.truoc || 0));
  const mo_ = S.mo.kenhsl, rest = k.gt ? 5 : 4, hang = t => k.sl.filter(y => y.kenh[t] > 0).sort((a, b) => qd(b, b.kenh[t]) - qd(a, a.kenh[t]));
  const con = t => mo_ ? hang(t).map(y => `<tr class="slk"${ctr({ l: 'sp', k: y.k, h: t })}><td class="name">${esc(y.mat)}</td><td>${sl(qd(y, y.kenh[t]))} ${esc(dvHien(y).toLowerCase())}</td><td colspan="${rest}"></td></tr>`).join('') : '';
  return `<div class="scroll"><table><thead><tr><th class="name">Kênh</th><th>Doanh số</th>${k.gt ? '<th>So kỳ trước</th>' : ''}<th>Target</th><th>Lãi gộp</th><th>Đơn</th><th>Sale</th></tr></thead><tbody>${tongKenh(k)}${ds.map(x => `<tr${mo_ ? ' class="dauk"' : ''}${ctr({ l: 'kn', theo: 'kenh', k: x.ten })}><td class="name">${esc(x.ten)}${x.kyGui ? '<span class="mo">ký gửi</span>' : ''}</td><td>${tien(x.ds)}</td>${k.gt ? `<td>${x.kyGui || x.ss == null ? '' : chGon(x.ss)}</td>` : ''}<td>${x.dat == null ? '' : pt(x.dat)}</td><td class="${x.laiPct == null ? '' : x.laiPct < 0 ? 'do' : x.laiPct < .1 ? 'vang' : ''}">${pt(x.laiPct, 1)}</td><td>${sl(x.don)}</td><td>${esc(C().sale(x.ten))}</td></tr>${con(x.ten)}`).join('')}</tbody></table></div><p class="mo nho" style="margin-top:8px">Bấm vào một kênh để xem từng mặt hàng bán theo từng ngày trong tuần.${ds.some(x => x.kyGui) ? ' Ký gửi để cuối bảng.' : ''}</p><button class="them" data-lam="mo" data-k="kenhsl">${mo_ ? 'Thu gọn' : 'Xem số lượng từng mặt hàng'}</button>${mo_ ? `<p class="mo nho" style="margin-top:4px">Bấm vào một mặt hàng để xem chi tiết. Không gồm hàng tặng. ${ghiDv()}</p>` : ''}`;
}
function bangSi(k) {
  const m = {}; for (const d of k.ngays) for (const [ten, ds, don] of d.si || []) { const x = m[ten] ||= { ten, ds: 0, don: 0 }; x.ds += ds; x.don += don; }
  const t = {}; for (const d of k.truoc || []) for (const [ten, ds] of d.si || []) t[ten] = (t[ten] || 0) + ds;
  const ds = Object.values(m).sort((a, b) => b.ds - a.ds); if (!ds.length) return '';
  return `<section class="cach"><div class="dautm"><h2>Khách sỉ</h2></div><div class="scroll"><table><thead><tr><th class="name">Khách</th><th>Doanh số</th>${k.gt ? '<th>Kỳ trước</th>' : ''}<th>Đơn</th></tr></thead><tbody>${ds.slice(0, S.mo.si ? 200 : 10).map(x => `<tr${ctr({ l: 'si', k: x.ten })}><td class="name">${esc(x.ten)}</td><td>${tien(x.ds)}</td>${k.gt ? `<td>${t[x.ten] ? tien(t[x.ten]) : ''}</td>` : ''}<td>${x.don}</td></tr>`).join('')}</tbody></table></div>${ds.length > 10 && !S.mo.si ? `<button class="them" data-lam="mo" data-k="si">Xem đủ ${ds.length} khách</button>` : ''}</section>`;
}

/* ---------- Bảng một tuần, mỗi ngày một cột ---------- */
/* Ngày lễ dương lịch có hằng năm (tháng-ngày) và lễ âm lịch đã quy đổi cho năm 2027. */
const LE = { '01-01': 'Tết Dương lịch', '02-14': 'Valentine', '03-08': 'Quốc tế Phụ nữ', '04-30': 'Giải phóng miền Nam', '05-01': 'Quốc tế Lao động', '09-02': 'Quốc khánh', '10-20': 'Phụ nữ Việt Nam', '11-20': 'Nhà giáo Việt Nam', '12-24': 'đêm Noel', '12-25': 'Noel', '2027-02-05': '30 Tết', '2027-02-06': 'mùng 1 Tết', '2027-02-07': 'mùng 2 Tết', '2027-02-08': 'mùng 3 Tết', '2027-04-16': 'Giỗ Tổ' };
const le = d => LE[d] || LE[d.slice(5)];
/* Tuần có ngày n. cu là cùng thứ tuần trước; chỉ so những thứ mà cả hai tuần đều đủ sổ. them là điều kiện riêng để một ngày được tính. */
const lamTron = v => Math.round(v * 1e6) / 1e6; // bỏ sai số cộng dồn, để 299,4999… vẫn là 299,5
function khungTuan(n, them = () => true) {
  const t2 = T.dauTuan(n), w = T.chuoiNgay(t2, T.luiNgay(t2, 6)), cu = w.map(d => T.luiNgay(d, -7)); canNgay(w.concat(cu, T.luiNgay(t2, -8)));
  const co = d => D.ngay.has(d) && !D.ngay.get(d).dodang && !!them(D.ngay.get(d)), cung = w.map((d, i) => co(d) && co(cu[i]));
  return { n, w, co, cung, coCu: cung.some(Boolean), so: w.filter(co).length, lui: T.luiNgay(t2, -1), toi: T.luiNgay(t2, 7), trong: () => w.map(() => [0, 0]),
    qua: (lay, lam) => w.forEach((d, i) => [d, cu[i]].forEach((x, j) => { if (j ? cung[i] : co(x)) for (const o of lay(x)) lam(o, i, j); })), // j: 0 tuần này, 1 tuần trước (chỉ ngày so được)
    tong: v => [v.reduce((s, x, i) => s + (co(w[i]) ? x[0] : 0), 0), v.reduce((s, x, i) => s + (cung[i] ? x[1] : 0), 0)].map(lamTron) };
}
/* Mỗi dòng: ten, dv, v là bảy cặp [tuần này, cùng thứ tuần trước], q số chia ra thùng, so cách ghi số, them thuộc tính của dòng. Dòng là chuỗi thì để nguyên. */
function bangNgay(k, dau, hang) {
  const lop = i => [i > 4 ? 'cuoi' : '', le(k.w[i]) ? 'le' : ''].join(' ').trim(), so = (h, x) => (h.so || sl)(lamTron(x / (h.q || 1))), o = (h, x, y, c) => `<td class="${c}">${x || y ? `<b>${so(h, x)}</b>${k.coCu ? `<span class="mo">${so(h, y)}</span>` : ''}` : ''}</td>`;
  const coGia = hang.some(h => h.gia != null);
  return `<div class="scroll"><table class="kenhb kngay${coGia ? ' cogia' : ''}"><thead><tr><th class="name">${dau}</th>${coGia ? '<th class="gia">Giá bán</th>' : ''}<th class="ca">Tổng</th>${k.w.map((d, i) => `<th class="${lop(i)}"><span>${THN[T.thuCua(d)]}</span><br><span>${ngan(d)}</span></th>`).join('')}</tr></thead><tbody>${hang.map(h => typeof h === 'string' ? h : `<tr${h.them || ''}><td class="name"><span>${h.ten}</span>${h.dv ? `<span class="mo">${esc(h.dv)}</span>` : ''}</td>${coGia ? `<td class="gia">${h.gia || ''}</td>` : ''}${o(h, ...k.tong(h.v), 'ca')}${h.v.map((x, i) => k.co(k.w[i]) ? o(h, x[0], k.cung[i] ? x[1] : 0, lop(i)) : `<td class="${lop(i)}"></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const ghiNgay = k => { const l = k.w.filter(le); return `${k.coCu ? 'Số nhỏ là cùng thứ tuần trước. ' : ''}Cột đậm màu là thứ Bảy, Chủ nhật. ${l.length ? `<span>Ngày lễ, chữ đỏ:</span> ${l.map(d => `<span>${ngan(d)}</span> <span>${le(d)}</span>`).join(', ')}. ` : ''}${k.so < 7 ? 'Ô trống ở cả cột là ngày chưa đủ sổ. ' : ''}`; };
/* Từng mặt hàng của một kênh theo ngày, không gồm hàng tặng; ds là doanh số, kg là tổng cả kênh. Có cua thì chỉ tính cửa hàng đó, có v thì chỉ tính khu vực đó (0 HCM, 1 HN); hai trường hợp này không có doanh số. */
function hangNgay(k, ht, cua, v) {
  const m = {}, ds = k.trong(), kg = k.trong(), gui = C().kyGui(ht);
  k.qua(cua || v != null ? cuaHangNgay : gopMot, (o, i, j) => { if (o.ht !== ht || cua && o.ten !== cua || v != null && o.bac !== v || !gui && o.kenh === 'Ký gửi') return; ds[i][j] += o.ds || 0; if (o.tang || !T.laHang(o.mat)) return;
    const z = m[o.mat + '|' + o.dvq] ||= { mat: o.mat, dv: o.dvq, kg: 0, v: k.trong() }; z.v[i][j] += o.slq || 0; kg[i][j] += o.kgq || 0; z.kg += o.kgq || 0; });
  return { ds, kg, hang: Object.values(m).filter(z => k.tong(z.v).some(x => Math.abs(x) > .001)).sort((x, y) => y.kg - x.kg) };
}
/* Bảng theo ngày xếp theo đúng số đang hiện ở cột Tổng, lớn trước nhỏ sau; bằng nhau thì xem tuần trước. */
const xepHang = (k, hang) => hang.map(z => [z, k.tong(z.v).map(x => lamTron(x / (heSo(z) || 1)))]).sort(([x, a], [y, b]) => b[0] - a[0] || b[1] - a[1] || (y.kg || 0) - (x.kg || 0)).map(x => x[0]);
const donVi = z => (heSo(z) || 1) !== 1 ? 'thùng' : z.dv.toLowerCase(), dongHang = (z, them) => ({ ten: esc(z.mat), dv: donVi(z), v: z.v, q: heSo(z) || 1, them });

/* ---------- Giá bán trong tuần của từng mặt hàng ở một kênh ---------- */
/* Bản ngày chỉ giữ doanh số và số lượng cộng cả kênh, nên giá là doanh số chia số lượng. Ngày nào bán hơn một giá thì gia của bản ngày ghi đủ từng giá và nơi nhận.
   Bản nạp trước khi có phần gia thì ngày lẫn giá chỉ ra số bình quân. Một số được coi là giá thật khi nó tròn 1.000 đồng, hoặc có từ ba ngày cùng số đó trong bốn tuần (hai ngày nếu tròn 500 đồng, trước hoặc sau thuế 5%). */
const giaTron = (p, t = 1) => { const x = p * t, y = Math.round(x / 500) * 500; return y > 0 && Math.abs(x - y) <= (t === 1 ? .01 : .6); };
const giaQuen = (ht, den) => tinh('gq' + ht + den, () => { const m = {}; for (const [n, d] of D.ngay) { if (n > den || n < T.luiNgay(den, -27)) continue; const i = d.T.indexOf(ht); if (i >= 0) for (const r of d.r) if (r[0] === i && !r[3] && r[4] > 0 && r[6] > 0) cong1(m, T.gonTen(d.H[r[1]]) + '|' + d.U[r[2]] + '|' + Math.round(r[6] / r[4])); } return m; });
const cong1 = (m, k) => { m[k] = (m[k] || 0) + 1; };
/* Trả về { 'mặt hàng|đơn vị': [{ gia, thung, bq, ngay: [thứ tự ngày trong tuần] }] }, giá có trước đứng trước. cua, v như ở hangNgay. */
function giaTuan(k, ht, cua, v) {
  return tinh(['gt', k.w[0], ht, cua, v].join('|'), () => {
    const m = {}, quen = giaQuen(ht, k.w[6]);
    k.w.forEach((n, i) => { if (!k.co(n)) return; const d = D.ngay.get(n), it = d.T.indexOf(ht); if (it < 0) return;
      const dvq = {}; for (const o of gopMot(n)) if (o.ht === ht && !o.tang) dvq[o.hang + '|' + o.dvt] = o.dvq;
      const noi = {}; if (cua || v != null) for (const [j, c] of d.ch?.r || []) if ((!cua || d.ch.T[c] === cua) && (v == null || T.laBac(d, c, ht, vungTen()) === v)) (noi[j] ||= new Set()).add(c);
      d.r.forEach((r, j) => { if (r[0] !== it || r[3] || !(r[4] > 0 && r[6] > 0) || (cua || v != null) && !noi[j]) return;
        const mat = T.gonTen(d.H[r[1]]), u = d.U[r[2]], q = dvq[d.H[r[1]] + '|' + u], g = d.gia?.[j], bq = Math.round(r[6] / r[4]); if (!T.laHang(mat)) return;
        const cac = g ? Object.keys(g).filter(p => !noi[j] || g[p].some(c => noi[j].has(c))).map(Number) : [bq], that = !!d.gia || bq % 1000 === 0 || (quen[mat + '|' + u + '|' + bq] || 0) >= (giaTron(bq) || giaTron(bq, 1.05) ? 2 : 3);
        for (const p of cac) { const l = m[mat + '|' + q] ||= [], thung = u === 'Thùng' && q !== 'Thùng', x = l.find(y => Math.abs(y.gia - p) <= p * .0005 && y.thung === thung && y.bq === !that); if (x) { if (!x.ngay.includes(i)) x.ngay.push(i); } else l.push({ gia: p, thung, bq: !that, ngay: [i] }); } });
    });
    for (const id in m) { const that = m[id].filter(x => !x.bq); m[id].lan = that.length > 0 && that.length < m[id].length; if (that.length) m[id] = Object.assign(that, { lan: m[id].lan }); m[id].sort((a, b) => a.ngay[0] - b.ngay[0] || a.ngay.at(-1) - b.ngay.at(-1) || b.gia - a.gia); }
    return m;
  });
}
/* Những ngày của một giá, viết gọn: 21–23.12, hoặc 21, 24–25.12. */
const ngayGia = (k, l) => { const doan = []; for (const i of l) { const u = doan.at(-1); if (u && k.w.slice(u[1] + 1, i).every(d => !l.includes(k.w.indexOf(d))) && i === u[1] + 1) u[1] = i; else doan.push([i, i]); } const cuoi = k.w[l.at(-1)], s = (d, het) => het || d.slice(0, 7) !== cuoi.slice(0, 7) ? ngan(d) : String(+d.slice(8)); return doan.map(([a, b], j) => (a === b ? '' : s(k.w[a]) + '–') + s(k.w[b], j === doan.length - 1)).join(', '); };
/* Giá của một dòng hàng z: mỗi giá là [số, chữ phụ, ngày]; chỉ ghi ngày khi trong tuần có hơn một giá. Quy thùng thì giá cũng tính cho một thùng. */
function giaDong(k, gia, z) {
  const l = gia[z.mat + '|' + z.dv] || [], q = heSo(z) || 1, ds = l[0]?.bq && l.length > 1 ? [{ ...l[0], gia: l.reduce((s, x) => s + x.gia * x.ngay.length, 0) / l.reduce((s, x) => s + x.ngay.length, 0) }] : l;
  return ds.map(x => [Math.round(x.gia * (x.thung ? 1 : q)), [x.bq && 'bình quân', x.thung && q === 1 && 'mỗi thùng'].filter(Boolean).join(', '), ds.length > 1 ? ngayGia(k, x.ngay) : '']);
}
const oGia = (k, gia, z) => giaDong(k, gia, z).map(([p, phu, ngay]) => `<span class="g1"><b>${f0.format(p)}</b>${phu ? `<span class="mo">${phu}</span>` : ''}${ngay ? `<span class="mo ng">${ngay.split(', ').map(x => `<span>${x}</span>`).join(', ')}</span>` : ''}</span>`).join('');
const ghiGia = (k, gia) => 'Giá bán là đơn giá trong sổ Misa, chưa gồm thuế. Trong tuần có đổi giá thì mỗi giá ghi kèm những ngày bán giá đó. ' + (Object.values(gia).some(l => l.lan || l[0]?.bq) ? 'Ngày bán lẫn nhiều giá thì chưa tách được, nạp lại sổ tuần đó để xem đủ. ' : '');

/* ---------- Mũi tên quay lại của trang Chi tiết kênh và Chi tiết sản phẩm ---------- */
/* S.lui nhớ những chỗ đã đi qua của từng trang, chỗ sau cùng là nơi mũi tên đưa về. Mỗi chỗ gồm: tab, s là kênh hay sản phẩm đang chọn, y là vị trí cuộn, neo là dòng vừa bấm, hop là bảng con đang mở. Ghi vào và lấy ra ở hop.js. */
const O_CHO = { kenh: ['kenh', 'cua', 'ban'], 'san-pham': ['sp', 'nhom'] }, layCho = tab => Object.fromEntries((O_CHO[tab] || []).map(k => [k, S[k]]));
/* Bảng chung là 0, càng vào trong càng lớn. */
const sauCho = (tab, s = S) => tab === 'kenh' ? s.kenh ? s.cua ? 3 : 2 : s.ban ? 1 : 0 : tab === 'san-pham' ? s.sp ? 2 : s.nhom ? 1 : 0 : 0;
const noiLui = () => !sauCho(S.tab) ? null : (S.lui[S.tab] || []).slice(-1)[0] || { tab: S.tab, y: 0, s: S.tab === 'kenh' ? { kenh: S.cua && S.kenh, cua: '', ban: S.kenh ? S.ban : '' } : { sp: '', nhom: S.sp && S.nhom } };
const tenCho = ({ tab, s }) => tab === 'kenh' ? s.kenh || (s.ban ? 'Các kênh của ' + tenGoi(s.ban) : 'Tất cả kênh') : s.sp || s.nhom || 'Tất cả sản phẩm';
const nutLui = () => { const v = noiLui(); return v ? `<button class="them" data-lam="quayve">${ic('lui')}<span>${esc(tenCho(v))}</span></button>` : ''; };
function veLui() { const v = noiLui(), q = $('#quayve'), t = v && tenCho(v); q.hidden = !v; $('#ten > span').hidden = !!v; if (v) { q.setAttribute('aria-label', 'Quay lại ' + t); q.innerHTML = ic('lui') + `<b>${esc(t)}</b>`; } }

/* ---------- Trang: Chi tiết kênh ---------- */
/* Không gồm ký gửi. S.kenh trống là bảng doanh số của mọi kênh, hoặc của các kênh một bạn sale giữ (S.ban). Chọn một kênh thì xem số lượng từng mặt hàng, chọn thêm cửa hàng (S.cua) thì chỉ còn cửa hàng đó. Danh sách chọn và bảng từng cửa hàng nằm trong hop.js. */
const cuaHangNgay = n => tinh('ch' + n, () => T.cuaHang(D.ngay.get(n), gopMot(n), vungTen())), KHO_CHUNG = 'Kho chung ';
/* Hai khu vực của mọi bảng ở trang này: HCM ở trên, HN ở dưới, mỗi khu vực xếp từ lớn tới nhỏ. HN là các tỉnh phía Bắc, HCM là những nơi còn lại. */
const VUNG = ['HCM', 'HN'], CA_HAI = VUNG.join(' + '), vungTen = () => tinh('vt', () => { const m = {}; for (const d of D.ngay.values()) if (d.ch?.V) for (const [i, c] of d.ch.r) m[d.T[d.r[i][0]] + '|' + d.ch.T[c]] = T.laBac(d, c); return m; });
const tenCh = t => t.startsWith(KHO_CHUNG) ? `<span>Kho chung</span> <span translate="no">${esc(t.slice(KHO_CHUNG.length))}</span>` : `<span translate="no">${esc(t)}</span>`;
/* Cửa hàng của từng kênh, tách HCM và HN, kèm ngày đặt gần nhất, tính trên 45 ngày mới nhất và tuần đang xem. */
const noiNhan = k => tinh('noi' + k.w[0], () => { const m = {}, ds = [...D.ngay.keys()].sort().slice(-NGAY_GAN); for (const n of [...new Set(k.w.concat(ds))].sort()) { const d = D.ngay.get(n); for (const [i, c, v] of d?.ch?.r || []) if (v > 0) { const h = d.T[d.r[i][0]]; (m[h] ||= [{}, {}])[T.laBac(d, c, h, vungTen())][d.ch.T[c]] = n; } } return m; });
/* Gọi bạn sale bằng chữ cuối của tên; hai bạn trùng chữ cuối thì ghi đủ tên. */
const saleCua = h => C().theo[h]?.sale || '', chuCuoi = s => s.trim().split(/\s+/).pop(), tenGoi = s => { const ds = tinh('sale', () => [...new Set(C().he.map(h => h.sale).filter(Boolean))]); return ds.filter(x => chuCuoi(x) === chuCuoi(s)).length > 1 ? s : chuCuoi(s); };
const tenKenh = h => h + (saleCua(h) ? ` (${tenGoi(saleCua(h))})` : ''), nhanKenh = h => `<span>${esc(h)}</span>${saleCua(h) ? ` <span translate="no">(${esc(tenGoi(saleCua(h)))})</span>` : ''}`;
const congNgay = (k, cac) => cac.reduce((s, v) => s.map((y, i) => [y[0] + v[i][0], y[1] + v[i][1]]), k.trong());
/* Tách doanh số v của một kênh thành [HCM, HN]; bản ngày đã ghi sẵn phần miền Bắc của từng kênh. */
const tachDs = (k, ht, v) => { const b = v.map((x, i) => x.map((_, j) => { const n = T.luiNgay(k.w[i], -7 * j); return k.co(n) ? D.ngay.get(n).bac?.[ht] || 0 : 0; })); return [v.map((x, i) => x.map((y, j) => Math.abs(y - b[i][j]) < 1000 ? 0 : y - b[i][j])), b]; };
/* Doanh số từng kênh theo ngày, vung là cùng số đó tách HCM và HN; giam là những lần chiết khấu, hàng trả. */
function soKenh(k, ban = '') {
  const he = {}, tat = k.trong(), giam = [];
  k.qua(gopMot, (o, i, j) => { if (o.kenh === 'Ký gửi' || !o.ds || ban && saleCua(o.ht) !== ban) return; if (o.ds < 0) giam.push({ ht: o.ht, n: T.luiNgay(k.w[i], -7 * j), v: -o.ds }); (he[o.ht] ||= k.trong())[i][j] += o.ds; tat[i][j] += o.ds; });
  const xep = ds => ds.map(([ten, v]) => ({ ten, v, s: k.tong(v) })).filter(x => x.s[0] || x.s[1]).sort((a, b) => b.s[0] - a.s[0] || b.s[1] - a.s[1]), tach = Object.entries(he).map(([ten, v]) => [ten, tachDs(k, ten, v)]);
  return { tat, giam, ds: xep(Object.entries(he)), vung: VUNG.map((_, j) => ({ ds: xep(tach.map(([ten, x]) => [ten, x[j]])), tat: congNgay(k, tach.map(x => x[1][j])) })) };
}
/* Các bảng chia khu vực: phan là [{ v, tom, bang }], có cả hai khu vực thì thêm bảng tổng ở trên cùng. */
const dauVung = (v, ten) => `<b>${v == null ? CA_HAI : VUNG[v]}</b><br><span>${ten}</span>`, GHI_VUNG = ' HN gồm các tỉnh phía Bắc, HCM gồm những nơi còn lại.';
const khuVuc = (phan, tong) => (phan.length > 1 ? tong() : '') + phan.map(x => `<div class="khu"><h3>${VUNG[x.v]}</h3>${phan.length > 1 && x.tom ? `<p>${x.tom}</p>` : ''}</div>${x.bang}`).join('');
/* Cách xem theo cửa hàng: mỗi cửa hàng là một dòng, bấm vào thì xổ ra những mặt hàng đã giao theo từng ngày. Cửa hàng lấy nhiều đứng trước, cửa hàng tuần trước đặt mà tuần này chưa đặt nằm cuối. S.mo giữ dòng nào đang xổ; kênh chỉ có một nơi nhận thì xổ sẵn. */
const maCua = (h, v, ten) => 'ch' + maKhoa(h + '|' + v + '|' + ten);
function cuaKenh(k, h) {
  const m = VUNG.map(() => ({})); k.qua(cuaHangNgay, (o, i, j) => { if (o.ht !== h || o.tang || !T.laHang(o.mat)) return; const x = m[o.bac][o.ten] ||= { ten: o.ten, v: o.bac, kg: k.trong(), mat: {} }; x.kg[i][j] += o.kgq || 0; if (!j) x.mat[o.mat] = (x.mat[o.mat] || 0) + (o.slq || 0); });
  return m.map(x => Object.values(x).map(c => ({ ...c, s: k.tong(c.kg), n: Object.values(c.mat).filter(y => Math.abs(y) > .001).length })).filter(c => c.n || Math.abs(c.s[1]) > .001).sort((a, b) => !a.n - !b.n || b.s[0] - a.s[0] || b.s[1] - a.s[1] || abc(a.ten, b.ten)));
}
function hangCua(h, v, ten) { // phần xổ ra của một cửa hàng
  const k = khungTuan(ngayXem(), d => d.ch), r = hangNgay(k, h, ten, v), gia = giaTuan(k, h, ten, v);
  return `<div class="cuac">${bangNgay(k, '<span>Mặt hàng</span>', [...xepHang(k, r.hang).map(z => ({ ...dongHang(z, ctr({ l: 'ch', h, m: z.mat, u: z.dv, v })), gia: oGia(k, gia, z) })), { ten: 'Tổng', dv: 'kg', v: r.kg, them: ' class="tong"' }])}</div>`;
}
function veCuaHang(k, h, si) {
  const m = cuaKenh(k, h), mot = m.flat().length === 1, noi = si ? 'khách' : 'cửa hàng', so = x => sl(x) + ' kg', tat = m.flat().map(c => maCua(h, c.v, c.ten)), dangMo = id => S.mo[id] ?? mot, het = tat.every(dangMo);
  const dong = c => { const id = maCua(h, c.v, c.ten), mo_ = dangMo(id); return `<li><details class="gapl cuah" data-mo="${id}" data-h="${esc(h)}" data-v="${c.v}" data-c="${esc(c.ten)}" ${mo_ ? 'open' : ''}><summary>${ic('phai')}<span class="tenc"><b>${tenCh(c.ten)}</b><span class="mo nho">${c.n ? c.n + ' mặt hàng' : ''}</span></span><span class="soc"><b>${so(c.s[0])}</b>${k.coCu ? `<span class="mo nho">tuần trước ${so(c.s[1])}</span>` : ''}</span></summary>${mo_ ? hangCua(h, c.v, c.ten) : ''}</details></li>`; };
  const phan = m.map((ds, v) => { const [x, y] = k.tong(congNgay(k, ds.map(c => c.kg))), dat = ds.filter(c => c.n), chua = ds.filter(c => !c.n), n = dat.filter(c => !c.ten.startsWith(KHO_CHUNG)).length; return { v, n: ds.length, html: `<div class="khu"><h3>${VUNG[v]}</h3><p>${so(x)}${k.coCu && y > 0 ? ` (${chGon(x / y - 1)})` : ''}${n ? `, <span>${n} ${noi} đặt</span>` : ''}</p></div><ul class="ds cuas">${dat.map(dong).join('')}</ul>${chua.length ? `<p class="mo nho cuat">Tuần trước có đặt, tuần này ${k.so < 7 ? 'chưa' : 'không'} đặt</p><ul class="ds cuas">${chua.map(dong).join('')}</ul>` : ''}` }; }).filter(x => x.n);
  if (!phan.length) return `<p class="mo">Tuần này không có ai đặt.</p>`;
  return `<div class="cuad"><p class="mo nho">Bấm vào một ${noi} để xổ ra mặt hàng đã giao trong tuần.</p>${mot ? '' : `<button class="them" data-lam="mocua" data-v="${het ? '' : 1}">${het ? 'Thu gọn tất cả' : 'Xổ ra tất cả'}</button>`}</div>${phan.map(x => x.html).join('')}${m.flat().some(c => c.ten.startsWith(KHO_CHUNG)) ? '<p class="mo nho tren_">Hàng giao vào kho chung thì sổ Misa không ghi từng cửa hàng.</p>' : ''}`;
}
function veKenh() {
  const n = ngayXem(), h = S.kenh, c = h && S.cua, ban = h ? '' : S.ban, kc = khungTuan(n, d => d.ch), k = c ? kc : khungTuan(n), { tat, ds, giam: g, vung } = soKenh(k, ban), giam = g.filter(x => !h || x.ht === h).map(x => `<span>${h ? '' : esc(x.ht) + ' '}${ngan(x.n)}</span> <span>(${tien(x.v)})</span>`), tr = v => tru(sl(v / 1e6)), si = h === C().macDinh;
  const r = h && hangNgay(k, h, c), giam_ = () => giam.length ? ` <span>Đã trừ chiết khấu, hàng trả:</span> ${giam.join(', ')}.` : '', so = (x, y, f) => f(y) + (y > 0 ? ' (' + chGon(x / y - 1) + ')' : ''), [a, b] = k.tong(h ? r.ds : tat), [kg, kgCu] = h ? k.tong(r.kg) : [], kgs = v => sl(v) + ' kg';
  const chua = h ? k.w.filter(d => D.ngay.has(d) && !D.ngay.get(d).ch) : [], noi = h && noiNhan(kc)[h] || [{}, {}], gan = c && noi.map(x => x[c] || '').sort().pop();
  const tang = ([x, y], f) => f(x) + (k.coCu && y > 0 ? ' (' + chGon(x / y - 1) + ')' : ''), dongDs = v => ({ ten: 'Doanh số', dv: 'triệu đồng', v, so: tr, them: ' class="tien"' }), dongKg = (v, i) => ({ ten: 'Tổng', dv: 'kg', v, them: ' class="tong"' + (c ? '' : ctr({ l: 'ch', h, v: i })) });
  const ngayTrong = Object.fromEntries(noi.map((x, v) => [v, Object.values(x).sort().pop()])), tachH = h && !c && tachDs(k, h, r.ds);
  const phanH = () => VUNG.map((_, v) => ({ v, r: hangNgay(kc, h, c, v), ds: tachH && tachH[v] })).filter(x => x.r.hang.length || x.ds && k.tong(x.ds).some(Boolean)).map(x => ({ v: x.v, tom: [tang(kc.tong(x.r.kg), kgs), x.ds && tang(k.tong(x.ds), tien)].filter(Boolean).join(', '), bang: bangNgay(k, dauVung(x.v, 'Mặt hàng'), [...(x.ds ? [dongDs(x.ds)] : []), ...xepHang(kc, x.r.hang).map(z => ({ ...dongHang(z, ctr({ l: 'ch', h, m: z.mat, u: z.dv, v: x.v })), gia: oGia(kc, giaTuan(kc, h, c, x.v), z) })), dongKg(x.r.kg, x.v)]) }));
  const phanK = () => vung.map((x, v) => ({ v, ...x })).filter(x => x.ds.length).map(x => ({ v: x.v, tom: tang(k.tong(x.tat), tien), bang: bangNgay(k, dauVung(x.v, 'triệu đồng'), [{ ten: 'Tổng', v: x.tat, so: tr, them: ' class="tong"' }, ...x.ds.map(y => ({ ten: esc(y.ten), dv: !ban && saleCua(y.ten) && tenGoi(saleCua(y.ten)), v: y.v, so: tr, them: ` data-lam="xemkenh" data-k="${esc(y.ten)}" tabindex="0"` }))]) }));
  const thieuVung = p => !c && p.length === 1 && ngayTrong[1 - p[0].v] ? `<div class="khu"><h3>${VUNG[1 - p[0].v]}</h3></div><p class="mo"><span>Tuần này ${k.so < 7 ? 'chưa' : 'không'} có đơn.</span> <span>Đặt gần nhất ${ngan(ngayTrong[1 - p[0].v])}.</span></p>` : '';
  const bangH = () => { const p = phanH(), t = thieuVung(p), chinh = khuVuc(p, () => bangNgay(k, dauVung(null, 'Cả kênh'), [...(c ? [] : [dongDs(r.ds)]), dongKg(r.kg)])); return p[0]?.v ? t + chinh : chinh + t; };
  return `<section class="bang"><div class="rong"><div class="dauk">${ngayChon(n, '', 'tuan')}<div class="chonk"><span>Kênh, cửa hàng</span><button type="button" class="oc" id="o-kenh" data-lam="chonkenh" aria-haspopup="dialog">${h ? nhanKenh(h) + (c ? ', ' + tenCh(c) : '') : `<span>${ban ? 'Các kênh của ' + esc(tenGoi(ban)) : 'Tất cả kênh'}</span>`}</button>${ic('phai')}</div></div>
  <h1>${!k.so ? 'Chưa có sổ trong kỳ này' : h ? kgs(kg) + (c ? '' : ', ' + tien(a)) : 'Doanh số ' + tien(a)}</h1>
  <p>${!k.so ? 'Nạp sổ Misa để xem số.' : k.coCu ? 'Cùng những ngày này tuần trước: ' + [h && so(kg, kgCu, kgs), !c && so(a, b, tien)].filter(Boolean).join(', ') + '.' : 'Chưa đủ sổ để so.'}</p>${!k.so ? `<div class="hanh"><button class="nut" data-lam="nap">${ic('nap')}Nạp sổ Misa</button></div>` : (h ? r.hang : ds).length ? `<div class="hanh"><button class="nut phu" data-lam="xuatkenh">${ic('tai')}Xuất Excel</button></div>` : ''}</div></section>${khongKho()}
  <div class="rong">${!k.so ? '' : h ? `<section class="cach"><div class="dautm"><h2>${c ? tenCh(c) : nhanKenh(h)}</h2>${nutChon('hdv', S.hdv, [['', 'Đơn vị bán'], ['thung', 'Thùng']])}</div>${!c && r.hang.length ? `<div class="cachk">${nutChon('xemk', S.xemk, [['', 'Theo mặt hàng'], ['cua', si ? 'Theo khách' : 'Theo cửa hàng']])}</div>` : ''}${r.hang.length ? `${!c && S.xemk ? veCuaHang(kc, h, si) : `<p class="mo nho duoi_">${c ? `Bấm vào một mặt hàng để so với các ${si ? 'khách' : 'cửa hàng'} khác.` : `Bấm vào một mặt hàng để xem ${si ? 'khách' : 'cửa hàng'} nào đặt.`}</p>${bangH()}`}<p class="mo nho tren_">${ghiGia(kc, giaTuan(kc, h, c))}${ghiNgay(k)}Không gồm hàng tặng.${c ? '' : giam_()}${GHI_VUNG}${chua.length ? ` Chưa có cửa hàng của ${chua.map(ngan).join(', ')}, nạp lại sổ ngày đó để xem.` : ''}${S.hdv === 'thung' ? ' ' + ghiDv() : ''}</p>` : `<p class="mo">${c ? `${si ? 'Khách' : 'Cửa hàng'} này không đặt hàng trong tuần.` : 'Kênh này không có hàng bán ra trong tuần.'}</p>${gan ? `<p class="mo">Đặt gần nhất ${ngan(gan)}.</p>` : ''}`}<div class="luid">${nutLui()}${c && noiLui().s.kenh !== h ? `<button class="them" data-lam="xemkenh" data-k="${esc(h)}">Cả kênh ${esc(h)}${ic('phai')}</button>` : ''}</div></section>`
    : `<section class="cach"><div class="dautm"><h2>Doanh số từng kênh</h2></div>${ds.length ? `<p class="mo nho duoi_">Bấm vào một kênh để xem từng mặt hàng, từng cửa hàng.</p>${khuVuc(phanK(), () => bangNgay(k, dauVung(null, 'triệu đồng'), [{ ten: 'Tổng', v: tat, so: tr, them: ' class="tong"' }]))}<p class="mo nho tren_">${ghiNgay(k)}Không gồm ký gửi.${giam_()}${GHI_VUNG}</p>` : '<p class="mo">Các kênh này không có đơn trong tuần.</p>'}${nutLui()}</section>`}</div>`;
}

/* ---------- Trang: Chi tiết sản phẩm ---------- */
/* Không gồm ký gửi và hàng tặng. S.sp trống là bảng của mọi sản phẩm, hoặc của một nhóm hàng (S.nhom); chọn một sản phẩm thì xem từng kênh bán bao nhiêu mỗi ngày. HCM ở trên, HN ở dưới, trong mỗi khu vực số lớn đứng trước. */
const abc = (a, b) => a.localeCompare(b, 'vi', { numeric: true }), nhomSp = mat => { const n = T.nhomCua(mat); return n === 'Khác' ? 'Hàng khác' : n; }, coSo = (k, v) => k.tong(v).some(x => Math.abs(x) > .001);
/* Mỗi dòng là một sản phẩm theo một đơn vị bán, sản phẩm vừa bán hộp vừa bán kg thì có hai dòng: v là số của cả hai khu vực, vung là số của từng kênh ở HCM và HN. kgv, kgVung là cùng số đó quy về kg, để cộng các sản phẩm khác đơn vị. */
function sanPham(k, kc, loc = () => true) {
  const m = {}, lay = o => m[o.mat + '|' + o.dvq] ||= { mat: o.mat, dv: o.dvq, kg: 0, v: k.trong(), kgv: k.trong(), vung: VUNG.map(() => ({})), kgVung: VUNG.map(() => k.trong()) };
  k.qua(gopMot, (o, i, j) => { if (o.kenh === 'Ký gửi' || o.tang || !T.laHang(o.mat) || !loc(o.mat)) return; const z = lay(o); z.v[i][j] += o.slq || 0; z.kgv[i][j] += o.kgq || 0; z.kg += o.kgq || 0; });
  kc.qua(cuaHangNgay, (o, i, j) => { if (!loc(o.mat)) return; const z = lay(o); (z.vung[o.bac][o.ht] ||= k.trong())[i][j] += o.slq || 0; z.kgVung[o.bac][i][j] += o.kgq || 0; });
  return Object.values(m).filter(z => coSo(k, z.v) || z.vung.some(x => Object.values(x).some(v => coSo(k, v)))).sort((x, y) => abc(x.mat, y.mat) || y.kg - x.kg);
}
/* Các kênh có bán những dòng ds ở khu vực v, kênh bán nhiều đứng trước. */
const kenhSp = (k, ds, v) => xepHang(k, ds.flatMap(z => Object.entries(z.vung[v]).filter(x => coSo(k, x[1])).map(([h, x]) => ({ mat: z.mat, dv: z.dv, h, v: x }))).sort((x, y) => abc(x.h, y.h)));
/* Tổng theo đơn vị đang hiện: hộp cộng với hộp, kg cộng với kg. */
const tongSp = (k, ds) => { const m = {}; for (const z of ds) { const q = heSo(z) || 1, x = m[donVi(z)] ||= { dv: donVi(z), v: k.trong() }; z.v.forEach((y, i) => y.forEach((a, j) => { x.v[i][j] += a / q; })); } return Object.values(m).filter(x => coSo(k, x.v)).map(x => [x, k.tong(x.v)]).sort(([, a], [, b]) => b[0] - a[0] || b[1] - a[1]).map(x => x[0]); };
/* Ngày bán gần nhất của từng sản phẩm ở [HCM, HN], tính trên 45 ngày mới nhất và tuần đang xem. */
const ganSp = k => tinh('gsp' + k.w[0], () => { const m = {}, co = [...D.ngay.keys()].sort(); for (const n of [...new Set([...k.w.filter(d => D.ngay.has(d)), ...co.slice(-NGAY_GAN)])].sort()) for (const o of cuaHangNgay(n)) if (o.slq > 0) (m[o.mat] ||= ['', ''])[o.bac] = n; return m; });
function veSanPham() {
  const n = ngayXem(), sp = S.sp, nhom = sp ? '' : S.nhom, k = khungTuan(n), kc = khungTuan(n, d => d.ch), ds = sanPham(k, kc, m => sp ? m === sp : !nhom || nhomSp(m) === nhom), so = (x, y, dv) => `${sl(x)} ${dv}${k.coCu && y > 0 ? ` (${chGon(x / y - 1)})` : ''}`, TONG = ' class="tong"';
  const kg = congNgay(k, ds.map(z => z.kgv)), nang = v => Math.max(...k.tong(kg)) < 1e4 ? { dv: 'kg', v } : { dv: 'tấn', v: v.map(x => x.map(y => y / 1000)) }, tong = sp ? tongSp(k, ds) : [nang(kg)], dem = l => new Set(l.map(x => sp ? x.h : x.mat)).size, chu = sp ? ' kênh' : ' sản phẩm', nay = tong.map(x => [...k.tong(x.v), x.dv]), chua = k.w.filter(d => D.ngay.has(d) && !D.ngay.get(d).ch), gan = sp && ganSp(kc)[sp] || ['', ''];
  const nhieu = new Set(ds.map(donVi)).size > 1, dau = v => dauVung(v, !sp ? v == null ? 'Mọi sản phẩm' : 'Sản phẩm' : !nhieu && ds.length ? donVi(ds[0]) : v == null ? 'Mọi kênh' : 'Kênh'), cua = (v, l) => l.map(z => ({ ...z, v: congNgay(kc, Object.values(z.vung[v])) })).filter(z => coSo(kc, z.v));
  const phan = VUNG.map((_, v) => { // từng khu vực: dòng tổng trên cùng, rồi tới từng kênh của sản phẩm, hoặc từng sản phẩm
    const l = cua(v, ds), hang = sp ? kenhSp(kc, ds, v) : xepHang(kc, l), t = sp ? tongSp(kc, l) : [nang(congNgay(kc, ds.map(z => z.kgVung[v])))], co = dem(hang.filter(x => Math.abs(kc.tong(x.v)[0]) > .001));
    const dong = sp ? hang.map(x => ({ ten: esc(x.h), dv: [saleCua(x.h) && tenGoi(saleCua(x.h)), nhieu && donVi(x)].filter(Boolean).join(', '), v: x.v, q: heSo(x) || 1, them: ctr({ l: 'ch', h: x.h, m: x.mat, u: x.dv, v }) })) : hang.map(z => dongHang(z, ` data-lam="xemsp" data-k="${esc(z.mat)}" tabindex="0"`));
    return { v, n: hang.length, tom: [...t.map(x => so(...kc.tong(x.v), x.dv)), co + chu].join(', '), bang: bangNgay(k, dau(v), [...t.map(x => ({ ten: 'Tổng', dv: sp && !nhieu ? '' : x.dv, v: x.v, them: TONG })), ...dong]) };
  }).filter(x => x.n), co = dem(sp ? VUNG.flatMap((_, v) => kenhSp(kc, ds, v)).filter(x => Math.abs(kc.tong(x.v)[0]) > .001) : ds.filter(z => Math.abs(k.tong(z.v)[0]) > .001));
  const vang = phan.length === 1 && gan[1 - phan[0].v] ? `<div class="khu"><h3>${VUNG[1 - phan[0].v]}</h3></div><p class="mo"><span>Tuần này ${k.so < 7 ? 'chưa' : 'không'} có đơn.</span> <span>Đặt gần nhất ${ngan(gan[1 - phan[0].v])}.</span></p>` : '', bang = khuVuc(phan, () => bangNgay(k, dau(null), tong.map(x => ({ ten: 'Tổng', dv: sp && !nhieu ? '' : x.dv, v: x.v, them: TONG })))), ganNhat = [...gan].sort().pop();
  const co_ = nay.filter(x => x[0]), tenNhom = nhom && `<span>${esc(nhom)}</span>`;
  return `<section class="bang"><div class="rong"><div class="dauk">${ngayChon(n, '', 'tuan')}<div class="chonk"><span>Sản phẩm</span><button type="button" class="oc" id="o-sp" data-lam="chonsp" aria-haspopup="dialog"><span>${sp ? esc(sp) : tenNhom || 'Tất cả sản phẩm'}</span></button>${ic('phai')}</div></div>
  <h1>${!k.so ? 'Chưa có sổ trong kỳ này' : ds.length ? (co_.length ? co_ : nay.slice(0, 1)).map(x => sl(x[0]) + ' ' + x[2]).join(', ') + ', ' + co + chu : `Tuần này ${k.so < 7 ? 'chưa' : 'không'} có đơn`}</h1>
  <p>${!k.so ? 'Nạp sổ Misa để xem số.' : !k.coCu ? 'Chưa đủ sổ để so.' : 'Cùng những ngày này tuần trước: ' + (nay.filter(x => x[1]).map(x => `${sl(x[1])} ${x[2]}${x[1] > 0 ? ` (${chGon(x[0] / x[1] - 1)})` : ''}`).join(', ') || '0') + '.'}</p>${!k.so ? `<div class="hanh"><button class="nut" data-lam="nap">${ic('nap')}Nạp sổ Misa</button></div>` : ds.length ? `<div class="hanh"><button class="nut phu" data-lam="xuatsp">${ic('tai')}Xuất Excel</button></div>` : ''}</div></section>${khongKho()}
  <div class="rong">${!k.so ? '' : `<section class="cach"><div class="dautm"><h2>${sp ? esc(sp) : tenNhom || 'Số lượng từng sản phẩm'}</h2>${nutChon('hdv', S.hdv, [['', 'Đơn vị bán'], ['thung', 'Thùng']])}</div>${ds.length ? `<p class="mo nho duoi_">${sp ? 'Bấm vào một kênh để xem cửa hàng nào đặt.' : 'Bấm vào một sản phẩm để xem từng kênh bán bao nhiêu.'}</p>${phan[0]?.v ? vang + bang : bang + vang}<p class="mo nho tren_">${ghiNgay(k)}Không gồm hàng tặng và ký gửi.${GHI_VUNG}${chua.length ? ` Chưa có cửa hàng của ${chua.map(ngan).join(', ')}, nạp lại sổ ngày đó để xem.` : ''}${S.hdv === 'thung' ? ' ' + ghiDv() : ''}</p>` : `<p class="mo">${sp ? `Sản phẩm này ${k.so < 7 ? 'chưa' : 'không'} bán trong tuần.` : 'Các sản phẩm này không bán trong tuần.'}</p>${ganNhat ? `<p class="mo">Đặt gần nhất ${ngan(ganNhat)}.</p>` : ''}`}${nutLui()}</section>`}</div>`;
}

/* ---------- Trang 3: Kế hoạch ---------- */
const catChu = (t, n) => t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '').replace(/[,.:;]$/, '') + '…';
function veKeHoach() {
  const hn = homNay(), mo_ = viecMo(), qua = mo_.filter(v => v.han && v.han < hn), gan = mo_.filter(v => v.han && v.han >= hn && T.cachNgay(hn, v.han) <= 3), cl = cfg('chienluoc') || {};
  const lich = T.chuoiNgay(hn, T.luiNgay(hn, 13)), su = {}, them = (n, t) => { if (n >= hn && n <= lich[13]) (su[n] ||= []).push(t); };
  for (const m of cl.moc || []) them(m.ngay, m.ten); for (const x of T.chotKyGui(hn, 13, cl.kyGui)) them(x.ngay, 'Chốt đối soát ' + x.ten);
  for (const l of doc('lo', l => l.tt !== 've')) them(l.eta, 'Lô ' + l.ten); for (const v of mo_) if (v.han) them(v.han, v.ten);
  const toi = C().sale(C().macDinh), hop_ = v => !S.loc || (S.loc === 'toi') === (!v.ai || khongDau(v.ai) === khongDau(toi)), loc = mo_.filter(hop_);
  const nhom = [['Quá hạn', loc.filter(v => qua.includes(v))], ['Hôm nay', loc.filter(v => v.han === hn)], ['Ngày mai', loc.filter(v => v.han === T.luiNgay(hn, 1))], ['Trong 7 ngày', loc.filter(v => v.han > T.luiNgay(hn, 1) && v.han <= T.luiNgay(hn, 7))], ['Sau đó', loc.filter(v => v.han > T.luiNgay(hn, 7))], ['Chưa có hạn', loc.filter(v => !v.han)]].filter(x => x[1].length);
  const xong = doc('viec', v => v.xong).sort((a, b) => a.xong < b.xong ? 1 : -1), gy = T.goiY(canh(), [...D.viec.values()]);
  const tieu = qua.length ? qua.length + ' việc đã quá hạn' : gan.length ? gan.length + ' việc cần xong trong 3 ngày tới' : mo_.length ? mo_.length + ' việc đang mở, không việc nào gấp' : 'Chưa có việc nào trong kế hoạch';
  return `<section class="bang"><div class="rong"><h1>${tieu}</h1><p>Lịch 14 ngày gồm hạn việc, lô hàng về và ngày chốt đối soát ký gửi.</p><div class="scroll"><div class="lich">${lich.map(n => `<div class="${n === hn ? 'on' : ''} ${su[n] ? 'co' : ''}">${n === hn && su[n] ? 'Hôm nay' : THN[T.thuCua(n)]}<b>${ngan(n)}</b>${T.thuCua(n) === T.thuCua(T.dauTuan(n)) ? `<small>${soTuan(n)}</small>` : ''}${(su[n] || []).slice(0, 2).map(t => `<em>${esc(catChu(t, 46))}</em>`).join('')}${(su[n] || []).length > 2 ? `<em>thêm ${su[n].length - 2} mục</em>` : ''}</div>`).join('')}</div></div>
  <div class="hanh"><button class="nut" data-lam="hop" data-hop="viec">${ic('cong')}Thêm việc</button><button class="nut phu" data-lam="hop" data-hop="soan" data-cho="${esc(C().he[0]?.sale || '')}">${ic('chep')}Soạn tin cho sale</button></div></div></section>${khongKho()}
  <div class="rong kh">${gy.length ? `<section class="cach goi"><div class="dautm"><h2>Nên làm tiếp</h2></div><ul class="ds">${gy.map(x => `<li class="cb"><h3>${esc(x.viec)}</h3><p>${x.sale ? esc(x.sale) + '. ' : ''}${esc(x.ten)}.</p><div class="nuts"><button data-lam="themviec" data-k="${esc(x.khoa)}">Đưa vào kế hoạch</button><button class="mo" data-lam="an" data-k="${esc(x.khoa)}">Bỏ qua 7 ngày</button></div></li>`).join('')}</ul><p class="mo nho" style="margin-top:9px">App tự chọn tối đa 3 việc từ cảnh báo nặng nhất.</p></section>` : ''}
  <div class="viecs"><section class="cach" style="margin-bottom:-14px">${nutChon('loc', S.loc, [['', 'Tất cả'], ['toi', 'Việc của tôi'], ['sale', 'Giao cho sale']])}</section>${nhom.length ? '' : '<p class="mo cach">Không có việc nào trong mục này.</p>'}${nhom.map(([t, ds]) => `<section class="cach"><div class="dautm"><h2>${t}</h2></div><ul class="ds">${ds.map(hangViec).join('')}</ul></section>`).join('')}
  ${xong.length ? `<details class="gapl cach" data-mo="xong" ${S.mo.xong ? 'open' : ''}><summary>${ic('phai')}Đã xong ${xong.length} việc</summary><ul class="ds">${xong.slice(0, 40).map(hangViec).join('')}</ul></details>` : ''}</div>
  ${veChienLuoc(cl)}</div>`;
}
/* Đối chiếu với chiến lược: 4 mã chủ lực đang chạy thế nào, kênh nào phải đẩy mà chưa có đơn. */
function veChienLuoc(cl) {
  if (!cl.ma?.length) return '';
  const du = T.duNgay(tatCa()), den = du.map(d => d.ngay).sort().pop(), g7 = den ? du.filter(d => T.cachNgay(d.ngay, den) < 7) : [], s7 = g7.length ? T.soLuong(T.gopKy(g7, C()), null, C()) : [], tim = (m, ds = s7) => ds.filter(x => m.mat.includes(x.mat.toLowerCase()) && x.dv.toLowerCase() === m.dv.toLowerCase());
  /* Ký gửi ghi sổ dồn theo kỳ nửa tháng, nên chia đều trên 31 ngày; kênh trực tiếp và khách sỉ lấy 7 ngày. Mốc trong dự án gồm cả ba. */
  const g31 = den ? du.filter(d => T.cachNgay(d.ngay, den) < 31) : [], s31 = g31.length ? T.soLuong(T.gopKy(g31, C()), null, C()) : [], n31 = g31.length ? Math.max(15, T.cachNgay(g31.map(d => d.ngay).sort()[0], den) + 1) : 1;
  const cot = cl.ma, nen = cl.nen, luong = (h, m) => tim(m).reduce((a, x) => a + (x.kenh[h] || 0), 0), ca = h => cot.reduce((a, m) => a + luong(h, m), 0), he = Object.keys(cl.vaiTro || {}).sort((x, y) => ca(y) - ca(x));
  const dong = cot.map(m => { const b = tim(m).reduce((a, x) => a + x.ban, 0) / Math.max(1, g7.length) + tim(m, s31).reduce((a, x) => a + x.kyGui, 0) / n31, n0 = nen?.ds.find(x => x.ten === m.ten); return { m, b, nen: n0 ? n0.sl / nen.soNgay : null }; }).sort((x, y) => g7.length ? y.b - x.b : (y.nen || 0) - (x.nen || 0));
  const thieu = []; for (const h of he) cot.forEach((m, i) => { if (cl.vaiTro[h][i] === 'Đẩy mạnh' && g7.length >= 5 && !luong(h, m)) thieu.push([h, m.ten]); });
  const daut = s7.length ? (() => { let a = 0, t = 0; for (const x of s7) { t += x.ds; if (x.nhom === 'Dâu tây' || x.nhom === 'Nho mẫu đơn') a += x.ds; } return t ? a / t : null; })() : null;
  return `<section class="cach cluoc" id="chien-luoc"><div class="dautm"><h2>Đối chiếu chiến lược</h2></div>
  <h3>Bốn mã Hàn chủ lực, bình quân ngày</h3>
  <ul class="thanhn trangs" style="margin-top:12px">${dong.map(({ m, b, nen: n0 }) => { const max = Math.max(b, n0 || 0, 1) * 1.05; return `<li>${hinh(m.nhom)}<span class="t">${esc(m.ten)}</span><span class="v">${g7.length ? sl(b) : sl(n0)} <small class="mo">${esc(m.dv.toLowerCase())}${g7.length && n0 ? ', mốc ' + sl(n0) : ' mỗi ngày'}</small></span>${g7.length ? `<span class="ray"><i class="${n0 && b < n0 * .7 ? 'do' : n0 && b < n0 ? 'vang' : ''}" style="width:${b / max * 100}%"></i>${n0 ? `<u style="left:calc(${n0 / max * 100}% - 2px)"></u>` : ''}</span>` : ''}</li>`; }).join('')}</ul>
  <p class="mo nho" style="margin-top:9px">${g7.length ? `Thanh là ${g7.length} ngày gần nhất, vạch là mức bình quân ${ngan(nen.tu)}–${ngan(nen.den)}. Gồm cả khách sỉ và ký gửi, ký gửi chia đều theo tháng.${daut != null ? ` Nho mẫu đơn và dâu chiếm ${pt(daut)} doanh số.` : ''}` : `Mức bán ${ngan(nen.tu)}–${ngan(nen.den)}, gồm cả khách sỉ và ký gửi. Có sổ mới thì phần này tự so.`}</p>
  ${he.length ? `<h3 style="margin-top:26px">${esc(cl.tieuDe || 'Vai trò từng kênh')}</h3><table class="luoi" style="margin-top:6px"><thead><tr><th>Kênh</th>${cot.map(m => `<th>${esc(m.gon)}</th>`).join('')}</tr></thead><tbody>${he.map(h => `<tr><td><b style="font:600 15px/1.3 inherit">${esc(h)}</b></td>${cot.map((m, i) => { const v = cl.vaiTro[h][i], l = luong(h, m), t = g7.length >= 5 && v === 'Đẩy mạnh' && !l; return `<td class="${t ? 'do' : v === 'Đẩy mạnh' ? 'on' : ''}">${g7.length ? `<b>${l ? sl(l) : '0'}</b>` : ''}<small>${esc(v)}</small></td>`; }).join('')}</tr>`).join('')}</tbody></table><p class="mo nho" style="margin-top:8px">${g7.length ? 'Số là lượng bán 7 ngày gần nhất.' + (thieu.length ? ' Cần đẩy mà chưa có đơn: ' + thieu.map(x => esc(x[1]) + ' ở ' + esc(x[0])).join('; ') + '.' : '') : 'Có sổ thì mỗi ô hiện lượng bán 7 ngày và báo đỏ kênh cần đẩy mà chưa có đơn.'}</p>` : ''}
  ${cl.luat?.length ? `<h3 style="margin-top:26px">Nguyên tắc đang áp dụng</h3><ul style="margin-top:6px;display:grid;gap:7px">${cl.luat.map(x => `<li style="display:grid;grid-template-columns:24px 1fr">${ic('dau').replace('class="ic"', 'class="ic" style="width:16px;height:16px;margin-top:4px;color:var(--la2)"')}<span>${esc(x)}</span></li>`).join('')}</ul>` : ''}</section>`;
}

/* ---------- Trang Tồn kho: kho giao hàng và các kho lạnh ---------- */
const tan = k => Math.abs(k) >= 1e4 ? f1.format(k / 1000) + ' tấn' : sl(k) + ' kg', tru = s => String(s).replace(/^-/, '−');
const banNgay = x => x.tu === x.den ? ngan(x.den) : ngan(x.tu) + '–' + ngan(x.den), tenGon = (x, dau = '') => x.nhom === 'Nho mẫu đơn' ? x.ten.replace('Nho mẫu đơn ', dau) : x.ten;
const chuaKho = () => `<section class="bang"><div class="rong"><h1>Chưa có số tồn kho</h1><p>Nạp file sáng nay của kho ${KH.KHO.join(', ')}. Chọn cả ba file một lúc cũng được, app tự nhận file nào của kho nào.</p><div class="hanh"><button class="nut" data-lam="nap">${ic('nap')}Nạp file kho</button></div></div></section>${khongKho()}`;
function bangKho(ds, x, g, khac) {
  const kg = S.kdo === 'kg' && !khac, nn = nhipNhom(), o = (v, k = '') => `<td${k ? ` class="${k}"` : ''}>${Math.abs(v) < .05 ? '<span class="khong">0</span>' : tru(sl(v))}</td>`;
  const du = y => nn?.[y.nhom] > 0 ? y.kgTon / nn[y.nhom] : null, duNgay = d => d == null ? '' : d >= 100 ? 'trên 99 ngày' : sl(d) + ' ngày';
  const xep = ds => [...ds].sort((a, b) => kg ? b.kgTon - a.kgTon || b.kgBan - a.kgBan : b.tong - a.tong || b.ban - a.ban);
  const dong = (y, nhom) => { const t = kg ? y.kgKho : y.ton, phu = nhom && !kg ? k => `<span class="mo">${tan(k)}</span>` : () => '', d = nhom ? du(y) : null;
    return (nhom ? `<td>${sl(kg ? y.kgTon : y.tong)}${phu(y.kgTon)}</td>` : o(kg ? y.kgTon : y.tong)) + KH.KHO.map(k => x.thieu.includes(k) ? '<td class="mo">–</td>' : o(t[k])).join('') + (khac ? '' : `<td class="dub">${duNgay(d)}</td>`); };
  const quy = y => y.nhom === 'Nho mẫu đơn' || !y.kg ? '' : `<span class="mo">${f3.format(y.kg)} kg${y.nhom === 'Dâu tây' && y.goi ? ', ' + y.goi + ' hộp' : ''}</span>`;
  return `<div class="scroll"><table class="khot"><thead><tr><th class="name">${kg ? 'Kg' : 'Thùng'}</th><th>Tổng<br>tồn</th>${KH.KHO.map(k => `<th>${esc(k)}</th>`).join('')}${khac ? '' : '<th class="dub">Đủ bán</th>'}</tr></thead><tbody>${khac ? xep(ds).map(y => `<tr${ctr({ l: 'kho', k: y.ten })}><td class="name">${tenKho(y.ten)}</td>${dong(y)}</tr>`).join('')
    : xep(ds).map(n => `<tr class="nhomk"${ctr({ l: 'kho', k: '|' + n.nhom })}><td class="name">${hinh(n.nhom)}${esc(n.nhom)}${du(n) == null ? '' : `<span class="mo dtc">đủ ${duNgay(du(n))}</span>`}</td>${dong(n, true)}</tr>${xep(n.ds).map(y => `<tr${ctr({ l: 'kho', k: y.ten })}><td class="name">${esc(tenGon(y))}${kg ? '' : quy(y)}</td>${dong(y)}</tr>`).join('')}`).join('') + `<tr class="tong"${ctr({ l: 'kho', k: '|' })}><td class="name">Cộng ${ds.length} nhóm</td>${dong({ ...g.tong, nhom: '' }, true)}</tr>`}</tbody></table></div>`;
}
/* Tồn cả ba nơi lúc 8 giờ sáng, 4 ngày gần nhất. Đủ bán quá DUDO ngày thì tô đỏ. */
const DUDO = 4;
function tonTheoNgay(q, n) {
  const { ds, bo } = KH.tonMoiNgay(q, n); if (ds.length < 2) return '';
  const kg = S.kdo === 'kg', nn = nhipNhom(), mo_ = S.mo.tonngay, cuoi = ds[ds.length - 1].m, v = o => o ? kg ? o.kg : o.sl : 0, o = k => ds.map(c => `<td>${v(c.m.get(k)) < .05 ? '<span class="khong">0</span>' : sl(v(c.m.get(k)))}</td>`).join('');
  const du = k => { const d = nn?.[k] > 0 ? (cuoi.get('|' + k)?.kg || 0) / nn[k] : null; return `<td class="${d > DUDO ? 'do' : ''}">${d == null ? '' : d >= 100 ? '>99' : sl(d)}</td>`; };
  const sau = (x, y) => { for (const c of [...ds].reverse()) { const d = v(c.m.get(y)) - v(c.m.get(x)); if (Math.abs(d) > .001) return d; } return 0; }; // theo sáng mới nhất, bằng nhau thì xem sáng liền trước
  const nhom = KH.CHINH.filter(k => ds.some(c => c.m.has('|' + k))).sort((a, b) => sau('|' + a, '|' + b)), ma = k => [...new Set(ds.flatMap(c => [...c.m].filter(([t, x]) => t[0] !== '|' && x.nhom === k).map(([t]) => t)))].sort((a, b) => sau(a, b) || abc(a, b));
  const ghi_ = ['Bấm vào một con số để xem chi tiết.', `Xếp theo tồn sáng ${ngan(ds[ds.length - 1].ngay)}, lớn trước nhỏ sau.`, `Số đỏ: tồn đủ bán quá ${DUDO} ngày, theo sức bán 7 ngày gần nhất.`, ...ds.filter(c => c.tuFile).map(c => `Sáng ${ngan(c.ngay)}: số kho ${KH.GIAO} lấy từ tồn đầu trong file ${ngan(c.tuFile)}.`), ...[...new Set(bo.flatMap(b => b.thieu))].map(k => `Kho ${k} chưa có file sáng ${bo.filter(b => b.thieu.includes(k)).map(b => ngan(b.ngay)).join(', ')} nên chưa lên cột.`)];
  return `<section class="cach" id="tonngay"><div class="dautm"><h2>Tồn mỗi ngày</h2>${nutChon('kdo', S.kdo, [['thung', 'Thùng'], ['kg', 'Kg']])}</div><div class="scroll"><table class="khot tonn"><thead><tr><th class="name">${kg ? 'Kg' : 'Thùng'}</th>${ds.map(c => `<th>${THN[T.thuCua(c.ngay)]}<br>${ngan(c.ngay)}</th>`).join('')}<th>Đủ bán<br>(ngày)</th></tr></thead><tbody>${nhom.map(k => `<tr class="nhomk"${ctr({ l: 'kho', k: '|' + k })}><td class="name">${hinh(k)}${esc(k)}</td>${o('|' + k)}${du(k)}</tr>${mo_ ? ma(k).map(t => `<tr${ctr({ l: 'kho', k: t })}><td class="name">${esc(tenGon({ nhom: k, ten: t }))}</td>${o(t)}<td></td></tr>`).join('') : ''}`).join('')}<tr class="tong"${ctr({ l: 'kho', k: '|' })}><td class="name">Cộng</td>${o('|')}<td></td></tr></tbody></table></div><button class="them" data-lam="mo" data-k="tonngay">${mo_ ? 'Thu gọn' : 'Xem từng mã'}</button><ul class="ghi">${ghi_.map(y => `<li>${esc(y)}</li>`).join('')}</ul></section>`;
}
/* Số lệch = kho xuất − bán các kênh trực tiếp − bán khách sỉ. Không trừ hàng tặng, giữ nguyên số âm. Cộng dồn các ngày liền nhau có đủ file kho và sổ Misa, tối đa 7 ngày.
   n là sáng kiểm kho. Phần ký gửi có trong sổ là đối soát cả kỳ nên không dùng ở đây. nhom tính bằng kg, dau tính bằng hộp theo loại. */
const coDau = (nhom, ten) => nhom === 'Dâu tây' ? /(\d{3})\s*g/i.exec(ten)?.[1] || '' : '';
const kyGuiKho = (n, tuDau = '', toiDa = 7) => tinh('kgk' + n + tuDau + toiDa, () => {
  const q = khoKQ(), moi_ = () => ({ a: 0, tt: 0, si: 0 }), nhom = {}, dau = {}, ngay = []; let so = 0;
  const cong_ = (m, k, y) => { const o = m[k] ||= moi_(); for (const f of ['a', 'tt', 'si']) o[f] += y[f]; }, xong = o => Object.assign(o, { sl: o.a - o.tt - o.si });
  for (let x = q.theo.get(n); x && x.tinhBan; ) {
    const ds = T.chuoiNgay(x.tu, x.den); if (!ds.every(d => D.ngay.has(d)) || so + ds.length > toiDa || x.tu < tuDau) break;
    const nh = {}, da = {}, y = { tu: x.tu, den: x.den, dau: da };
    for (const z of KH.nhomKho(x).chinh) (nh[z.nhom] ||= moi_()).a += z.kgBan;
    for (const z of x.ds) { const g = coDau(z.nhom, z.ten); if (g && z.goi) (da[g] ||= moi_()).a += z.ban * z.goi; }
    for (const d of ds) for (const z of gopMot(d)) if (z.kenh !== 'Ký gửi' && !z.tang && KH.CHINH.includes(z.nhom)) { const f = z.kenh === 'Khách sỉ' ? 'si' : 'tt', g = coDau(z.nhom, z.mat); (nh[z.nhom] ||= moi_())[f] += z.kgq; if (g && /^hộp$/i.test(z.dvq)) (da[g] ||= moi_())[f] += z.slq; }
    for (const k in nh) cong_(nhom, k, nh[k]); for (const k in da) { cong_(dau, k, da[k]); xong(da[k]); }
    ngay.unshift(y); so += ds.length; const truoc = T.luiNgay(x.tu, -1); x = [...q.theo.values()].find(z => z.tinhBan && z.den === truoc);
  }
  if (!so) return null; for (const k in dau) xong(dau[k]); const tu = ngay[0].tu, den = ngay[ngay.length - 1].den;
  return { tu, den, so, dau, ngay, dodang: T.chuoiNgay(tu, den).some(d => D.ngay.get(d).dodang), ds: KH.CHINH.filter(k => nhom[k] && (nhom[k].a || nhom[k].tt || nhom[k].si)).map(k => ({ nhom: k, ...xong(nhom[k]) })).sort((x, y) => y.sl - x.sl) };
});
/* Tên lấy nguyên chữ trong file (tiếng Anh, viết hoa) thì để yên khi đổi ngôn ngữ. */
const tenKho = (t, y) => `<span${/^[\x20-\x7E]+$/.test(t) ? ' translate="no"' : ''}>${esc(y ? tenGon(y) : t)}</span>`;
/* Kho giao hàng: từng mặt hàng còn bao nhiêu sáng trước, nhập, xuất bao nhiêu, sáng nay còn bao nhiêu. Có ô tìm, nút chọn nhóm, bảng cuộn riêng. */
const SAPHAN = 3;
const nhomGiao = x => { const m = new Map(), cong = (o, r) => { for (const k of ['dau', 'nhap', 'xuat', 'cuoi']) o[k] += r[k]; if (r.cuoi > 0 && r.han && (!o.han || r.han < o.han)) o.han = r.han; if (r.ghi && !o.ghi.includes(r.ghi)) o.ghi.push(r.ghi); }, moi_ = (ten, nhom) => ({ ten, nhom, dau: 0, nhap: 0, xuat: 0, cuoi: 0, han: null, ghi: [] });
  for (const r of x.giao) { const g = m.get(r.nhom) || m.set(r.nhom, { ...moi_(r.nhom, r.nhom), m: new Map() }).get(r.nhom), y = g.m.get(r.ten) || g.m.set(r.ten, moi_(r.ten, r.nhom)).get(r.ten); cong(g, r); cong(y, r); }
  const xep = (a, b) => b.cuoi - a.cuoi || b.xuat - a.xuat || abc(a.ten, b.ten); return [...m.values()].map(g => ({ ...g, ds: [...g.m.values()].sort(xep) })).sort(xep); };
const conHan = (han, n) => { const d = T.cachNgay(n, han); return han < n ? 'quá hạn ' + ngan(han) : d ? `hạn ${ngan(han)}, còn ${d} ngày` : 'hết hạn hôm nay'; };
function bangGiao(n) {
  const x = khoKQ().theo.get(n), q = khongDau(S.timkho.trim()), g = nhomGiao(x).filter(y => !S.nkho || y.nhom === S.nkho).map(y => ({ ...y, ds: y.ds.filter(z => !q || khongDau(z.ten + ' ' + z.nhom + NGU.tim(z.ten) + NGU.tim(z.nhom)).includes(q)) })).filter(y => y.ds.length);
  if (!g.length) return '<p class="mo">Không có mặt hàng nào khớp.</p>';
  const tong = ds => ds.reduce((a, y) => { for (const k of ['dau', 'nhap', 'xuat', 'cuoi']) a[k] += y[k]; return a; }, { dau: 0, nhap: 0, xuat: 0, cuoi: 0 }), so = v => Math.abs(v) < .05 ? '<span class="khong">0</span>' : tru(sl(v)), o = y => `<td>${so(y.dau)}</td><td>${so(y.nhap)}</td><td class="xu">${so(y.xuat)}</td><td class="con">${so(y.cuoi)}</td>`;
  const han = y => y.han && T.cachNgay(n, y.han) <= SAPHAN ? `<span class="mo hanx${y.han < n ? ' do' : ''}">${conHan(y.han, n)}</span>` : '', tat = g.flatMap(y => y.ds);
  return `<div class="cuon"><table class="khot giao"><thead><tr><th class="name">Thùng</th><th>Tồn sáng<br>${ngan(x.tu)}</th><th>Nhập</th><th>Xuất</th><th>Còn sáng<br>${ngan(n)}</th></tr></thead><tbody><tr class="tong"><td class="name">${q || S.nkho ? 'Cộng phần đang lọc' : 'Cả kho'}</td>${o(tong(tat))}</tr>${g.map(y => `<tr class="nhomk"><td class="name">${hinh(y.nhom)}${esc(y.nhom)}</td>${o(tong(y.ds))}</tr>${y.ds.map(z => `<tr${ctr({ l: 'giao', k: z.ten })}><td class="name">${tenKho(z.ten, z)}${han(z)}</td>${o(z)}</tr>`).join('')}`).join('')}</tbody></table></div>`;
}
function veGiao(n, x, q) {
  if (!x.tinhBan) { const gan = q.coGiao.filter(d => d <= n).pop() || q.moiGiao; return `<section class="cach"><p>Sáng ${ngan(n)} chưa có file kho ${KH.GIAO}.</p>${gan ? `<p style="margin-top:10px"><button class="nut" data-lam="khongay" data-n="${gan}">Xem sáng ${ngan(gan)}</button></p>` : ''}</section>`; }
  const g = nhomGiao(x); return `<section class="cach"><label class="o"><span class="mo nho">Tìm mặt hàng trong kho ${esc(KH.GIAO)}</span><input id="timkho" type="search" value="${esc(S.timkho)}" autocomplete="off" placeholder="Ví dụ: dâu, táo, size 28"></label>
  <div class="locn" role="group" aria-label="Nhóm hàng">${[['', 'Tất cả'], ...g.map(y => [y.nhom, y.nhom])].map(([k, t]) => `<button data-lam="chon" data-k="nkho" data-v="${esc(k)}" aria-pressed="${k === S.nkho}">${esc(t)}</button>`).join('')}</div><div id="dsgiao">${bangGiao(n)}</div>
  <p class="mo nho tren_">Xuất là tồn sáng ${ngan(x.tu)} cộng nhập trừ số còn sáng ${ngan(n)}. Bấm vào một mặt hàng để xem từng lô.</p></section>`;
}
/* Hàng cần bán trước: theo hạn tồn và ghi chú kho ghi sẵn trong file. Kho lạnh không ghi hạn nên để riêng. */
function veCanBan(n, x) {
  const lo = x.giao.filter(r => r.cuoi > 0 && r.nhom && (r.han || r.ghi)), c = r => r.han ? T.cachNgay(n, r.han) : 999, xep = (a, b) => c(a) - c(b) || b.cuoi - a.cuoi, m = new Map();
  for (const r of lo) { const k = [r.ten, r.lo, r.han, r.ghi].join('|'), y = m.get(k); if (y) y.cuoi += r.cuoi; else m.set(k, { ...r }); }
  const ds = [...m.values()].sort(xep), lanh = []; if (KH.HANLANH) for (const y of x.lo) for (const k of KH.LANH) if (y.ton[k] > 0 && y.han && T.cachNgay(n, y.han) <= 7) lanh.push({ ...y, cuoi: y.ton[k], ghi: k });
  const bang = ds => `<div class="scroll"><table class="khot canb"><thead><tr><th class="name">Mặt hàng</th><th>Hạn tồn</th><th>Còn (thùng)</th></tr></thead><tbody>${ds.map(r => `<tr${ctr(r.ton ? { l: 'kho', k: r.ten } : { l: 'giao', k: r.ten })}><td class="name">${tenKho(r.ten)}<span class="mo">${r.lo ? `<span>về ${ngan(r.lo)}</span>` : ''}${r.ghi ? `<span class="ghik">${esc(r.ghi)}</span>` : ''}</span></td><td class="${r.han && r.han < n ? 'do' : ''}">${r.han ? ngan(r.han) : ''}</td><td class="con">${sl(r.cuoi)}</td></tr>`).join('')}</tbody></table></div>`;
  const phan = [['Đã quá hạn', ds.filter(r => c(r) < 0)], [`Còn ${SAPHAN} ngày trở lại`, ds.filter(r => c(r) >= 0 && c(r) <= SAPHAN)], ['Còn 4 đến 7 ngày', ds.filter(r => c(r) > SAPHAN && c(r) <= 7)], ['Kho có ghi chú', ds.filter(r => c(r) > 7 && r.ghi)], ['Kho lạnh', lanh.sort(xep)]].filter(p => p[1].length);
  return `<section class="cach">${x.tinhBan ? '' : `<p class="mo">Sáng ${ngan(n)} chưa có file kho ${KH.GIAO}.</p>`}${phan.length ? phan.map(([t, d]) => `<div class="khu"><h3>${t}</h3><p>${sl(d.reduce((a, r) => a + r.cuoi, 0))} thùng</p></div>${bang(d)}`).join('') : '<p class="mo">Không có lô nào tới hạn trong 7 ngày.</p>'}
  <p class="mo nho tren_">Hạn tồn và ghi chú lấy từ file kho ${KH.GIAO}.${lanh.length ? ` File kho lạnh không ghi hạn, app tính ${KH.HANLANH} ngày kể từ ngày về.` : ''}</p></section>`;
}
function veBaKho(q, n, x, g) {
  const ghi_ = [], gopC = f => { const m = new Map(); for (const c of x.chuyen) { const k = f(c); if (k) m.set(k, (m.get(k) || 0) + c.sl); } return [...m]; };
  for (const [k, v] of gopC(c => c.kho)) ghi_.push(k + ' chuyển ' + sl(v) + ' thùng sang kho ' + KH.GIAO + ', kể cả hàng khác.');
  for (const y of x.ds) if (y.thang > 0) ghi_.push('Kho lạnh xuất ' + sl(y.thang) + ' thùng ' + y.ten + ' nhưng ' + KH.GIAO + ' không ghi nhận, app tính là giao thẳng cho khách.');
  for (const [k, d] of Object.entries(x.cu)) ghi_.push('Ngày này không có số của kho ' + k + ', app dùng số sáng ' + ngan(d) + '.');
  ghi_.push('Xếp theo tổng tồn, lớn trước nhỏ sau.', 'Đủ bán tính theo sức bán bình quân 7 ngày gần nhất trong sổ Misa.');
  return `<section class="cach" id="bakho"><div class="dautm"><h2>Bảng tồn kho sáng ${ngan(n)}</h2>${nutChon('kdo', S.kdo, [['thung', 'Thùng'], ['kg', 'Kg']])}</div>${bangKho(g.chinh, x, g)}<ul class="ghi">${ghi_.map(y => `<li>${esc(y)}</li>`).join('')}</ul></section>
  ${g.khac.length ? `<details class="gapl cach" data-mo="khokhac" ${S.mo.khokhac ? 'open' : ''}><summary>${ic('phai')}Hàng khác: còn ${sl(g.tongKhac.tong)} thùng</summary>${bangKho(g.khac, x, g, true)}</details>` : ''}${tonTheoNgay(q, n)}`;
}
function veKho() {
  const q = khoKQ(), n = q.theo.has(S.kho) ? S.kho : q.moi; if (!n) return chuaKho();
  const x = q.theo.get(n), g = KH.nhomKho(x), i = q.ngay.indexOf(n), t = x.giao.reduce((a, r) => { a.dau += r.dau; a.nhap += r.nhap; a.xuat += r.xuat; a.cuoi += r.cuoi; return a; }, { dau: 0, nhap: 0, xuat: 0, cuoi: 0 }), can = x.giao.filter(r => r.cuoi > 0 && r.han && T.cachNgay(n, r.han) <= SAPHAN).reduce((a, r) => a + r.cuoi, 0);
  return `<section class="bang"><div class="rong"><div class="ngaychon"><button data-lam="khongay" data-n="${q.ngay[i - 1] || ''}" aria-label="Lần kiểm kho trước" ${i > 0 ? '' : 'disabled'}>${ic('trai')}</button><span class="ng_">Kiểm sáng ${thuNho(n)}, ${ngan(n)}</span><button data-lam="khongay" data-n="${q.ngay[i + 1] || ''}" aria-label="Lần kiểm kho sau" ${i < q.ngay.length - 1 ? '' : 'disabled'}>${ic('phai')}</button>${x.thieu.length ? `<span class="the">Thiếu ${x.thieu.join(', ')}</span>` : ''}</div>
  <h1>${x.tinhBan ? `Kho ${esc(KH.GIAO)} còn ${sl(t.cuoi)} thùng` : `Chưa có file kho ${esc(KH.GIAO)} sáng ${ngan(n)}`}</h1><p>${x.tinhBan ? `Sáng ${ngan(x.tu)} còn ${sl(t.dau)}, nhập ${sl(t.nhap)}, xuất ${tru(sl(t.xuat))} thùng.${can > 0 ? ` <span>${sl(can)} thùng quá hạn hoặc còn ${SAPHAN} ngày trở lại.</span>` : ''}` : `Hai kho lạnh đang còn ${sl(x.ds.reduce((a, y) => a + y.tong, 0))} thùng.`}</p>
  <div class="hanh"><button class="nut" data-lam="nap">${ic('nap')}Nạp file kho</button><button class="nut phu" data-lam="hop" data-hop="soan" data-cho="#kho">${ic('chep')}Chép gửi Zalo</button></div></div></section>${khongKho()}
  <div class="rong"><div class="cach phank">${nutChon('xkho', S.xkho, [['', 'Ba kho'], ['giao', 'Kho ' + esc(KH.GIAO)], ['can', 'Cần bán']])}</div>
  ${S.xkho === 'giao' ? veGiao(n, x, q) : S.xkho === 'can' ? veCanBan(n, x) : veBaKho(q, n, x, g)}
  ${x.soat.length ? `<details class="gapl cach" data-mo="soat" ${S.mo.soat ? 'open' : ''}><summary>${ic('phai')}Cần hỏi lại kho: ${x.soat.length} mục</summary><ul class="ghi" style="margin-top:0">${x.soat.map(y => `<li>${esc(y)}</li>`).join('')}</ul></details>` : ''}</div>`;
}

/* ---------- Trang 4: Cảnh báo ---------- */
const LOAI = [['ton', 'Tồn kho'], ['chat', 'Chất lượng và hàng trả'], ['lo', 'Lô hàng sắp về'], ['ban', 'Kênh và khách giảm đặt'], ['lai', 'Giá bán và hàng tặng'], ['dulieu', 'Dữ liệu còn thiếu']];
function veCanhBao() {
  const cb = canh(), d = cb.filter(x => x.muc === 'do').length, v = cb.filter(x => x.muc === 'vang').length, den = moiNhat(), phu = T.phuTon(tonDung(), tatCa(), C(), NG()), tuGiao = phu.find(x => x.noi), lo = doc('lo', l => l.tt !== 've').sort((a, b) => (a.eta || '9') < (b.eta || '9') ? -1 : 1), nangNhat = cb[0], an = [...D.tat.values()].filter(x => x.den >= homNay()).length;
  const max = Math.max(...phu.map(x => Math.max(Math.min(x.du ?? 0, (x.max || 7) * 3), (x.max || 0) * 1.3)), 1);
  return `<section class="bang"><div class="rong"><h1>${d ? esc(nangNhat.ten) : v ? v + ' mục cần xem, chưa có gì gấp' : 'Không có nguy cơ nào đáng lo'}</h1><p>${d ? (d > 1 ? `Đây là việc nặng nhất trong ${d} việc cần xử lý ngay` : 'Đây là việc duy nhất cần xử lý ngay') + (v ? `, còn ${v} mục cần xem. ` : '. ') : ''}${den ? 'Tính đến sổ ' + ngan(den) + '.' : 'Chưa có sổ, đang dùng bảng giá vốn và kế hoạch tuần.'}</p>
  ${phu.length ? `<ul class="thanhn">${[...phu].sort((a, b) => (b.du ?? 1e9) - (a.du ?? 1e9)).map(x => `<li>${hinh(x.nhom)}<span class="t">${esc(x.nhom)}</span><span class="v">${x.du == null ? sl(x.kg) + ' <small>kg, chưa rõ sức bán</small>' : sl(x.du) + ` <small>ngày${x.max ? ', ngưỡng ' + x.max : ''}</small>`}</span><span class="ray"><i style="width:${Math.min(100, (x.du ?? 0) / max * 100)}%;${x.max && x.du > x.max ? 'background:#ff9aa4' : ''}"></i>${x.max ? `<u style="left:calc(${x.max / max * 100}% - 2px)"></u>` : ''}</span></li>`).join('')}</ul><p class="nho" style="margin-top:12px">${tuGiao ? 'Số ngày đủ bán của hàng ở ' + tuGiao.noi + ', kiểm sáng ' + ngan(tuGiao.ngay) + '.' : 'Số ngày đủ bán của hàng tồn.'} Vạch trắng là ngưỡng, thanh hồng là vượt ngưỡng.</p>` : `<p style="margin-top:14px">Chưa có số tồn kho, nên app chưa tính được hàng nào sắp quá hạn bán. Nạp file kho sáng nay trước.</p>`}
  <div class="hanh">${tuGiao || !phu.length ? `<a class="nut" href="#kho">${tuGiao ? 'Xem bảng tồn kho' : 'Nạp file kho'}</a>` : '<button class="nut" data-lam="hop" data-hop="ton">Cập nhật tồn</button>'}<button class="nut phu" data-lam="hop" data-hop="loi">Ghi lỗi chất lượng</button><button class="nut phu" data-lam="hop" data-hop="lo">Thêm lô hàng</button></div></div></section>${khongKho()}
  <div class="rong"><div class="canhs">${LOAI.map(([k, t]) => { const ds = cb.filter(x => x.loai === k), mo_ = S.mo['cb' + k]; if (!ds.length && k !== 'lo') return ''; if (k === 'lo' && !lo.length && !ds.length) return '';
    return `<section class="cach"><div class="dautm"><h2>${t}</h2>${k === 'lo' ? `<button class="them" data-lam="hop" data-hop="dslo">Danh sách ${lo.length} lô${ic('phai')}</button>` : ds.length > 1 ? `<span class="mo">${ds.length} mục</span>` : ''}</div>${ds.length ? `<ul class="ds">${ds.slice(0, mo_ ? 200 : 3).map(x => hangCanh(x)).join('')}</ul>${ds.length > 3 && !mo_ ? `<button class="them" data-lam="mo" data-k="cb${k}">Xem thêm ${ds.length - 3} mục</button>` : ''}` : '<p class="mo">Không lô nào về trong 3 ngày tới.</p>'}</section>`; }).join('')}</div>
  ${an ? `<p class="cach mo">Đang ẩn ${an} cảnh báo. <button class="them" data-lam="hienlai">Hiện lại</button></p>` : ''}</div>`;
}

/* ---------- Trang 5: Hiệu quả ---------- */
const BUOC = [['so', 'Nạp sổ bán hàng hôm qua', 'Trước 9 giờ'], ['ton', 'Nạp file tồn của ba kho', 'Trước 9 giờ'], ['tong', 'Gửi báo cáo tổng thể', '9 giờ'], ['canh', 'Đọc cảnh báo đỏ, chốt việc cần làm', 'Sáng'], ['giao', 'Gửi việc cho từng sale', 'Sáng'], ['chot', 'Nạp sổ hôm nay, gửi báo cáo ngày', 'Cuối ngày']];
function nhipViec() {
  const hn = homNay(), tay = D.nhip.get(hn)?.xong || {}, qua = T.luiNgay(hn, -1), tu = { so: D.ngay.has(qua) && !D.ngay.get(qua).tam, ton: tonDung().some(t => t.ngay === hn), chot: D.ngay.has(hn) && !D.ngay.get(hn).dodang };
  return BUOC.map(([id, ten, luc]) => ({ id, ten, luc, tu: !!tu[id], xong: !!tu[id] || !!tay[id] }));
}
function veHieuQua() {
  const n = ngayXem(), w = T.nhipTuan(tatCa(), n, C()), k = kyXem('tuan', n), nv = nhipViec(), con = nv.filter(x => !x.xong).length, max = Math.max(...w.ngay.map(x => x.ds || 0), w.target / 7 * 1.15, 1), lech = w.dat != null ? w.dat - w.chuan : null;
  const sale = k.sale.filter(x => x.ds || x.target).sort((a, b) => a.kyGui - b.kyGui || !a.target - !b.target || (b.dat || 0) - (a.dat || 0) || b.ds - a.ds), dau = T.dauTuan(homNay()), xongT = doc('viec', v => v.xong && v.xong.slice(0, 10) >= dau).length, moT = viecMo().filter(v => v.han && v.han <= T.luiNgay(dau, 6)).length;
  const don = k.he.filter(x => !x.kyGui && x.don >= 2 && x.ds > 0).map(x => ({ ...x, tb: x.ds / x.don, laiDon: x.netVon > 0 ? x.lai / x.don : null })).sort((a, b) => a.tb - b.tb), maxDon = Math.max(...don.map(x => x.tb), 1), it = don.slice(0, 5);
  return `<section class="bang"><div class="rong">${ngayChon(n)}<div class="hai"><div><h1>${!w.so ? 'Tuần này chưa có sổ' : !w.target ? 'Chưa có target ' + tenThang(w.thang) : `Đạt ${pt(w.dat)} target tuần, ${Math.abs(lech) < .01 ? 'đúng nhịp' : lech > 0 ? 'nhanh hơn nhịp ' + f0.format(lech * 100) + ' điểm' : 'chậm hơn nhịp ' + f0.format(-lech * 100) + ' điểm'}`}</h1><p>${tenTuan(w.dau)}. ${w.target && w.so ? `Đã bán ${tien(w.luy)} trên ${tien(w.target)}, target mỗi ngày ${tien(w.target / 7)} là vạch đứt. Tính trên ${w.so} ngày đủ sổ, giữ mức này thì cả tuần đạt khoảng ${pt(w.duBao)}.` : 'Target ngày bằng target tuần chia 7, gồm cả Chủ nhật.'}</p>
  <div class="hanh"><button class="nut" data-lam="hop" data-hop="soan">${ic('chep')}Soạn báo cáo, tin nhắn</button></div></div>
  ${w.so ? `<div class="cot ${w.target ? 'vach' : ''}" style="--v:${w.target ? `calc((100% - 21px) * ${(w.target / 7 / max * .82).toFixed(3)} + 21px)` : '0'}" role="group" aria-label="Doanh số tính target từng ngày trong tuần, vạch đứt là target ngày">${w.ngay.map(x => `<button data-lam="ngay" data-n="${x.ngay}" class="${x.ngay === n ? 'on' : ''} ${x.ds == null ? 'trong' : x.dodang ? 'nua' : ''}" ${x.ngay > homNay() ? 'disabled' : ''} title="${thu(x.ngay)}: ${x.ds == null ? 'chưa có sổ' : tien(x.ds)}">${x.ds != null ? `<b style="--c:${(Math.max(0, x.ds) / max * .82).toFixed(3)}">${tien(x.ds)}</b>` : ''}<i style="--h:${x.ds != null ? (Math.max(0, x.ds) / max * .82).toFixed(3) : 0}"></i><u>${THN[T.thuCua(x.ngay)]}</u></button>`).join('')}</div>` : ''}</div></div></section>${khongKho()}
  <div class="rong hq"><section class="cach a"><div class="dautm"><h2>Nhịp việc hôm nay</h2><span class="mo">${con ? 'còn ' + con + ' bước' : 'đã xong hết'}</span></div><ul class="ds">${nv.map(x => `<li class="viec ${x.xong ? 'xong' : ''}"><button class="tick" data-lam="buoc" data-id="${x.id}" aria-pressed="${x.xong}" ${x.tu ? 'disabled' : ''} aria-label="${x.ten}">${ic('dau')}</button><div class="nd"><b>${x.ten}</b><span class="meta">${x.luc}${x.tu ? ', app tự đánh dấu' : ''}</span></div></li>`).join('')}</ul></section>
  <section class="cach b"><div class="dautm"><h2>Việc trong tuần</h2><a class="them" href="#ke-hoach">Kế hoạch${ic('phai')}</a></div><div class="trong_"><p><b style="font:700 33px/1 var(--so)">${xongT}</b> việc đã xong, còn <b>${moT}</b> việc có hạn trong tuần này.</p>${viecMo().filter(v => v.han && v.han < homNay()).length ? `<p style="color:var(--dau);font-weight:600">${viecMo().filter(v => v.han && v.han < homNay()).length} việc quá hạn, xử lý hoặc dời hạn trước khi nhận việc mới.</p>` : ''}</div></section>
  ${w.so ? `<section class="cach c"><div class="dautm"><h2>Đội sale tuần này</h2></div><div class="scroll"><table><thead><tr><th class="name">Sale</th><th>Đạt target</th><th>Lãi gộp</th><th>Doanh số</th>${k.gt ? '<th>So tuần trước</th>' : ''}<th>Đơn</th><th>Mỗi đơn</th></tr></thead><tbody>${sale.map(x => `<tr${ctr({ l: 'ng', theo: 'sale', k: x.ten, ky: 'tuan', d: 'ds' })}><td class="name">${esc(x.ten)}${x.kyGui ? '<span class="mo">ký gửi, chưa giao target</span>' : ''}</td><td><b>${x.dat == null ? '' : pt(x.dat)}</b></td><td class="${x.laiPct == null ? '' : x.laiPct < 0 ? 'do' : x.laiPct < .1 ? 'vang' : ''}">${pt(x.laiPct, 1)}</td><td>${tien(x.ds)}</td>${k.gt ? `<td>${x.kyGui || x.ss == null ? '' : chGon(x.ss)}</td>` : ''}<td>${sl(x.don)}</td><td>${x.don ? tien(x.ds / x.don) : ''}</td></tr>`).join('')}</tbody></table></div><p class="mo nho" style="margin-top:8px">Target tính cho ${k.co.length} ngày có sổ, nhịp chuẩn là 100%. Xếp theo % target vì mỗi bạn giữ kênh khác cỡ, đọc cùng cột lãi. Lãi là ước tính, chưa trừ đóng gói, hao hụt, vận chuyển.</p></section>` : ''}
  ${it.length ? `<section class="cach d"><div class="dautm"><h2>Kênh có đơn nhỏ</h2></div><p class="mo">Đơn nhỏ tốn công soạn và giao nhiều hơn. Gộp chuyến hoặc đặt mức tối thiểu ở các kênh này trước.</p><ul class="thanhn trangs">${it.map(x => `<li style="grid-template-columns:minmax(0,1fr) auto"><span class="t">${esc(x.ten)} <span class="mo nho">${sl(x.don)} đơn</span></span><span class="v">${tien(x.tb)} <small class="mo">mỗi đơn${x.laiDon != null ? ', lãi ' + tien(x.laiDon) : ''}</small></span><span class="ray" style="grid-column:1/-1"><i style="width:${x.tb / maxDon * 100}%"></i></span></li>`).join('')}</ul><p class="mo nho" style="margin-top:9px">So với kênh có đơn lớn nhất tuần này: ${esc(don[don.length - 1].ten)}, ${tien(maxDon)} mỗi đơn.</p></section>` : ''}</div>`;
}

/* ---------- Vẽ ---------- */
const TRANG = { 'hom-nay': veHomNay, 'ban-hang': veBanHang, 'kenh': veKenh, 'san-pham': veSanPham, 'kho': veKho, 'ke-hoach': veKeHoach, 'canh-bao': veCanhBao, 'hieu-qua': veHieuQua };
let hen = 0;
const xinVe = () => { if (!hen) hen = requestAnimationFrame(() => { hen = 0; ve(); DH.hopTheo?.(); }); };
const sanSang = () => K.loai === 'may' || BO.every(b => K.da.has(b)) || (D.cfg.size && D.ngay.size);
function ve() {
  const m = $('#trang');
  if (!sanSang()) { if (K.cham) m.innerHTML = '<section class="bang"><div class="rong"><h1>Chưa nối được kho dữ liệu</h1><p>Mạng có thể đang yếu. App vẫn đang thử, chưa cần tải lại trang.</p></div></section>'; return; }
  const dangGo = document.activeElement?.id === 'tim' ? $('#tim') : null;
  if (dangGo) { $('#dsh').innerHTML = veDsHang(kyXem(S.ky, ngayXem())); return; }
  const chonK = document.activeElement?.matches?.('.oc') && matchMedia('(hover:hover)').matches, f = document.activeElement?.closest?.('#trang [data-lam]'), nhoF = f && [f.dataset.lam, f.dataset.k, f.dataset.v, f.dataset.id, f.dataset.n, f.dataset.hop], cuonL = $('.lich')?.parentElement.scrollLeft;
  try { m.innerHTML = TRANG[S.tab](); } catch (e) { console.error(e); m.innerHTML = `<section class="bang"><div class="rong"><h1>Trang này gặp lỗi</h1><p>${esc(e.message)}. Dữ liệu vẫn còn nguyên. Chụp màn hình này gửi Claude để sửa.</p></div></section>`; }
  if (nhoF) $$('#trang [data-lam]').find(x => [x.dataset.lam, x.dataset.k, x.dataset.v, x.dataset.id, x.dataset.n, x.dataset.hop].join('|') === nhoF.join('|'))?.focus({ preventScroll: true });
  if (chonK) $('#trang .oc')?.focus({ preventScroll: true });
  if (cuonL) $('.lich').parentElement.scrollLeft = cuonL;
  veLui(); $$('#thanh a').forEach(a => a.hash === '#' + S.tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const d = soDo(), a = $('#thanh a[href="#canh-bao"]'), i = $('i', a); if (d) { if (i) i.textContent = d > 99 ? '99+' : d; else a.insertAdjacentHTML('beforeend', `<i>${d > 99 ? '99+' : d}</i>`); a.setAttribute('aria-label', 'Cảnh báo, ' + d + ' việc phải xử lý ngay'); } else { i?.remove(); a.removeAttribute('aria-label'); }
}
/* Mục dài hơn màn hình: khi cuộn qua thì tên mục và hàng tiêu đề cột ghim dưới thanh trên cùng. Bản ghim là bản sao, chỉ để nhìn. */
const ghim = new Map(); let ghimCho = 0;
function taoGhim(ten) { const g = document.createElement('div'), b = document.createElement('b'); g.className = 'ghim'; g.setAttribute('aria-hidden', 'true'); b.textContent = ten; g.append(b); document.body.append(g); return g; }
function saoCot(g, bang) {
  if (g.bang !== bang) { $('.scroll', g)?.remove(); g.bang = bang; if (bang) { const k = document.createElement('div'), t = bang.cloneNode(false); k.className = 'scroll'; t.append(bang.tHead.cloneNode(true)); k.append(t); g.append(k); } }
  if (!bang) return;
  const k = $('.scroll', g), t = k.firstChild, o = $$('th', t); t.style.width = bang.offsetWidth + 'px';
  $$('thead th', bang).forEach((x, i) => { o[i].style.width = x.getBoundingClientRect().width + 'px'; o[i].style.boxSizing = 'border-box'; o[i].style.minWidth = 0; o[i].style.maxWidth = 'none'; }); k.scrollLeft = bang.closest('.scroll').scrollLeft;
}
function xepGhim() {
  ghimCho = 0; const dau = $('#dau').getBoundingClientRect().bottom, can = new Set();
  for (const m of $$('#trang section.cach')) {
    const o = m.getBoundingClientRect(), h = $('h2', m);
    if (!h || o.bottom < dau + 110 || o.height < (innerHeight - dau) * .7 || h.getBoundingClientRect().bottom > dau) continue;
    can.add(m); if (!ghim.has(m)) ghim.set(m, taoGhim(h.textContent)); const g = ghim.get(m), le = Math.max(0, Math.min(o.left, 18)); g.style.cssText = `top:${dau}px;left:${o.left - le}px;width:${o.width + 2 * le}px;padding-inline:${le}px`;
    const duoi = dau + g.firstChild.offsetHeight;
    saoCot(g, $$('.scroll table', m).find(t => { const c = t.tHead?.getBoundingClientRect(); return c && c.top < duoi && t.getBoundingClientRect().bottom > duoi + c.height + 30; }));
  }
  for (const [m, g] of ghim) if (!can.has(m)) { g.remove(); ghim.delete(m); }
}
const goiGhim = () => { ghimCho ||= requestAnimationFrame(xepGhim); };
document.addEventListener('scroll', goiGhim, { capture: true, passive: true }); addEventListener('resize', goiGhim);
new MutationObserver(() => { for (const g of ghim.values()) g.remove(); ghim.clear(); goiGhim(); }).observe($('#trang'), { childList: true, subtree: true, characterData: true });
function doiTrang() { const h = location.hash.slice(1); const cu = S.tab; S.tab = TRANG[h] ? h : 'hom-nay'; ve(); if (cu !== S.tab) scrollTo(0, 0); }

let henTin = 0;
/* Thông báo phải nằm trong hộp thoại khi hộp đang mở, nếu không nút Hoàn tác bị lớp phủ che. */
const datTin = () => { const h = $('#hop'); (h.open ? h : document.body).append($('#tin')); };
function tin(chu, nut, lam) { const t = $('#tin'); t.innerHTML = `<div><span>${esc(chu)}</span>${nut ? `<button>${esc(nut)}</button>` : ''}</div>`; if (nut) $('button', t).onclick = () => { t.innerHTML = ''; lam(); }; t.onclick = e => { if (!e.target.closest('button')) t.innerHTML = ''; }; datTin(); clearTimeout(henTin); henTin = setTimeout(() => t.innerHTML = '', nut ? 9000 : 5000); }
window.DH = { NHO_KG, giaTuan, giaDong, ghiGia, bangGiao, conHan, cuaKenh, maCua, hangCua, rutGon, layCho, sauCho, noiLui, soTuan, tenKy, nutChon, abc, nhomSp, donVi, sanPham, kenhSp, tongSp, ganSp, coSo, cuaHangNgay, KHO_CHUNG, tenCh, noiNhan, NGAY_GAN, VUNG, CA_HAI, GHI_VUNG, dauVung, khuVuc, tachDs, congNgay, xepHang, saleCua, tenGoi, tenKenh, nhanKenh, soKenh, le, khungTuan, bangNgay, ghiNgay, hangNgay, dongHang, doi_: doi, khoKQ, hanKho, nhipNhom, banNgay, kyGuiKho, kyGuiDau, heSo, gopMot, tan, tru, chGon, canNgay, kgCua, dauKy, hetKy, cuoiKy, tenGon, gioPhut, T, KH, S, D, K, C, NG, cfg, doc, ghi, tin, datTin, tinh, esc, ic, hinh, sl, tien, pt, f0, f1, f3, ngan, thu, thuNho, homNay, thangSau, tenThang, maMoi, maKhoa, khongDau, canh, viecMo, chuaSoVi, kyXem, ngayXem, moiNhat, tatCa, kenhTop, xinVe, ve, moKho, doiTrang, chiTietHang, veDsHang, BUOC, $, $$, THN, muc };
}
