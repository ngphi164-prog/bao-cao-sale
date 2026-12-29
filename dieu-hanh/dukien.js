/* Trang Dự kiến: ba bảng, cùng bốn tuần, thứ Hai đến Chủ nhật, đơn vị là thùng.
     1. Dự kiến nhập: bạn gõ số thùng từng loại vào ngày hàng về.
     2. Căn cứ theo số lượng bán tuần trước: từng kênh lấy đúng thứ đó của tuần gần nhất đủ sổ. Ký gửi không có số từng ngày nên bạn gõ số mỗi ngày cho Chủ nhật–thứ Năm và cho thứ Sáu–thứ Bảy.
     3. Số bạn đặt cho từng kênh: ô trống dùng số của bảng 2.
   Tồn cuối ngày = tồn sáng của file kho mới nhất + hàng nhập − số bán, chạy từ ngày của file. Hàng nhập trước ngày đó coi như đã nằm trong file. Ngày đã qua và đã có sổ thì dùng số bán thật.
   Phần gõ tay nằm ở cfg/dukien: { batDau, nhap: { ngày: { sản phẩm: { loại: thùng } } }, gui: { sản phẩm: { sale: { 0: CN–T5, 1: T6–T7 } } }, ban: { ngày: { sản phẩm: { kênh: thùng } } },
     loai: { sản phẩm: [{ ten, kg }] }, kenhThem: { sản phẩm: [kênh] }, them: [{ ten, nhom, the, kg, ton, moi, luc }] }. */
{
'use strict';
const { T, S, D, C, cfg, ghi, tin, tinh, esc, ic, sl, ngan, homNay, khoKQ, gopMot, quyThung, khongKho, maKhoa, abc, soTuan, duTuan, khoangTuan, saleCua, tenGoi, THN } = DH;
const TUAN = 4, TANG = '#tang', GUI = '#gui:', p = t => `<span>${t}</span>`, ngayC = n => THN[T.thuCua(n)] + ' ' + ngan(n), tong = a => a.reduce((x, y) => x + y, 0);
const sth = v => sl(v >= 20 ? Math.round(v) : Math.round(v * 10) / 10), so = v => { const x = DH.soGo(v); return x == null || Number.isNaN(x) ? null : x; }, o_ = v => v == null ? '' : String(v).replace('.', ',');
/* Sản phẩm chủ lực. the: thẻ chứa nó; dâu có hai loại hộp, thùng khác nhau nên tính tồn riêng nhưng nằm chung một thẻ. */
const g_ = t => /(\d{3})\s*g/i.exec(t)?.[1], DAU = 'Dâu tây';
const GOC = [{ ten: 'Dâu 250g', nhom: DAU, the: DAU, kg: 2 }, { ten: 'Dâu 330g', nhom: DAU, the: DAU, kg: 1.32 }, { ten: 'Hồng giòn', nhom: 'Hồng giòn', kg: 10 }, { ten: 'Lê', nhom: 'Lê', kg: 15 }, { ten: 'Nho mẫu đơn', nhom: 'Nho mẫu đơn', kg: 0 }, { ten: 'Việt quất', nhom: 'Việt quất', kg: 1.5 }];

/* ---------- Phần gõ tay. nhap là bản đang gõ, giữ tới khi kho dữ liệu trả về đúng bản đó ---------- */
let nhap = null;
const kh = () => { const c = cfg('dukien') || {}; if (nhap && JSON.stringify(nhap) === JSON.stringify(c)) nhap = null; return nhap || c; };
const sua = f => { const k = structuredClone(kh()); f(k); nhap = k; }, luu = () => { if (!nhap) return; const cu = T.luiNgay(homNay(), -120); for (const g of ['nhap', 'ban']) for (const n in nhap[g] || {}) if (n < cu) delete nhap[g][n]; ghi('cfg', 'dukien', nhap); };
const datO = (duong, v) => sua(k => { const c = duong.at(-1); let x = k; for (const y of duong.slice(0, -1)) x = x[y] ||= {}; if (v == null) delete x[c]; else x[c] = v; });
const lay = duong => duong.reduce((x, y) => x?.[y], kh());

/* ---------- Bốn tuần đang lập ---------- */
const nay = () => T.dauTuan(homNay()), batDau = () => { const b = kh().batDau; return b && T.luiNgay(b, 7 * TUAN) > nay() ? b : nay(); };
const cacTuan = () => Array.from({ length: TUAN }, (_, i) => T.luiNgay(batDau(), 7 * i)), viTri = () => { const w = cacTuan(), i = S.dktuan ?? w.indexOf(nay()); return i >= 0 && i < TUAN ? i : 0; }, tuanXem = () => T.chuoiNgay(cacTuan()[viTri()], T.luiNgay(cacTuan()[viTri()], 6));
/* Tuần mẫu: tuần gần nhất trước tuần này đã đủ sổ bảy ngày; chưa có tuần nào đủ thì tuần liền trước. */
const tuanMau = () => tinh('dkm', () => { for (let i = 1; i < 9; i++) { const x = T.luiNgay(nay(), -7 * i); if (duTuan(x)) return x; } return T.luiNgay(nay(), -7); });
const coThat = n => n < homNay() && D.ngay.has(n) && !D.ngay.get(n).dodang;

/* ---------- Số có sẵn ---------- */
const fileMoi = () => { const q = khoKQ(), n = [...q.theo.keys()].filter(x => q.theo.get(x).tinhBan).sort().pop(); return n ? q.theo.get(n) : null; };
const sanPham = () => tinh('dksp', () => {
  const f = fileMoi(), k = cfg('dukien') || {}, them = (k.them || []).map(x => ({ ...x, them: 1 })), ho = new Set([...GOC, ...them].filter(x => x.nhom === DAU && x.ten !== 'Dâu 330g').map(x => g_(x.ten)).filter(Boolean));
  const laDau = s => t => s.ten === 'Dâu 330g' ? !ho.has(g_(t)) : !!g_(s.ten) && g_(t) === g_(s.ten);
  return [...GOC, ...them].map(s => {
    const la = s.nhom === DAU ? laDau(s) : () => true, r = { ...s, the: s.the || s.ten, ngay: f?.ngay || homNay(), loai: [], kgLoai: {} };
    if (s.moi && !f?.ds.some(x => s.nhom === DAU && x.nhom === DAU && la(x.ten) && x.tong > 0)) { r.loai = [{ ten: s.ten, thung: s.ton || 0, kg: s.kg }]; r.ngay = s.the ? r.ngay : s.luc || r.ngay; }
    else { for (const x of f?.ds || []) if (x.nhom === s.nhom && la(x.ten) && x.tong > 0) r.loai.push({ ten: x.ten, thung: x.tong, kg: x.kg }); }
    for (const y of khoKQ().theo.values()) for (const x of y.ds) if (x.nhom === s.nhom) r.kgLoai[x.ten] = x.kg;
    r.loai.sort((a, b) => abc(a.ten, b.ten)); const kg = tong(r.loai.map(x => x.thung * x.kg));
    /* Thùng chuẩn: nho theo quy cách chung của app, hàng thêm vào theo loại thùng nhiều nhất trong kho. */
    if (s.nhom === 'Nho mẫu đơn' && !s.moi) r.kg = quyThung().get('nho mẫu đơn hàn quốc|kg') || 4; else if (s.them && !s.moi) r.kg = [...r.loai].sort((a, b) => b.thung * b.kg - a.thung * a.kg)[0]?.kg || s.kg || 1;
    r.ton = kg / r.kg; r.la = o => T.nhomCua(o.mat) === s.nhom && T.laHang(o.mat) && la(o.mat) && (!s.moi || s.nhom === DAU);
    return r;
  });
});
/* Số bán của một ngày trong sổ, theo kênh, quy ra thùng. Hàng tặng để riêng một dòng, ký gửi không lấy. */
const soNgay = n => tinh('dkn' + n, () => { const m = {}; if (D.ngay.has(n)) for (const r of sanPham()) { const x = m[r.ten] = {}; for (const o of gopMot(n)) if (o.kenh !== 'Ký gửi' && r.la(o)) { const h = o.tang ? TANG : o.ht; x[h] = (x[h] || 0) + o.kgq / r.kg; } } return m; });
/* Ký gửi ghi sổ theo kỳ đối soát, nên số gợi ý là bình quân mỗi ngày của 28 ngày gần nhất. */
const saleGui = () => tinh('dksg', () => [...new Set(C().he.filter(h => h.kenh === 'Ký gửi').map(h => h.sale).filter(Boolean))].sort((a, b) => abc(tenGoi(a), tenGoi(b))));
const guiMau = () => tinh('dkg', () => { const m = {}, c = T.luiNgay(homNay(), -1); for (const n of T.chuoiNgay(T.luiNgay(c, -27), c)) if (D.ngay.has(n)) for (const o of gopMot(n)) if (o.kenh === 'Ký gửi' && !o.tang) for (const r of sanPham()) if (r.la(o)) { const x = m[r.ten] ||= {}, s = saleCua(o.ht); x[s] = (x[s] || 0) + o.kgq / r.kg / 28; } return m; });
const gonSo = v => v >= 20 ? Math.round(v) : Math.round(v * 10) / 10, guiGoc = (r, s) => gonSo(Math.max(0, guiMau()[r.ten]?.[s] || 0)), guiO = (r, s, i) => lay(['gui', r.ten, s, i]) ?? guiGoc(r, s);

/* ---------- Kế hoạch từng ngày. b: 2 là theo tuần trước, 3 là số bạn đặt ---------- */
const laGui = h => h.startsWith(GUI), thuGui = n => [4, 5].includes(T.thuCua(n)) ? 1 : 0;
const goc = (r, h, n) => laGui(h) ? guiO(r, h.slice(GUI.length), thuGui(n)) : soNgay(T.luiNgay(tuanMau(), T.thuCua(n)))[r.ten]?.[h] || 0;
const dat = (r, h, n) => lay(['ban', n, r.ten, h]), that = (r, h, n) => coThat(n) && !laGui(h) ? soNgay(n)[r.ten]?.[h] || 0 : null;
const ban = (r, h, n, b) => that(r, h, n) ?? (b === 3 ? dat(r, h, n) : null) ?? goc(r, h, n);
const cacKenh = (r, b) => {
  const m = {}, w = cacTuan(), cong = n => { for (const [h, v] of Object.entries(soNgay(n)[r.ten] || {})) m[h] = (m[h] || 0) + v; };
  T.chuoiNgay(tuanMau(), T.luiNgay(tuanMau(), 6)).forEach(cong); for (const n of T.chuoiNgay(w[0], T.luiNgay(w[TUAN - 1], 6))) { if (coThat(n)) cong(n); if (b === 3) for (const h in kh().ban?.[n]?.[r.ten] || {}) if (!laGui(h)) m[h] ||= 0; }
  if (b === 3) for (const h of kh().kenhThem?.[r.ten] || []) m[h] ||= 0;
  return [...Object.keys(m).filter(h => h !== TANG).sort((x, y) => m[y] - m[x] || abc(x, y)), ...(m[TANG] ? [TANG] : []), ...(r.moi && r.the === r.ten ? [] : saleGui().map(s => GUI + s))];
};
const nhapNgay = (r, n) => tong(Object.entries(kh().nhap?.[n]?.[r.ten] || {}).map(([l, v]) => v * (kgCua(r, l) || r.kg) / r.kg));
const kgCua = (r, l) => (kh().loai?.[r.ten] || []).find(x => x.ten === l)?.kg || r.loai.find(x => x.ten === l)?.kg || r.kgLoai[l];
/* Chạy tồn từ ngày của file kho tới hết bốn tuần: { ngày: { ban, nhap, ton, thieu } }. het: ngày đầu tiên không đủ hàng. */
function chay(r, b) {
  const w = cacTuan(), cuoi = T.luiNgay(w[TUAN - 1], 6), ks = cacKenh(r, b), d = {}; let ton = r.ton, het = null;
  for (const n of T.chuoiNgay(w[0] < r.ngay ? w[0] : r.ngay, cuoi)) {
    const x = d[n] = { ban: tong(ks.map(h => ban(r, h, n, b))), nhap: nhapNgay(r, n) }; if (n < r.ngay) { if (n === T.luiNgay(r.ngay, -1)) x.ton = r.ton; continue; }
    const con = ton + x.nhap - x.ban; x.thieu = con < -.05 ? -con : 0; x.ton = ton = Math.max(0, con < .05 ? 0 : con); if ((x.thieu || !x.ton) && x.ban > 0 && !het) het = n;
  }
  return { d, het, ks };
}

/* ---------- Vẽ. data-q là chỗ chỉ có số, khi đang gõ thì thay riêng những chỗ đó ---------- */
const q = t => `<span data-q>${t}</span>`, tenK = h => h === TANG ? 'Hàng tặng' : laGui(h) ? `${p('Ký gửi')} <span translate="no">${esc(tenGoi(h.slice(GUI.length)))}</span>` : esc(h);
const o = (duong, goi, nhan) => `<input class="dko" inputmode="decimal" autocomplete="off" data-dk='${esc(JSON.stringify(duong)).replace(/'/g, '&#39;')}' value="${o_(lay(duong))}" placeholder="${goi}" aria-label="${esc(nhan)}">`;
const veTon = x => !x || x.ton == null ? '' : x.thieu ? `<span class="dkton">${p(`thiếu ${sth(x.thieu)}`)}</span>` : `<span class="dkton">${sth(x.ton)}</span>`;
const veNhap = v => v > .04 ? `<span class="dkve">+${sth(v)}</span>` : '', soO = v => Math.abs(v) > .04 ? sth(v) : '<span class="mo">0</span>';
const cacThe = () => { const m = new Map(); for (const r of hienCo()) m.set(r.the, [...(m.get(r.the) || []), r]); return [...m].sort((a, b) => abc(a[0], b[0])); };
const coNhap = r => Object.values(kh().nhap || {}).some(x => Object.values(x[r.ten] || {}).some(Boolean));
const hienCo = () => sanPham().filter(r => r.them || r.ton > 0 || coNhap(r) || cacKenh(r, 2).some(h => !laGui(h)));
const dauBang = (w, dau = 'Sản phẩm') => `<thead><tr><th class="name">${dau}</th>${w.map(n => `<th class="${n === homNay() ? 'nay' : ''}"><span>${THN[T.thuCua(n)]}</span><span class="mo">${ngan(n)}</span></th>`).join('')}<th>Tổng</th></tr></thead>`;
const chonTuan = () => `<div class="dktu" role="group" aria-label="Chọn tuần">${cacTuan().map((m, i) => `<button type="button" data-lam="dktuan" data-i="${i}" aria-pressed="${i === viTri()}"><b>${soTuan(m)}</b><span class="mo">${khoangTuan(m)}</span></button>`).join('')}</div>`;
const khoa = (b, the) => 'dk' + b + maKhoa(the), nutThe = (b, the, phu) => `<td class="name"><button type="button" class="dkx" data-lam="mo" data-k="${khoa(b, the)}" aria-expanded="${!!S.mo[khoa(b, the)]}">${ic('phai')}<span><b>${p(esc(the))}</b><span class="mo" data-q>${phu}</span></span></button></td>`;
const bang = (lop, dau, dong) => `<div class="scroll"><table class="cts dkb ${lop}">${dau}<tbody>${dong.join('')}</tbody></table></div>`;
const cauCon = ds => p(`còn ${sth(tong(ds.map(r => r.ton)))} thùng`), hetSom = ks => ks.map(k => k.het).filter(Boolean).sort()[0], cauHet = ks => { const h = hetSom(ks); return h ? `<span class="${T.cachNgay(homNay(), h) <= 2 ? 'do' : ''}">${p(`hết ${ngayC(h)}`)}</span>` : p('đủ 4 tuần'); };

function bangNhap(w) {
  const dong = []; for (const [the, ds] of cacThe()) {
    const cong = w.map(n => tong(ds.map(r => tong(Object.values(kh().nhap?.[n]?.[r.ten] || {}))))), mo_ = S.mo[khoa(1, the)];
    dong.push(`<tr class="dkthe">${nutThe(1, the, cauCon(ds))}${cong.map(v => `<td data-q>${v ? `<b>${sth(v)}</b>` : ''}</td>`).join('')}<td data-q>${tong(cong) ? `<b>${sth(tong(cong))}</b>` : ''}</td></tr>`); if (!mo_) continue;
    for (const r of ds) {
      const them = kh().loai?.[r.ten] || [], ten = r.nhom === DAU ? [r.ten] : [...new Set([...r.loai.map(x => x.ten), ...them.map(x => x.ten), ...cacTuan().flatMap(m => T.chuoiNgay(m, T.luiNgay(m, 6))).flatMap(n => Object.keys(kh().nhap?.[n]?.[r.ten] || {}))])].sort(abc);
      for (const l of ten) { const c = r.nhom === DAU ? r.ton : tong(r.loai.filter(x => x.ten === l).map(x => x.thung)), bo = them.some(x => x.ten === l) || r.nhom === DAU && r.them; dong.push(`<tr class="dkc"><td class="name">${esc(l)}<span class="mo">${p(`còn ${sth(c)} thùng`)}</span>${bo ? `<button type="button" class="them do" data-lam="dkbo" data-sp="${esc(r.ten)}" data-l="${esc(l)}">Bỏ</button>` : ''}</td>${w.map(n => `<td>${o(['nhap', n, r.ten, l], '', `${l}, nhập ${ngayC(n)}, số thùng`)}</td>`).join('')}<td data-q>${sth(tong(w.map(n => kh().nhap?.[n]?.[r.ten]?.[l] || 0)))}</td></tr>`); }
    }
    const r = ds[0]; dong.push(`<tr class="dkn_"><td class="name" colspan="9"><button type="button" class="them" data-lam="hop" data-hop="dkloai" data-id="${esc(r.ten)}">${ic('cong')}Thêm loại</button>${ds.length === 1 && r.them ? `<button type="button" class="them do" data-lam="dkbo" data-sp="${esc(r.ten)}">Bỏ sản phẩm</button>` : ''}</td></tr>`);
  }
  return `<section class="cach dkw"><div class="dautm"><h2>1. Dự kiến nhập</h2><button class="them" data-lam="hop" data-hop="dkthem">${ic('cong')}Thêm sản phẩm</button></div><p class="mo nho duoi_">Gõ số thùng vào ngày hàng về. Hai bảng dưới tự cộng vào tồn từ ngày đó.</p>
  <label class="dkbd"><span>Tuần bắt đầu</span><select class="oc" data-dkbd aria-label="Tuần bắt đầu">${[...new Set([batDau(), ...Array.from({ length: 9 }, (_, i) => T.luiNgay(nay(), 7 * i))])].sort().map(m => `<option value="${m}" ${m === batDau() ? 'selected' : ''}>${soTuan(m)}, ${khoangTuan(m)}</option>`).join('')}</select></label>${chonTuan()}${bang('dkb1', dauBang(w), dong)}</section>`;
}
function bangGui() {
  const ss = saleGui(), ds = cacThe().flatMap(x => x[1]).filter(r => !(r.moi && r.the === r.ten)); if (!ss.length || !ds.length) return '';
  return `<details class="gapl bgk dkg" data-mo="dkgui" ${S.mo.dkgui ? 'open' : ''}><summary>${ic('phai')}Số bán ký gửi mỗi ngày</summary><p class="mo nho">Số thùng bán mỗi ngày, dùng cho cả 4 tuần. Số mờ là bình quân 28 ngày theo sổ đối soát, ô để trống thì dùng số đó.</p><div class="scroll"><table class="cts dkb dkbg"><thead><tr><th class="name" rowspan="2">Sản phẩm</th>${ss.map(s => `<th colspan="2" translate="no">${esc(tenGoi(s))}</th>`).join('')}</tr><tr>${ss.map(() => '<th>CN–T5</th><th>T6–T7</th>').join('')}</tr></thead><tbody>${ds.map(r => `<tr><td class="name">${esc(r.ten)}</td>${ss.map(s => [0, 1].map(i => `<td>${o(['gui', r.ten, s, i], o_(guiGoc(r, s)), `${r.ten}, ${tenGoi(s)}, ${i ? 'T6–T7' : 'CN–T5'}, thùng mỗi ngày`)}</td>`).join('')).join('')}</tr>`).join('')}</tbody></table></div></details>`;
}
/* Bảng 2 và bảng 3 chung một khung: dòng sản phẩm, xổ ra từng kênh. */
function bangBan(w, b) {
  const dong = [], gop = (ks, n) => { const x = { ban: 0, nhap: 0, thieu: 0 }; for (const k of ks) { const y = k.d[n]; if (!y) continue; x.ban += y.ban; x.nhap += y.nhap; x.thieu += y.thieu || 0; if (y.ton != null) x.ton = (x.ton || 0) + y.ton; } return x; };
  const cu = (ds, n) => b === 3 ? `<span class="mo">${soO(tong(ds.map(r => tong(cacKenh(r, 2).map(h => goc(r, h, n))))))}</span>` : '';
  const dongTong = (ds, ks, w) => w.map(n => { const x = gop(ks, n); return `<td data-q><b>${soO(x.ban)}</b>${cu(ds, n)}${veNhap(x.nhap)}${veTon(x)}</td>`; }).join('') + `<td data-q><b>${sth(tong(w.map(n => gop(ks, n).ban)))}</b>${b === 3 ? `<span class="mo">${sth(tong(ds.map(r => tong(w.map(n => tong(cacKenh(r, 2).map(h => goc(r, h, n))))))))}</span>` : ''}</td>`;
  for (const [the, ds] of cacThe()) {
    const ks = ds.map(r => chay(r, b)), phu = cauCon(ds) + ', ' + cauHet(ks); dong.push(`<tr class="dkthe">${nutThe(b, the, phu)}${dongTong(ds, ks, w)}</tr>`); if (!S.mo[khoa(b, the)]) continue;
    ds.forEach((r, i) => {
      const k = ks[i]; if (ds.length > 1) dong.push(`<tr class="dkl2"><td class="name"><b>${esc(r.ten)}</b><span class="mo" data-q>${cauCon([r])}, ${cauHet([k])}</span></td>${dongTong([r], [k], w)}</tr>`);
      for (const h of k.ks) dong.push(`<tr class="dkc"><td class="name">${tenK(h)}${!laGui(h) && saleCua(h) ? `<span class="mo" translate="no">${esc(tenGoi(saleCua(h)))}</span>` : ''}</td>${w.map(n => {
        const t = that(r, h, n), g = goc(r, h, n); if (b === 2) return `<td data-q>${soO(ban(r, h, n, 2))}</td>`; const dd = dat(r, h, n), duoi = `<span data-q><span class="mo">${soO(g)}</span>${veTon(k.d[n])}</span>`;
        return t != null ? `<td><b class="dkth" data-q>${soO(t)}</b>${duoi}${dd != null ? `<span class="mo">${p(`đặt ${sth(dd)}`)}</span>` : ''}</td>` : `<td>${o(['ban', n, r.ten, h], o_(gonSo(g)), `${r.ten}, ${h === TANG ? 'Hàng tặng' : laGui(h) ? 'Ký gửi ' + tenGoi(h.slice(GUI.length)) : h}, ${ngayC(n)}, số thùng`)}${duoi}</td>`; }).join('')}<td data-q><b>${sth(tong(w.map(n => ban(r, h, n, b))))}</b>${b === 3 ? `<span class="mo">${sth(tong(w.map(n => goc(r, h, n))))}</span>` : ''}</td></tr>`);
      if (b === 3) dong.push(`<tr class="dkn_"><td class="name" colspan="9"><button type="button" class="them" data-lam="hop" data-hop="dkkenh" data-id="${esc(r.ten)}">${ic('cong')}${ds.length > 1 ? `Thêm kênh cho ${esc(r.ten)}` : 'Thêm kênh'}</button></td></tr>`);
    });
  }
  const mau = tuanMau(), chu = `<span class="dkton">${p('Đỏ nền vàng')}</span> ${p('là tồn cuối ngày')}, <span class="dkve">+</span> ${p('là hàng nhập')}. ${w.some(coThat) ? p('Ngày đã có sổ thì hiện số bán thật.') : ''}`;
  return `<section class="cach dkw"><div class="dautm"><h2>${b === 2 ? '2. Căn cứ theo số lượng bán tuần trước' : '3. Số bạn đặt cho từng kênh'}</h2></div><p class="mo nho duoi_">${b === 2 ? p(`Số thùng bán đúng thứ đó của ${soTuan(mau)}, ${khoangTuan(mau)}.`) : p('Gõ target từng ngày cho từng kênh, ô để trống thì dùng số tuần trước.') + ' ' + p('Dòng nhỏ màu xám là số bán tuần trước.')} ${chu}</p>${b === 2 ? bangGui() : ''}${chonTuan()}${bang('dkb' + b, dauBang(w), dong)}</section>`;
}
const than = () => { const w = tuanXem(); return bangNhap(w) + bangBan(w, 2) + bangBan(w, 3); };
function dauTrang() {
  const f = fileMoi(), k = hienCo().map(r => ({ r, h: chay(r, 3).het })).filter(x => x.h).sort((a, b) => a.h < b.h ? -1 : 1), cu = f && T.cachNgay(f.ngay, homNay()), ds = k.filter(x => x.h === k[0].h);
  return `<h1>${!f ? 'Chưa có số tồn kho' : k.length ? `${ds.map(x => p(esc(x.r.ten))).join(', ')} ${p(`hết hàng sớm nhất, ${ngayC(k[0].h)}`)}` : 'Đủ hàng bán trong 4 tuần'}</h1><p>${f ? p(`Tồn kho sáng ${ngan(f.ngay)}.`) : 'Nạp file kho để tính.'} ${p('Mọi số tính bằng thùng.')}</p>${cu > 1 ? `<p>${p(`File kho đã ${cu} ngày, nạp file mới để số đúng hơn.`)}</p>` : ''}`;
}
const trang = () => { const nho = hienCo().find(r => r.ten === 'Nho mẫu đơn'); return `<section class="bang"><div class="rong" data-q>${dauTrang()}</div></section>${khongKho()}<div class="rong dktr">${than()}${nho ? `<p class="mo nho tren_">${p(`Nho nhiều cỡ thùng nên bảng 2 và 3 quy hết ra thùng ${o_(nho.kg)} kg.`)}</p>` : ''}</div>`; };
/* Đang gõ: vẽ lại ở ngoài rồi chép riêng các con số vào trang, ô nhập và con trỏ giữ nguyên. */
function veKQ() {
  const goc_ = document.querySelector('.dktr')?.parentNode, moi = document.createElement('template'); if (!goc_) return; moi.innerHTML = trang();
  const a = [...goc_.querySelectorAll('[data-q]')], b = [...moi.content.querySelectorAll('[data-q]')]; if (a.length === b.length) a.forEach((e, i) => { const m = b[i].innerHTML; if (e._q !== m) { e.innerHTML = m; e._q = m; } });
  const c = [...goc_.querySelectorAll('[data-dk]')], d = [...moi.content.querySelectorAll('[data-dk]')]; if (c.length === d.length) c.forEach((e, i) => { e.placeholder = d[i].placeholder; });
}

/* ---------- Hộp thoại ---------- */
const tim = t => sanPham().find(r => r.ten === t);
const HOP = {
  dkloai: a => { const r = tim(a.id), dau = r.nhom === DAU; return { ten: esc(r.the) + ': thêm loại', nut: 'Thêm', than: DH.o('ten', 'Tên loại', '', { vd: dau ? 'Ví dụ: Dâu 500g' : 'Ví dụ: size 24', can: 1 }) + DH.o('kg', 'Kg một thùng', dau ? '' : o_(r.kg), { so: 1, can: 1 }), luu: f => {
    const ten = f.ten.trim(), kg = so(f.kg); if (!ten) return 'Ghi tên loại mới.'; if (!(kg > 0)) return 'Ghi số kg một thùng.'; const co = dau ? sanPham().map(x => x.ten) : [...r.loai, ...(kh().loai?.[r.ten] || [])].map(x => x.ten); if (co.some(x => x.toLowerCase() === ten.toLowerCase())) return 'Loại này đã có trong bảng.';
    sua(k => { if (dau) (k.them ||= []).push({ ten, nhom: DAU, the: r.the, kg, ton: 0, moi: 1, luc: homNay() }); else ((k.loai ||= {})[r.ten] ||= []).push({ ten, kg }); }); luu(); S.mo[khoa(1, r.the)] = true; tin('Đã thêm ' + ten + '.'); } }; },
  dkkenh: a => { const r = tim(a.id), co = cacKenh(r, 3), con = C().he.filter(h => h.kenh !== 'Ký gửi').map(h => h.ten).filter(h => !co.includes(h)).sort(abc); return { ten: 'Thêm kênh', nut: 'Thêm', than: `<p><b>${esc(r.ten)}</b></p>` + DH.o('ht', 'Kênh', con[0], { ds: con }), luu: f => { sua(k => { ((k.kenhThem ||= {})[r.ten] ||= []).push(f.ht); }); luu(); } }; },
  dkthem: () => {
    const co = new Set(sanPham().map(r => r.nhom)), m = {}; for (const x of fileMoi()?.ds || []) if (x.tong > 0 && !co.has(x.nhom) && x.nhom !== 'Khác') m[x.nhom] = (m[x.nhom] || 0) + x.tong; const ds = Object.entries(m).sort((a, b) => abc(a[0], b[0]));
    return { ten: 'Thêm sản phẩm', nut: 'Thêm', than: DH.o('nhom', 'Sản phẩm đang có trong kho', ds[0]?.[0] || '', { ds: [...ds.map(([n, t]) => [n, `${n}: ${sth(t)} thùng`]), ['', 'Sản phẩm mới, chưa có trong kho']] }) + `<p class="mo nho">Sản phẩm mới thì ghi thêm ba ô dưới đây.</p>` + DH.o('ten', 'Tên sản phẩm mới', '', { vd: 'Ví dụ: Cherry Chile' }) + DH.doiO(DH.o('kg', 'Kg một thùng', '', { so: 1 }), DH.o('ton', 'Tồn hiện tại, thùng', '', { so: 1 })),
      luu: f => {
        const ten = f.ten.trim(), moi = !f.nhom || ten; if (moi && !ten) return 'Ghi tên sản phẩm mới.'; if (moi && !(so(f.kg) > 0)) return 'Ghi số kg một thùng.'; const t = moi ? ten : f.nhom; if (sanPham().some(r => [r.ten, r.the].some(x => x.toLowerCase() === t.toLowerCase()))) return 'Sản phẩm này đã có trên trang.';
        sua(k => { (k.them ||= []).push(moi ? { ten: t, nhom: 'Khác', kg: so(f.kg), ton: so(f.ton) || 0, moi: 1, luc: homNay() } : { ten: t, nhom: f.nhom }); }); luu(); S.mo[khoa(1, t)] = true; tin('Đã thêm ' + t + '.');
      } };
  }
};
const LAM = {
  dktuan: e => { S.dktuan = +e.dataset.i; DH.ve(); },
  /* Bỏ một loại hay cả sản phẩm đã tự thêm, kèm số đã gõ cho nó. */
  dkbo: e => { const { sp, l } = e.dataset, r = tim(sp), cu = structuredClone(kh()), ca = !l || r.nhom === DAU; sua(k => { if (ca) { k.them = (k.them || []).filter(x => x.ten !== sp); for (const g of ['nhap', 'ban']) for (const n in k[g] || {}) delete k[g][n][sp]; for (const g of ['gui', 'loai', 'kenhThem']) if (k[g]) delete k[g][sp]; } else { k.loai[sp] = k.loai[sp].filter(x => x.ten !== l); for (const n in k.nhap || {}) if (k.nhap[n][sp]) delete k.nhap[n][sp][l]; } }); luu(); tin('Đã bỏ ' + (ca ? sp : l) + ' khỏi trang.', 'Hoàn tác', () => { nhap = cu; luu(); }); }
};
const nhanO = e => { const v = so(e.value), sai = !!e.value.trim() && (v == null || v < 0); e.setAttribute('aria-invalid', sai); if (sai) return false; datO(JSON.parse(e.dataset.dk), v); return true; };
document.addEventListener('input', e => { if (e.target.dataset?.dk && nhanO(e.target)) veKQ(); });
document.addEventListener('change', e => { const t = e.target; if (t.dataset?.dk) { if (nhanO(t)) luu(); else tin('Ô này cần là số, ví dụ 1.200 hoặc 12,5.'); } if (t.matches?.('[data-dkbd]')) { sua(k => { if (t.value === nay()) delete k.batDau; else k.batDau = t.value; }); S.dktuan = 0; luu(); DH.ve(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.dk) e.target.blur(); });
document.addEventListener('focusout', e => { if (e.target.dataset?.dk) setTimeout(() => { if (!document.activeElement?.dataset?.dk) DH.xinVe(); }, 60); });
DH.DK = { trang, veKQ, sanPham, chay, tim, HOP, LAM, cacKenh, tuanMau };
}
