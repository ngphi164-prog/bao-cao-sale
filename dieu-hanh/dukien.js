/* Trang Dự kiến: ba bảng và phần ký gửi, cùng bốn tuần, thứ Hai đến Chủ nhật, đơn vị là thùng.
     1. Dự kiến nhập: bạn gõ số thùng từng loại vào ngày hàng về.
     2. Căn cứ theo số lượng bán tuần trước: từng kênh lấy đúng thứ đó của tuần gần nhất đủ sổ.
     3. Số bạn đặt cho từng kênh: ô trống dùng số của bảng 2. Dòng Tổng cộng các kênh lại, không gồm hàng tặng; gõ thẳng vào Tổng thì tồn tính theo số đó.
   Ký gửi không có số từng ngày trong sổ nên bạn gõ tay, bảng 2 và 3 cùng trừ.
   Tồn cuối ngày = tồn sáng của file kho mới nhất + hàng nhập − số bán, chạy từ ngày của file. Hàng nhập trước ngày đó coi như đã nằm trong file. Ngày đã qua và đã có sổ thì dùng số bán thật.
   Phần gõ tay nằm ở cfg/dukien: { batDau, nhap: { ngày: { sản phẩm: { loại: thùng } } }, kyGui: { ngày: { sản phẩm: { sale: thùng } } }, ban: { ngày: { sản phẩm: { kênh hoặc '#tong': thùng } } },
     loai: { sản phẩm: [{ ten, kg }] }, kenhThem: { sản phẩm: [kênh] }, them: [{ ten, nhom, the, kg, ton, moi, luc }] }. */
{
'use strict';
const { T, S, D, C, cfg, ghi, tin, tinh, esc, ic, sl, ngan, homNay, khoKQ, kyGuiKho, gopMot, quyThung, khongKho, canhKho, maKhoa, abc, soTuan, duTuan, khoangTuan, saleCua, tenGoi, THN } = DH;
const TUAN = 4, TANG = '#tang', TONG = '#tong', GUI = '#gui:', p = t => `<span>${t}</span>`, ngayC = n => THN[T.thuCua(n)] + ' ' + ngan(n), tong = a => a.reduce((x, y) => x + y, 0);
const sth = v => sl(v >= 20 ? Math.round(v) : Math.round(v * 10) / 10), so = v => { const x = DH.soGo(v); return x == null || Number.isNaN(x) ? null : x; }, o_ = v => v == null ? '' : String(v).replace('.', ',');
/* Sản phẩm chủ lực. the: thẻ chứa nó; dâu có hai loại hộp, thùng khác nhau nên tính tồn riêng nhưng nằm chung một thẻ. */
const g_ = t => /(\d{3})\s*g/i.exec(t)?.[1], DAU = 'Dâu tây';
const GOC = [{ ten: 'Dâu 250g', nhom: DAU, the: DAU, kg: 2 }, { ten: 'Dâu 330g', nhom: DAU, the: DAU, kg: 1.32 }, { ten: 'Hồng giòn', nhom: 'Hồng giòn', kg: 10 }, { ten: 'Lê', nhom: 'Lê', kg: 15 }, { ten: 'Nho mẫu đơn', nhom: 'Nho mẫu đơn', kg: 0 }, { ten: 'Việt quất', nhom: 'Việt quất', kg: 1.5 }];

/* ---------- Phần gõ tay. nhap là bản đang gõ, giữ tới khi kho dữ liệu trả về đúng bản đó ---------- */
let nhap = null, daSo = null;
const kh = () => { const c = cfg('dukien') || {}; if (nhap && daSo !== c) { daSo = c; if (JSON.stringify(nhap) === JSON.stringify(c)) nhap = null; } return nhap || c; };
const sua = f => { const k = structuredClone(kh()); f(k); nhap = k; daSo = null; }, luu = () => { if (!nhap) return; const cu = T.luiNgay(homNay(), -120); for (const g of ['nhap', 'ban', 'kyGui']) for (const n in nhap[g] || {}) if (n < cu) delete nhap[g][n]; ghi('cfg', 'dukien', nhap); };
const datO = (duong, v) => sua(k => { const c = duong.at(-1); let x = k; for (const y of duong.slice(0, -1)) x = x[y] ||= {}; if (v == null) delete x[c]; else x[c] = v; });
const lay = duong => duong.reduce((x, y) => x?.[y], kh());

/* ---------- Bốn tuần đang lập ---------- */
const nay = () => T.dauTuan(homNay()), batDau = () => { const b = kh().batDau; return b && T.luiNgay(b, 7 * TUAN) > nay() ? b : nay(); };
const cacTuan = () => Array.from({ length: TUAN }, (_, i) => T.luiNgay(batDau(), 7 * i));
/* Tuần mẫu: tuần gần nhất trước tuần này đã đủ sổ bảy ngày; chưa có tuần nào đủ thì tuần liền trước. */
const tuanMau = () => tinh('dkm', () => { for (let i = 1; i < 9; i++) { const x = T.luiNgay(nay(), -7 * i); if (duTuan(x)) return x; } return T.luiNgay(nay(), -7); });
const coThat = n => n < homNay() && D.ngay.has(n) && !D.ngay.get(n).dodang;

/* ---------- Số có sẵn ---------- */
/* Kế hoạch chỉ tính từ sáng có số đủ các kho và không lỗi. */
const fileMoi = () => { const q = khoKQ(); return q.tot ? q.theo.get(q.tot) : null; };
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
/* Ký gửi ghi sổ dồn theo kỳ đối soát, nên số tham khảo là kho xuất trừ số bán trực tiếp và khách sỉ, bình quân mỗi ngày của tối đa 7 ngày gần nhất có đủ cả file kho và sổ. Chỉ có tổng, không tách được từng bạn. */
const saleGui = () => tinh('dksg', () => [...new Set(C().he.filter(h => h.kenh === 'Ký gửi').map(h => h.sale).filter(Boolean))].sort((a, b) => abc(tenGoi(a), tenGoi(b))));
const khoGui = () => tinh('dkkg', () => { const c = khoKQ().coGiao.filter(n => n <= khoKQ().tot); for (let i = c.length - 1; i >= 0; i--) { const g = kyGuiKho(c[i]); if (g) return g; } return null; });
const guiMau = r => { const g = khoGui(), z = r.nhom === DAU ? g?.dau[g_(r.ten)] : r.them ? null : g?.ds.find(x => x.nhom === r.nhom); return z ? Math.max(0, z.sl * (r.nhom === DAU ? +g_(r.ten) / 1000 : 1) / r.kg / g.so) : 0; };
const cauGui = ds => { const v = tong(ds.map(guiMau)); return v > .04 ? p(`theo kho xuất khoảng ${sth(v)} mỗi ngày`) : ''; };
const gonSo = v => v >= 20 ? Math.round(v) : Math.round(v * 10) / 10, guiO = (r, s, n) => kh().kyGui?.[n]?.[r.ten]?.[s] || 0;

/* ---------- Kế hoạch từng ngày. b: 2 là theo tuần trước, 3 là số bạn đặt ---------- */
const laGui = h => h.startsWith(GUI);
const mauCua = (r, n) => soNgay(T.luiNgay(tuanMau(), T.thuCua(n)))[r.ten] || {}, tongK = m => tong(Object.entries(m).filter(([h]) => h !== TANG && h !== TONG).map(x => x[1]));
/* Tổng các kênh trực tiếp của một ngày ở bảng 3: ô đã gõ lấy số gõ, ô trống lấy tuần trước. */
const cong = (r, n) => tongK({ ...mauCua(r, n), ...(kh().ban?.[n]?.[r.ten] || {}) }), coGo = (r, n) => Object.keys(kh().ban?.[n]?.[r.ten] || {}).some(h => h !== TONG && h !== TANG);
const goc = (r, h, n) => h === TONG ? tongK(mauCua(r, n)) : laGui(h) ? guiO(r, h.slice(GUI.length), n) : mauCua(r, n)[h] || 0;
const dat = (r, h, n) => lay(['ban', n, r.ten, h]), that = (r, h, n) => coThat(n) && !laGui(h) ? (h === TONG ? tongK(soNgay(n)[r.ten] || {}) : soNgay(n)[r.ten]?.[h] || 0) : null;
const ban = (r, h, n, b) => that(r, h, n) ?? (b === 3 ? dat(r, h, n) ?? (h === TONG ? cong(r, n) : null) : null) ?? goc(r, h, n);
const tayTong = (r, n) => !coThat(n) && dat(r, TONG, n) != null, tenH = h => h === TANG ? 'Hàng tặng' : h === TONG ? 'Tổng các kênh' : h;
const cacKenh = (r, b) => {
  const m = {}, w = cacTuan(), gop = n => { for (const [h, v] of Object.entries(soNgay(n)[r.ten] || {})) m[h] = (m[h] || 0) + v; };
  T.chuoiNgay(tuanMau(), T.luiNgay(tuanMau(), 6)).forEach(gop); for (const n of T.chuoiNgay(w[0], T.luiNgay(w[TUAN - 1], 6))) { if (coThat(n)) gop(n); if (b === 3) for (const h in kh().ban?.[n]?.[r.ten] || {}) if (!laGui(h)) m[h] ||= 0; }
  if (b === 3) for (const h of kh().kenhThem?.[r.ten] || []) m[h] ||= 0;
  return [...Object.keys(m).filter(h => h !== TANG && h !== TONG).sort((x, y) => m[y] - m[x] || abc(x, y)), ...(b === 3 ? [TONG] : m[TANG] ? [TANG] : []), ...saleGui().map(s => GUI + s)];
};
const nhapNgay = (r, n) => tong(Object.entries(kh().nhap?.[n]?.[r.ten] || {}).map(([l, v]) => v * (kgCua(r, l) || r.kg) / r.kg));
const kgCua = (r, l) => (kh().loai?.[r.ten] || []).find(x => x.ten === l)?.kg || r.loai.find(x => x.ten === l)?.kg || r.kgLoai[l];
/* Chạy tồn từ ngày của file kho tới hết bốn tuần: { ngày: { ban, nhap, ton, thieu } }. het: ngày đầu tiên không đủ hàng. */
function chay(r, b) {
  const w = cacTuan(), cuoi = T.luiNgay(w[TUAN - 1], 6), ks = cacKenh(r, b), d = {}; let ton = r.ton, het = null;
  for (const n of T.chuoiNgay(w[0] < r.ngay ? w[0] : r.ngay, cuoi)) {
    const x = d[n] = { ban: tong(ks.filter(h => b !== 3 || h === TONG || laGui(h)).map(h => ban(r, h, n, b))), nhap: nhapNgay(r, n), tay: b === 3 && tayTong(r, n) }; if (n < r.ngay) { if (n === T.luiNgay(r.ngay, -1)) x.ton = r.ton; continue; }
    const con = ton + x.nhap - x.ban; x.thieu = con < -.05 ? -con : 0; x.ton = ton = Math.max(0, con < .05 ? 0 : con); if ((x.thieu || !x.ton) && x.ban > 0 && !het) het = n;
  }
  return { d, het, ks };
}

/* ---------- Vẽ. data-q là chỗ chỉ có số, khi đang gõ thì thay riêng những chỗ đó ----------
   Mỗi bảng là một khung cuộn: bốn tuần nằm liền nhau theo chiều ngang, tên hàng và hàng ngày tháng đứng yên, bốn khung cuộn ngang cùng nhau.
   Bấm sản phẩm thì xổ ra loại, bấm loại mới xổ ra kênh. Tồn chỉ nằm ở dòng sản phẩm và dòng loại; dòng đang xổ dính dưới hàng ngày tháng nên gõ kênh nào cũng thấy tồn. */
const q = t => `<span data-q>${t}</span>`, tenK = h => h === TANG || h === TONG ? tenH(h) : laGui(h) ? `${p('Ký gửi')} <span translate="no">${esc(tenGoi(h.slice(GUI.length)))}</span>` : esc(h);
const oTong = (r, n) => o(['ban', n, r.ten, TONG], ban(r, TONG, n, 3) > .04 || coGo(r, n) ? o_(gonSo(cong(r, n))) : '', `${r.ten}, Tổng các kênh, ${ngayC(n)}, số thùng`, ' dkt' + (coGo(r, n) ? ' tinh' : ''));
const o = (duong, goi, nhan, lop = '') => { const v = lay(duong); return `<input class="dko${v == null ? '' : ' co'}${lop}" inputmode="decimal" autocomplete="off" data-dk='${esc(JSON.stringify(duong)).replace(/'/g, '&#39;')}' value="${o_(v)}" placeholder="${goi}" aria-label="${esc(nhan)}">`; };
const veTon = x => !x || x.ton == null ? '' : x.thieu ? `<span class="dkton">${p(`thiếu ${sth(x.thieu)}`)}</span>` : `<span class="dkton">${sth(x.ton)}</span>`;
const veNhap = v => v > .04 ? `<span class="dkve">+${sth(v)}</span>` : '', soO = v => Math.abs(v) > .04 ? sth(v) : '', dam = v => Math.abs(v) > .04 ? `<b>${sth(v)}</b>` : '';
const cacThe = () => { const m = new Map(); for (const r of hienCo()) m.set(r.the, [...(m.get(r.the) || []), r]); return [...m].sort((a, b) => abc(a[0], b[0])); };
const coNhap = r => Object.values(kh().nhap || {}).some(x => Object.values(x[r.ten] || {}).some(Boolean));
const hienCo = () => sanPham().filter(r => r.them || r.ton > 0 || coNhap(r) || cacKenh(r, 2).some(h => !laGui(h)));
/* Bốn tuần, mỗi tuần bảy ngày và một cột tổng. */
const cot = (ngay, tuan) => cacTuan().map(m => { const w = T.chuoiNgay(m, T.luiNgay(m, 6)); return w.map((n, i) => ngay(n, i ? '' : 'dau')).join('') + tuan(w); }).join('');
const dauBang = () => `<colgroup><col class="cten">${cot(() => '<col>', () => '<col>')}</colgroup><thead><tr class="dkw_"><th class="name"></th>${cacTuan().map(m => `<th colspan="8"><span>${p(`${soTuan(m)}, ${khoangTuan(m)}`)}</span></th>`).join('')}</tr><tr><th class="name">Sản phẩm</th>${cot((n, c) => `<th class="${c}${n === homNay() ? ' nay' : ''}"><span>${THN[T.thuCua(n)]}</span><span class="mo">${ngan(n)}</span></th>`, () => '<th class="tt">Tổng</th>')}</tr></thead>`;
const chonTuan = () => `<div class="dktu${hep() ? ' dktd' : ''}" role="group" aria-label="Chọn tuần">${cacTuan().map((m, i) => `<button type="button" data-lam="dktuan" data-i="${i}"${hep() ? ` aria-pressed="${i === viTri()}"` : ''}><b>${soTuan(m)}</b><span class="mo">${khoangTuan(m)}</span></button>`).join('')}</div>`;
const khoa = (b, ten) => 'dk' + b + maKhoa(ten), nut = (b, k, ten, phu) => `<td class="name"><button type="button" class="dkx" data-lam="mo" data-k="${khoa(b, k)}" aria-expanded="${!!S.mo[khoa(b, k)]}">${ic('phai')}<span><b>${p(esc(ten))}</b><span class="mo" data-q>${phu}</span></span></button></td>`;
const bang = (b, dong) => hep() ? `<div class="dkdoc" data-b="${b}">${bangDoc(b)}</div>` : `${chonTuan()}<div class="cuon dkcu" data-b="${b}"><table class="dkb dkb${b}">${dauBang()}<tbody>${dong.join('')}</tbody></table></div>`;
const cauCon = ds => p(`còn ${sth(tong(ds.map(r => r.ton)))} thùng`), cauHet = ks => { const h = ks.map(k => k.het).filter(Boolean).sort()[0]; return h ? `<span class="${T.cachNgay(homNay(), h) <= 2 ? 'do' : ''}">${p(`hết ${ngayC(h)}`)}</span>` : p('đủ 4 tuần'); };
const cuoiDong = t => `<tr class="dkn_"><td class="name"><div>${t}</div></td><td colspan="32"></td></tr>`;

/* ---------- Màn hình đứng của điện thoại: xem một tuần, mỗi ngày một dòng, vừa bề ngang ----------
   Nhập và ký gửi: mỗi loại một cột. Bảng 2 và 3: bấm vào ngày thì xổ ra từng kênh của ngày đó. Xoay ngang máy thì về bảng bốn tuần. */
const mqHep = matchMedia('(max-width:640px)'), hep = () => mqHep.matches;
const viTri = () => { const i = S.dktuan ?? cacTuan().indexOf(nay()); return i >= 0 && i < TUAN ? i : 0; }, tuanDoc = () => { const m = cacTuan()[viTri()]; return T.chuoiNgay(m, T.luiNgay(m, 6)); };
const tenNgay = n => `<b>${THN[T.thuCua(n)]}</b> <span class="mo">${ngan(n)}</span>`;
const theDoc = (b, k, ten, phu, than_, lop = '') => `<div class="dkd ${lop}"><button type="button" class="dkx" data-lam="mo" data-k="${khoa(b, k)}" aria-expanded="${!!S.mo[khoa(b, k)]}">${ic('phai')}<b>${p(esc(ten))}</b><span class="mo" data-q>${phu}</span></button>${S.mo[khoa(b, k)] ? than_() : ''}</div>`;
/* Bảng gõ số: ngày là dòng, mỗi cột một loại. cot: [{ ten, phu, duong(ngày), v(ngày), nhan }] */
const luoiDoc = (w, cs) => `<div class="scroll"><table class="dkb dkl" style="--c:${cs.length}"><thead><tr><th class="name">Ngày</th>${cs.map(c => `<th>${c.ten}<span class="mo">${c.phu}</span></th>`).join('')}</tr></thead><tbody>${w.map(n => `<tr class="${n === homNay() ? 'nay' : ''}"><td class="name">${tenNgay(n)}</td>${cs.map(c => `<td>${o(c.duong(n), '', `${c.nhan}, ${ngayC(n)}, số thùng`)}</td>`).join('')}</tr>`).join('')}<tr class="tt"><td class="name">Tổng</td>${cs.map(c => `<td data-q>${dam(tong(w.map(c.v)))}</td>`).join('')}</tr></tbody></table></div>`;
const gonLoai = (l, r) => { const x = l.startsWith(r.ten + ' ') ? l.slice(r.ten.length + 1) : l.replace(/^(Lê|Hồng|Việt quất) /, ''); return x[0].toUpperCase() + x.slice(1); };
function bangDoc(b) {
  const w = tuanDoc();
  if (b === 1) return cacThe().map(([the, ds]) => { const x = (r, l, n) => kh().nhap?.[n]?.[r.ten]?.[l] || 0, cs = ds.flatMap(r => loaiCua(r).map(l => ({ r, l, ten: esc(gonLoai(l, r)), nhan: l + ', nhập', phu: p(`còn ${sth(r.nhom === DAU ? r.ton : tong(r.loai.filter(y => y.ten === l).map(y => y.thung)))}`), duong: n => ['nhap', n, r.ten, l], v: n => x(r, l, n) }))), t = tong(cs.map(c => tong(w.map(c.v))));
    const bo = cs.filter(c => (kh().loai?.[c.r.ten] || []).some(y => y.ten === c.l) || c.r.them);
    return theDoc(1, the, the, t ? `<b class="dkve">+${sth(t)}</b>` : cauCon(ds), () => luoiDoc(w, cs) + `<div class="dkn2"><button type="button" class="them" data-lam="hop" data-hop="dkloai" data-id="${esc(ds[0].ten)}">${ic('cong')}Thêm loại</button>${bo.map(c => `<button type="button" class="them do" data-lam="dkbo" data-sp="${esc(c.r.ten)}" ${c.r.them && c.r.nhom !== DAU && !(kh().loai?.[c.r.ten] || []).some(y => y.ten === c.l) ? '' : `data-l="${esc(c.l)}"`}>Bỏ ${esc(c.l)}</button>`).join('')}</div>`); }).join('');
  if (b === 'g') return cacThe().map(([the, ds]) => { const cs = ds.flatMap(r => saleGui().map(s => ({ ten: `${ds.length > 1 ? esc(gonLoai(r.ten, { ten: 'Dâu' })) + '<br>' : ''}<span translate="no">${esc(tenGoi(s))}</span>`, nhan: `${r.ten}, ký gửi ${tenGoi(s)}`, phu: '', duong: n => ['kyGui', n, r.ten, s], v: n => guiO(r, s, n) }))), t = tong(cs.map(c => tong(w.map(c.v)))); return theDoc('g', the, the, t ? `<b>${p(`${sth(t)} thùng`)}</b>` : cauGui(ds), () => ds.map(r => cauGui([r]) && `<p class="mo nho dkkx">${ds.length > 1 ? `<b>${p(esc(r.ten))}</b> ` : ''}${cauGui([r])}</p>`).join('') + luoiDoc(w, cs)); }).join('');
  const loc = b === 3 && S.dksale || '', coKenh = h => !loc || h === TONG || saleCua(h) === loc || h === GUI + loc;
  const ngayDoc = (r, k) => {
    const ks2 = cacKenh(r, 2), cu = n => tong(ks2.filter(h => h !== TANG).map(h => goc(r, h, n))), dong = w.map(n => {
      const x = k.d[n] || { ban: 0, nhap: 0 }, key = khoa(b, r.ten + '/' + n), mo_ = S.mo[key];
      const kenh = !mo_ ? '' : k.ks.filter(h => coKenh(h) && (b === 3 && !laGui(h) || Math.abs(ban(r, h, n, b)) > .04)).map(h => {
        const t = that(r, h, n), g = goc(r, h, n), dd = dat(r, h, n), ten = `<td class="name">${tenK(h)}${!laGui(h) && saleCua(h) ? `<span class="mo" translate="no">${esc(tenGoi(saleCua(h)))}</span>` : ''}</td>`; if (b === 2) return `<tr class="dkc">${ten}<td data-q>${soO(ban(r, h, n, 2))}</td><td></td></tr>`;
        return `<tr class="dkc${h === TONG ? ' dktg' : ''}">${ten}<td${t != null || laGui(h) ? ' data-q' : ''}>${laGui(h) ? soO(g) : t != null ? `<b>${soO(t) || '0'}</b>${dd != null ? `<span class="mo">${p(`đặt ${sth(dd)}`)}</span>` : ''}` : h === TONG ? oTong(r, n) : o(['ban', n, r.ten, h], g > .04 ? o_(gonSo(g)) : '', `${r.ten}, ${tenH(h)}, ${ngayC(n)}, số thùng`)}</td><td class="mo_" data-q>${laGui(h) ? '' : soO(g)}</td><td></td></tr>`; }).join('');
      return `<tr class="dkng${mo_ ? ' dinh2' : ''}${n === homNay() ? ' nay' : ''}"><td class="name"><button type="button" class="dkx" data-lam="mo" data-k="${key}" aria-expanded="${!!mo_}">${ic('phai')}<span>${tenNgay(n)}</span></button></td><td data-q><b${x.tay ? ' class="dktay"' : ''}>${soO(x.ban) || '0'}</b></td>${b === 3 ? `<td class="mo_" data-q>${sth(cu(n))}</td>` : ''}<td data-q>${veNhap(x.nhap)}${veTon(x)}</td></tr>${kenh}`;
    });
    return `<table class="dkb dkn3"><thead><tr><th class="name">Ngày</th><th>${b === 3 ? 'Đặt' : 'Bán'}</th>${b === 3 ? '<th>Tuần trước</th>' : ''}<th>Tồn</th></tr></thead><tbody>${dong.join('')}<tr class="tt"><td class="name">Tổng</td><td data-q><b>${sth(tong(w.map(n => k.d[n]?.ban || 0)))}</b></td>${b === 3 ? `<td class="mo_" data-q>${sth(tong(w.map(cu)))}</td>` : ''}<td></td></tr></tbody></table>${b === 3 ? `<div class="dkn2"><button type="button" class="them" data-lam="hop" data-hop="dkkenh" data-id="${esc(r.ten)}">${ic('cong')}Thêm kênh</button></div>` : ''}`;
  };
  const phu = (r, k) => cauCon([r]) + ', ' + cauHet([k]);
  return cacThe().map(([the, ds]) => { const ks = ds.map(r => chay(r, b)); return ds.length === 1 ? theDoc(b, the, the, phu(ds[0], ks[0]), () => ngayDoc(ds[0], ks[0])) : theDoc(b, the, the, cauCon(ds) + ', ' + cauHet(ks), () => ds.map((r, i) => theDoc(b, '/' + r.ten, r.ten, phu(r, ks[i]), () => ngayDoc(r, ks[i]), 'con')).join('')); }).join('');
}
mqHep.addEventListener('change', () => { if (S.tab === 'du-kien') DH.ve(); });

const loaiCua = r => { const them = (kh().loai?.[r.ten] || []).map(x => x.ten); return r.nhom === DAU ? [r.ten] : [...new Set([...r.loai.map(x => x.ten), ...them, ...cacTuan().flatMap(m => T.chuoiNgay(m, T.luiNgay(m, 6))).flatMap(n => Object.keys(kh().nhap?.[n]?.[r.ten] || {}))])].sort(abc); };
function bangNhap() {
  const dong = []; if (!hep()) for (const [the, ds] of cacThe()) {
    const v = n => tong(ds.map(r => tong(Object.values(kh().nhap?.[n]?.[r.ten] || {})))); dong.push(`<tr class="dkthe">${nut(1, the, the, cauCon(ds))}${cot((n, c) => `<td data-q class="${c}">${dam(v(n))}</td>`, w => `<td data-q class="tt">${dam(tong(w.map(v)))}</td>`)}</tr>`); if (!S.mo[khoa(1, the)]) continue;
    for (const r of ds) for (const l of loaiCua(r)) { const x = n => kh().nhap?.[n]?.[r.ten]?.[l] || 0, c = r.nhom === DAU ? r.ton : tong(r.loai.filter(y => y.ten === l).map(y => y.thung)), bo = (kh().loai?.[r.ten] || []).some(y => y.ten === l) || r.nhom === DAU && r.them;
      dong.push(`<tr class="dkc"><td class="name">${esc(l)}<span class="mo">${p(`còn ${sth(c)} thùng`)}</span>${bo ? `<button type="button" class="them do" data-lam="dkbo" data-sp="${esc(r.ten)}" data-l="${esc(l)}">Bỏ</button>` : ''}</td>${cot((n, k) => `<td class="${k}">${o(['nhap', n, r.ten, l], '', `${l}, nhập ${ngayC(n)}, số thùng`)}</td>`, w => `<td data-q class="tt">${dam(tong(w.map(x)))}</td>`)}</tr>`); }
    const r = ds[0]; dong.push(cuoiDong(`<button type="button" class="them" data-lam="hop" data-hop="dkloai" data-id="${esc(r.ten)}">${ic('cong')}Thêm loại</button>${ds.length === 1 && r.them ? `<button type="button" class="them do" data-lam="dkbo" data-sp="${esc(r.ten)}">Bỏ sản phẩm</button>` : ''}`));
  }
  return `<section class="cach dkw"><div class="dautm"><h2>1. Dự kiến nhập</h2><button class="them" data-lam="hop" data-hop="dkthem">${ic('cong')}Thêm sản phẩm</button></div><p class="mo nho duoi_">Gõ số thùng vào ngày hàng về, tồn ở bảng 2 và 3 tự cộng từ ngày đó.</p>
  <label class="dkbd"><span>Tuần bắt đầu</span><select class="oc" data-dkbd aria-label="Tuần bắt đầu">${[...new Set([batDau(), ...Array.from({ length: 9 }, (_, i) => T.luiNgay(nay(), 7 * i))])].sort().map(m => `<option value="${m}" ${m === batDau() ? 'selected' : ''}>${soTuan(m)}, ${khoangTuan(m)}</option>`).join('')}</select></label>${bang(1, dong)}</section>`;
}
/* Ký gửi gõ tay từng ngày, một chỗ, bảng 2 và bảng 3 cùng trừ. */
function bangGui() {
  const ss = saleGui(), dong = []; if (!ss.length) return '';
  if (!hep()) for (const [the, ds] of cacThe()) {
    const v = n => tong(ds.map(r => tong(ss.map(s => guiO(r, s, n))))); dong.push(`<tr class="dkthe">${nut('g', the, the, cauGui(ds) || cauCon(ds))}${cot((n, c) => `<td data-q class="${c}">${dam(v(n))}</td>`, w => `<td data-q class="tt">${dam(tong(w.map(v)))}</td>`)}</tr>`); if (!S.mo[khoa('g', the)]) continue;
    for (const r of ds) { const vr = n => tong(ss.map(s => guiO(r, s, n))); if (ds.length > 1) dong.push(`<tr class="dkl2"><td class="name"><div class="dktn"><b>${p(esc(r.ten))}</b><span class="mo">${cauGui([r])}</span></div></td>${cot((n, c) => `<td data-q class="${c}">${dam(vr(n))}</td>`, w => `<td data-q class="tt">${dam(tong(w.map(vr)))}</td>`)}</tr>`); for (const s of ss) dong.push(`<tr class="dkc"><td class="name"><span translate="no">${esc(tenGoi(s))}</span></td>${cot((n, c) => `<td class="${c}">${o(['kyGui', n, r.ten, s], '', `${r.ten}, ký gửi ${tenGoi(s)}, ${ngayC(n)}, số thùng`)}</td>`, w => `<td data-q class="tt">${dam(tong(w.map(n => guiO(r, s, n))))}</td>`)}</tr>`); }
  }
  return `<section class="cach dkw"><div class="dautm"><h2>Ký gửi</h2></div><p class="mo nho duoi_">Gõ số thùng bán mỗi ngày, bảng 2 và 3 cùng trừ vào tồn. Ô trống là chưa trừ.${khoGui() ? ` ${p(`"Theo kho xuất" là kho xuất trừ số bán trực tiếp và khách sỉ, bình quân ${ngan(khoGui().tu)}–${ngan(khoGui().den)}, tính chung các bạn. Có thể lẫn hàng tặng nên chỉ để tham khảo.`)}` : ''}</p>${bang('g', dong)}</section>`;
}
/* Bảng 2 và bảng 3 chung một khung. */
function bangBan(b) {
  const dong = [], ngayCo = n => coThat(n), loc = b === 3 && S.dksale || '';
  const gop = (ks, n) => { const x = { ban: 0, nhap: 0, thieu: 0 }; for (const k of ks) { const y = k.d[n]; if (!y) continue; x.ban += y.ban; x.nhap += y.nhap; x.thieu += y.thieu || 0; x.tay ||= y.tay; if (y.ton != null) x.ton = (x.ton || 0) + y.ton; } return x; };
  const cuNgay = (ds, n) => tong(ds.map(r => tong(cacKenh(r, 2).filter(h => h !== TANG).map(h => goc(r, h, n)))));
  const dongTong = (ds, ks) => cot((n, c) => { const x = gop(ks, n), cu = b === 3 ? cuNgay(ds, n) : 0; return `<td data-q class="${c}"><b${x.tay ? ' class="dktay"' : ''}>${soO(x.ban) || '<span class="mo">0</span>'}</b>${b === 3 ? `<span class="mo">${sth(cu)}</span>` : ''}${veNhap(x.nhap)}${veTon(x)}</td>`; }, w => `<td data-q class="tt"><b>${sth(tong(w.map(n => gop(ks, n).ban)))}</b>${b === 3 ? `<span class="mo">${sth(tong(w.map(n => cuNgay(ds, n))))}</span>` : ''}</td>`);
  const kenh = (r, k) => {
    for (const h of k.ks) {
      if (loc && h !== TONG && saleCua(h) !== loc && h !== GUI + loc) continue; if (laGui(h) && !cacTuan().some(m => T.chuoiNgay(m, T.luiNgay(m, 6)).some(n => goc(r, h, n)))) continue;
      dong.push(`<tr class="dkc${h === TONG ? ' dktg' : ''}"><td class="name">${tenK(h)}${!laGui(h) && saleCua(h) ? `<span class="mo" translate="no">${esc(tenGoi(saleCua(h)))}</span>` : ''}</td>${cot((n, c) => {
        const t = that(r, h, n), g = goc(r, h, n), dd = dat(r, h, n); if (b === 2 || laGui(h)) return `<td data-q class="${c}">${soO(ban(r, h, n, 2))}</td>`;
        return t != null ? `<td class="${c}" data-q><b>${soO(t) || '0'}</b>${dd != null ? `<span class="mo">${p(`đặt ${sth(dd)}`)}</span>` : `<span class="mo">${sth(g)}</span>`}</td>` : `<td class="${c}">${h === TONG ? oTong(r, n) : o(['ban', n, r.ten, h], g > .04 ? o_(gonSo(g)) : '', `${r.ten}, ${tenH(h)}, ${ngayC(n)}, số thùng`)}<span class="mo" data-q>${dd != null || h === TONG && coGo(r, n) ? sth(g) : ''}</span></td>`;
      }, w => `<td data-q class="tt">${dam(tong(w.map(n => ban(r, h, n, b))))}${b === 3 ? `<span class="mo">${soO(tong(w.map(n => goc(r, h, n))))}</span>` : ''}</td>`)}</tr>`);
    }
    if (b === 3) dong.push(cuoiDong(`<button type="button" class="them" data-lam="hop" data-hop="dkkenh" data-id="${esc(r.ten)}">${ic('cong')}Thêm kênh</button>`));
  };
  if (!hep()) for (const [the, ds] of cacThe()) {
    const ks = ds.map(r => chay(r, b)), mo_ = S.mo[khoa(b, the)], mot = ds.length === 1; dong.push(`<tr class="dkthe${mo_ && mot ? ' dinh' : ''}">${nut(b, the, the, cauCon(ds) + ', ' + cauHet(ks))}${dongTong(ds, ks)}</tr>`); if (!mo_) continue;
    if (mot) kenh(ds[0], ks[0]); else ds.forEach((r, i) => { const m2 = S.mo[khoa(b, '/' + r.ten)]; dong.push(`<tr class="dkl2${m2 ? ' dinh' : ''}">${nut(b, '/' + r.ten, r.ten, cauCon([r]) + ', ' + cauHet([ks[i]]))}${dongTong([r], [ks[i]])}</tr>`); if (m2) kenh(r, ks[i]); });
  }
  const mau = tuanMau(), ss = [...new Set(C().he.filter(h => h.kenh !== 'Ký gửi').map(h => h.sale).filter(Boolean))].sort((x, y) => abc(tenGoi(x), tenGoi(y))), w0 = cacTuan();
  return `<section class="cach dkw"><div class="dautm"><h2>${b === 2 ? '2. Căn cứ theo số lượng bán tuần trước' : '3. Số bạn đặt cho từng kênh'}</h2></div><p class="mo nho duoi_">${b === 2 ? p(`Số thùng bán đúng thứ đó của ${soTuan(mau)}, ${khoangTuan(mau)}.`) : p('Số mờ trong ô là số bán tuần trước, gõ đè lên để đặt target. Gõ rồi thì ô tô xanh, số tuần trước chuyển xuống dưới.') + ' ' + p('Gõ thẳng vào dòng Tổng thì số hiện đỏ và tồn tính theo số đó, xóa đi thì về lại tổng các kênh.')} <span class="dkton">${p('Đỏ nền vàng')}</span> ${p('là tồn cuối ngày')}. ${T.chuoiNgay(w0[0], T.luiNgay(w0[TUAN - 1], 6)).some(ngayCo) ? p('Ngày đã có sổ thì hiện số bán thật.') : ''}</p>
  ${b === 3 ? `<label class="dkbd"><span>Xem kênh của</span><select class="oc" data-dksale aria-label="Xem kênh của"><option value="">Tất cả sale</option>${ss.map(s => `<option value="${esc(s)}" ${s === loc ? 'selected' : ''} translate="no">${esc(tenGoi(s))}</option>`).join('')}</select></label>` : ''}${bang(b, dong)}</section>`;
}
const than = () => (hep() ? chonTuan() : '') + bangNhap() + bangGui() + bangBan(2) + bangBan(3);
function dauTrang() {
  const f = fileMoi(), k = hienCo().map(r => ({ r, h: chay(r, 3).het })).filter(x => x.h).sort((a, b) => a.h < b.h ? -1 : 1), cu = f && T.cachNgay(f.ngay, homNay()), ds = k.filter(x => x.h === k[0].h);
  return `<h1>${!f ? 'Chưa có số tồn kho' : k.length ? `${ds.map(x => p(esc(x.r.ten))).join(', ')} ${p(`hết hàng sớm nhất, ${ngayC(k[0].h)}`)}` : 'Đủ hàng bán trong 4 tuần'}</h1><p>${f ? p(`Tồn kho sáng ${ngan(f.ngay)}.`) : 'Nạp file kho để tính.'} ${p('Mọi số tính bằng thùng.')}</p>${cu > 1 ? `<p>${p(`File kho đã ${cu} ngày, nạp file mới để số đúng hơn.`)}</p>` : ''}`;
}
const trang = () => { const nho = hienCo().find(r => r.ten === 'Nho mẫu đơn'); return `<section class="bang"><div class="rong"><div data-q>${dauTrang()}</div><div class="hanh"><button class="nut" data-lam="dkxuat">${ic('tai')}Xuất Excel</button></div></div></section>${khongKho()}${canhKho(1)}<div class="rong dktr">${than()}${nho ? `<p class="mo nho tren_">${p(`Nho nhiều cỡ thùng nên từ bảng ký gửi trở xuống quy hết ra thùng ${o_(nho.kg)} kg.`)}</p>` : ''}</div>`; };
/* Đang gõ: vẽ lại ở ngoài rồi chép riêng các con số vào trang, ô nhập và con trỏ giữ nguyên. */
function veKQ() {
  const goc_ = document.querySelector('.dktr')?.parentNode, moi = document.createElement('template'); if (!goc_) return; moi.innerHTML = trang();
  const chep = (x, y) => { const a = [...x.querySelectorAll('[data-q]')], b = [...y.querySelectorAll('[data-q]')]; if (a.length !== b.length) return false; a.forEach((e, i) => { const m = b[i].innerHTML; if (e._q !== m) { e.innerHTML = m; e._q = m; } }); const c = [...x.querySelectorAll('.dkt')], d = [...y.querySelectorAll('.dkt')]; c.forEach((e, i) => { if (!d[i]) return; e.placeholder = d[i].placeholder; e.classList.toggle('tinh', d[i].classList.contains('tinh')); }); return true; };
  chep(goc_.querySelector('.bang'), moi.content.querySelector('.bang')); const kh_ = moi.content.querySelectorAll('.dkcu,.dkdoc');
  /* Bảng có thêm hay bớt dòng thì thay cả bảng, trừ bảng đang gõ. */
  goc_.querySelectorAll('.dkcu,.dkdoc').forEach((x, i) => { if (!chep(x, kh_[i]) && !x.contains(document.activeElement)) x.innerHTML = kh_[i].innerHTML; });
}

/* ---------- Cuộn: các khung đi ngang cùng nhau, vẽ lại trang thì giữ nguyên chỗ đang xem ---------- */
let ngang = null; const doc_ = {}, RONG = 66, trai = n => T.cachNgay(batDau(), n) * RONG + Math.floor(T.cachNgay(batDau(), n) / 7) * RONG;
const veNutTuan = () => { const i = Math.min(TUAN - 1, Math.max(0, Math.floor((ngang + RONG * 1.5) / (RONG * 8)))); for (const x of document.querySelectorAll('.dktu button')) x.setAttribute('aria-pressed', +x.dataset.i === i); };
const datCuon = () => { const ds = document.querySelectorAll('.dkcu'); if (!ds.length) return; ngang ??= Math.max(0, homNay() < batDau() ? 0 : trai(homNay())); for (const e of ds) { e.style.setProperty('--th', e.querySelector('thead').offsetHeight + 'px'); e.scrollLeft = ngang; if (doc_[e.dataset.b]) e.scrollTop = doc_[e.dataset.b]; } veNutTuan(); };
let dangKeo = null, thoi = 0;
document.addEventListener('scroll', e => { const x = e.target; if (!x.classList?.contains('dkcu')) return; doc_[x.dataset.b] = x.scrollTop; if (dangKeo && dangKeo !== x) return; if (Math.abs(x.scrollLeft - (ngang || 0)) < 1) return; dangKeo = x; clearTimeout(thoi); thoi = setTimeout(() => { dangKeo = null; }, 120); ngang = x.scrollLeft; for (const y of document.querySelectorAll('.dkcu')) if (y !== x) y.scrollLeft = ngang; veNutTuan(); }, true);
/* Nhảy ô bằng Tab thì trình duyệt cuộn lửng giữa cột, kéo tiếp cho tròn cột. */
document.addEventListener('focusin', e => { const c = e.target.dataset?.dk && e.target.closest('.dkcu'); if (c) requestAnimationFrame(() => { c.scrollLeft = Math.ceil((c.scrollLeft - 1) / RONG) * RONG; }); });
new MutationObserver(() => { if (S.tab === 'du-kien' && hep()) { const d = document.getElementById('dau').offsetHeight, t = document.querySelector('.dktd'); if (t) { t.style.top = d + 'px'; t.parentNode.style.setProperty('--dt', d + t.offsetHeight + 'px'); } return; } if (S.tab === 'du-kien' && document.querySelector('.dkcu') && !document.querySelector('.dkcu').dataset.roi) { for (const e of document.querySelectorAll('.dkcu')) e.dataset.roi = 1; datCuon(); } }).observe(document.getElementById('trang'), { childList: true });

/* ---------- Xuất Excel: bốn tờ, tổng và tồn là công thức nên sửa số trong file thì tự tính lại ---------- */
function xuatDk() {
  const V = (v, s) => ({ v: v ?? null, s }), F = (f, v, s) => ({ v: v ?? null, f, s }), N = '#,##0.#', D_ = { dam: 1, mau: 'FFFFFF', nen: '1D5B3A', xuong: 1, giua: 1 }, SO = { so: N }, DAM = { so: N, dam: 1, nen: 'EAF3E6' }, GO = { so: N, nen: 'D9EED8', dam: 1 }, TON = { so: N, dam: 1, mau: 'B00020', nen: 'FFE566' }, MO = { mau: '5C6F63' }, TAY = { so: N, dam: 1, mau: 'B00020', nen: 'EAF3E6' }, TIEU = { dam: 1, co: 15 };
  const w = cacTuan(), ngay = w.flatMap(m => T.chuoiNgay(m, T.luiNgay(m, 6))), H = 4, C0 = 4, cotN = i => T.tenCot(C0 + i + Math.floor(i / 7)), tr = v => v == null ? null : Math.round(v * 10) / 10;
  const hang = (a, f, tuan) => [...a, ...w.flatMap((_, t) => [...ngay.slice(t * 7, t * 7 + 7).map((n, i) => f(n, t * 7 + i)), tuan(t)])], tongT = (r, f, s = DAM) => t => F(`SUM(${cotN(t * 7)}${r}:${cotN(t * 7 + 6)}${r})`, tr(tong(ngay.slice(t * 7, t * 7 + 7).map(f))), s);
  const dau = (ten, ghi, c) => [[V(ten, TIEU)], [V(ghi, MO)], hang([null, null, null, null], (n, i) => i % 7 ? null : V(soTuan(n), { dam: 1 }), () => null), hang(c.map(x => V(x, D_)), n => V(ngayC(n), D_), () => V('Tổng', D_))];
  const to = (ten, dong) => ({ ten, dinh: [H, C0], loc: [H, dong.length], rong: [16, 26, 14, 10, ...w.flatMap(() => [8, 8, 8, 8, 8, 8, 8, 9])], dong }), T1 = '1. Dự kiến nhập';
  const d1 = dau('Dự kiến nhập', 'Số thùng thật của từng loại, theo ngày hàng về.', ['Sản phẩm', 'Loại', 'Kg một thùng', 'Tồn hiện tại']), cho = {};
  for (const [the, ds] of cacThe()) for (const r of ds) for (const l of loaiCua(r)) { const x = n => kh().nhap?.[n]?.[r.ten]?.[l] || 0, i = d1.length + 1; (cho[r.ten] ||= []).push([i, (kgCua(r, l) || r.kg) / r.kg]); d1.push(hang([the, l, V(kgCua(r, l) || r.kg, { so: '0.##' }), V(tr(r.nhom === DAU ? r.ton : tong(r.loai.filter(y => y.ten === l).map(y => y.thung))), SO)], n => V(x(n) || null, x(n) ? GO : SO), tongT(i, x))); }
  const dg = dau('Ký gửi', 'Số thùng gõ tay mỗi ngày. Ô trống là chưa trừ vào tồn.', ['Sản phẩm', 'Loại', 'Sale', 'Kg một thùng']);
  for (const [the, ds] of cacThe()) for (const r of ds) for (const s of saleGui()) { const i = dg.length + 1, x = n => guiO(r, s, n); dg.push(hang([the, r.ten, tenGoi(s), V(r.kg, { so: '0.##' })], n => V(x(n) || null, x(n) ? GO : SO), tongT(i, x))); }
  const banB = b => {
    const mau = tuanMau(), d = dau(b === 2 ? 'Căn cứ theo số lượng bán tuần trước' : 'Số đặt cho từng kênh', b === 2 ? `Mỗi ngày lấy đúng thứ đó của ${soTuan(mau)} (${khoangTuan(mau)}). Ngày đã có sổ là số bán thật.` : 'Ô xanh là target đã gõ, ô thường là số bán tuần trước, tổng đỏ là tổng gõ tay. Ngày đã có sổ là số bán thật.', ['Sản phẩm', 'Kênh', 'Sale', 'Tồn đầu']);
    for (const [, ds] of cacThe()) for (const r of ds) {
      const k = chay(r, b), a = d.length + 1; let iT = 0; for (const h of k.ks) { const i = d.length + 1, x = n => ban(r, h, n, b); if (h === TONG) { iT = i; d.push(hang([V(r.ten, DAM), V(tenH(h), DAM), V(null, DAM), V(null, DAM)], (n, j) => tayTong(r, n) ? V(tr(x(n)), TAY) : i > a ? F(`SUM(${cotN(j)}${a}:${cotN(j)}${i - 1})`, tr(x(n)), DAM) : V(0, DAM), tongT(i, x))); continue; } d.push(hang([r.ten, h === TANG ? 'Hàng tặng' : laGui(h) ? 'Ký gửi' : h, h === TANG ? null : tenGoi(laGui(h) ? h.slice(GUI.length) : saleCua(h) || '') || null, null], n => V(tr(x(n)) || null, b === 3 && that(r, h, n) == null && dat(r, h, n) != null ? GO : SO), tongT(i, x))); }
      const z = d.length, R = z + 1, bn = n => k.d[n]?.ban || 0, tf = (f, s) => t => { const c = T.tenCot(C0 + t * 8 + 7); return f(c, t, s); };
      d.push(hang([V(r.ten, DAM), V('Tổng bán', DAM), V(null, DAM), V(null, DAM)], (n, i) => z >= a ? F(iT ? `${cotN(i)}${iT}${z > iT ? `+SUM(${cotN(i)}${iT + 1}:${cotN(i)}${z})` : ''}` : `SUM(${cotN(i)}${a}:${cotN(i)}${z})`, tr(bn(n)), DAM) : V(0, DAM), tongT(R, bn)));
      if (b === 3) { const cu = n => tong(cacKenh(r, 2).filter(h => h !== TANG).map(h => goc(r, h, n))); d.push(hang([r.ten, V('Bán tuần trước', MO), null, null], n => V(tr(cu(n)), { so: N, mau: '5C6F63' }), tongT(R + 1, cu, SO))); }
      const I = d.length + 1, nh = n => nhapNgay(r, n); d.push(hang([r.ten, 'Hàng nhập', null, null], (n, i) => cho[r.ten] ? F(cho[r.ten].map(([y, f]) => `'${T1}'!${cotN(i)}${y}${Math.abs(f - 1) > 1e-6 ? '*' + Math.round(f * 1e4) / 1e4 : ''}`).join('+'), tr(nh(n)), SO) : V(null, SO), tongT(I, nh, SO)));
      const J = I + 1, co = ngay.findIndex(n => n >= r.ngay), dauT = ngay[0] <= r.ngay ? r.ton : k.d[T.luiNgay(ngay[0], -1)]?.ton ?? r.ton;
      d.push(hang([V(r.ten, TON), V('Tồn cuối ngày', TON), V(null, TON), V(tr(dauT), TON)], (n, i) => co < 0 || i < co ? V(null, TON) : F(`MAX(0,${i === co ? `D${J}` : cotN(i - 1) + J}+${cotN(i)}${I}-${cotN(i)}${R})`, tr(k.d[n].ton), TON), () => V(null, TON)));
    }
    return d;
  };
  return { ten: `Dự kiến ${soTuan(w[0])}-${soTuan(w[TUAN - 1])}.xlsx`, sheets: [to(T1, d1), to('Ký gửi', dg), to('2. Theo tuần trước', banB(2)), to('3. Đặt cho từng kênh', banB(3))] };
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
  dktuan: e => { if (hep()) { S.dktuan = +e.dataset.i; DH.ve(); return; } const x = +e.dataset.i * RONG * 8, y = e.closest('.dkw').querySelector('.dkcu'); y.scrollTo({ left: x, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  dkxuat: () => DH.xuat(xuatDk),
  /* Bỏ một loại hay cả sản phẩm đã tự thêm, kèm số đã gõ cho nó. */
  dkbo: e => { const { sp, l } = e.dataset, r = tim(sp), cu = structuredClone(kh()), ca = !l || r.nhom === DAU; sua(k => { if (ca) { k.them = (k.them || []).filter(x => x.ten !== sp); for (const g of ['nhap', 'ban', 'kyGui']) for (const n in k[g] || {}) delete k[g][n][sp]; for (const g of ['loai', 'kenhThem']) if (k[g]) delete k[g][sp]; } else { k.loai[sp] = k.loai[sp].filter(x => x.ten !== l); for (const n in k.nhap || {}) if (k.nhap[n][sp]) delete k.nhap[n][sp][l]; } }); luu(); tin('Đã bỏ ' + (ca ? sp : l) + ' khỏi trang.', 'Hoàn tác', () => { nhap = cu; luu(); }); }
};
const nhanO = e => { const v = so(e.value), sai = !!e.value.trim() && (v == null || v < 0); e.setAttribute('aria-invalid', sai); e.classList.toggle('co', !!e.value.trim() && !sai); if (sai) return false; datO(JSON.parse(e.dataset.dk), v); return true; };
document.addEventListener('input', e => { if (e.target.dataset?.dk && nhanO(e.target)) veKQ(); });
document.addEventListener('change', e => { const t = e.target; if (t.dataset?.dk) { if (nhanO(t)) luu(); else tin('Ô này cần là số, ví dụ 1.200 hoặc 12,5.'); } if (t.matches?.('[data-dkbd]')) { sua(k => { if (t.value === nay()) delete k.batDau; else k.batDau = t.value; }); ngang = 0; S.dktuan = null; luu(); DH.ve(); } if (t.matches?.('[data-dksale]')) { S.dksale = t.value; DH.ve(); } });
/* Đi giữa các ô như Excel: Tab sang ô bên cạnh, Enter hay mũi tên xuống thì xuống ô dưới, thêm Shift hay mũi tên lên thì ngược lại. */
const sangO = (e, k, lui) => {
  const bang_ = e.closest('table'), ds = [...bang_.querySelectorAll('[data-dk]')]; if (k === 'ngang') return ds[ds.indexOf(e) + (lui ? -1 : 1)];
  const c = e.closest('td').cellIndex, hang = [...bang_.tBodies[0].rows]; for (let i = hang.indexOf(e.closest('tr')) + (lui ? -1 : 1); hang[i]; i += lui ? -1 : 1) { const x = hang[i].cells[c]?.querySelector('[data-dk]'); if (x) return x; }
};
document.addEventListener('keydown', e => {
  const t = e.target; if (!t.dataset?.dk || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return; const doc = { Enter: e.shiftKey, ArrowDown: false, ArrowUp: true }[e.key]; if (doc === undefined && e.key !== 'Tab') return;
  const x = sangO(t, e.key === 'Tab' ? 'ngang' : 'doc', e.key === 'Tab' ? e.shiftKey : doc); if (x) { e.preventDefault(); x.focus(); x.select(); } else if (e.key === 'Enter') { e.preventDefault(); t.blur(); }
});
document.addEventListener('focusout', e => { if (e.target.dataset?.dk) setTimeout(() => { if (!document.activeElement?.dataset?.dk) DH.xinVe(); }, 60); });
DH.DK = { trang, veKQ, sanPham, chay, tim, HOP, LAM, cacKenh, tuanMau };
}
