/* Hộp thoại, nạp file, soạn tin và mọi thao tác bấm của app Điều hành bán hàng. */
{
'use strict';
const { chuaNua, ngayTab, NHO_KG, giaTuan, giaDong, giaTruoc, ghiGia, bangGiao, conHan, cuaKenh, maCua, hangCua, rutGon, layCho, sauCho, noiLui, soTuan, tenKy, nutChon, abc, nhomSp, donVi, sanPham, kenhSp, tongSp, ganSp, coSo, cuaHangNgay, KHO_CHUNG, tenCh, noiNhan, NGAY_GAN, VUNG, CA_HAI, GHI_VUNG, dauVung, khuVuc, tachDs, congNgay, xepHang, saleCua, tenGoi, tenKenh, nhanKenh, soKenh, le, khungTuan, bangNgay, ghiNgay, hangNgay, dongHang, T, KH, khoKQ, hanKho, nhipNhom, banNgay, kyGuiKho, kyGuiDau, heSo, gopMot, tan, tru, chGon, canNgay, kgCua, dauKy, hetKy, cuoiKy, tenGon, doi_, S, D, K, C, NG, cfg, doc, ghi, tin, datTin, tinh, esc, ic, sl, tien, pt, f0, f1, f3, ngan, thu, thuNho, homNay, thangSau, tenThang, maMoi, maKhoa, khongDau, canh, viecMo, chuaSoVi, gioPhut, kyXem, ngayXem, moiNhat, tatCa, kenhTop, xinVe, ve, moKho, doiTrang, chiTietHang, veDsHang, $, $$, THN } = DH;
const hopEl = $('#hop');
const SALE = () => [...new Set(C().he.map(h => h.sale))].filter(Boolean), KENH = () => C().he.map(h => h.ten);
const HANG = () => { const m = new Map(); for (const d of tatCa().slice(0, 45)) for (const h of d.H) m.set(T.gonTen(h).toLowerCase(), T.gonTen(h)); for (const [ten] of cfg('quydoi')?.ds || []) if (!m.has(ten.toLowerCase())) m.set(ten.toLowerCase(), ten); return [...m.values()].sort((a, b) => a.localeCompare(b, 'vi')); };
/* Số người dùng gõ: 1.200 là một nghìn hai, 12,5 là mười hai rưỡi. le = ô chỉ có số lẻ (kg mỗi thùng, phần trăm), nên 1,425 là một phẩy bốn. Trống là null, chữ là NaN. */
const soGo = (v, le) => { const s = String(v ?? '').replace(/[\s%đ]/g, ''); return !s ? null : !/^\d[\d.,]*$/.test(s) ? NaN : /^\d+[.,]\d{1,2}$/.test(s) || le && /^\d+[.,]\d+$/.test(s) ? parseFloat(s.replace(',', '.')) : T.so(s); };
/* Số điền sẵn trong ô làm tròn 2 chữ số lẻ; người dùng không sửa ô đó thì giữ nguyên số gốc. */
const oSo = n => n == null ? '' : f3.format(Math.round(n * 100) / 100), giuSo = (chu, goc) => goc != null && chu.trim() === oSo(goc) ? goc : soGo(chu);

const banGan = () => tinh('ban45', () => D.ngay.size ? T.soLuong(T.gopKy(tatCa(), C()), null, C()) : []);
const kgDv = (ten, dv) => T.kgDonVi(ten, dv, cfg('quydoi')?.ds, cfg('giavon')?.thung, banGan());
/* Bảng nhập tồn lần đầu: các mặt hàng mau hỏng đang bán chạy nhất, chỉ cần điền số. */
function mauTon() {
  const q = [], NH = ['Dâu tây', 'Hồng giòn', 'Nấm', 'Nho mẫu đơn'], them = (ten, dv, nhom) => { if (q.filter(x => x.nhom === nhom).length < 2 && !q.some(x => x.ten === ten)) q.push({ ten, dv, nhom }); };
  for (const x of [...banGan()].sort((a, b) => b.kg - a.kg)) if (NH.includes(x.nhom)) them(x.mat, x.dv, x.nhom);
  for (const [ten, dv] of cfg('quydoi')?.ds || []) { const n = T.nhomCua(ten); if (NH.includes(n) && dv !== 'Thùng') them(T.gonTen(ten), dv, n); }
  return q.sort((a, b) => NH.indexOf(a.nhom) - NH.indexOf(b.nhom)).map(x => ({ ...x, ds: [...new Set([kgDv(x.ten, 'Thùng') ? 'Thùng' : x.dv, x.dv, 'kg'])] }));
}

/* ---------- Mảnh biểu mẫu ---------- */
function o(ten, nhan, gt, k = {}) {
  const id = 'o-' + ten, v = esc(gt ?? ''); let e;
  if (k.dai) e = `<textarea id="${id}" name="${ten}" rows="${k.dai}" ${k.can ? 'required' : ''}>${v}</textarea>`;
  else if (k.ds) e = `<select id="${id}" name="${ten}">${k.ds.map(x => Array.isArray(x) ? x : [x, x]).map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(gt ?? '') ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
  else e = `<input id="${id}" name="${ten}" type="${k.kieu || 'text'}" value="${v}" autocomplete="off" ${k.goi ? `list="l-${ten}"` : ''} ${k.so ? 'inputmode="decimal"' : ''} ${k.can ? 'required' : ''} ${k.vd ? `placeholder="${esc(k.vd)}"` : ''}>${k.goi ? `<datalist id="l-${ten}">${k.goi.map(x => `<option value="${esc(x)}">`).join('')}</datalist>` : ''}`;
  return `<label class="o"><span>${esc(nhan)}</span>${e}${k.chu ? `<small>${k.chu}</small>` : ''}</label>`;
}
const doi = (...x) => `<div class="doi">${x.join('')}</div>`;
const mucLuc = (hop, ten, phu, them = '') => `<li><button data-lam="hop" data-hop="${hop}" data-ve="dulieu" ${them}><span><b>${esc(ten)}</b><span class="mo nho">${phu}</span></span>${ic('phai')}</button></li>`;
const DV = ['kg', 'Hộp', 'Thùng', 'Gói', 'Trái', 'Túi'], MUC = [['gap', 'Gấp'], ['quantrong', 'Quan trọng'], ['thuong', 'Bình thường']];

/* ---------- Các hộp thoại: trả về {ten, than, nut, xoa, luu} ---------- */
/* Bảng lịch một tháng: bấm một ngày, một tuần hoặc cả tháng. Ở trang Bán hàng có thêm tuần và tháng, trang Chi tiết kênh và Chi tiết sản phẩm chỉ xem theo tuần. */
function bangLich(a) {
  const thang = S.tab === 'ban-hang', kenh = S.tab === 'kenh' || S.tab === 'san-pham' || S.tab === 'bao-gia', ca = thang || kenh, hn = homNay(), d1 = a.t + '-01', het = hetKy('thang', d1), n = ngayTab(), ky = thang ? S.ky : kenh ? 'tuan' : 'ngay', tu = dauKy(ky, n), den = hetKy(ky, n), ds = T.chuoiNgay(T.dauTuan(d1), hetKy('tuan', het)), dauSo = [...D.ngay.keys()].sort()[0] || hn;
  canNgay(ds.concat(T.luiNgay(d1, -1))); let o = `<span></span>${ds.slice(0, 7).map(x => `<span class="t">${THN[T.thuCua(x)]}</span>`).join('')}`;
  for (let i = 0; i < ds.length; i += 7) {
    const w = ds.slice(i, i + 7); o += !ca ? `<span class="w">${soTuan(w[0])}</span>` : `<button type="button" class="w" data-lam="chonky" data-v="tuan" data-n="${w[0]}" aria-label="${soTuan(w[0])}. Xem cả tuần ${ngan(w[0])}–${ngan(w[6])}" ${w[0] > hn ? 'disabled' : ''}>${soTuan(w[0])}</button>`;
    for (const x of w) { const co = D.ngay.has(x); o += x.slice(0, 7) !== a.t ? '<span></span>' : `<button type="button" class="${[co ? 'co' : '', x >= tu && x <= den ? 'trong' : '', ky === 'ngay' && x === n ? 'on' : '', x === hn ? 'nay' : ''].join(' ')}" data-lam="chonky" data-v="ngay" data-n="${x}" aria-label="${thu(x)} ${ngan(x)}" ${x > hn ? 'disabled' : ''}><b>${+x.slice(8)}</b><small>${co ? f1.format(kgCua(x) / 1000) : ''}</small></button>`; }
  }
  const coThang = [...D.ngay.keys()].some(x => x.startsWith(a.t));
  return { ten: 'Chọn ngày', than: `<div class="lthang"><button type="button" data-lam="lichdoi" data-n="${T.luiNgay(d1, -1).slice(0, 7)}" aria-label="Tháng trước" ${T.luiNgay(d1, -1) < dauSo ? 'disabled' : ''}>${ic('trai')}</button><b>Tháng ${+a.t.slice(5)}/${a.t.slice(0, 4)}</b><button type="button" data-lam="lichdoi" data-n="${T.luiNgay(het, 1).slice(0, 7)}" aria-label="Tháng sau" ${het >= hn ? 'disabled' : ''}>${ic('phai')}</button></div><div class="lichn tam">${o}</div><p class="mo nho">Số nhỏ là tấn hàng đã bán. Ngày chữ mờ là chưa có sổ.</p>`,
    chan: `${thang && coThang ? `<button type="button" class="nut" data-lam="chonky" data-v="thang" data-n="${d1}">Xem cả tháng ${+a.t.slice(5)}</button>` : ''}<button type="button" class="nut phu" data-lam="chonky" data-v="ngay" data-n="${moiNhat() || hn}">Ngày mới nhất</button>` };
}
/* Bảng chi tiết khi bấm vào một con số. a.l: sp mặt hàng, ng kênh hoặc sale, si khách sỉ, lech số lệch dâu, kho tồn kho, kn kênh theo ngày, ch cửa hàng của một kênh. */
const bangCt = (dau, dong) => `<div class="scroll"><table class="cts"><thead><tr>${dau.map((x, i) => `<th${i ? '' : ' class="name"'}>${x}</th>`).join('')}</tr></thead><tbody>${dong.join('')}</tbody></table></div>`;
const hangCt = (ten, o, tong) => `<tr${tong ? ' class="tong"' : ''}><td class="name">${ten}</td>${o.map(x => x[0] === '<' ? x : `<td>${x}</td>`).join('')}</tr>`;
const ngayCt = d => `<span>${THN[T.thuCua(d)]}</span> <span>${ngan(d)}</span>`;
function chiTiet(a) {
  if (a.l === 'kho') return ctKho(a);
  if (a.l === 'giao') return ctGiao(a);
  if (a.l === 'kn') return ctKenhNgay(a);
  if (a.l === 'ch') return ctCuaHang(a);
  const k = kyXem(a.ky || S.ky, a.n || ngayXem()), ds_ = a.d === 'ds' || a.l === 'si', so = v => ds_ ? tien(v) : sl(v), dau_ = v => v == null ? '–' : so(v);
  if (a.l === 'lech') return ctLech(a, k);
  const chenh = (x, y) => { if (x == null || y == null) return '<td></td>'; const d = x - y, p = y > 0 ? d / y : null, m = p != null && Math.abs(p) * 100 >= NG().giam ? d < 0 ? 'do' : 'tot' : ''; return `<td class="${m}">${Math.abs(d) < .05 ? '0' : (d > 0 ? '+' : '−') + so(Math.abs(d))}<span class="mo">${x <= 0 && y > 0 ? 'hết bán' : p == null ? x > 0 ? 'mới bán' : '' : chGon(p)}</span></td>`; };
  const hai = (x, y) => k.gt ? [`<b>${dau_(x)}</b>`, dau_(y), chenh(x, y)].map((z, i) => i ? z : `<td>${z}</td>`) : [`<td><b>${dau_(x)}</b></td>`], cot = k.gt ? ['Kỳ này', 'Kỳ trước', 'Chênh'] : ['Kỳ này'];
  let ten, dv = ds_ ? '' : 'kg', hop, tri = o => ds_ ? o.ds : o.tang || !T.laHang(o.mat) ? 0 : o.kgq, chia = null, nhanChia = '', phu = [], he = 1;
  if (a.l === 'sp') {
    const x = k.sl.find(y => y.k === a.k); ten = x?.mat || a.k.split('|')[0]; dv = ds_ ? '' : (x?.dv || a.k.split('|')[1]).toLowerCase();
    hop = o => o.mat + '|' + o.dvq === a.k && (!a.h || o.ht === a.h); he = a.u && x && !ds_ ? heSo(x) || 1 : 1; if (he !== 1) dv = 'thùng'; tri = o => ds_ ? o.ds : o.tang ? 0 : o.slq / he;
    if (!a.h) { chia = o => o.ht; nhanChia = 'Theo kênh'; }
    const g = k.g.filter(hop), tang = g.reduce((s, o) => s + (o.tang ? o.slq : 0), 0), ds = g.reduce((s, o) => s + o.ds, 0); if (tang) phu.push(`Tặng 0đ ${sl(tang / he)} ${esc(he !== 1 ? 'thùng' : (x?.dv || '').toLowerCase())}.`); if (ds && !ds_) phu.push(`Doanh số ${tien(ds)}.`);
  } else if (a.l === 'ng') {
    ten = a.k || 'Tổng'; hop = o => !a.theo || (a.theo === 'kenh' ? o.ht : C().sale(o.ht) || 'Chưa phân công') === a.k;
    chia = o => T.laHang(o.mat) ? o.mat : 'Hàng khác, chiết khấu'; nhanChia = 'Theo mặt hàng';
  } else ten = a.k;
  const cong_ = g => g.reduce((s, o) => s + (hop(o) ? tri(o) : 0), 0);
  const cuaNgay = d => { const x = D.ngay.get(d); return !x ? null : a.l === 'si' ? (x.si || []).reduce((s, y) => s + (y[0] === a.k ? y[1] : 0), 0) : cong_(gopMot(d)); };
  const mot = k.kieu === 'ngay', ds = mot ? T.chuoiNgay(T.luiNgay(k.n, -6), k.n) : k.co, lui = k.lui; if (mot) canNgay(ds.concat(ds.map(d => T.luiNgay(d, lui))));
  const tong = a.l === 'si' ? k.co.reduce((s, d) => s + cuaNgay(d), 0) : cong_(k.g), truoc = !k.gt ? null : a.l === 'si' ? k.co.reduce((s, d) => s + (cuaNgay(T.luiNgay(d, lui)) || 0), 0) : cong_(k.gt);
  let bang = '';
  if (chia) {
    const m = {}; for (const [g, f] of [[k.g, 'x'], [k.gt || [], 'y']]) for (const o of g) if (hop(o)) (m[chia(o)] ||= { x: 0, y: 0 })[f] += tri(o);
    const h = Object.entries(m).filter(([, v]) => Math.abs(v.x) > .001 || Math.abs(v.y) > .001).sort(([, p], [, q]) => q.x - p.x || q.y - p.y), top = rutGon(h, 15, z => z[1].x, z => z[1].y), con = h.filter(z => !top.includes(z));
    if (top.length) bang = `<h3>${nhanChia}</h3>` + bangCt([dv, ...cot], [...top.map(([t, v]) => hangCt(esc(t), hai(v.x, k.gt ? v.y : null))), ...(con.length ? [hangCt(`<span>Còn ${con.length} dòng khác</span>`, hai(con.reduce((s, z) => s + z[1].x, 0), k.gt ? con.reduce((s, z) => s + z[1].y, 0) : null))] : []), hangCt('Tổng', hai(tong, truoc), true)]);
  }
  const coTruoc = mot || k.gt, dongNgay = ds.slice().reverse().map(d => { const x = cuaNgay(d), y = coTruoc ? cuaNgay(T.luiNgay(d, lui)) : null; return hangCt(ngayCt(d), coTruoc ? [`<td><b>${dau_(x)}</b></td>`, dau_(y), chenh(x, y)] : [`<td><b>${dau_(x)}</b></td>`]); });
  return { ten, than: `<div class="ctd"><p class="mo">${a.h ? `<span>${esc(a.h)}</span>, ` : ''}<span>${k.ten}</span></p><p class="cto"><b>${so(tong)}</b> ${esc(dv)}</p>${truoc == null ? '' : `<p>${k.soVoi[0].toUpperCase() + k.soVoi.slice(1)}: ${so(truoc)}${truoc > 0 ? ' (' + chGon(tong / truoc - 1) + ')' : ''}</p>`}${phu.length ? `<p class="mo nho">${phu.join(' ')}</p>` : ''}</div>${bang}<h3>${mot ? '7 ngày gần nhất' : 'Từng ngày'}</h3>${bangCt([dv, 'Bán', ...(coTruoc ? [k.kieu === 'thang' ? 'Bốn tuần trước' : 'Tuần trước', 'Chênh'] : [])], dongNgay)}` };
}
/* Một kênh trong một tuần: mỗi dòng một mặt hàng theo đơn vị bán, mỗi cột một ngày, số nhỏ là cùng thứ tuần trước. */
const nutTuan = k => { const hn = homNay(), dauSo = [...D.ngay.keys()].sort()[0] || hn; return `<div class="lthang"><button type="button" data-lam="ctdoi" data-n="${k.lui}" aria-label="Lùi một tuần" ${k.lui < dauSo ? 'disabled' : ''}>${ic('trai')}</button><b>${tenKy('tuan', k.n)}</b><button type="button" data-lam="ctdoi" data-n="${k.toi}" aria-label="Tới một tuần" ${k.toi > hn ? 'disabled' : ''}>${ic('phai')}</button></div>`; };
const cungKy = (k, nay, truoc) => k.coCu ? `<p>Cùng những ngày này tuần trước: ${sl(truoc)}${truoc > 0 ? ' (' + chGon(nay / truoc - 1) + ')' : ''}.${chuaNua(k)}</p>` : '', chonDv = () => `<div>${nutChon('hdv', S.hdv, [['', 'Đơn vị bán'], ['thung', 'Thùng']])}</div>`;
function ctKenhNgay(a) {
  const k = khungTuan(a.n || ngayXem()), r = hangNgay(k, a.k), [nay, truoc, soDuoc] = k.tong(r.kg);
  return { ten: a.k, than: `${nutTuan(k)}
  <div class="ctd"><p class="cto"><b>${sl(nay)}</b> kg</p>${cungKy(k, soDuoc, truoc)}<p class="mo nho">Doanh số ${tien(k.tong(r.ds)[0])}.</p></div>
  ${chonDv()}
  ${r.hang.length ? bangNgay(k, 'Mặt hàng', [...xepHang(k, r.hang).map(z => dongHang(z)), { ten: 'Tổng', dv: 'kg', v: r.kg, them: ' class="tong"' }]) : `<p class="mo">${k.so ? 'Kênh này không có hàng bán ra trong tuần.' : 'Chưa có sổ trong kỳ này'}</p>`}
  <p class="mo nho">${ghiNgay(k)}Không gồm hàng tặng.</p>` };
}
/* Danh sách chọn kênh, doanh số tuần lớn đứng trước: bấm tên là xem cả kênh, bấm số cửa hàng thì xổ ra từng cửa hàng, HCM trước rồi tới HN. mo là kênh đang xổ, tim là chữ đang tìm. */
function dsKenh({ mo = '', tim = '' }) {
  const n = ngayXem(), q = khongDau(tim.trim()), hop = t => !q || khongDau(t).includes(q), { ds } = soKenh(khungTuan(n)), si = C().macDinh, kc = khungTuan(n, d => d.ch), noi = noiNhan(kc), kg = {}, tienCua = Object.fromEntries(ds.map(x => [x.ten, x.s[0]])), gan = t => (noi[t] || []).flatMap(x => Object.values(x)).sort().pop() || '';
  kc.qua(cuaHangNgay, (o, i, j) => { if (!j) ((kg[o.ht] ||= {})[o.bac + o.ten] ||= kc.trong())[i][0] += o.kgq || 0; });
  const he = C().he.map(x => x.ten).filter(t => !C().kyGui(t)), co = ds.filter(x => x.s[0]).map(x => x.ten), khong = [...new Set([...he, ...ds.map(x => x.ten)])].filter(t => !co.includes(t)).sort((x, y) => gan(y).localeCompare(gan(x)) || abc(x, y));
  const nay = (k, c = '', s = '') => `data-lam="chonk" data-k="${esc(k)}" data-c="${esc(c)}" data-s="${esc(s)}"${S.kenh === k && S.cua === c && (k || S.ban === s) ? ' aria-current="true"' : ''}`;
  const kenh = t => {
    const m = (noi[t] || []).flatMap((x, v) => Object.entries(x).map(([ten, gan]) => ({ v, ten, gan, kg: kg[t]?.[v + ten] && kc.tong(kg[t][v + ten])[0] }))), khop = q ? m.filter(x => hop(x.ten)) : []; if (q && !hop(tenKenh(t) + ' ' + saleCua(t)) && !khop.length) return '';
    const nhanh = m.length > 1, that = new Set(m.map(x => x.ten).filter(x => !x.startsWith(KHO_CHUNG))).size, cua = !nhanh ? [] : (mo === t ? m : khop).sort((x, y) => (y.kg ?? -1e9) - (x.kg ?? -1e9) || (x.gan < y.gan ? 1 : x.gan > y.gan ? -1 : abc(x.ten, y.ten)));
    const khu = (ten, v) => { const ds = cua.filter(x => x.v === v); return ds.length ? `<li class="tuanl"><b>${ten}</b>${ds.some(x => x.kg != null) ? `<span>${tenKy('tuan', n)}</span>` : ''}</li>${ds.map(x => `<li><button type="button" ${nay(t, x.ten)}><span>${tenCh(x.ten)}</span><span class="mo">${x.kg != null ? sl(x.kg) + ' kg' : 'gần nhất ' + ngan(x.gan)}</span></button></li>`).join('')}` : ''; };
    const phu = tienCua[t] ? tien(tienCua[t]) : gan(t) && 'gần nhất ' + ngan(gan(t));
    return `<li data-kenh="${esc(t)}"><div class="kd"><button type="button" ${nay(t)}>${nhanKenh(t)}${phu ? `<span class="mo">${phu}</span>` : ''}</button>${nhanh ? `<button type="button" data-lam="xoch" data-k="${esc(t)}" aria-expanded="${mo === t}"><span>${that ? that + (t === si ? ' khách' : ' cửa hàng') : m.length + ' kho chung'}</span>${ic('phai')}</button>` : ''}</div>${cua.length ? `<ul>${VUNG.map(khu).join('')}</ul>` : ''}</li>`;
  };
  const a = co.map(kenh).join(''), b = khong.map(kenh).join(''), s = [...new Set(he.map(saleCua))].filter(x => x && hop(x)).sort((x, y) => abc(tenGoi(x), tenGoi(y))).map(x => `<button type="button" translate="no" ${nay('', '', x)}>${esc(tenGoi(x))}</button>`).join('');
  return `${s ? `<h3 style="margin-top:0">Theo bạn sale</h3><div class="thes">${s}</div>` : ''}${a || !q ? `<h3>Theo kênh</h3><p class="mo nho duoi_">Doanh số trong ${tenKy('tuan', n).replace(/^T/, 't')}. Cửa hàng có đặt hàng trong ${NGAY_GAN} ngày gần đây.</p>` : ''}<ul class="dsk">${q ? '' : `<li><div class="kd"><button type="button" ${nay('')}>Tất cả kênh</button></div></li>`}${a}</ul>${b ? `<h3>Tuần này chưa có đơn</h3><ul class="dsk">${b}</ul>` : ''}${s || a || b ? '' : '<p class="mo">Không tìm thấy kênh hay cửa hàng nào.</p>'}`;
}
/* Danh sách chọn sản phẩm, bán nhiều trong tuần đứng trước: bấm tên là xem cả sản phẩm, bấm số kênh thì xổ ra từng kênh bán bao nhiêu trong tuần, HCM trước rồi tới HN. mo là sản phẩm đang xổ, tim là chữ đang tìm; gõ tên kênh thì ra những sản phẩm kênh đó có đặt. */
function dsSanPham({ mo = '', tim = '' }) {
  const n = ngayXem(), q = khongDau(tim.trim()), hop = t => !q || khongDau(t + NGU.tim(t)).includes(q), k = khungTuan(n), kc = khungTuan(n, d => d.ch), gan = ganSp(kc), ten = {}, co = (g, v) => Math.abs(g.tong(v)[0]) > .001;
  for (const z of sanPham(k, kc)) if (co(k, z.v)) (ten[z.mat] ||= []).push(z);
  const so = {}, kgNhom = {}, lon = t => so[t][0]?.[0] || 0, ngayGan = t => [...gan[t]].sort().pop(); // so là tổng tuần của từng sản phẩm theo đơn vị, số lớn đứng trước
  for (const t in ten) { so[t] = tongSp(k, ten[t]).map(x => [k.tong(x.v)[0], x.dv]); for (const z of ten[t]) kgNhom[nhomSp(t)] = (kgNhom[nhomSp(t)] || 0) + k.tong(z.kgv)[0]; }
  const nay = (sp, nhom = '') => `data-lam="laysp" data-k="${esc(sp)}" data-s="${esc(nhom)}"${S.sp === sp && (sp || S.nhom === nhom) ? ' aria-current="true"' : ''}`;
  const dong = t => {
    const ds = ten[t] || [], vung = VUNG.map((_, v) => kenhSp(kc, ds, v).filter(x => co(kc, x.v))), khop = hop(t) || hop(nhomSp(t)) ? null : vung.map(l => l.filter(x => hop(x.h))), dem = new Set(vung.flat().map(x => x.h)).size; if (khop && !khop.flat().length) return '';
    const khu = (l, v) => l.length ? `<li class="tuanl"><b>${VUNG[v]}</b><span>${tenKy('tuan', n)}</span></li>${l.map(x => `<li><button type="button" data-lam="spkenh" data-h="${esc(x.h)}" data-m="${esc(x.mat)}" data-u="${esc(x.dv)}" data-v="${v}"><span>${nhanKenh(x.h)}</span><span class="mo">${sl(kc.tong(x.v)[0] / (heSo(x) || 1))} ${donVi(x)}</span></button></li>`).join('')}` : '', con = (mo === t ? vung : khop || []).map(khu).join('');
    return `<li data-sp="${esc(t)}"><div class="kd"><button type="button" ${nay(t)}><span>${esc(t)}</span><span class="mo">${ds.length ? so[t].map(([x, dv]) => sl(x) + ' ' + dv).join(', ') : 'gần nhất ' + ngan(ngayGan(t))}</span></button>${dem ? `<button type="button" data-lam="xosp" data-k="${esc(t)}" aria-expanded="${mo === t}"><span>${dem} kênh</span>${ic('phai')}</button>` : ''}</div>${con ? `<ul>${con}</ul>` : ''}</li>`;
  };
  const tat = Object.keys(ten).sort((x, y) => lon(y) - lon(x) || abc(x, y)), khong = Object.keys(gan).filter(t => !ten[t]).sort((x, y) => ngayGan(y).localeCompare(ngayGan(x)) || abc(x, y)), a = tat.map(dong).join(''), b = khong.map(dong).join(''), khac = nhomSp(''), s = [...new Set([...tat, ...khong].map(nhomSp))].filter(hop).sort((x, y) => (x === khac) - (y === khac) || (kgNhom[y] || 0) - (kgNhom[x] || 0) || abc(x, y)).map(x => `<button type="button" ${nay('', x)}>${esc(x)}</button>`).join('');
  return `${s ? `<h3 style="margin-top:0">Theo nhóm hàng</h3><div class="thes">${s}</div>` : ''}${a || !q ? `<h3>Theo sản phẩm</h3><p class="mo nho duoi_">Số bán trong ${tenKy('tuan', n).replace(/^T/, 't')}.</p>` : ''}<ul class="dsk">${q ? '' : `<li><div class="kd"><button type="button" ${nay('')}>Tất cả sản phẩm</button></div></li>`}${a}</ul>${b ? `<h3>Tuần này chưa có đơn</h3><ul class="dsk">${b}</ul>` : ''}${s || a || b ? '' : '<p class="mo">Không tìm thấy sản phẩm nào.</p>'}`;
}
/* Cửa hàng nào của kênh a.h đặt mặt hàng a.m (đơn vị a.u) trong tuần, HCM ở trên, HN ở dưới; có a.v thì chỉ khu vực đó. Không có a.m là mọi mặt hàng, quy về kg. Tên cửa hàng không dịch. */
function ctCuaHang(a) {
  const k = khungTuan(a.n || ngayXem(), d => d.ch), q = a.m && heSo({ mat: a.m, dv: a.u }) || 1, dv = !a.m ? 'kg' : donVi({ mat: a.m, dv: a.u }), m = VUNG.map(() => ({})), r = hangNgay(k, a.h, '', a.v), tat = !a.m ? r.kg : r.hang.find(z => z.mat === a.m && z.dv === a.u)?.v || k.trong(), si = a.h === C().macDinh, noi = si ? 'khách' : 'cửa hàng', cu = k.w.filter(d => D.ngay.has(d) && !D.ngay.get(d).ch);
  k.qua(cuaHangNgay, (o, i, j) => { if (o.ht !== a.h || a.v != null && o.bac !== a.v || a.m && (o.mat !== a.m || o.dvq !== a.u)) return; const v = (a.m ? o.slq : o.kgq) || 0; (m[o.bac][o.ten] ||= k.trong())[i][j] += v; });
  const [nay, truoc, soDuoc] = k.tong(tat), minh = x => S.tab === 'kenh' && S.kenh === a.h && S.cua === x.ten, dong = x => ({ ten: tenCh(x.ten), v: x.v, q, minh: minh(x), them: ` data-lam="chonk" data-k="${esc(a.h)}" data-c="${esc(x.ten)}" data-s="${esc(S.ban)}" tabindex="0"${minh(x) ? ' aria-current="true"' : ''}` });
  const dem = (ds, j) => new Set(ds.filter(x => Math.abs(x.s[j]) > .001 && !x.ten.startsWith(KHO_CHUNG)).map(x => x.ten)).size, moi = m.map(x => Object.entries(x).map(([ten, v]) => ({ ten, v, s: k.tong(v) }))), rieng = j => dem(moi.flat(), j);
  const phan = moi.map((ds, v) => { // từng khu vực: cửa hàng có đặt xếp trước, cửa hàng tuần trước đặt mà tuần này chưa đặt xếp sau
    const co = j => ds.filter(x => Math.abs(x.s[j]) > .001), xep = (x, y) => y.s[0] - x.s[0] || y.s[1] - x.s[1] || x.ten.localeCompare(y.ten, 'vi'), dat = co(0).sort(xep), chua = co(1).filter(x => !dat.includes(x)).sort(xep), n = dat.length + chua.length, het = a.du || n <= 45, tong = congNgay(k, ds.map(x => x.v)), [x, y, z] = k.tong(tong);
    const hang = [...dat.map(dong), ...(chua.length ? [`<tr class="nhomt"><td colspan="9">Tuần trước có đặt, tuần này ${k.so < 7 ? 'chưa' : 'không'} đặt</td></tr>`, ...chua.map(dong)] : [])], c = dem(ds, 0);
    return { v, n, tom: `${sl(x / q)} ${dv}${k.coCu && y > 0 ? ` (${chGon(z / y - 1)})` : ''}${c ? `, <span>${c} ${noi} đặt</span>` : ''}`, bang: bangNgay(k, dauVung(v, si ? 'Khách' : 'Cửa hàng'), [{ ten: 'Tổng', v: tong, q, them: ' class="tong"' }, ...(het ? hang : hang.filter((x, i) => i < 40 || x.minh))]) + (het ? '' : `<button type="button" class="them" data-lam="ctdu">Xem đủ ${n} ${noi}</button>`) };
  }).filter(x => x.n);
  return { ten: a.m || 'Mọi mặt hàng', than: `${nutTuan(k)}
  <div class="ctd"><p class="mo">${nhanKenh(a.h)}${a.v != null ? `, <span>${VUNG[a.v]}</span>` : ''}</p><p class="cto"><b>${sl(nay / q)}</b> ${dv}</p>${cungKy(k, soDuoc / q, truoc / q)}${rieng(0) + rieng(1) ? `<p class="mo nho">${rieng(0)} ${noi} đặt${k.coCu ? ', cùng những ngày này tuần trước ' + rieng(1) : ''}.</p>` : ''}</div>
  ${a.m ? chonDv() + (S.hdv === 'thung' && q === 1 ? '<p class="mo nho">Mặt hàng chưa rõ quy cách giữ đơn vị bán.</p>' : '') : ''}
  ${phan.length ? `<p class="mo nho">Bấm vào một ${noi} để xem mọi mặt hàng.</p>${phan.length > 1 ? khuVuc(phan, () => bangNgay(k, dauVung(null, 'Cả kênh'), [{ ten: 'Tổng', v: tat, q, them: ' class="tong"' }])) : phan[0].bang}` : `<p class="mo">${k.so ? 'Tuần này không có ai đặt.' : 'Chưa có sổ trong kỳ này'}</p>`}
  <p class="mo nho">${ghiNgay(k)}Không gồm hàng tặng.${moi.flat().some(x => x.ten.startsWith(KHO_CHUNG)) ? ' Hàng giao vào kho chung thì sổ Misa không ghi từng cửa hàng.' : ''}${cu.length ? ` Chưa có cửa hàng của ${cu.map(ngan).join(', ')}, nạp lại sổ ngày đó để xem.` : ''}</p>` };
}
function ctLech(a, k) {
  const g = kyGuiDau(k).g, x = g?.dau[a.k]; if (!x) return { ten: 'Số lệch', than: '<p class="mo">Chưa đủ file kho và sổ Misa để tính.</p>' };
  const m = k.sl.find(y => y.k === a.sp), he = m && heSo(m) || 1, dv = he === 1 ? 'hộp' : 'thùng', o = y => [sl(y.a / he), sl(y.tt / he), sl(y.si / he), `<td><b>${tru(sl(y.sl / he))}</b></td>`], rong = { a: 0, tt: 0, si: 0, sl: 0 };
  return { ten: 'Dâu ' + a.k + 'g', than: `<div class="ctd"><p class="mo">Số lệch ${banNgay(g)}</p><p class="cto"><b>${tru(sl(x.sl / he))}</b> ${dv}</p></div>${bangCt([dv, 'Kho xuất', 'Trực tiếp', 'Khách sỉ', 'Số lệch'], [...g.ngay.slice().reverse().map(y => hangCt(y.tu === y.den ? ngayCt(y.tu) : banNgay(y), o(y.dau[a.k] || rong))), hangCt('Tổng', o(x), true)])}<p class="mo nho">Số lệch là kho xuất trừ bán trực tiếp và khách sỉ.</p>` };
}
function ctGiao(a) { // một mặt hàng ở kho giao hàng: từng ngày rồi từng lô
  const q = khoKQ(), n = q.theo.has(S.kho) ? S.kho : q.moi, x = q.theo.get(n), hop = z => z.giao.filter(r => r.ten === a.k), c = (ds, k) => ds.reduce((s, r) => s + r[k], 0), ds = q.coGiao.filter(d => d <= n).slice(-7).reverse(), nay = hop(x), lo = nay.filter(r => r.cuoi || r.dau || r.nhap).sort((p, r) => (p.han || '9') < (r.han || '9') ? -1 : 1);
  return { ten: a.k, than: `<div class="ctd"><p class="mo">Kho ${esc(KH.GIAO)}, sáng ${ngan(n)}</p><p class="cto"><b>${sl(c(nay, 'cuoi'))}</b> thùng</p></div><h3>Từng lần kiểm</h3>${bangCt(['thùng', 'Tồn trước', 'Nhập', 'Xuất', 'Còn'], ds.map(d => { const z = hop(q.theo.get(d)); return hangCt(`<span>${ngan(d)}</span>`, ['dau', 'nhap', 'xuat', 'cuoi'].map(k => tru(sl(c(z, k))))); }))}
  ${lo.length ? `<h3>Từng lô</h3>${bangCt(['Lô', 'Hạn tồn', 'Xuất', 'Còn'], lo.map(r => hangCt(`<span>${r.lo ? 'về ' + ngan(r.lo) : ''}</span><span class="mo">${esc(r.nguon)}</span>${r.ghi ? `<span class="mo">${esc(r.ghi)}</span>` : ''}`, [r.han ? `<td class="${r.han < n ? 'do' : ''}">${ngan(r.han)}</td>` : '', tru(sl(r.xuat)), sl(r.cuoi)])))}` : ''}` };
}
function ctKho(a) {
  const q = khoKQ(), n = a.n || S.kho || q.moi, x = q.theo.get(n); if (!x) return { ten: 'Tồn kho', than: '<p class="mo">Chưa có số tồn kho.</p>' };
  const ba = a.k[1] === '*' && a.k[0] === '|', nhom = a.k[0] === '|' ? a.k.slice(ba ? 2 : 1) : null, hop = y => nhom == null ? y.ten === a.k : (x.tuLanh.has(y.ten) || !ba && KH.CHINH.includes(y.nhom)) && (!nhom || y.nhom === nhom), kg = S.kdo === 'kg', gom = z => { const m = { ban: 0, moi: 0, ton: 0, bh: 0, th: 0, mh: 0 }; for (const y of z.ds) if (hop(y)) { const g = y.goi || 0; m.ban += kg ? y.kgBan : y.ban; m.moi += y.moi * (kg ? y.kg : 1); m.ton += kg ? y.kgTon : y.tong; m.bh += y.ban * g; m.mh += y.moi * g; m.th += y.tong * g; } return m; };
  const coHop = !kg && x.ds.filter(hop).length && x.ds.filter(hop).every(y => y.nhom === 'Dâu tây' && y.goi), o = (v, h) => `<td>${tru(sl(v))}${coHop && Math.abs(h) > .05 ? `<span class="mo">${tru(sl(h))} hộp</span>` : ''}</td>`, dv = kg ? 'kg' : 'thùng', nay = gom(x), ds = q.ngay.filter(d => d <= n).slice(-7).reverse();
  const kho = KH.KHO.filter(t => !x.thieu.includes(t)).map(t => [t, x.ds.filter(hop).reduce((s, y) => s + y.ton[t], 0), x.ds.filter(hop).reduce((s, y) => s + y.kgKho[t], 0)]).filter(t => t[1]).sort((x, y) => y[1] - x[1]);
  const lo = x.lo.filter(hop).sort((p, r) => (p.han || '9') < (r.han || '9') ? -1 : 1), top = lo.slice(0, 12);
  return { ten: nhom === '' ? ba ? 'Hàng từ kho lạnh' : 'Cộng các nhóm trong bảng' : nhom === 'Khác' ? 'Trái cây khác' : nhom || a.k, than: `<div class="ctd"><p class="mo">Tồn sáng ${ngan(n)}</p><p class="cto"><b>${sl(nay.ton)}</b> ${dv}</p>${coHop ? `<p>${sl(nay.th)} hộp</p>` : ''}</div><h3>Từng ngày</h3>${bangCt([dv, 'Nhập', 'Xuất', 'Tồn'], ds.map(d => { const z = q.theo.get(d), m = gom(z), khong = '<td class="mo">–</td>'; return hangCt(`<span>${ngan(d)}</span>${z.tinhBan ? `<span class="mo">xuất ${banNgay(z)}</span>` : ''}`, [z.tinhBan ? o(m.moi, m.mh) : khong, z.tinhBan ? o(m.ban, m.bh) : khong, z.thieu.length ? `<td>${sl(m.ton)}<span class="mo">Thiếu ${z.thieu.join(', ')}</span></td>` : o(m.ton, m.th)]); }))}
  ${kho.length ? `<h3>Đang ở kho nào</h3>${bangCt(['Kho', 'thùng', 'kg'], kho.map(t => hangCt(esc(t[0]), [sl(t[1]), sl(t[2])])))}` : ''}${top.length ? `<h3>Lô đang còn</h3>${bangCt(['Lô', 'Hạn tồn', 'thùng'], top.map(y => hangCt(`${nhom == null ? '' : `<span>${esc(y.ten)}</span>`}<span class="mo">${y.lo ? 'về ' + ngan(y.lo) : ''}</span>`, [y.han ? y.han < n ? `<td class="do">${ngan(y.han)}</td>` : ngan(y.han) : '', sl(y.tong)])))}${lo.length > 12 ? `<p class="mo nho">Còn ${lo.length - 12} lô nữa, hạn xa hơn.</p>` : ''}` : ''}<p class="mo nho">Tồn là số lúc 8 giờ sáng. Nhập và xuất tính từ 8 giờ sáng hôm trước.</p>` };
}
/* Phần chung của mọi file Excel: kiểu ô, bảng một tuần mỗi ngày một cột, bảng chéo, các dòng ghi chú và tên file. Tuần, đơn vị và ngôn ngữ theo đúng màn hình. Tổng là công thức, để sửa số trong Excel thì tổng tự đổi. */
const XANH = 'D9EED8', NHAT = 'F0F6E9', XAM = '50625A';
function khungXuat(n, k) {
  const d = s => NGU.ma === 'en' ? NGU.van(s) : s, tron = v => Math.round(v * 1e6) / 1e6, pt = v => Math.sign(v) * Math.round(Math.abs(v) * 100) / 100 || 0, chua = k.w.filter(x => D.ngay.has(x) && !D.ngay.get(x).ch);
  const kieu = new Map(), st = o => { const x = JSON.stringify(o); if (!kieu.has(x)) kieu.set(x, o); return kieu.get(x); }, tieu = (t, giua) => ({ v: d(t), s: st({ dam: 1, xuong: 1, giua, nen: XANH }) }), dauFile = (tua, ghi) => [[{ v: tua, s: st({ dam: 1, co: 14 }) }], [{ v: ghi.filter(Boolean).map(d).join(' '), s: st({ mau: XAM }) }]];
  const noi = t => t.startsWith(KHO_CHUNG) ? d('Kho chung') + ' ' + t.slice(KHO_CHUNG.length) : t, dv = z => d(donVi(z)), dai = (dong, i) => Math.min(38, Math.max(9, Math.max(...dong.slice(2).map(x => String(x[i]?.v ?? '').length)) + 2));
  /* dong nhận { dau: các ô chữ, v: bảy cặp [tuần này, tuần trước], q, so, dam }; cong là các đoạn [hàng đầu, hàng cuối] để tổng theo cột. */
  const bang = (k, ten, tua, ghi, dau, cac, loc) => {
    const c = dau.length, B = k.coCu ? 3 : 1, C1 = c + B, C2 = C1 + 7, dong = dauFile(tua, ghi);
    const ngay = (x, cu) => ({ v: d(THN[T.thuCua(x)] + '\n' + ngan(x)), s: st({ dam: !cu, giua: 1, xuong: 1, nen: cu ? NHAT : XANH, mau: le(x) ? 'B80F2A' : cu ? XAM : '' }) });
    dong.push([...dau.map(t => tieu(t)), tieu('Tổng tuần này', 1), ...(k.coCu ? [tieu('Tổng tuần trước', 1), tieu('Tăng giảm', 1)] : []), ...k.w.map(x => ngay(x)), ...(k.coCu ? k.w.map(x => ngay(T.luiNgay(x, -7), 1)) : [])]);
    for (const x of cac) {
      const r = dong.length + 1, q = x.q || 1, g = [0, 1].map(j => x.v.map((y, i) => (j ? k.cung[i] : k.co(k.w[i])) && (y[0] || k.cung[i] && y[1]) ? tron(y[j] / q) : null)), [s0, s1] = g.map(y => tron(y.reduce((p, z) => p + (z || 0), 0)));
      const so = x.so || (g.flat().some(z => z % 1) ? '#,##0.0' : '#,##0'), nen = x.dam ? XANH : '', F = (j, i, z) => x.cong && z != null ? { v: z, f: `SUM(${x.cong.map(([a, b]) => T.tenCot(i) + a + (b > a ? ':' + T.tenCot(i) + b : '')).join(',')})` } : { v: z }, tong = (v, i) => ({ v, f: `SUM(${T.tenCot(i)}${r}:${T.tenCot(i + 6)}${r})` });
      const A = T.tenCot(c) + r, Z = T.tenCot(c + 1) + r, bo = k.w.map((n, i) => k.co(n) && !k.cung[i] ? i : -1).filter(i => i >= 0), sSo = s0 - bo.reduce((p, i) => p + (g[0][i] || 0), 0), Aso = bo.length ? `(${A}${bo.map(i => '-' + T.tenCot(C1 + i) + r).join('')})` : A;
      dong.push([...x.dau.map(v => ({ v, s: st({ dam: x.dam, nen, ...(typeof v === 'number' ? { so: '#,##0' } : {}) }) })), { ...tong(s0, C1), s: st({ dam: 1, so, nen: XANH }) }, ...(k.coCu ? [{ ...tong(s1, C2), s: st({ dam: x.dam, so, nen, mau: XAM }) }, { v: s1 > 0 ? pt(sSo / s1 - 1) : '', f: `IF(${Z}>0,ROUND(${Aso}/${Z}-1,2),"")`, s: st({ dam: x.dam, so: '+0%;-0%;0%', nen }) }] : []),
        ...g[0].map((z, i) => ({ ...F(0, C1 + i, z), s: st({ dam: x.dam, so, nen: nen || (i > 4 ? NHAT : '') }) })), ...(k.coCu ? g[1].map((z, i) => ({ ...F(1, C2 + i, z), s: st({ dam: x.dam, so, nen, mau: XAM }) })) : [])]);
    }
    return { ten: d(ten), dong, dinh: [3, loc ? 0 : 2], loc: loc && cac.length ? [3, dong.length] : null, cao: { 1: 21, 3: 32 }, rong: [...dau.map((_, i) => dai(dong, i)), ...(k.coCu ? [11, 11, 9] : [11]), ...Array(k.coCu ? 14 : 7).fill(8.5)] };
  };
  /* Bảng chéo của cả tuần: mỗi cột một kênh, cot là [tên, chữ nhỏ bên dưới]; dòng nhận { dau, v: số của từng cột, dam }. */
  const cheo = (ten, tua, ghi, dau, cot, cac) => {
    const c = dau.length, A = T.tenCot(c + 1), Z = T.tenCot(c + cot.length), dong = [...dauFile(tua, ghi), [...dau.map(t => tieu(t)), tieu('Tổng tuần này', 1), ...cot.map(([t, phu]) => ({ v: d(t) + (phu ? '\n' + phu : ''), s: st({ dam: 1, giua: 1, xuong: 1, nen: XANH }) }))]];
    for (const x of cac) {
      const r = dong.length + 1, g = x.v.map(z => Math.abs(z) > 1e-6 ? tron(z) : null), so = g.some(z => z % 1) ? '#,##0.0' : '#,##0', nen = x.dam ? XANH : '';
      dong.push([...x.dau.map(v => ({ v, s: st({ dam: x.dam, nen }) })), { v: tron(g.reduce((p, z) => p + (z || 0), 0)), f: `SUM(${A}${r}:${Z}${r})`, s: st({ dam: 1, so, nen: XANH }) }, ...g.map(v => ({ v, s: st({ dam: x.dam, so, nen }) }))]);
    }
    return { ten: d(ten), dong, dinh: [3, 2], loc: cac.length ? [3, dong.length] : null, cao: { 1: 21, 3: 32 }, rong: [...dau.map((_, i) => dai(dong, i)), 11, ...cot.map(([t, phu]) => Math.min(16, Math.max(8.5, t.length + 2, (phu || '').length + 2)))] };
  };
  const co = k.w.filter(k.co), a = co[0], b = co.at(-1), tenFile = ten => `${ten} ${a === b ? '' : (a.slice(0, 7) === b.slice(0, 7) ? +a.slice(8) : ngan(a)) + '-'}${ngan(b)}.xlsx`.replace(/[\\/:*?"<>|]/g, ' ');
  return { d, noi, dv, bang, cheo, tenFile, chua, mot: z => ({ dau: [d(z.mat), dv(z)], v: z.v, q: heSo(z) || 1 }), ky: tenKy('tuan', n) + '.' + k.nua.map(x => ` Sổ ${ngan(x)} nạp lúc ${gioPhut(D.ngay.get(x).luc)} nên là số tạm tính, chưa đem so với tuần trước.`).join(''), luong: S.hdv === 'thung' ? 'Số lượng theo thùng, mặt hàng chưa rõ quy cách giữ đơn vị bán.' + NHO_KG() : 'Số lượng theo đơn vị bán.', GHI: GHI_VUNG.trim(), KHO: 'Hàng giao vào kho chung thì sổ Misa không ghi từng cửa hàng.',
    truoc: k.coCu && k.so < 7 && 'Tuần trước chỉ cộng những ngày tuần này đã có sổ.', chuaCo: chua.length && `Chưa có cửa hàng của ${chua.map(ngan).join(', ')}, nạp lại sổ ngày đó để xem.` };
}
/* Trang Chi tiết kênh, đúng kênh, cửa hàng hoặc bạn sale đang xem. */
function bangXuat() {
  const n = ngayXem(), h = S.kenh, c = h && S.cua, ban = h ? '' : S.ban, kc = khungTuan(n, d => d.ch), k = c ? kc : khungTuan(n), si = C().macDinh, { d, noi, mot, bang, tenFile, ky, luong, truoc, chuaCo, GHI, KHO } = khungXuat(n, k);
  const { ds, giam, vung } = soKenh(k, ban), bot = g => g.length ? d('Đã trừ chiết khấu, hàng trả:') + ' ' + g.map(x => (h ? '' : x.ht + ' ') + d(ngan(x.n)) + ' (' + d(tien(x.v)) + ')').join(', ') + '.' : '', kenh = h ? [h] : ds.map(x => x.ten);
  const ten = h ? d('Chi tiết kênh') + ' ' + tenKenh(h) + (c ? ' ' + noi(c) : '') : d(ban ? 'Các kênh của ' + tenGoi(ban) : 'Tất cả kênh'), tua = c ? tenKenh(h) + ', ' + noi(c) : ten, TR = v => v.map(y => y.map(z => z / 1e6));
  /* Mọi trang có cột Khu vực: hết HCM rồi tới HN, kênh nào có cả hai nơi thì nằm ở cả hai phần. */
  const motGia = (gia, z, ...noi) => { const y = mot(z), l0 = giaDong(kc, gia, z), l = l0.length ? l0 : giaTruoc(kc, z, ...noi), g = l.length === 1 && !l[0][1] ? l[0][0] : l.map(([p, phu, ngay]) => f0.format(p) + (phu ? ' ' + d(phu) : '') + (ngay ? ' (' + ngay + ')' : '')).join('; '); return { ...y, dau: [...y.dau, g] }; }, giaG = gia => ghiGia(kc, gia).trim();
  const K_ = ['Khu vực', ...(h ? [] : ban ? ['Kênh'] : ['Kênh', 'Sale'])], kenh_ = t => h ? [] : ban ? [t] : [t, saleCua(t)], sheets = [], tien_ = (v, ds) => ({ dau: [v, d('Doanh số'), d('triệu đồng'), ''], v: TR(ds), so: '#,##0.0' }), kg_ = (v, kg) => ({ dau: [v, d('Tổng'), 'kg', ''], v: kg, dam: 1 });
  if (h) {
    const r = hangNgay(k, h, c), t = !c && tachDs(k, h, r.ds), phan = VUNG.map((ten, v) => ({ ten, r: hangNgay(kc, h, c, v), ds: t && t[v] })).filter(x => x.r.hang.length || x.ds && k.tong(x.ds).some(Boolean));
    sheets.push(bang(k, 'Theo ngày', tua, [ky, luong, 'Không gồm hàng tặng.', truoc, GHI, chuaCo, !c && bot(giam.filter(x => x.ht === h)), giaG(giaTuan(kc, h, c))], [...K_, 'Mặt hàng', 'Đơn vị', 'Giá bán'], [...(phan.length > 1 ? [...(c ? [] : [tien_(CA_HAI, r.ds)]), kg_(CA_HAI, r.kg)] : []), ...phan.flatMap((x, _, __, gia = giaTuan(kc, h, c, VUNG.indexOf(x.ten))) => [...(x.ds ? [tien_(x.ten, x.ds)] : []), ...xepHang(kc, x.r.hang).map(z => motGia(gia, z, h, c, VUNG.indexOf(x.ten))).map(y => ({ ...y, dau: [x.ten, ...y.dau] })), kg_(x.ten, x.r.kg)])]));
  } else {
    const co = vung.map((x, v) => ({ ...x, v, ten: VUNG[v] })).filter(x => x.ds.length), hai = co.length > 1, tongK = (v, x, cong) => ({ dau: [v, d('Tổng'), ''].slice(0, K_.length), v: TR(x), so: '#,##0.0', dam: 1, cong }), vt = []; let hang = hai ? 5 : 4; // hàng của dòng tổng từng khu vực trong file
    const khu = co.flatMap(x => { const r = hang; vt.push([r, r]); hang += x.ds.length + 1; return [tongK(x.ten, x.tat, [[r + 1, r + x.ds.length]]), ...x.ds.map(y => ({ dau: [x.ten, ...kenh_(y.ten)], v: TR(y.v), so: '#,##0.0' }))]; });
    sheets.push(bang(k, 'Doanh số', tua, [ky, 'Đơn vị là triệu đồng.', 'Không gồm ký gửi.', truoc, GHI, bot(giam)], K_, [...(hai ? [tongK(CA_HAI, congNgay(k, co.map(x => x.tat)), vt)] : []), ...khu]),
      bang(k, 'Mặt hàng', tua, [ky, luong, 'Không gồm hàng tặng.', truoc, GHI, chuaCo, giaG({})], [...K_, 'Mặt hàng', 'Đơn vị', 'Giá bán'], co.flatMap(x => x.ds.flatMap(y => xepHang(kc, hangNgay(kc, y.ten, '', x.v).hang).map(z => motGia(giaTuan(kc, y.ten, '', x.v), z, y.ten, '', x.v)).map(z => ({ ...z, dau: [x.ten, ...kenh_(y.ten), ...z.dau] })))), true));
  }
  if (!c) { // từng cửa hàng: cửa hàng lấy nhiều đứng trước, các mặt hàng của một cửa hàng nằm liền nhau
    const ch = VUNG.map(() => ({})); kc.qua(cuaHangNgay, (o, i, j) => { const x = (ch[o.bac][o.ht] ||= {})[o.ten] ||= { kg: kc.trong(), m: {} }, z = x.m[o.mat + '|' + o.dvq] ||= { mat: o.mat, dv: o.dvq, kg: 0, v: kc.trong() }; x.kg[i][j] += o.kgq || 0; z.kg += o.kgq || 0; z.v[i][j] += o.slq || 0; });
    const dong = ch.flatMap((m, v) => (h ? [h] : vung[v].ds.map(x => x.ten)).flatMap(t => Object.entries(m[t] || {}).map(([ten, x]) => ({ ten, s: kc.tong(x.kg), m: x.m })).sort((x, y) => y.s[0] - x.s[0] || y.s[1] - x.s[1] || x.ten.localeCompare(y.ten, 'vi')).flatMap(x => xepHang(kc, Object.values(x.m).filter(z => kc.tong(z.v).some(y => Math.abs(y) > .001))).map(z => motGia(giaTuan(kc, t, x.ten, v), z, t, x.ten, v)).map(y => ({ ...y, chung: x.ten.startsWith(KHO_CHUNG), dau: [VUNG[v], ...kenh_(t), noi(x.ten), ...y.dau] })))));
    sheets.push(bang(kc, h === si ? 'Khách' : 'Cửa hàng', tua, [ky, luong, 'Không gồm hàng tặng.', truoc, GHI, dong.some(x => x.chung) && KHO, chuaCo, giaG(h ? giaTuan(kc, h) : {})], [...K_, h === si ? 'Khách' : kenh.includes(si) ? 'Cửa hàng, khách' : 'Cửa hàng', 'Mặt hàng', 'Đơn vị', 'Giá bán'], dong, true));
  }
  return { ten: tenFile(ten), sheets };
}
/* Trang Bán hàng, đúng kỳ đang xem (ngày, tuần, tháng) và đơn vị đang chọn. Không có giá vốn, lãi. */
function bangXuatBan() {
  const k = kyXem(S.ky, ngayXem()), d = s => NGU.ma === 'en' ? NGU.van(s) : s, tron = v => Math.round(v * 1e6) / 1e6, cu = !!k.gt, a = k.co[0], b = k.co.at(-1), TIEN = '#,##0', PT = '+0%;-0%;0%', nhomT = x => x.nhom === 'Khác' ? 'Hàng khác' : x.nhom;
  const nua = k.dodang[0], ghi = [d(tenKy(k.kieu, k.n) + '.'), d(`Số liệu ${a === b ? ngan(a) : ngan(a) + '–' + ngan(b)}.`), nua && d(k.co.includes(nua) ? `Sổ ${ngan(nua)} nạp lúc ${gioPhut(D.ngay.get(nua).luc)} nên là số tạm tính, chưa đem so với tuần trước.` : `Chưa gồm ${ngan(nua)} vì chưa hết ngày.`), cu && d('Kỳ trước là ' + k.soVoi + '.'), d('Không gồm ký gửi.')];
  const o = (v, so, x = {}) => ({ v, s: { ...(so ? { so } : {}), ...x } }), tua = d('Bán hàng') + ' ' + d(k.ten);
  /* cot: [tên, kiểu ('' chữ, 'sl', 'tien', 'pt'), rộng]; dong: mảng giá trị. Cột pt lấy [cột tử, cột mẫu, trừ 1]. cong: những cột có tổng ở hàng đầu. */
  const bang = (ten, them, cot, dong, cong = []) => {
    const D1 = 4 + (cong.length ? 1 : 0), Z = D1 + dong.length - 1, L = i => T.tenCot(i + 1), so = (kieu, v) => kieu === 'tien' ? TIEN : kieu === 'pt' ? '' : kieu === 'sl' && v % 1 ? '#,##0.0' : '#,##0';
    const chia = (c, r, v) => { const [x, y, tru] = c[3], p = v[y] > 0 ? Math.round(((v[x] || 0) / v[y] - tru) * 100) / 100 : ''; return { v: p, f: `IF(${L(y)}${r}>0,ROUND(${L(x)}${r}/${L(y)}${r}-${tru},2),"")`, s: { so: tru ? PT : '0%' } }; };
    const hang = (v, r, dam) => cot.map((c, i) => { const x = c[1] === 'pt' ? chia(c, r, v) : !c[1] ? o(v[i] ?? '') : dam && cong.includes(i) ? { v: v[i], f: `SUM(${L(i)}${D1}:${L(i)}${Z})`, s: { so: so(c[1], v[i]) } } : o(v[i] ? tron(v[i]) : null, so(c[1], v[i])); if (dam) x.s = { ...x.s, dam: 1, nen: XANH }; return x; });
    const tong = cot.map((c, i) => cong.includes(i) ? tron(dong.reduce((s, v) => s + (v[i] || 0), 0)) : i === 0 ? d('Tổng') : null);
    const bo = c => c[1] === 'pt' && cong.length && !(cong.includes(c[3][0]) && cong.includes(c[3][1]));
    return { ten: d(ten), dong: [[{ v: tua, s: { dam: 1, co: 14 } }], [{ v: [...ghi, ...them.map(d)].filter(Boolean).join(' '), s: { mau: XAM } }], cot.map(c => ({ v: d(c[0]), s: { dam: 1, xuong: 1, giua: c[1] ? 1 : 0, nen: XANH } })), ...(cong.length ? [hang(tong, 4, 1).map((x, i) => bo(cot[i]) ? o(null, '', { dam: 1, nen: XANH }) : x)] : []), ...dong.map((v, i) => hang(v, D1 + i))], dinh: [cong.length ? 4 : 3, 0], loc: null, cao: { 1: 21, 3: 32 }, rong: cot.map(c => c[2]) };
  };
  const luong = S.hdv === 'thung' ? 'Số lượng theo thùng, mặt hàng chưa rõ quy cách giữ đơn vị bán.' + NHO_KG() : 'Số lượng theo đơn vị bán.', q = (x, v) => { const h = heSo(x); return h ? v / h : v; };
  const mh = k.sl.filter(x => x.ban || x.tang || x.truoc || x.ds).sort((x, y) => y.ds - x.ds || y.ban - x.ban), khac = k.t.ds - mh.reduce((s, x) => s + x.ds, 0);
  const c1 = [['Nhóm hàng', '', 16], ['Mặt hàng', '', 36], ['Đơn vị', '', 9], ['Số lượng', 'sl', 11], ...(cu ? [['Kỳ trước', 'sl', 11], ['Tăng giảm', 'pt', 9, [3, 4, 1]]] : []), ['Doanh số', 'tien', 15], ['Hàng tặng', 'sl', 10]];
  const s1 = bang('Mặt hàng', [luong, 'Doanh số tính bằng đồng.'], c1, [...mh.map(x => [d(nhomT(x)), d(x.mat), d(donVi(x)), q(x, x.ban), ...(cu ? [q(x, x.truoc || 0), 0] : []), Math.round(x.ds), q(x, x.tang)]), ...(Math.abs(khac) >= 1 ? [[d('Hàng khác, chiết khấu'), '', '', 0, ...(cu ? [0, 0] : []), Math.round(khac), 0]] : [])], [c1.length - 2]);
  const kn = k.he.filter(x => x.ds || x.truoc || x.don || x.target).sort((x, y) => y.ds - x.ds || (y.truoc || 0) - (x.truoc || 0)), cot = kn.filter(x => mh.some(y => y.kenh[x.ten])).map(x => x.ten);
  const s2 = bang('Mặt hàng x kênh', [luong, 'Không gồm hàng tặng.'], [['Mặt hàng', '', 36], ['Đơn vị', '', 9], ['Tổng', 'sl', 11], ...cot.map(h => [h, 'sl', Math.min(15, Math.max(9, h.length + 2))])], mh.filter(x => x.ban).sort((x, y) => q(y, y.ban) - q(x, x.ban)).map(x => [d(x.mat), d(donVi(x)), q(x, x.ban), ...cot.map(h => q(x, x.kenh[h] || 0))]));
  s2.dong.slice(3).forEach((r, i) => { r[2].f = `SUM(${T.tenCot(4)}${i + 4}:${T.tenCot(3 + cot.length)}${i + 4})`; r[2].s = { ...r[2].s, dam: 1, nen: XANH }; }); s2.dinh = [3, 3];
  const c3 = [['Kênh', '', 20], ['Sale', '', 16], ['Doanh số', 'tien', 15], ...(cu ? [['Kỳ trước', 'tien', 15], ['Tăng giảm', 'pt', 9, [2, 3, 1]]] : [])], t = c3.length; c3.push(['Target', 'tien', 15], ['Đạt target', 'pt', 9, [2, t, 0]], ['Số đơn', 'sl', 9]);
  const s3 = bang('Theo kênh', ['Doanh số tính bằng đồng.', `Target tính cho ${k.co.length} ngày có sổ.`], c3, kn.map(x => [d(x.ten), saleCua(x.ten), Math.round(x.ds), ...(cu ? [Math.round(x.truoc || 0), 0] : []), Math.round(x.target || 0), 0, x.don]), c3.map((_, i) => i).filter(i => i > 1 && c3[i][1] !== 'pt'));
  { const r = s3.dong[3], C_ = i => T.tenCot(i + 1), v = i => `${C_(i)}5:${C_(i)}${s3.dong.length}`; if (k.t.target) r[t + 1] = { v: Math.round(k.t.tinhTarget / k.t.target * 100) / 100, f: `ROUND(SUMIF(${v(t)},">0",${v(2)})/${C_(t)}4,2)`, s: r[t + 1].s }; } // như trên app: chỉ tính doanh số của kênh có target
  const si = {}; for (const [ngays, j] of [[k.ngays, 0], [k.truoc || [], 1]]) for (const x of ngays) for (const [ten, ds, don] of x.si || []) { const y = si[ten] ||= [0, 0, 0]; y[j] += ds; if (!j) y[2] += don; }
  const c4 = [['Khách', '', 34], ['Doanh số', 'tien', 15], ...(cu ? [['Kỳ trước', 'tien', 15], ['Tăng giảm', 'pt', 9, [1, 2, 1]]] : []), ['Số đơn', 'sl', 9]], l4 = Object.entries(si).sort(([, x], [, y]) => y[0] - x[0] || y[1] - x[1]).map(([ten, x]) => [ten, Math.round(x[0]), ...(cu ? [Math.round(x[1]), 0] : []), x[2]]);
  const ten = `${d('Bán hàng')} ${a === b ? '' : (a.slice(0, 7) === b.slice(0, 7) ? +a.slice(8) : ngan(a)) + '-'}${ngan(b)}.xlsx`;
  return { ten, sheets: [s1, s2, s3, ...(l4.length ? [bang('Khách sỉ', ['Doanh số tính bằng đồng.'], c4, l4, c4.map((_, i) => i).filter(i => i && c4[i][1] !== 'pt'))] : [])] };
}
/* Trang Chi tiết sản phẩm, trong mỗi khu vực số lớn đứng trước như trên màn hình. Một sản phẩm: từng kênh rồi từng cửa hàng theo ngày. Mọi sản phẩm hoặc một nhóm hàng: bảng sản phẩm x kênh của cả tuần, từng sản phẩm theo ngày, rồi từng kênh theo ngày. */
function bangXuatSp() {
  const n = ngayXem(), sp = S.sp, nhom = sp ? '' : S.nhom, kc = khungTuan(n, d => d.ch), k = khungTuan(n), ds = sanPham(k, kc, m => sp ? m === sp : !nhom || nhomSp(m) === nhom), { d, noi, dv, bang, cheo, tenFile, chua, ky, luong, truoc, chuaCo, GHI, KHO } = khungXuat(n, k);
  const ten = sp ? d('Chi tiết sản phẩm') + ' ' + d(sp) : d(nhom || 'Tất cả sản phẩm'), tua = sp ? d(sp) : ten, ghi = [ky, luong, 'Không gồm hàng tặng và ký gửi.', truoc, GHI], sheets = [], hs = z => heSo(z) || 1, nay = v => kc.tong(v)[0];
  const phan = VUNG.map((ten, v) => ({ v, ten, l: xepHang(kc, ds.map(z => ({ ...z, v: congNgay(kc, Object.values(z.vung[v])) })).filter(z => coSo(kc, z.v))), hang: kenhSp(kc, ds, v) })).filter(x => x.hang.length), hai = phan.length > 1;
  if (sp) {
    const tat = hai ? tongSp(k, ds) : [], moc = {}; let hang = 4 + tat.length; // hàng kế tiếp trong file; moc là các dòng tổng khu vực theo đơn vị
    const khu = phan.flatMap(x => {
      const t = tongSp(kc, x.l), dau = hang + t.length, dong = [...t.map((y, i) => { // tổng theo đơn vị: cộng đúng những dòng cùng đơn vị ở dưới
        const cong = []; x.hang.forEach((z, j) => { const r = dau + j, u = cong.at(-1); if (donVi(z) !== y.dv) return; if (u && u[1] === r - 1) u[1] = r; else cong.push([r, r]); }); (moc[y.dv] ||= []).push([hang + i, hang + i]);
        return { dau: [x.ten, d('Tổng'), '', d(y.dv)], v: y.v, dam: 1, cong }; }), ...x.hang.map(z => ({ dau: [x.ten, d(z.h), saleCua(z.h), dv(z)], v: z.v, q: hs(z) }))]; hang += dong.length; return dong; });
    const ch = {}; kc.qua(cuaHangNgay, (o, i, j) => { if (o.mat !== sp) return; const z = ch[[o.bac, o.ht, o.ten, o.dvq].join('|')] ||= { b: o.bac, h: o.ht, ten: o.ten, mat: o.mat, dv: o.dvq, v: kc.trong() }; z.v[i][j] += o.slq || 0; });
    const bac = {}, so = z => kc.tong(z.v).map(x => x / hs(z)); for (const x of phan) x.hang.forEach((z, i) => { bac[x.v + z.h] ??= i; }); // cửa hàng của một kênh nằm liền nhau, kênh theo thứ tự ở trang Theo kênh
    const cua = Object.values(ch).filter(z => coSo(kc, z.v)).map(z => [z, so(z), bac[z.b + z.h] ?? 1e6]).sort(([x, a, i], [y, b, j]) => x.b - y.b || i - j || abc(x.h, y.h) || b[0] - a[0] || b[1] - a[1] || abc(noi(x.ten), noi(y.ten))).map(x => x[0]);
    sheets.push(bang(k, 'Theo kênh', tua, [...ghi, chuaCo], ['Khu vực', 'Kênh', 'Sale', 'Đơn vị'], [...tat.map(y => ({ dau: [CA_HAI, d('Tổng'), '', d(y.dv)], v: y.v, dam: 1, cong: chua.length ? null : moc[y.dv] })), ...khu]),
      bang(kc, 'Cửa hàng', tua, [...ghi, cua.some(z => z.ten.startsWith(KHO_CHUNG)) && KHO, chuaCo], ['Khu vực', 'Kênh', 'Sale', cua.some(z => z.h === C().macDinh) ? 'Cửa hàng, khách' : 'Cửa hàng', 'Đơn vị'], cua.map(z => ({ dau: [VUNG[z.b], d(z.h), saleCua(z.h), noi(z.ten), dv(z)], v: z.v, q: hs(z) })), true));
  } else {
    const kg = VUNG.map(() => ({})), kg_ = (ten, v) => ({ dau: [ten, d('Tổng'), 'kg'], v, dam: 1 }), ca = h => kg.reduce((s, x) => s + (x[h] || 0), 0);
    kc.qua(cuaHangNgay, (o, i, j) => { if (!j && (!nhom || nhomSp(o.mat) === nhom)) kg[o.bac][o.ht] = (kg[o.bac][o.ht] || 0) + (o.kgq || 0); });
    const cot = [...new Set(phan.flatMap(x => x.hang.filter(z => Math.abs(nay(z.v)) > .001).map(z => z.h)))].sort((x, y) => ca(y) - ca(x) || abc(x, y));
    sheets.push(cheo('Sản phẩm x kênh', tua, [...ghi.filter(x => x !== truoc), chuaCo], ['Khu vực', 'Sản phẩm', 'Đơn vị'], cot.map(h => [h, saleCua(h) && tenGoi(saleCua(h))]), phan.flatMap(x => [kg_(x.ten, cot.map(h => kg[x.v][h] || 0)), ...x.l.filter(z => Object.values(z.vung[x.v]).some(v => Math.abs(nay(v)) > .001)).map(z => ({ dau: [x.ten, d(z.mat), dv(z)], v: cot.map(h => z.vung[x.v][h] ? nay(z.vung[x.v][h]) / hs(z) : 0) }))])),
      bang(k, 'Theo ngày', tua, [...ghi, chuaCo], ['Khu vực', 'Sản phẩm', 'Đơn vị'], [...(hai ? [kg_(CA_HAI, congNgay(k, ds.map(z => z.kgv)))] : []), ...phan.flatMap(x => [kg_(x.ten, congNgay(kc, ds.map(z => z.kgVung[x.v]))), ...x.l.map(z => ({ dau: [x.ten, d(z.mat), dv(z)], v: z.v, q: hs(z) }))])]),
      bang(k, 'Theo kênh', tua, [...ghi, chuaCo], ['Khu vực', 'Sản phẩm', 'Kênh', 'Sale', 'Đơn vị'], phan.flatMap(x => x.l.flatMap(z => kenhSp(kc, [ds.find(y => y.mat === z.mat && y.dv === z.dv)], x.v).map(y => ({ dau: [x.ten, d(z.mat), d(y.h), saleCua(y.h), dv(y)], v: y.v, q: hs(y) })))), true));
  }
  return { ten: tenFile(ten), sheets };
}
let dangXuat = false;
async function xuat(lap) {
  if (dangXuat) return; dangXuat = true;
  try { const x = lap(); await taiFile(x.ten, await T.ghiXlsx(x.sheets), 'Đã xuất file Excel.', 'Chưa xuất được file Excel, thử lại sau ít phút.'); } finally { dangXuat = false; }
}
const HOP = {
  ct: chiTiet, lich: bangLich,
  chonkenh: a => ({ ten: 'Chọn kênh', than: `<div class="chonw"><label class="o"><span>Tìm kênh, cửa hàng, bạn sale</span><input id="timkenh" type="search" value="${esc(a.tim || '')}" autocomplete="off"></label><div id="dskenh">${dsKenh(a)}</div></div>` }),
  chonsp: a => ({ ten: 'Chọn sản phẩm', cuon: a.mo, than: `<div class="chonw"><label class="o"><span>Tìm sản phẩm, nhóm hàng, kênh</span><input id="timsp" type="search" value="${esc(a.tim || '')}" autocomplete="off"></label><div id="dssp">${dsSanPham(a)}</div></div>` }),
  viec: a => { const v = a.id ? D.viec.get(a.id) || {} : a.san || {}; return {
    ten: a.id ? 'Sửa việc' : 'Thêm việc', nut: 'Lưu việc', xoa: a.id && 'Xoá',
    than: o('ten', 'Việc cần làm', v.ten, { dai: 3, can: 1 }) + doi(o('han', 'Hạn', v.han || (a.id ? '' : homNay()), { kieu: 'date' }), o('muc', 'Mức', v.muc || 'thuong', { ds: MUC })) + doi(o('ai', 'Người làm', v.ai, { goi: SALE() }), o('ht', 'Kênh', v.ht, { goi: KENH() })) + o('ghiChu', 'Ghi chú', v.ghiChu, { dai: 2 }) + (v.nguon ? `<p class="mo nho">Nguồn: ${esc(v.nguon)}</p>` : ''),
    luu: f => { if (!f.ten.trim()) return 'Ghi việc cần làm trước khi lưu.'; ghi('viec', a.id || maMoi(), { ...v, ten: f.ten.trim(), han: f.han || null, muc: f.muc, ai: f.ai.trim(), ht: f.ht.trim(), ghiChu: f.ghiChu.trim(), xong: v.xong || null, tao: v.tao || homNay() }); tin('Đã lưu việc.'); },
    boXoa: () => { ghi('viec', a.id, null); tin('Đã xoá việc.', 'Hoàn tác', () => ghi('viec', a.id, v)); } }; },

  ton: () => { const ds = doc('ton').sort((a, b) => a.nhom.localeCompare(b.nhom, 'vi') || a.ten.localeCompare(b.ten, 'vi')), mau = ds.length ? [] : mauTon(); return {
    ten: 'Tồn kho', nut: ds.length || mau.length ? 'Lưu số tồn hôm nay' : null,
    than: (ds.length ? `<p class="mo">Sửa số nào đổi, rồi lưu. Cả bảng được ghi là số kiểm ngày ${ngan(homNay())}.</p><div>${ds.map(t => `<div class="nhanh"><button type="button" data-lam="hop" data-hop="tonsua" data-id="${esc(t.id)}" data-ve="ton"><b style="font-weight:600">${esc(t.ten)}</b><br><span class="mo nho">${t.kgDv ? '' : 'thiếu kg mỗi đơn vị, '}kiểm ${ngan(t.ngay)}</span></button><input id="t-${esc(t.id)}" name="t_${esc(t.id)}" value="${esc(oSo(t.sl))}" inputmode="decimal" aria-label="Tồn ${esc(t.ten)}"><span class="mo nho">${esc(t.dv)}</span></div>`).join('')}</div>`
      : `<p>Điền số tồn của hàng mau hỏng để app tính còn đủ bán mấy ngày. Mặt hàng nào không có thì bỏ trống.</p><div>${mau.map((t, i) => `<div class="nhanh chondv"><label for="t-m${i}"><b style="font-weight:600">${esc(t.ten)}</b></label><input id="t-m${i}" name="m_${i}" inputmode="decimal" autocomplete="off"><select name="d_${i}" id="d-m${i}" aria-label="Đơn vị của ${esc(t.ten)}">${t.ds.map(d => `<option>${esc(d)}</option>`).join('')}</select></div>`).join('')}</div>`) +
      `<div class="hanh" style="margin-top:2px"><button type="button" class="nut phu" data-lam="hop" data-hop="tonsua" data-ve="ton">${ic('cong')}Thêm mặt hàng</button><button type="button" class="nut phu" data-lam="nap">${ic('nap')}Nạp file tồn</button></div>`,
    luu: f => {
      if (!ds.length) { let n = 0; mau.forEach((t, i) => { const v = soGo(f['m_' + i]), dv = f['d_' + i]; if (v != null) { n++; ghi('ton', maMoi() + i, { ten: t.ten, nhom: t.nhom, sl: v, dv, kgDv: kgDv(t.ten, dv), ngay: homNay() }); } }); if (!n) return 'Điền ít nhất một số tồn.'; tin('Đã lưu tồn ' + n + ' mặt hàng.'); return; }
      for (const t of ds) { const v = giuSo(f['t_' + t.id], t.sl) ?? 0, { id, ...c } = t; if (v !== t.sl || t.ngay !== homNay()) ghi('ton', id, { ...c, sl: v, ngay: homNay() }); } tin('Đã lưu số tồn ngày ' + ngan(homNay()) + '.'); } }; },
  tonsua: a => { const t = a.id ? D.ton.get(a.id) || {} : {}; return {
    ten: a.id ? 'Sửa mặt hàng tồn' : 'Thêm mặt hàng tồn', nut: 'Lưu', xoa: a.id && 'Xoá',
    than: o('ten', 'Mặt hàng', t.ten, { goi: HANG(), can: 1, chu: 'Chọn đúng tên trong sổ Misa thì app tính được sức bán của riêng mặt hàng này.' }) + doi(o('sl', 'Số lượng tồn', oSo(t.sl), { so: 1, can: 1 }), o('dv', 'Đơn vị', t.dv || 'Thùng', { ds: DV })) + doi(o('kgDv', 'Kg mỗi đơn vị', t.kgDv ? String(t.kgDv).replace('.', ',') : '', { so: 1, vd: 'Ví dụ: 1,32' }), o('ngay', 'Ngày kiểm', t.ngay || homNay(), { kieu: 'date' })) + o('nhom', 'Nhóm hàng', t.nhom || '', { ds: [['', 'Tự nhận theo tên'], ...T.NHOM] }),
    luu: f => { const ten = f.ten.trim(), v = giuSo(f.sl, t.sl), nhom = f.nhom || T.nhomCua(ten); if (!ten || v == null) return 'Cần tên hàng và số lượng.'; if (nhom === 'Khác') return 'App chưa nhận ra nhóm hàng, chọn nhóm ở ô cuối.'; const kg = soGo(f.kgDv, 1) || kgDv(ten, f.dv); if (!kg) return 'Ghi kg mỗi ' + f.dv.toLowerCase() + ' để quy đổi được sức bán.'; ghi('ton', a.id || maMoi(), { ten, sl: v, dv: f.dv, kgDv: kg, nhom, ngay: f.ngay || homNay() }); tin('Đã lưu tồn ' + ten + '.'); },
    boXoa: () => { ghi('ton', a.id, null); tin('Đã xoá mặt hàng tồn.', 'Hoàn tác', () => ghi('ton', a.id, t)); } }; },
  tonxem: a => ({ ten: 'Tồn kho đọc từ file', nut: 'Lưu ' + a.ds.length + ' mặt hàng', than: `<p class="bao chuy">Kiểm tra vài dòng trước khi lưu, vì mỗi báo cáo tồn của Misa có cách đặt cột khác nhau. Lưu sẽ thay toàn bộ số tồn đang có.</p><div class="scroll"><table><thead><tr><th class="name">Mặt hàng</th><th>Tồn</th><th>ĐVT</th><th>Kg mỗi ĐVT</th></tr></thead><tbody>${a.ds.slice(0, 60).map(t => `<tr><td class="name">${esc(t.ten)}</td><td>${sl(t.sl)}</td><td>${esc(t.dv)}</td><td>${t.kgDv ? f3.format(t.kgDv) : 'chưa rõ'}</td></tr>`).join('')}</tbody></table></div>${a.am ? `<p class="mo nho">${a.am} dòng đang tồn âm trong file, app tính là 0. Thường do phiếu nhập chưa ghi sổ.</p>` : ''}${a.bo.length ? `<p class="mo nho">Bỏ qua ${a.bo.length} dòng không thuộc nhóm trái cây, nấm.</p>` : ''}`,
    luu: () => { for (const id of D.ton.keys()) ghi('ton', id, null); a.ds.forEach((t, i) => ghi('ton', 'm' + String(i).padStart(3, '0'), { ...t, ngay: homNay() })); tin('Đã lưu tồn ' + a.ds.length + ' mặt hàng.'); } }),

  dslo: () => { const ds = doc('lo').sort((a, b) => (a.tt === 've') - (b.tt === 've') || ((a.eta || '9') < (b.eta || '9') ? -1 : 1)); return { ten: 'Lô hàng', than: `<div class="hanh" style="margin:0"><button type="button" class="nut phu" data-lam="hop" data-hop="lo" data-ve="dslo">${ic('cong')}Thêm lô</button></div>${ds.length ? `<ul class="ds">${ds.map(l => `<li class="viec ${l.tt === 've' ? 'xong' : ''}"><button type="button" class="tick" data-lam="love" data-id="${esc(l.id)}" aria-pressed="${l.tt === 've'}" aria-label="Đánh dấu lô đã về">${ic('dau')}</button><button type="button" class="nd" data-lam="hop" data-hop="lo" data-id="${esc(l.id)}" data-ve="dslo"><b>${esc(l.ten)}</b><span class="meta"><span>${l.tt === 've' ? 'Đã về kho' : l.eta ? 'Dự kiến ' + ngan(l.eta) : 'Chưa có ngày về'}</span>${l.hang ? `<span>${esc(l.hang)}</span>` : '<span class="sat">chưa ghi loại hàng</span>'}</span></button></li>`).join('')}</ul>` : '<p class="mo">Chưa có lô nào.</p>'}` }; },
  lo: a => { const l = a.id ? D.lo.get(a.id) || {} : {}; return {
    ten: a.id ? 'Sửa lô hàng' : 'Thêm lô hàng', nut: 'Lưu lô', xoa: a.id && 'Xoá',
    than: o('ten', 'Tên lô', l.ten, { can: 1 }) + doi(o('eta', 'Ngày dự kiến về', l.eta, { kieu: 'date' }), o('nhom', 'Nhóm hàng', l.nhom || '', { ds: [['', 'Chưa rõ'], ...T.NHOM] })) + o('hang', 'Hàng và số lượng', l.hang, { vd: 'Ví dụ: dâu 330g, 600 thùng' }) + o('tt', 'Tình trạng', l.tt || 'cho', { ds: [['cho', 'Chưa về kho'], ['ve', 'Đã về kho']] }) + o('ghiChu', 'Ghi chú', l.ghiChu, { dai: 2 }) + (l.nguon ? `<p class="mo nho">Nguồn: ${esc(l.nguon)}</p>` : ''),
    luu: f => { if (!f.ten.trim()) return 'Ghi tên lô trước khi lưu.'; ghi('lo', a.id || maMoi(), { ...l, ten: f.ten.trim(), eta: f.eta || null, nhom: f.nhom, hang: f.hang.trim(), tt: f.tt, ghiChu: f.ghiChu.trim() }); tin('Đã lưu lô hàng.'); },
    boXoa: () => { ghi('lo', a.id, null); tin('Đã xoá lô hàng.', 'Hoàn tác', () => ghi('lo', a.id, l)); } }; },
  loi: () => ({ ten: 'Ghi lỗi chất lượng', nut: 'Lưu', than: o('hang', 'Hàng', '', { goi: [...T.NHOM, ...HANG()], can: 1 }) + o('moTa', 'Tình trạng', '', { dai: 2, can: 1 }) + doi(o('noi', 'Kênh hoặc nơi phát hiện', '', { goi: KENH() }), o('ngay', 'Ngày', homNay(), { kieu: 'date' })),
    luu: f => { if (!f.hang.trim() || !f.moTa.trim()) return 'Cần ghi hàng và tình trạng.'; ghi('loi', maMoi(), { hang: f.hang.trim(), moTa: f.moTa.trim(), noi: f.noi.trim(), ngay: f.ngay || homNay(), xong: null }); S.mo.cbchat = true; tin('Đã ghi lỗi chất lượng.'); } }),

  soan: a => { const n = ngayXem(), m = sangSau(n); let cho = a.cho || (m ? '#tong' : kyXem('ngay', n).co.length ? '#ngay' : SALE()[0] || '#ngay'); if (cho === '#tong' && !m) cho = '#ngay'; return { ten: 'Soạn nhanh', than: `<label class="o"><span>Gửi cho ai</span><select id="o-cho" data-doi="soan">${m ? `<option value="#tong" ${cho === '#tong' ? 'selected' : ''}>Báo cáo tổng thể sáng ${ngan(m)}</option>` : ''}<option value="#ngay" ${cho === '#ngay' ? 'selected' : ''}>Cả đội: báo cáo ngày ${ngan(n)}</option>${khoKQ().moi ? `<option value="#kho" ${cho === '#kho' ? 'selected' : ''}>Bảng tồn kho sáng ${ngan(khoXem())}</option>` : ''}${SALE().map(s => `<option ${s === cho ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label><label class="o"><span>Nội dung, sửa được trước khi chép</span><textarea id="o-van" name="van" rows="14">${esc(a.van ?? (cho === '#tong' ? vanTong(n, m) : cho === '#kho' ? vanKho(khoXem()) : cho === '#ngay' ? vanBaoCao(n) : vanSale(cho)))}</textarea></label>`, chan: `<button type="button" class="nut" data-lam="chep">${ic('chep')}Chép để dán vào Zalo</button>` }; },

  dulieu: () => { const he = C().he, g = cfg('giavon'), moi = moiNhat(); return { ten: 'Dữ liệu', than: `<button type="button" class="nut" data-lam="nap">${ic('nap')}Nạp file Excel</button><p class="mo nho">Một nút cho mọi file: sổ chi tiết bán hàng, tồn kho, giá vốn, cấu hình. App tự nhận loại file. Trên laptop có thể kéo file thả vào app.</p><ul class="muc_">
    ${mucLuc('so', 'Sổ bán hàng', moi ? `${D.ngay.size} ngày, mới nhất ${ngan(moi)}` : 'chưa có sổ nào')}${mucLuc('skho', 'Tồn ba kho', D.kho.size ? `${D.kho.size} ngày, mới nhất ${ngan([...D.kho.keys()].sort().pop())}` : 'chưa nạp file nào')}${mucLuc('ton', 'Tồn nhập tay', D.ton.size ? D.ton.size + ' mặt hàng' : 'chưa nhập')}${mucLuc('dslo', 'Lô hàng', doc('lo', l => l.tt !== 've').length + ' lô chưa về')}
    ${mucLuc('he', 'Phân công, chiết khấu, target', he.length ? he.length + ' kênh, ' + SALE().length + ' người' : 'chưa có, nạp file cấu hình')}${mucLuc('gia', 'Giá vốn', g ? Object.keys(g.gia).length + ' mã, cập nhật ' + ngan(g.luc.slice(0, 10)) + (g.cho?.length ? ', ' + g.cho.length + ' giá đã đổi' : '') : 'chưa có, nạp file giá vốn')}
    ${mucLuc('nguong', 'Ngưỡng cảnh báo', 'số ngày tồn, mức giảm, mức lãi')}${mucLuc('saoluu', 'Sao lưu', 'tải về hoặc khôi phục')}</ul>` }; },

  so: () => { const hn = homNay(), dau = T.luiNgay(T.dauTuan(hn), -35), ds = T.chuoiNgay(dau, T.luiNgay(T.dauTuan(hn), 6)), nhat = [...D.ngay.keys()].sort()[0]; return { ten: 'Sổ bán hàng', than: `<p class="mo">Chạm một ngày để xem hoặc xoá. Đỏ là ngày thiếu sổ, vàng là số tạm tính vì nạp ngay trong ngày.</p><div class="lsach">${THN.map(x => `<span>${x}</span>`).join('')}${ds.map(n => { const d = D.ngay.get(n), k = d ? d.tam ? 'tam' : 'co' : n < hn && nhat && n > nhat ? 'thieu' : ''; return d ? `<button type="button" class="${k}" data-lam="hop" data-hop="songay" data-id="${n}" data-ve="so">${ngan(n)}<small>${tien(d.tong)}</small></button>` : `<div class="${k}">${ngan(n)}${k ? '<small>thiếu</small>' : ''}</div>`; }).join('')}</div>`, chan: `<button type="button" class="nut" data-lam="nap">${ic('nap')}Nạp sổ Misa</button>` }; },
  songay: a => { const d = D.ngay.get(a.id); if (!d) return { ten: 'Sổ ngày', than: '<p>Ngày này đã xoá.</p>' }; return { ten: thu(a.id) + ' ' + ngan(a.id), xoa: 'Xoá ngày này', than: `<p class="bao">${f0.format(d.dong)} dòng, tổng ${f0.format(d.tong)} đ.<br>File ${esc(d.file || '')}, nạp lúc ${gio(d.luc)}.${d.tam ? '<br>Số tạm tính: nạp lại sau khi kế toán chốt ngày.' : ''}</p>`, chan: `<button type="button" class="nut" data-lam="xemngay" data-n="${a.id}">Xem số ngày này</button>`,
    boXoa: () => { ghi('ngay', a.id, null); tin('Đã xoá sổ ' + ngan(a.id) + '.', 'Hoàn tác', () => ghi('ngay', a.id, d)); } }; },

  skho: () => { const hn = homNay(), ds = T.chuoiNgay(T.luiNgay(T.dauTuan(hn), -35), T.luiNgay(T.dauTuan(hn), 6)); return { ten: 'Tồn ba kho', than: `<p class="mo">Mỗi ô là một lần kiểm kho buổi sáng. Vàng là ngày chưa có file kho ${esc(KH.GIAO)} nên chưa tính được hàng bán. Chạm một ngày để xem hoặc xoá.</p><div class="lsach">${THN.map(x => `<span>${x}</span>`).join('')}${ds.map(n => { const c = Object.keys(D.kho.get(n)?.k || {}); return c.length ? `<button type="button" class="${c.includes(KH.GIAO) ? 'co' : 'tam'}" data-lam="hop" data-hop="skngay" data-id="${n}" data-ve="skho">${ngan(n)}<small>${c.length}/3 kho</small></button>` : `<div>${ngan(n)}</div>`; }).join('')}</div>`, chan: `<button type="button" class="nut" data-lam="nap">${ic('nap')}Nạp file kho</button>` }; },
  skngay: a => { const d = D.kho.get(a.id); if (!d) return { ten: 'Kiểm kho', than: '<p>Ngày này đã xoá.</p>' }; return { ten: 'Kiểm kho ' + ngan(a.id), xoa: 'Xoá ngày này', than: KH.KHO.filter(k => d.k[k]).map(k => { const x = d.k[k]; return `<p class="bao"><b>Kho ${esc(k)}</b><br>${x.d.length} dòng, còn ${f0.format(KH.dongKho(k, x.d).reduce((t, r) => t + r.cuoi, 0))} thùng.<br>File ${esc(x.file || '')}, nạp lúc ${gio(x.luc)}.</p>`; }).join(''), chan: `<button type="button" class="nut" data-lam="xemkho" data-n="${a.id}">Xem bảng ngày này</button>`,
    boXoa: () => { ghi('kho', a.id, null); tin('Đã xoá số kho ' + ngan(a.id) + '.', 'Hoàn tác', () => ghi('kho', a.id, d)); } }; },

  he: () => { const t = homNay().slice(0, 7), s = thangSau(t), co = C().he.some(h => h.target?.[s]), tg = x => C().he.reduce((a, h) => a + (h.target?.[x] || 0), 0); return { ten: 'Phân công, chiết khấu, target', than: `<p class="bao">Target tuần cả đội: ${tenThang(t)} là ${tien(tg(t))}, ${tenThang(s)} ${co ? 'là ' + tien(tg(s)) : 'chưa có'}.</p>${co ? '' : `<button type="button" class="nut phu" data-lam="cheptarget">Chép target tháng ${+t.slice(5)} sang tháng ${+s.slice(5)}</button>`}${SALE().map(n => `<div><h3>${esc(n)}</h3><ul class="muc_">${C().he.filter(h => h.sale === n).map(h => `<li><button type="button" data-lam="hop" data-hop="hesua" data-id="${esc(h.ten)}" data-ve="he"><span><b>${esc(h.ten)}</b><span class="mo nho">${esc(h.kenh)}, chiết khấu ${pt(h.ck, 1)}, target ${h.target?.[t] ? tien(h.target[t]) : 'chưa giao'}</span></span>${ic('phai')}</button></li>`).join('')}</ul></div>`).join('')}` }; },
  hesua: a => { const h = C().he.find(x => x.ten === a.id) || {}, t = homNay().slice(0, 7), s = thangSau(t), so_ = x => h.target?.[x] ? f0.format(h.target[x]) : ''; return { ten: a.id, nut: 'Lưu', than: doi(o('sale', 'Sale phụ trách', h.sale, { goi: SALE() }), o('kenh', 'Loại kênh', h.kenh, { ds: ['Trực tiếp', 'Ký gửi', 'Khách sỉ'] })) + o('ck', 'Chiết khấu, %', f3.format((h.ck || 0) * 100), { so: 1, chu: 'Chỉ áp dụng cho sổ nạp từ bây giờ, số ngày cũ giữ nguyên.' }) + doi(o('t1', 'Target tuần, ' + tenThang(t), so_(t), { so: 1 }), o('t2', 'Target tuần, ' + tenThang(s), so_(s), { so: 1 })),
    luu: f => { const ck = soGo(f.ck, 1) || 0, target = { ...(h.target || {}) }; if (ck >= 100) return 'Chiết khấu phải nhỏ hơn 100%.'; for (const [k, v] of [[t, soGo(f.t1)], [s, soGo(f.t2)]]) if (v) target[k] = v; else delete target[k]; const c = cfg('hethong'); ghi('cfg', 'hethong', { ...c, ds: c.ds.map(x => x.ten === a.id ? { ...x, sale: f.sale.trim() || x.sale, kenh: f.kenh, ck: ck / 100, target } : x) }); tin('Đã lưu ' + a.id + '.'); } }; },

  gia: a => { const g = cfg('giavon'); if (!g) return { ten: 'Giá vốn', than: '<p>Chưa có giá vốn. Bấm nạp rồi chọn file Bảng giá vốn và lợi nhuận theo hệ thống.</p>', chan: `<button type="button" class="nut" data-lam="nap">${ic('nap')}Nạp file giá vốn</button>` }; return { ten: 'Giá vốn', than: `<p class="mo nho">Theo ${esc(g.nguon || 'file giá vốn')}. Đổi giá gốc của cả lô thì sửa trong file giá vốn rồi nạp lại, để mã hộp và mã thùng đổi cùng lúc.</p>${g.cho?.length ? `<div class="bao"><b>${g.cho.length} giá đã đổi trong app, chưa đưa vào file giá vốn</b><br>${g.cho.map(x => esc(x.ma) + ': ' + f0.format(x.cu) + ' thành ' + f0.format(x.moi) + ' (' + ngan(x.luc) + ')').join('<br>')}<div class="hanh" style="margin-top:8px"><button type="button" class="them" data-lam="chepgia">${ic('chep')}Chép danh sách</button><button type="button" class="them" data-lam="xoacho">Đã đưa vào file</button></div></div>` : ''}<label class="o"><span>Tìm mã</span><input id="timgia" type="search" value="${esc(a.tim || '')}" autocomplete="off"></label><ul class="muc_" id="dsgia">${dsGia(a.tim)}</ul>` }; },
  giasua: a => { const g = cfg('giavon'), cu = g.gia[a.id], moi = a.moi; return moi == null ? { ten: DH.T.tenMa(a.id), nut: 'So với giá đang dùng', than: `<p class="bao">Giá đang dùng: <b>${f0.format(cu)} đ</b></p>` + o('moi', 'Giá vốn mới, đồng', '', { so: 1, can: 1 }), giu: true,
      luu: f => { const v = soGo(f.moi); if (!v) return 'Nhập giá mới bằng số.'; if (Math.abs(v - cu) < .5) return 'Trùng giá đang dùng, không cần đổi gì.'; moHop('giasua', { id: a.id, moi: v }, S.hop.ve); } }
    : { ten: DH.T.tenMa(a.id), nut: 'Xác nhận đổi giá', than: `<table><tbody><tr><td>Giá cũ</td><td>${f0.format(cu)} đ</td></tr><tr><td>Giá mới</td><td><b>${f0.format(moi)} đ</b></td></tr><tr class="tong"><td>Chênh</td><td>${moi > cu ? '+' : '−'}${f0.format(Math.abs(moi - cu))} đ (${moi > cu ? '+' : '−'}${pt(Math.abs(moi / cu - 1), 1)})</td></tr></tbody></table><p class="mo">Giá mới tính cho tuần này. Những tuần đã chốt giữ nguyên.</p>`,
      luu: () => { const cho = (g.cho || []).filter(x => x.ma !== a.id), goc = (g.cho || []).find(x => x.ma === a.id)?.cu ?? cu; ghi('cfg', 'giavon', { ...g, gia: { ...g.gia, [a.id]: moi }, cho: [...cho, { ma: a.id, cu: goc, moi, luc: homNay() }], luc: new Date().toISOString() }); tin('Đã đổi giá ' + DH.T.tenMa(a.id) + '.'); } }; },

  nguong: () => { const g = NG(); return { ten: 'Ngưỡng cảnh báo', nut: 'Lưu ngưỡng', than: `<p class="mo">Số ngày đủ bán tối đa của hàng tồn, quá mức này app báo. Dâu, hồng, nấm 3 ngày là theo đề xuất trong dự án; các nhóm còn lại là mức tạm, sửa theo kinh nghiệm của bạn.</p><div class="doi">${T.NHOM.map(n => o('n_' + maKhoa(n), n + ', ngày', g.nhom[n] ?? '', { so: 1 })).join('')}</div><h3>Mức khác</h3>` + doi(o('giam', 'Giảm so tuần trước, %', g.giam, { so: 1 }), o('lai', 'Lãi mỏng dưới, %', g.lai, { so: 1 })) + doi(o('tang', 'Giá vốn hàng tặng 7 ngày, đồng', f0.format(g.tang), { so: 1 }), o('tonCu', 'Nhắc kiểm tồn sau, ngày', g.tonCu, { so: 1 })),
    luu: f => { const nhom = {}; for (const n of T.NHOM) { const v = soGo(f['n_' + maKhoa(n)]); if (v) nhom[n] = v; } ghi('cfg', 'nguong', { ...(cfg('nguong') || {}), nhom, giam: soGo(f.giam, 1) || 30, lai: soGo(f.lai, 1) || 10, tang: soGo(f.tang) || 5e6, tonCu: soGo(f.tonCu) || 2 }); tin('Đã lưu ngưỡng cảnh báo.'); } }; },
  saoluu: () => ({ ten: 'Sao lưu', than: `<p>Dữ liệu đang nằm ở ${K.loai === 'db' ? 'kho riêng của app trên tài khoản Claude của bạn' : 'bộ nhớ của máy này'}. Bản sao lưu là một file, gồm cấu hình, kế hoạch, tồn kho và ${D.ngay.size} ngày sổ gần nhất.</p><p class="mo">File có giá vốn và doanh số. Đừng gửi ra ngoài công ty.</p>`, chan: `<button type="button" class="nut" data-lam="taisao">Tải bản sao lưu</button><button type="button" class="nut phu" data-lam="nap">Khôi phục từ file</button>` }),

  nap: a => ({ ten: a.dang ? 'Đang nạp file' : a.kq.some(k => k.loi) ? a.giu?.length ? 'File có lỗi, chưa lưu' : 'Có file chưa nạp được' : a.cho?.length ? a.cho[0][0] === 'tonxem' ? 'Còn số tồn chờ bạn lưu' : 'Còn một file chờ bạn lưu' : 'Đã nạp xong', than: a.kq.map(k => `<div class="bao ${k.loi ? 'loi' : ''}"><b>${esc(k.ten)}</b><br>${k.loi ? esc(k.loi) + (k.ly?.length ? `<ul style="margin:6px 0 0;padding-left:20px">${k.ly.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') + (k.lam ? `<br>${esc(k.lam)}` : '') + (k.chu?.length ? '<br>' + k.chu.map(esc).join('<br>') : '') : k.chu.map(esc).join('<br>')}</div>`).join('') + (a.canh || []).map(x => `<p class="bao chuy">${esc(x)}</p>`).join(''), chan: a.dang ? '<p class="mo">Giữ app mở đến khi lưu xong.</p>' : `${a.cho?.length ? `<button type="button" class="nut" data-lam="napnot">${a.cho[0][0] === 'tonxem' ? 'Xem số tồn' : 'Xem thay đổi'}</button>` : `${coTong(a) ? '<button type="button" class="nut" data-lam="hop" data-hop="soan" data-cho="#tong">Báo cáo tổng thể</button>' : ''}${a.kho ? `<button type="button" class="nut ${coTong(a) ? 'phu' : ''}" data-lam="xemkho" data-n="${a.kho}">${coTong(a) ? 'Bảng tồn kho' : 'Xem bảng tồn kho'}</button>` : ''}${(!a.kho || a.so) && !coTong(a) ? `<button type="button" class="nut ${a.kho ? 'phu' : ''}" data-lam="donghop">Xem số</button>` : ''}`}${a.giu?.length ? '<button type="button" class="nut phu" data-lam="luuep">' + (a.chac ? 'Bấm lần nữa để lưu, kế hoạch sẽ tính theo số này' : 'Đã kiểm, vẫn lưu số này') + '</button>' : ''}${a.hoan?.length ? '<button type="button" class="nut xoa" data-lam="hoannap">Hoàn tác lần nạp này</button>' : ''}` }),
  xacnhan: a => ({ ten: a.ten, nut: a.doi.length || a.them ? 'Áp dụng thay đổi' : null, than: a.doi.length ? `<p>${a.dau}</p><div class="scroll"><table><thead><tr><th class="name">Mục</th><th>Đang dùng</th><th>Trong file</th></tr></thead><tbody>${a.doi.slice(0, 120).map(x => `<tr><td class="name">${esc(x[0])}</td><td>${esc(x[1])}</td><td style="white-space:normal"><b>${esc(x[2])}</b></td></tr>`).join('')}</tbody></table></div><p class="mo">${/giá vốn/i.test(a.ten) ? 'Giá mới tính cho tuần này. Những tuần đã chốt giữ nguyên.' : 'Áp dụng cho sổ nạp từ bây giờ. Số các ngày đã nạp giữ nguyên.'}</p>` : `<p>${a.them || 'File này trùng với dữ liệu đang dùng, không có gì phải đổi.'}</p>`, luu: () => { for (const [b, id, d] of a.ghi) ghi(b, id, d); tin('Đã áp dụng ' + (a.doi.length || '') + ' thay đổi.'); } })
};
const gio = l => { if (!l) return ''; const d = new Date(l); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' ngày ' + d.getDate() + '.' + (d.getMonth() + 1); };
const dsGia = (tim = '') => { const g = cfg('giavon'), q = khongDau((tim || '').trim()), ds = Object.keys(g.gia).filter(m => !q || khongDau(m + NGU.tim(T.tenMa(m))).includes(q)); return ds.map(m => `<li><button type="button" data-lam="hop" data-hop="giasua" data-id="${esc(m)}" data-ve="gia"><b>${esc(T.tenMa(m))}</b><span>${f0.format(g.gia[m])}</span></button></li>`).join('') || '<li class="mo" style="padding:12px 0">Không có mã nào khớp.</li>'; };

function veHop() {
  const h = HOP[S.hop.ten](S.hop.args || {}), cuon = $('.hthan', hopEl)?.scrollTop, cung = hopEl.open && hopEl.dataset.ten === S.hop.ten;
  hopEl.dataset.ten = S.hop.ten; document.body.append($('#tin'));
  hopEl.innerHTML = `<div class="hdau">${S.hop.ve ? `<button type="button" data-lam="vehop" aria-label="Quay lại" style="margin-left:-12px">${ic('trai')}</button>` : ''}<h2 id="hopten" tabindex="-1">${esc(h.ten)}</h2><button type="button" data-lam="donghop" aria-label="Đóng">${ic('dong')}</button></div><form class="hthan" id="bieu" novalidate>${h.than}<p class="bao loi" id="loibieu" role="alert" hidden></p></form>${h.nut || h.chan || h.xoa ? `<div class="hchan">${h.nut ? `<button class="nut" type="submit" form="bieu">${esc(h.nut)}</button>` : ''}${h.chan || ''}${h.xoa ? `<button type="button" class="nut xoa" data-lam="xoahop">${esc(h.xoa)}</button>` : ''}</div>` : ''}`;
  if (cung && cuon) $('.hthan', hopEl).scrollTop = cuon;
  if (!hopEl.open) hopEl.showModal(); datTin();
  if (!cung) { $('#hopten').focus({ preventScroll: true }); if (h.cuon) $$('.dsk > li', hopEl).find(x => x.dataset.sp === h.cuon)?.scrollIntoView({ block: 'start' }); }
}
/* Dữ liệu đổi khi một danh sách đang mở thì vẽ lại danh sách đó, trừ lúc đang gõ dở. */
const DSACH = ['ct', 'lich', 'chonkenh', 'chonsp', 'dulieu', 'ton', 'dslo', 'so', 'songay', 'skho', 'skngay', 'he', 'gia'];
DH.hopTheo = () => { if (S.hop && DSACH.includes(S.hop.ten) && !$$('input, select', hopEl).some(x => x === document.activeElement || x.id !== 'timgia' && (x.tagName === 'SELECT' ? x.selectedIndex > 0 : x.value !== x.defaultValue))) veHop(); };
function moHop(ten, args = {}, ve_ = null) { S.hop = { ten, args, ve: ve_ }; veHop(); }
function dongHop() { S.hop = null; if (hopEl.open) hopEl.close(); }
const veLai = () => { const v = S.hop?.ve; v ? moHop(v.ten, v.args || {}, v.ve || null) : dongHop(); };
hopEl.addEventListener('close', () => { if (hopEl.open) return; /* vừa đóng đã mở cửa sổ khác */ S.hop = null; datTin(); hopEl.innerHTML = ''; });
hopEl.addEventListener('click', e => { if (e.target === hopEl && S.hop?.ten !== 'nap') dongHop(); });
hopEl.addEventListener('submit', e => { e.preventDefault(); const h = HOP[S.hop.ten](S.hop.args || {}); if (!h.luu) return; const f = Object.fromEntries($$('#bieu [name]').map(x => [x.name, x.value])), sai = $$('#bieu [inputmode=decimal]').find(x => Number.isNaN(soGo(x.value))), loi = sai ? `Ô “${sai.labels[0]?.innerText.split('\n')[0] || sai.getAttribute('aria-label')}” cần là số, ví dụ 1.200 hoặc 12,5.` : h.luu(f); sai?.focus(); if (typeof loi === 'string') { const p = $('#loibieu'); p.textContent = loi; p.hidden = false; p.scrollIntoView({ block: 'nearest' }); } else if (!h.giu) veLai(); });

/* ---------- Soạn văn bản để dán vào Zalo ---------- */
const chuNho = s => s[0].toLowerCase() + s.slice(1);
function vanBaoCao(n) {
  const k = kyXem('ngay', n), d = D.ngay.get(n), t = k.t; if (!d) return 'Chưa có sổ ngày ' + ngan(n) + '.';
  const ban = k.sl.filter(x => x.ban > 0), ra = ['Báo cáo ngày ' + ngan(n) + ' (' + thuNho(n) + (d.dodang ? ', số tạm tính đến ' + gioPhut(d.luc) : d.tam ? ', số tạm tính' : '') + ')', '', '1. Số lượng bán ra'];
  for (const x of ban.slice(0, 8).sort((a, b) => b.ban - a.ban)) ra.push('- ' + x.mat + ': ' + sl(x.ban) + ' ' + x.dv.toLowerCase() + ' (' + kenhTop2(x) + ')' + (x.tang ? ', tặng ' + sl(x.tang) : ''));
  ra.push('', '2. Tăng, giảm rõ so với ' + k.soVoi);
  if (!k.gt) ra.push(chuaSoVi(k));
  else { const ds = k.sl.filter(x => x.truoc > 0 && x.ds + x.truoc > 0).map(x => ({ x, p: x.ban / x.truoc - 1, kg: Math.abs(x.kg - x.kgTruoc) })).filter(y => Math.abs(y.p) >= NG().giam / 100 && y.kg >= 20).sort((a, b) => b.kg - a.kg).slice(0, 6); if (!ds.length) ra.push('Không có mặt hàng nào lệch quá ' + NG().giam + '%.'); for (const { x, p } of ds) { const h = Object.keys({ ...x.kenh, ...x.kenhTruoc }).filter(q => !C().kyGui(q)).map(q => [q, (x.kenh[q] || 0) - (x.kenhTruoc[q] || 0)]).sort((a, b) => p > 0 ? b[1] - a[1] : a[1] - b[1])[0]; ra.push('- ' + x.mat + (p > 0 ? ' tăng ' : ' giảm ') + pt(Math.abs(p)) + ' (' + sl(x.truoc) + ' thành ' + sl(x.ban) + ' ' + x.dv.toLowerCase() + '), nhiều nhất ở ' + h[0]); } }
  const cb = canh(), ng = cb.filter(x => x.khoa.startsWith('ngung-')).slice(0, 5), ly = cb.filter(x => x.loai === 'lai' && x.muc !== 'xanh').slice(0, 5);
  ra.push('', '3. Kênh ngừng đặt'); ra.push(...(ng.length ? ng.map(x => '- ' + x.ten + '. ' + x.ct) : ['Chưa thấy kênh nào ngừng đặt bất thường.']));
  ra.push('', '4. Lưu ý'); ra.push(...(ly.length ? ly.map(x => '- ' + x.ten + '. ' + x.ct) : ['Không có hàng bán dưới giá vốn hay tặng nhiều.']));
  const mai = T.luiNgay(homNay(), 1), vi = viecMo().filter(v => v.han && v.han <= mai), gy = T.goiY(cb, [...D.viec.values()], Math.max(0, 3 - vi.length));
  ra.push('', '5. Việc cần làm tiếp'); const v5 = [...vi.map(v => (v.ai ? v.ai + ': ' : '') + v.ten), ...gy.map(x => (x.sale ? x.sale + ': ' : '') + x.viec)].slice(0, 3); ra.push(...(v5.length ? v5.map(x => '- ' + x) : ['Không có việc gấp.']));
  ra.push('', 'Tham khảo: ' + (t.target ? 'đạt ' + pt(t.tinhTarget / t.target) + ' target ngày, ' : '') + 'doanh số ' + tien(t.ds) + (t.netVon > 0 ? ', lãi gộp ước tính ' + pt((t.netVon - t.von) / t.netVon) + (t.netVon / t.net < .8 ? ' (trên ' + pt(t.netVon / t.net) + ' doanh số có giá vốn)' : '') : '') + '.');
  return ra.join('\n');
}
const kenhTop2 = x => Object.entries(x.kenh).filter(([h, v]) => v > 0 && !C().kyGui(h)).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([h, v]) => h + ' ' + sl(v)).join(', ');
function vanSale(s) {
  const hn = homNay(), kenh = C().he.filter(h => h.sale === s).map(h => h.ten), vi = viecMo().filter(v => v.ai && khongDau(s).includes(khongDau(v.ai)) || v.ht && kenh.includes(v.ht) && !v.ai), da = new Set(vi.map(v => v.khoa)), cb = canh().filter(x => x.sale === s && x.muc !== 'xanh' && !da.has(x.khoa)).slice(0, 5), ra = ['Gửi ' + s + ', việc cần xem ngày ' + ngan(hn) + ':', ''];
  let i = 0; for (const v of vi.slice(0, 6)) ra.push(++i + '. ' + v.ten + (v.han ? ' (hạn ' + ngan(v.han) + ')' : '')); for (const x of cb) ra.push(++i + '. ' + x.viec + '. ' + x.ct);
  if (!i) ra.push('Hôm nay chưa có việc nào cần xử lý riêng.');
  const n = moiNhat(); if (n) { const k = kyXem('tuan', n), g = k.g.filter(o => !o.tang && kenh.includes(o.ht) && T.laHang(o.mat)), m = T.soLuong(g, null, C()).slice(0, 4).sort((a, b) => b.ban - a.ban); if (m.length) ra.push('', 'Hàng bán nhiều nhất tuần này ở các kênh của ' + s + ': ' + m.map(x => x.mat + ' ' + sl(x.ban) + ' ' + x.dv.toLowerCase()).join(', ') + '.'); }
  if (i) ra.push('', 'Có gì vướng thì báo lại sớm để cùng xử lý.');
  return ra.join('\n');
}

/* Bản gộp buổi sáng: sổ Misa của ngày n đặt cạnh lần kiểm ba kho liền sau, m. Chỉ có khi đã nạp cả hai và hai bên cùng ngày bán (được cách một Chủ nhật). */
const laCN = d => new Date(d + 'T12:00:00').getDay() === 0;
const sangSau = n => D.ngay.has(n) && khoKQ().ngay.find(x => { const q = khoKQ().theo.get(x); return x > n && q.tinhBan && (n >= q.tu && n <= q.den || T.chuoiNgay(T.luiNgay(n, 1), q.den).every(laCN)); }) || null;
const coTong = a => { const m = sangSau(ngayXem()); return !!m && (!!a.so || a.kho === m); };
function vanTong(n, m) {
  const d = D.ngay.get(n), x = khoKQ().theo.get(m), g = KH.nhomKho(x), nn = nhipNhom() || {}, w = v => sl(v).replace(/^-/, '−'), p = vanBaoCao(n).split('\n\n');
  const ton = ['Tồn ba kho, kiểm sáng ' + ngan(m), 'Ngày ' + banNgay(x) + ' xuất ' + w(g.tongTat.ban) + ' thùng, còn ' + sl(g.tongTat.tong) + ' thùng.', ...g.tat.map(y => '- ' + (y.nhom === 'Khác' ? 'Trái cây khác' : y.nhom) + ': xuất ' + w(y.ban) + ', còn ' + sl(y.tong) + ' thùng' + (nn[y.nhom] > 0 ? ', đủ bán ' + sl(y.kgTon / nn[y.nhom]) + ' ngày' : ''))];
  for (const [k, c] of Object.entries(x.cu)) ton.push('Ngày này không có số của kho ' + k + ', app dùng số sáng ' + ngan(c) + '.'); if (x.thieu.length) ton.push('Chưa có số của kho ' + x.thieu.join(', ') + '.');
  const h = hanKho(m).filter(y => y.con <= 7 && y.du > 20).slice(0, 5), lo = ['Lô cần đẩy trước', ...(h.length ? h.map(y => '- ' + y.nhom + ': ' + sl(y.thung) + ' thùng, ' + (y.con ? 'hạn tồn ' + ngan(y.han) + ', dư khoảng ' + sl(Math.max(1, Math.round(y.du / y.kg * y.thung))) + ' thùng' : 'đã quá hạn tồn ' + ngan(y.han))) : ['Không có lô nào sắp tới hạn tồn.'])];
  const kgk = kyGuiKho(m), kgui = (kgk?.ds || []).filter(r => Math.abs(r.sl) >= 1), lech = kgui.length ? '\n- Số lệch ' + banNgay(kgk) + ', kho xuất trừ số bán: ' + kgui.map(r => r.nhom + ' ' + w(r.sl) + ' kg').join(', ') : '';
  const muc = ['Bán ra ngày ' + ngan(n) + ' theo sổ Misa' + (d.dodang ? ', số tạm tính đến ' + gioPhut(d.luc) : d.tam ? ', số tạm tính' : '') + p[1].replace(/^[^\n]*/, ''), p[2], ton.join('\n'), lo.join('\n'), p[3], p[4] + lech, p[5]];
  return ['Báo cáo tổng thể sáng ' + ngan(m) + ' (' + thuNho(m) + ')', ...muc.map((s, i) => i + 1 + '. ' + s.replace(/^\d+\. /, '')), ...p.slice(6)].join('\n\n');
}

const khoXem = () => { const q = khoKQ(); return q.theo.has(S.kho) ? S.kho : q.moi; };
function vanKho(n) {
  const x = khoKQ().theo.get(n); if (!x) return 'Chưa có số tồn kho.';
  const g = KH.nhomKho(x), t = g.tongTat, w = v => sl(v).replace(/^-/, '−'), noi = y => KH.KHO.filter(k => y.ton[k]).map(k => k + ' ' + sl(y.ton[k])).join(', ') || 'hết hàng', ra = ['Tồn kho sáng ' + ngan(n) + ' (' + thuNho(n) + ')', (x.tinhBan ? 'Ngày ' + banNgay(x) + ' xuất ' + w(t.ban) + ' thùng, còn ' : 'Còn ') + sl(t.tong) + ' thùng.'];
  for (const y of g.tat) { ra.push('', (y.nhom === 'Khác' ? 'Trái cây khác' : y.nhom) + ': ' + (x.tinhBan ? 'xuất ' + w(y.ban) + ', ' : '') + 'còn ' + sl(y.tong) + ' thùng'); for (const z of y.ds) ra.push('- ' + tenGon(z, 'Nho ') + ': ' + (x.tinhBan ? 'xuất ' + w(z.ban) + ', ' : '') + 'còn ' + sl(z.tong) + ' (' + noi(z) + ')'); }
  const h = hanKho(n).filter(y => y.con <= 7 && y.du > 20); if (h.length) { ra.push('', 'Lô cần đẩy trước:'); for (const y of h.slice(0, 5)) ra.push('- ' + y.nhom + ': ' + sl(y.thung) + ' thùng, ' + (y.con ? '' : 'đã quá ') + 'hạn tồn ' + ngan(y.han)); }
  return ra.join('\n');
}

/* ---------- Nạp file ---------- */
async function napFile(files) {
  files = [...files]; if (!files.length) return;
  const a = { dang: true, kq: [], canh: [], hoan: [], giu: [] }; moHop('nap', a); const cho = [], tonDong = [], khoDoc = []; let xem = null;
  for (const f of files) {
    const k = { ten: f.name, chu: ['Đang đọc…'] }; a.kq.push(k); veHop(); await new Promise(r => setTimeout(r, 30));
    try {
      if (/\.json$/i.test(f.name)) { cho.push(docSao(await f.text(), f.name)); k.chu = ['Bản sao lưu, chờ bạn xác nhận.']; continue; }
      const sh = await T.docXlsx(await f.arrayBuffer()), ten = sh.map(s => T.sach(s.ten));
      if (DH.BG.laNhap(sh)) { cho.push(DH.BG.docNhap(sh, f.name)); k.chu = ['File nhập giá vốn, chờ bạn xác nhận.']; continue; }
      if (ten.includes('Quy cách bán')) { cho.push(soGia(T.docGiaVon(sh), f.name)); k.chu = ['File giá vốn, chờ bạn xác nhận.']; continue; }
      if (ten.includes('Mã khách') && ten.includes('Quy đổi giá vốn')) { cho.push(soCauHinh(T.docCauHinh(sh), f.name)); k.chu = ['File cấu hình, chờ bạn xác nhận.']; continue; }
      if (!sh.some(s => s.dong.slice(0, 15).some(r => r.some(x => T.sach(x) === 'Ngày hạch toán')))) {
        const kho = KH.docKho(sh, f.name, homNay()); if (kho.length) { if (K.loai === 'db' && !cfg('kho')) throw new Error('Chưa đọc được tên các kho trong cấu hình. Đóng app, mở lại rồi nạp lại file này.'); for (const p of kho) khoDoc.push(Object.assign(p, { file: f.name, muc: k })); k.chu = ['File kho ' + kho.map(p => p.kho).join(', ') + ', chờ lưu.']; continue; }
        let t; try { t = T.docTon(sh); } catch { throw new Error('Không nhận ra file này. App đọc được sổ chi tiết bán hàng Misa, file tồn của ba kho, báo cáo tồn kho, file giá vốn và file cấu hình.'); }
        const n = T.gopTon(t, () => 1).ds.length; if (!n) throw new Error('File tồn kho không có mặt hàng trái cây hay nấm nào còn tồn.');
        tonDong.push(...t); k.chu = ['File tồn kho, ' + n + ' mặt hàng, chờ bạn xem rồi lưu.']; continue;
      }
      if (!C().he.length) throw new Error('Chưa có cấu hình phân công, nạp file "Cau hinh nhan vien sale HH.xlsx" trước.');
      const s = T.docSo(sh), ng = T.gopNgay(s, C()); k.chu = [];
      if (ng.some(d => d.ngay > T.luiNgay(homNay(), 1))) throw new Error('Sổ có ngày ' + ngan(ng[ng.length - 1].ngay) + ' ở tương lai. Kiểm tra lại khoảng ngày khi xuất.');
      /* Xét sổ trước khi lưu: thiếu dòng tổng, hoặc ít hơn hẳn bản đang có, thì giữ lại và nói lý do. */
      const ly = s.khop ? [] : ['File không có dòng Tổng cộng của Misa, có thể tải về chưa hết.'];
      for (const d of ng) { const b = D.ngay.get(d.ngay); if (b && !b.dodang && b.dong >= 20 && d.dong < b.dong * .7) ly.push('Ngày ' + ngan(d.ngay) + ' chỉ có ' + f0.format(d.dong) + ' dòng, bản app đang có là ' + f0.format(b.dong) + ' dòng. Có thể lúc xuất chưa chọn hết khách hoặc hàng.'); }
      const luu = async () => { let xem = null;
      for (const [i, d] of ng.entries()) {
        let cu = D.ngay.get(d.ngay) || null; if (!cu && K.loai === 'db') try { const x = await K.db.doc('ngay/' + d.ngay).get(); if (x.exists) cu = x.data(); } catch { }
        const moi = { ...d, khop: s.khop, file: f.name, luc: new Date().toISOString(), tam: d.ngay >= homNay(), dodang: d.ngay >= homNay() && new Date().getHours() < 17 };
        k.chu = [`Đang lưu ${i + 1}/${ng.length} ngày…`]; veHop();
        if (!await ghi('ngay', d.ngay, moi)) throw new Error('Mới lưu được ' + i + '/' + ng.length + ' ngày vì mất kết nối. Nạp lại file này khi có mạng, app không cộng trùng.');
        a.hoan.push(['ngay', d.ngay, cu]); d.cu = cu;
      }
      xem = ng[ng.length - 1].ngay;
      const thay = ng.filter(d => d.cu), dl = thay.reduce((x, d) => x + d.dong - d.cu.dong, 0), dt = thay.reduce((x, d) => x + d.tong - d.cu.tong, 0);
      k.chu = [(ng.length === 1 ? thu(xem) + ' ' + ngan(xem) : ng.length + ' ngày, ' + ngan(ng[0].ngay) + '–' + ngan(xem)) + ': ' + f0.format(s.dong.length) + ' dòng, ' + tien(s.tong) + '.', s.khop ? 'Tổng các dòng khớp dòng Tổng cộng của Misa.' : 'File không có dòng Tổng cộng nên chưa đối chiếu được tổng.'];
      if (thay.length) k.chu.push('Đã thay bản cũ của ' + (thay.length === 1 ? 'ngày ' + ngan(thay[0].ngay) : thay.length + ' ngày') + ': ' + (dl || Math.abs(dt) >= 1 ? (dl ? (dl > 0 ? 'thêm ' : 'bớt ') + Math.abs(dl) + ' dòng, ' : 'số dòng không đổi, ') + 'doanh số ' + (dt >= 0 ? 'tăng ' : 'giảm ') + tien(Math.abs(dt)) + '.' : 'số không đổi.'));
      for (const v of T.votKenh(ng, [...D.ngay.values()], C())) a.canh.push(v.ten + ' ngày ' + ngan(v.ngay) + ' có ' + tien(v.ds) + ', cao bất thường so với các ngày trước. Kiểm tra xem có lẫn hóa đơn ký gửi cuối kỳ không.');
      const la = [...new Set(ng.flatMap(d => d.T))].filter(h => !C().theo[h]); if (la.length) a.canh.push('Kênh chưa có trong phân công: ' + la.join(', ') + '. Thêm vào file cấu hình rồi nạp lại.');
      return xem; };
      if (ly.length) { Object.assign(k, { loi: 'Chưa lưu sổ này, app giữ nguyên số cũ.', ly, lam: 'Xuất lại sổ từ Misa, tích Chọn tất cả ở cả hàng và khách, rồi nạp lại.', chu: [] }); a.giu.push({ k, luu }); continue; }
      xem = await luu();
    } catch (e) { k.loi = e.message || 'Không đọc được file.'; k.chu = []; }
  }
  if (khoDoc.length) await luuKho(khoDoc, a);
  if (xem) S.ngay = xem; a.so = !!xem;
  if (tonDong.length) cho.unshift(['tonxem', T.gopTon(tonDong, kgDv)]); // tính sau cùng để có kg mỗi đơn vị từ sổ vừa nạp
  a.dang = false; a.cho = cho; if (S.hop?.ten !== 'nap') { if (cho.length) tin('Còn một file chờ bạn lưu.', 'Mở', () => moHop(...cho[0])); return; }
  if (cho.length && a.kq.length === 1) moHop(...cho[0]); else veHop();
}
/* Ba file kho nạp cùng lúc thì gộp lại, mỗi ngày chỉ ghi một lần. */
async function luuKho(phan, a) {
  const muc = new Set(phan.map(p => p.muc)), ngayDoc = [...new Set(phan.flatMap(p => Object.keys(p.ngay)))], cu = new Map(D.kho); let i = 0;
  try {
    if (K.loai === 'db' && (!K.da.has('kho') || D.kho.size >= 45)) for (const n of ngayDoc) if (!cu.has(n)) { let x; try { x = await K.db.doc('kho/' + n).get(); } catch { throw new Error('Chưa đọc được số kho đã lưu vì mất kết nối. Nạp lại file này khi có mạng.'); } if (x.exists) cu.set(n, x.data()); }
    /* Xét từng file trước khi lưu. File có lỗi thì giữ lại, không ghi gì, các file khác vẫn lưu. */
    for (const p of [...phan].filter(p => !p.ep)) {
      const x = KH.xetKho(p, cu, homNay()), k = p.muc; if (!x.nang.length && !x.khongMoi) { a.canh.push(...x.nhe); continue; }
      phan = phan.filter(y => y !== p); k.chu = k.loi ? k.chu : []; k.ly = [...(k.ly || []), ...(x.nang.length ? x.nang : [x.khongMoi]).map(y => 'Kho ' + p.kho + ': ' + y)];
      if (x.nang.length) { k.loi = 'Chưa lưu số kho này, app giữ nguyên số cũ.'; k.lam = 'Mở file kiểm tra những chỗ trên, hoặc hỏi lại kho, rồi nạp lại.'; a.giu.push({ k, kho: p }); } else { k.loi ||= 'File này không có số mới.'; k.lam ||= 'Kiểm tra có chọn nhầm file cũ không, hoặc kho chưa điền số hôm nay.'; }
    }
    if (!phan.length) { muc.clear(); doi_(); return; }
    const m = KH.ghepKho(cu, phan, new Date().toISOString());
    for (const d of m) {
      for (const k of muc) k.chu = [`Đang lưu ${i + 1}/${m.length} ngày…`]; veHop();
      if (!await ghi('kho', d.ngay, d)) throw new Error('Mới lưu được ' + i + '/' + m.length + ' ngày vì mất kết nối. Nạp lại file này khi có mạng, app không cộng trùng.');
      a.hoan.push(['kho', d.ngay, cu.get(d.ngay) || null]); D.kho.set(d.ngay, d); i++;
    }
    for (const k of muc) if (phan.some(p => p.muc === k)) k.chu = phan.filter(p => p.muc === k).flatMap(p => KH.keKho(p, homNay()));
    a.kho = phan.map(p => p.moi).sort().pop(); const co = D.kho.get(a.kho)?.k || {}, thieu = KH.KHO.filter(k => !co[k]); if (thieu.length) a.canh.push('Sáng ' + ngan(a.kho) + ' chưa có số của kho ' + thieu.join(', ') + '.');
    S.kho = null;
  } catch (e) { for (const k of muc) { k.loi = e.message; k.chu = []; } }
  doi_();
}
/* File giá vốn mới: giữ những gì chỉ có trong app (mã nhập tay, chi phí đóng gói, số gói mỗi thùng, dấu đã kiểm của loại không đổi giá). */
function soGia(g, ten) {
  const c = cfg('giavon') || { gia: {} }, cu = cfg('gianhap') || { sp: {}, ma: {} }, doi_ = [], w = x => x == null ? 'chưa có' : f0.format(x), n = { sp: { ...g.nhap.sp }, ma: { ...g.nhap.ma }, nguon: ten, luc: new Date().toISOString() };
  for (const m in cu.ma) { if (!n.ma[m]) { if (!n.sp[cu.ma[m].sp] && !cu.sp[cu.ma[m].sp]?.tay) continue; n.ma[m] = cu.ma[m]; n.sp[cu.ma[m].sp] ||= cu.sp[cu.ma[m].sp]; } else if (!n.ma[m].goi && cu.ma[m].goi) n.ma[m] = { ...n.ma[m], goi: cu.ma[m].goi }; }
  for (const t in n.sp) { const a = n.sp[t], b = cu.sp[t]; if (b && a !== b) n.sp[t] = { ...a, ...(b.het && a.thung == null ? { het: b.het } : {}), ...(a.goiT !== undefined && b.goiT ? { goiT: b.goiT } : {}), dung: a.thung != null && b.thung != null && Math.abs(a.thung - b.thung) < 1 ? b.dung || null : null }; }
  const moi = DH.BG.apGia({ ...c, gia: { ...g.gia }, thung: g.thung, dong: {} }, n, Object.keys(n.ma));
  for (const m in moi.gia) if (!(m in c.gia) || Math.abs(c.gia[m] - moi.gia[m]) >= .5) doi_.push([T.tenMa(m), w(c.gia[m]), w(moi.gia[m])]);
  for (const m in c.gia) if (!(m in moi.gia)) doi_.push([T.tenMa(m), w(c.gia[m]), 'không còn']);
  return ['xacnhan', { ten: 'File giá vốn', dau: `${doi_.length} mã khác với giá đang dùng.`, doi: doi_, ghi: [['cfg', 'giavon', { ...moi, nguon: ten, cho: [] }], ['cfg', 'gianhap', n]] }];
}
function soCauHinh(h, ten) {
  const c = Object.fromEntries((cfg('hethong')?.ds || []).map(x => [x.ten, x])), doi_ = [], t = x => x ? tien(x) : 'chưa có';
  for (const x of h.he) { const y = c[x.ten]; if (!y) { doi_.push([x.ten, 'chưa có', x.sale + ', ' + pt(x.ck, 1)]); continue; } if (x.sale !== y.sale) doi_.push([x.ten + ', sale', y.sale, x.sale]); if (x.kenh !== y.kenh) doi_.push([x.ten + ', loại kênh', y.kenh, x.kenh]); if (Math.abs(x.ck - y.ck) > 1e-6) doi_.push([x.ten + ', chiết khấu', pt(y.ck, 1), pt(x.ck, 1)]); for (const k in { ...x.target, ...y.target }) if ((x.target[k] || 0) !== (y.target?.[k] || 0)) doi_.push([x.ten + ', target ' + tenThang(k), t(y.target?.[k]), t(x.target[k])]); }
  for (const k in c) if (!h.he.some(x => x.ten === k)) doi_.push([k, c[k].sale, 'không còn']);
  const kh = (a, b) => { const s = new Set(a.map(x => x.join('|'))); return b.filter(x => !s.has(x.join('|'))).length; }, m = kh(cfg('makhach')?.ds || [], h.ma) + kh(h.ma, cfg('makhach')?.ds || []), q = kh(cfg('quydoi')?.ds || [], h.quydoi) + kh(h.quydoi, cfg('quydoi')?.ds || []);
  if (m) doi_.push(['Mã khách', (cfg('makhach')?.ds || []).length + ' dòng', h.ma.length + ' dòng, ' + m + ' khác']); if (q) doi_.push(['Quy đổi giá vốn', (cfg('quydoi')?.ds || []).length + ' dòng', h.quydoi.length + ' dòng, ' + q + ' khác']);
  return ['xacnhan', { ten: 'File cấu hình', dau: `${doi_.length} mục khác với cấu hình đang dùng.`, doi: doi_, ghi: [['cfg', 'hethong', { ds: h.he, nguon: ten }], ['cfg', 'makhach', { ds: h.ma }], ['cfg', 'quydoi', { ds: h.quydoi }]] }];
}
function docSao(s, ten) {
  const j = JSON.parse(s); if (j.app !== 'dieu-hanh-ban-hang') throw new Error('Đây không phải bản sao lưu của app này.');
  const g = []; let n = 0; for (const b in j.bo) if (D[b]) for (const id in j.bo[b]) { g.push([b, id, j.bo[b][id]]); n++; }
  return ['xacnhan', { ten: 'Khôi phục bản sao lưu', doi: [], them: `Bản lưu lúc ${gio(j.luc)} có ${n} mục. Áp dụng sẽ ghi đè các mục cùng tên đang có, mục khác giữ nguyên.`, ghi: g }];
}
async function taiSao() {
  const bo = {}; for (const b in D) bo[b] = Object.fromEntries(D[b]);
  await taiFile('Sao luu dieu hanh ' + ngan(homNay()) + '.json', JSON.stringify({ app: 'dieu-hanh-ban-hang', luc: new Date().toISOString(), bo }), 'Đã tải bản sao lưu.', 'Chưa tải được bản sao lưu, thử lại sau ít phút.');
}
async function taiFile(filename, data, xong, hong) {
  if (!window.claude?.use) { const u = URL.createObjectURL(new Blob([data])), l = Object.assign(document.createElement('a'), { href: u, download: filename }); l.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); return; }
  const o = 'Ở đây chưa tải file được. Mở app trên trình duyệt laptop rồi thử lại.', t = await window.claude.use('downloads'); if (!t) return tin(o);
  try { await t.save({ filename, data }); tin(xong); } catch (e) { if (e?.code !== 'declined') tin(/^(host_unavailable|unavailable|extension_not_enabled)$/.test(e?.code) ? o : hong); }
}

/* ---------- Bấm gì làm nấy ---------- */
/* Sang chỗ khác trong hai trang chi tiết. Vào sâu hơn, hoặc từ trang khác sang, thì nhớ chỗ đang đứng để mũi tên đưa về. Đổi ngang trong danh sách chọn thì mũi tên vẫn về bảng chung cũ. */
const khoaDong = r => (r.dataset.ct || r.dataset.lam) + '|' + r.dataset.k, dongGiong = k => $$('#trang tr').filter(r => khoaDong(r) === k);
function denCho(tab, s, e) {
  const tu = S.tab, sau = sauCho(tu), khac = tu !== tab, cu = S.lui[tab] || [], ct = S.hop?.ten === 'ct', r = e.closest('#trang tr');
  const cho = { tab: tu, s: layCho(tu), y: scrollY, neo: r && { k: khoaDong(r), i: dongGiong(khoaDong(r)).indexOf(r), t: r.getBoundingClientRect().top }, hop: ct ? { ...JSON.parse(JSON.stringify(S.hop)), y: $('.hthan', hopEl).scrollTop } : null, khac: khac ? { s: layCho(tab), lui: cu.filter(x => x.tab === tab) } : null };
  Object.assign(S, s); const den = sauCho(tab);
  S.lui[tab] = !den ? [] : khac ? [cho] : [...cu.filter(x => x.tab !== tab || sauCho(tab, x.s) < den), ...(sau < den ? [cho] : [])];
  dongHop(); if (khac) { location.hash = '#' + tab; return; } ve(); scrollTo(0, 0);
}
function quayVe() {
  const x = noiLui(), phim = document.activeElement?.matches?.(':focus-visible'); if (!x) return; S.lui[S.tab] = x.khac ? x.khac.lui : (S.lui[S.tab] || []).slice(0, -1); Object.assign(S, x.khac?.s, x.s);
  if (S.tab !== x.tab) { S.tab = x.tab; location.hash = '#' + x.tab; } ve();
  const r = x.neo && dongGiong(x.neo.k)[x.neo.i]; if (r) scrollBy(0, r.getBoundingClientRect().top - x.neo.t); else scrollTo(0, x.y);
  if (phim) r?.focus({ preventScroll: true });
  if (x.hop) { moHop(x.hop.ten, x.hop.args, x.hop.ve); $('.hthan', hopEl).scrollTop = x.hop.y; }
}
const xemNgay = n => { S.ngay = n; S.mo = Object.fromEntries(Object.entries(S.mo).filter(([k]) => !k.startsWith('mh'))); ve(); };
const LAM = {
  nap: () => $('#chonfile').click(),
  napnot: () => { const a = S.hop.args, x = a.cho.shift(); moHop(...x, a.cho.length ? { ten: 'nap', args: a } : null); },
  hop: e => { if (!$('#tin button')) $('#tin').innerHTML = ''; const d = e.dataset, ve_ = d.ve && S.hop ? { ten: S.hop.ten, args: S.hop.args, ve: S.hop.ve } : null; moHop(d.hop, d.id ? { id: d.id } : d.cho ? { cho: d.cho } : {}, ve_); },
  donghop: dongHop, vehop: veLai, xuatban: () => xuat(bangXuatBan), xuatkenh: () => xuat(bangXuat), xuatsp: () => xuat(bangXuatSp),
  xoahop: () => { const h = HOP[S.hop.ten](S.hop.args || {}); veLai(); h.boXoa(); },
  lui: e => xemNgay(cuoiKy(e.dataset.v, T.luiNgay(dauKy(e.dataset.v, ngayTab()), -1))), toi: e => { const x = T.luiNgay(hetKy(e.dataset.v, ngayTab()), 1); if (x <= homNay()) xemNgay(cuoiKy(e.dataset.v, x)); },
  lich: () => moHop('lich', { t: ngayTab().slice(0, 7) }), ctdoi: e => { S.hop.args.n = e.dataset.n; veHop(); }, ctdu: () => { S.hop.args.du = 1; veHop(); }, lichdoi: e => { S.hop.args.t = e.dataset.n; veHop(); },
  chonky: e => { const { v, n } = e.dataset; if (S.tab === 'ban-hang') S.ky = v; dongHop(); xemNgay(v === 'ngay' ? n : cuoiKy(v, n)); }, ngay: e => xemNgay(e.dataset.n),
  nhacmo: e => denCho('kenh', { kenh: e.dataset.k, cua: e.dataset.c || '' }, e), toinhac: () => $('#nhacsale')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }),
  xemkenh: e => denCho('kenh', { kenh: e.dataset.k, cua: '' }, e),
  chonk: e => { const { k = '', c = '', s = '' } = e.dataset; denCho('kenh', { kenh: k, cua: c, ban: s }, e); },
  quayve: quayVe,
  chonkenh: () => { moHop('chonkenh', { mo: S.kenh }); if (S.kenh) $$('#dskenh [data-kenh]').find(x => x.dataset.kenh === S.kenh)?.scrollIntoView({ block: 'start' }); },
  xoch: e => { const a = S.hop.args, k = e.dataset.k; a.mo = a.mo === k ? '' : k; $('#dskenh').innerHTML = dsKenh(a); $$('#dskenh [data-lam=xoch]').find(x => x.dataset.k === k)?.focus({ preventScroll: true }); },
  xemsp: e => denCho('san-pham', { sp: e.dataset.k }, e),
  laysp: e => { const { k = '', s = '' } = e.dataset; denCho('san-pham', { sp: k, nhom: s }, e); },
  chonsp: () => moHop('chonsp', { mo: S.sp }),
  xosp: e => { const a = S.hop.args, k = e.dataset.k; a.mo = a.mo === k ? '' : k; $('#dssp').innerHTML = dsSanPham(a); $$('#dssp [data-lam=xosp]').find(x => x.dataset.k === k)?.focus({ preventScroll: true }); },
  spkenh: e => { const { h, m, u, v } = e.dataset; moHop('ct', { l: 'ch', h, m, u, v: +v }, { ten: 'chonsp', args: { ...S.hop.args, mo: m } }); },
  mocua: e => { for (const c of cuaKenh(DH.khungCua(), S.kenh).flat()) S.mo[maCua(S.kenh, c.v, c.ten)] = !!e.dataset.v; ve(); },
  xemngay: e => { dongHop(); location.hash = '#hom-nay'; xemNgay(e.dataset.n); },
  xemtuan: () => { S.ky = 'tuan'; },
  khongay: e => { S.kho = e.dataset.n === khoKQ().moi ? null : e.dataset.n; ve(); }, xemkho: e => { dongHop(); S.kho = e.dataset.n === khoKQ().moi ? null : e.dataset.n; location.hash = '#kho'; ve(); },
  chon: e => { const t = hopEl.contains(e); S[e.dataset.k] = e.dataset.v; ve(); if (t) veHop(); }, mo: e => { S.mo[e.dataset.k] = !S.mo[e.dataset.k]; ve(); },
  xong: e => { const id = e.dataset.id, v = D.viec.get(id); if (!v) return; const m = { ...v, xong: v.xong ? null : new Date().toISOString() }; m.xong && (m.xong = homNay() + m.xong.slice(10)); ghi('viec', id, m); tin(m.xong ? 'Đã xong: ' + v.ten : 'Đã mở lại việc.', 'Hoàn tác', () => ghi('viec', id, v)); },
  themviec: e => { const x = canh().find(c => c.khoa === e.dataset.k); if (!x) return; const id = maMoi(), han = T.luiNgay(homNay(), x.muc === 'do' ? 1 : 3); ghi('viec', id, { ten: x.viec, han, muc: x.muc === 'do' ? 'gap' : 'quantrong', ai: x.sale || '', ht: x.ht || '', ghiChu: x.ten + '. ' + x.ct, khoa: x.khoa, nguon: 'cảnh báo ngày ' + ngan(homNay()), xong: null, tao: homNay() }); tin('Đã đưa vào danh sách việc, hạn ' + ngan(han) + '.', 'Sửa', () => moHop('viec', { id })); },
  an: e => { const k = maKhoa(e.dataset.k), cu = D.tat.get(k) || null; ghi('tat', k, { den: T.luiNgay(homNay(), 6), khoa: e.dataset.k }); tin('Đã ẩn cảnh báo này 7 ngày.', 'Hoàn tác', () => ghi('tat', k, cu)); },
  hienlai: () => { for (const [k, v] of [...D.tat]) if (v.den >= homNay()) ghi('tat', k, null); },
  loixong: e => { const id = e.dataset.id, l = D.loi.get(id); ghi('loi', id, { ...l, xong: homNay() }); tin('Đã đánh dấu xử lý xong.', 'Hoàn tác', () => ghi('loi', id, l)); },
  love: e => { const id = e.dataset.id, l = D.lo.get(id); if (!l) return; const ve_ = l.tt !== 've'; ghi('lo', id, { ...l, tt: ve_ ? 've' : 'cho', ngayVe: ve_ ? homNay() : null }); tin(ve_ ? 'Đã đánh dấu lô ' + l.ten + ' về kho. Nhớ cập nhật tồn.' : 'Đã chuyển lô về trạng thái chờ.', 'Hoàn tác', () => ghi('lo', id, l)); },
  buoc: e => { const n = homNay(), d = D.nhip.get(n) || { ngay: n, xong: {} }, x = { ...d.xong }; x[e.dataset.id] ? delete x[e.dataset.id] : x[e.dataset.id] = new Date().toISOString(); ghi('nhip', n, { ngay: n, xong: x }); },
  chep: async () => { const o_ = $('#o-van'), cho = $('#o-cho').value; try { await navigator.clipboard.writeText(o_.value); } catch { o_.focus(); o_.select(); return tin('Máy chưa cho chép tự động. Nội dung đã được bôi đen, bấm Sao chép của máy.'); } tin(cho === '#kho' ? 'Đã chép bảng tồn kho.' : cho ? 'Đã chép tin cho ' + cho + '.' : 'Đã chép báo cáo ngày.'); if (cho && cho !== '#kho') { const n = homNay(), d = D.nhip.get(n) || { ngay: n, xong: {} }; if (!d.xong.giao) ghi('nhip', n, { ngay: n, xong: { ...d.xong, giao: new Date().toISOString() } }); } },
  cheptarget: () => { const c = cfg('hethong'), t = homNay().slice(0, 7), s = thangSau(t); ghi('cfg', 'hethong', { ...c, ds: c.ds.map(h => h.target?.[t] ? { ...h, target: { ...h.target, [s]: h.target[t] } } : h) }); tin('Đã chép target sang ' + tenThang(s) + ', sửa từng kênh nếu cần.', 'Hoàn tác', () => ghi('cfg', 'hethong', c)); },
  chepgia: async () => { const g = cfg('giavon'); try { await navigator.clipboard.writeText(g.cho.map(x => x.ma + ': ' + f0.format(x.cu) + ' -> ' + f0.format(x.moi) + ' (' + ngan(x.luc) + ')').join('\n')); tin('Đã chép danh sách giá.'); } catch { tin('Máy chưa cho chép tự động.'); } },
  xoacho: () => { const g = cfg('giavon'); ghi('cfg', 'giavon', { ...g, cho: [] }); tin('Đã xoá danh sách chờ.', 'Hoàn tác', () => ghi('cfg', 'giavon', g)); },
  taisao: taiSao,
  luuep: async () => {
    const a = S.hop.args, g = a.giu; if (!g.length) return; if (!a.chac) { a.chac = 1; return veHop(); } a.giu = []; a.dang = true; veHop();
    for (const x of g) { Object.assign(x.k, { loi: null, ly: null, lam: null, chu: ['Đang lưu…'] }); if (x.luu) try { S.ngay = await x.luu() || S.ngay; a.so = true; } catch (e) { x.k.loi = e.message; x.k.chu = []; } }
    const kho = g.filter(x => x.kho).map(x => Object.assign(x.kho, { ep: 1 })); if (kho.length) await luuKho(kho, a); a.dang = false; if (S.hop?.ten === 'nap') veHop();
  },
  hoannap: () => { const h = S.hop.args.hoan; dongHop(); for (const [b, n, cu] of h) ghi(b, n, cu); S.ngay = S.kho = null; tin('Đã trả lại số trước lần nạp này.'); }
};
document.addEventListener('click', e => { const b = e.target.closest?.('[data-lam]'); if (b && !b.disabled) LAM[b.dataset.lam]?.(b); });
/* Bấm vào con số trong bảng: ghép phần của dòng với phần của ô rồi mở bảng chi tiết. */
const moCt = e => { const t = e.target.closest?.('[data-ct]'); if (!t || e.target.closest('button, a, input') || hopEl.contains(t)) return; const tr = t.closest('tr[data-ct]'); e.preventDefault(); moHop('ct', { ...(tr ? JSON.parse(tr.dataset.ct) : {}), ...JSON.parse(t.dataset.ct) }); };
document.addEventListener('click', moCt); document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.matches?.('tr[data-ct]')) moCt(e); else if (e.target.matches?.('tr[data-lam]')) e.target.click(); });
document.addEventListener('change', e => { const t = e.target; if (t.id === 'chonfile') { const f = [...t.files]; t.value = ''; napFile(f); } if (t.dataset.chon) { S[t.dataset.chon] = t.value; ve(); } if (t.dataset.doi === 'soan') moHop('soan', { cho: t.value }, S.hop.ve); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'tim') { S.tim = t.value; $('#dsh').innerHTML = veDsHang(kyXem(S.ky, ngayXem())); } if (t.id === 'timbg') { S.timbg = t.value; $('#dsbg').innerHTML = DH.BG.bangSp(); } if (t.id === 'timgv') { S.timgv = t.value; $('#dsgv').innerHTML = DH.BG.dsGv(); $('#gvcon').hidden = !!t.value.trim(); } if (t.id === 'timkho') { S.timkho = t.value; $('#dsgiao').innerHTML = bangGiao(khoXem()); } if (t.id === 'timgia') { S.hop.args.tim = t.value; $('#dsgia').innerHTML = dsGia(t.value); } if (t.id === 'timkenh') { S.hop.args = { tim: t.value }; $('#dskenh').innerHTML = dsKenh(S.hop.args); $('.hthan', hopEl).scrollTop = 0; } if (t.id === 'timsp') { S.hop.args = { tim: t.value }; $('#dssp').innerHTML = dsSanPham(S.hop.args); $('.hthan', hopEl).scrollTop = 0; } });
document.addEventListener('toggle', e => { const d = e.target, id = d.dataset?.mo; if (!id) return; if (d.open) S.mo[id] = true; else if (d.classList.contains('cuah')) S.mo[id] = false; else delete S.mo[id]; if (d.open && d.classList.contains('cuah') && !$(':scope > .cuac', d)) d.insertAdjacentHTML('beforeend', hangCua(d.dataset.h, +d.dataset.v, d.dataset.c)); if (d.open && d.classList.contains('mh') && !$(':scope > div', d)) { const k = kyXem(S.ky, ngayXem()), x = k.sl.find(y => 'mh' + maKhoa(y.k) === id); if (x) d.insertAdjacentHTML('beforeend', chiTietHang(x, k)); } }, true);
document.addEventListener('focusout', e => { if (e.target.id === 'tim') xinVe(); });
let keo = 0;
addEventListener('dragenter', e => { if (e.dataTransfer?.types?.includes('Files')) { keo++; document.body.classList.add('keo'); } }); addEventListener('dragleave', () => { if (--keo <= 0) { keo = 0; document.body.classList.remove('keo'); } });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); keo = 0; document.body.classList.remove('keo'); if (e.dataTransfer?.files?.length) napFile(e.dataTransfer.files); });
addEventListener('hashchange', doiTrang);
/* App để mở qua đêm thì vẽ lại theo ngày mới. */
let ngayMo = homNay();
const sangNgay = () => { if (!document.hidden && ngayMo !== homNay()) { ngayMo = homNay(); S.ngay = null; xinVe(); } };
document.addEventListener('visibilitychange', sangNgay); setInterval(sangNgay, 60000);

/* ---------- Khởi động, giữ nguyên chỗ đang xem khi app cập nhật bản mới ---------- */
const truong = () => S.hop ? Object.fromEntries($$('#bieu [name], #o-cho').map(x => [x.id, x.value])) : null;
window.claude?.hot?.snapshot?.(() => ({ s: { ngay: S.ngay, ky: S.ky, xep: S.xep, kieu: S.kieu, tuan: S.tuan, tdo: S.tdo, kho: S.kho, kdo: S.kdo, hdv: S.hdv, xemk: S.xemk, xkho: S.xkho, timkho: S.timkho, nkho: S.nkho, kenh: S.kenh, cua: S.cua, ban: S.ban, sp: S.sp, nhom: S.nhom, bgk: S.bgk, bgx: S.bgx, timbg: S.timbg, timgv: S.timgv, lui: S.lui, tim: S.tim, mo: S.mo }, ngu: NGU.ma, hop: S.hop && S.hop.ten !== 'nap' ? S.hop : null, truong: truong() }));
Object.assign(HOP, DH.BG.HOP, DH.NS.HOP, DH.DK.HOP); Object.assign(LAM, DH.BG.LAM, DH.NS.LAM, DH.DK.LAM); Object.assign(DH, { moHop, o, doiO: doi, soGo, xuat });
function batDau(d) {
  Object.assign(S, d?.s || {}); if (d?.ngu) NGU.doi(d.ngu); S.tab = location.hash.slice(1) || 'hom-nay'; doiTrang();
  moKho().then(() => { if (d?.hop && HOP[d.hop.ten]) { const cho = setInterval(() => { if (!D.cfg.size && K.loai === 'db') return; clearInterval(cho); try { S.hop = d.hop; veHop(); for (const id in d.truong || {}) { const e = document.getElementById(id); if (e) { e.value = d.truong[id]; if (id === 'o-van') NGU.giu(e); } } } catch { dongHop(); } }, 150); setTimeout(() => clearInterval(cho), 8000); } });
}
window.claude?.hot?.ready ? window.claude.hot.ready(batDau) : batDau(window.claude?.hot?.data ?? {});
Object.assign(DH, { moHop, dongHop, napFile, vanBaoCao, vanSale, vanKho, vanTong, sangSau });
}
