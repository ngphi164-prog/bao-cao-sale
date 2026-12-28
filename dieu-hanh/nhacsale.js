/* Việc cần nhắc sale, tính từ sổ bán hàng theo từng cửa hàng. Trang Kênh dùng.
   So 7 ngày gần nhất (tính tới ngày cuối có sổ của tuần đang xem) với 7 ngày liền trước và nhịp đặt 28 ngày trước đó. Gộp theo nhóm hàng, so và ghi theo đơn vị bán (hộp, gói, kg…), không gồm hàng tặng và ký gửi.
   Nhóm bán bằng nhiều đơn vị thì ghi đủ từng đơn vị, còn mức tăng giảm so bằng kg. Thứ tự nặng nhẹ giữa các nhóm hàng cũng xếp bằng kg.
   Bốn loại việc của một nhóm hàng:
     nhip   đang đặt đều mà ngưng từ 3 ngày trở lên, dài ít nhất gấp rưỡi nhịp thường ngày
     bo     tuần trước hoặc đa số các tuần trước có đặt, 7 ngày qua không đặt
     giam   còn đặt nhưng dưới 60% tuần trước và dưới 70% mức bình quân
     chua   28 ngày qua chưa lấy lần nào trong khi đa số cửa hàng cùng kênh đang lấy
   Cả cửa hàng, hoặc cả kênh ở một khu vực, không có đơn thì chỉ nói một dòng. */
{
'use strict';
const { T, S, D, C, cfg, tin, tinh, esc, ic, sl, ngan, homNay, ngayXem, cuaHangNgay, saleCua, tenGoi, tenCh, maCua, soTuan, canNgay, tonDung, tatCa, NG, KHO_CHUNG } = DH;
const VUNG = ['HCM', 'HN'], GOP = 7, NEN = 28, XA = 45;
/* Ngày cuối có sổ, không vượt quá tuần đang xem. */
const mocNhac = () => { const c = T.luiNgay(T.dauTuan(ngayXem()), 6); return [...D.ngay.keys()].filter(n => n <= c && D.ngay.get(n).ch).sort().pop() || null; };
/* Nhóm hàng kho sắp hết thì không nhắc sale bán thêm. Chỉ biết được khi xem tới ngày mới nhất. */
const sapHet = moc => { if (moc !== [...D.ngay.keys()].sort().pop()) return new Set(); try { const du = T.duNgay(tatCa()); return new Set(du.length ? T.phuTon(tonDung(), du, C(), NG()).filter(x => x.du != null && x.du < 2).map(x => x.nhom) : []); } catch { return new Set(); } };
function nhacSale() {
  const moc = mocNhac(); return tinh('nhac' + moc, () => {
    if (!moc) return { moc, ds: [], het: [] };
    const ngays = T.chuoiNgay(T.luiNgay(moc, 1 - XA), moc); canNgay(ngays); const cu = i => T.cachNgay(i, moc), c = C(), si = c.macDinh, het = sapHet(moc), kenh = {}, gap = new Set();
    for (const n of ngays) if (D.ngay.has(n)) for (const o of cuaHangNgay(n)) {
      if (c.kyGui(o.ht) || !T.laHang(o.mat) || o.tang || !(o.kgq > 0)) continue; const nh = T.nhomCua(o.mat), x = (kenh[o.ht] ||= [{}, {}])[o.bac][o.ten] ||= { ten: o.ten, v: o.bac, ht: o.ht, ngay: {}, nhom: {}, dv: {} };
      x.ngay[n] = (x.ngay[n] || 0) + o.kgq; const g = x.nhom[nh] ||= {}; g[n] = (g[n] || 0) + o.kgq; const u = (x.dv[nh] ||= {})[o.dvq] ||= {}; u[n] = (u[n] || 0) + (o.slq || 0);
    }
    /* m = { ngày: kg } -> 7 ngày qua, 7 ngày trước đó, bình quân tuần và số ngày đặt của 28 ngày nền, số ngày từ lần đặt cuối */
    const do_ = m => { const r = { t0: 0, t1: 0, d0: 0, d1: 0, nen: 0, dn: 0, tn: new Set(), cuoi: null }; for (const n in m) { const k = cu(n); if (!r.cuoi || n > r.cuoi) r.cuoi = n; if (k < GOP) { r.t0 += m[n]; r.d0++; } else if (k < GOP + NEN) { if (k < 2 * GOP) { r.t1 += m[n]; r.d1++; } r.nen += m[n]; r.dn++; r.tn.add(Math.floor(k / 7)); } } r.bq = r.nen / 4; r.im = r.cuoi ? cu(r.cuoi) : null; r.gian = r.dn ? NEN / r.dn : null; return r; };
    /* Số theo đơn vị bán của một nhóm: [[đơn vị, 7 ngày qua, 7 ngày trước đó, bình quân tuần]]; mot = nhóm này chỉ bán bằng một đơn vị */
    const theoDv = m => Object.entries(m).map(([dv, x]) => { const r = do_(x); return [dv, r.t0, r.t1, r.bq]; }).filter(x => x[1] || x[2] || x[3]).sort((a, b) => b[3] - a[3]);
    const thuong = x => Object.keys(x.nhom).map(nh => ({ nh, bq: do_(x.nhom[nh]).bq, dv: theoDv(x.dv[nh]) })).filter(y => y.bq > 0 && y.nh !== 'Khác').sort((a, b) => b.bq - a.bq).slice(0, 3);
    const ds = [];
    for (const ht in kenh) for (const v of [0, 1]) {
      const ch = Object.values(kenh[ht][v]).map(x => ({ ...x, r: do_(x.ngay) })); if (!ch.length) continue;
      const dat = ch.filter(x => x.r.d0), cuoi = ch.map(x => x.r.cuoi).sort().pop();
      if (!dat.length) { const w = {}; for (const x of ch) for (const n in x.ngay) w[n] = (w[n] || 0) + x.ngay[n]; ds.push({ ht, v, loai: 'kenh', cuoi, im: cu(cuoi), nang: Object.values(w).reduce((a, b) => a + b, 0) / XA * 7, soCh: ch.length }); continue; }
      const coKho = dat.some(x => x.ten.startsWith(KHO_CHUNG)), dem = {}; for (const x of dat) for (const nh in x.nhom) if (Object.keys(x.nhom[nh]).some(n => cu(n) < GOP)) dem[nh] = (dem[nh] || 0) + 1;
      for (const x of ch) {
        const deu = x.r.tn.size >= 2 && x.r.dn >= (ht === si ? 3 : 2);
        if (!x.r.d0) { if (deu && x.r.im < (coKho ? 14 : 21)) ds.push({ ht, v, ten: x.ten, loai: 'cua', cuoi: x.r.cuoi, im: x.r.im, thuong: thuong(x), nang: Math.max(x.r.bq, x.r.t1) }); continue; }
        const viec = [];
        for (const nh in x.nhom) {
          if (nh === 'Khác') continue; const r = do_(x.nhom[nh]); if (Math.max(r.bq, r.t1) < .4) continue; const dv = theoDv(x.dv[nh]), s = dv.length === 1 ? { t0: dv[0][1], t1: dv[0][2], bq: dv[0][3] } : r, them = o => het.has(nh) ? gap.add(nh) : viec.push({ nh, dv, ...r, ...o });
          if (!r.d0) { if (r.tn.size >= 2 && (r.t1 || r.tn.size >= 3)) them({ loai: 'bo', nang: Math.max(r.bq, r.t1) }); }
          else if (r.im >= 3 && r.dn >= 6 && r.im >= 1.5 * r.gian) them({ loai: 'nhip', nang: r.bq / 7 * r.im });
          else if (r.t1 >= 5 && s.t0 < s.t1 * .6 && s.t0 < s.bq * .7) them({ loai: 'giam', nang: r.t1 - r.t0 });
        }
        if (ht !== si && dat.length >= 4 && !x.ten.startsWith(KHO_CHUNG) && x.r.dn >= 2) for (const nh in dem) if (nh !== 'Khác' && !x.nhom[nh] && dem[nh] >= dat.length * .6) het.has(nh) ? gap.add(nh) : viec.push({ nh, loai: 'chua', co: dem[nh], tong: dat.length, nang: 0 });
        if (viec.length) ds.push({ ht, v, ten: x.ten, loai: 'hang', viec: viec.sort((a, b) => b.nang - a.nang), nang: viec.reduce((s, y) => s + y.nang, 0) });
      }
    }
    return { moc, ds: ds.sort((a, b) => b.nang - a.nang), het: [...gap] };
  });
}
/* ---------- Câu chữ ---------- */
const tron = (v, dv) => sl(/^kg$/i.test(dv) && v < 20 ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v))), p = t => `<span>${t}</span>`;
/* i = 1: 7 ngày qua, 2: 7 ngày trước đó, 3: bình quân một tuần */
const luong = (dv, i) => dv.filter(x => x[i] > .04).map(x => `${tron(x[i], x[0])} ${esc(x[0].toLowerCase())}`).join(' + ') || '0 ' + esc((dv[0]?.[0] || '').toLowerCase());
/* Tên hai kỳ so sánh: trọn tuần thì gọi WK, tuần đang chạy thì gọi 7 ngày. */
const ky = moc => { const t = T.dauTuan(moc), tron_ = T.luiNgay(t, 6) === moc; return { nay: tron_ ? soTuan(moc) : '7 ngày qua', truoc: tron_ ? soTuan(T.luiNgay(moc, -7)) : '7 ngày trước đó', khoang: `${ngan(T.luiNgay(moc, -6))}–${ngan(moc)}` }; };
const nhipDat = g => g < 1.5 ? 'trước đây gần như ngày nào cũng đặt' : `trước đây khoảng ${Math.round(g)} ngày đặt một lần`;
function cauHang(y, k) {
  const ten = `<b>${esc(y.nh)}</b>: `;
  if (y.loai === 'nhip') return ten + p(`${y.im} ngày chưa đặt`) + ', ' + p(nhipDat(y.gian));
  if (y.loai === 'bo') return ten + (y.t1 ? p(`${k.nay} không đặt`) + ', ' + p(`${k.truoc} ${luong(y.dv, 2)}`) : p(`${y.im} ngày chưa đặt`) + ', ' + p(`trước đó bình quân ${luong(y.dv, 3)} một tuần`));
  if (y.loai === 'giam') return ten + p(`${k.nay} ${luong(y.dv, 1)}, đặt ${y.d0} ngày`) + '; ' + p(`${k.truoc} ${luong(y.dv, 2)}, đặt ${y.d1} ngày`);
  return ten + p('chưa lấy') + ', ' + p(`${y.co}/${y.tong} cửa hàng cùng kênh đang lấy`);
}
const cauCua = (x, k) => p(x.loai === 'kenh' ? `${k.nay} không có đơn nào` : `${k.nay} không có đơn`) + ', ' + p(`đặt gần nhất ${ngan(x.cuoi)}`) + (x.thuong?.length ? '. ' + p('Bình quân một tuần trước đó:') + ' ' + x.thuong.map(y => `${p(esc(y.nh))} ${p(luong(y.dv, 3))}`).join(', ') : '');
const noi = x => x.loai === 'kenh' ? p(`Cả khu vực ${VUNG[x.v]}`) : tenCh(x.ten), cau = (x, k) => x.viec ? x.viec.map(y => cauHang(y, k)) : [cauCua(x, k)];
const tho = h => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const HIEN = 8, DEMDAI = 15, demViec = l => l.reduce((s, x) => s + (x.viec?.length || 1), 0);
/* Danh sách của một kênh: HCM trước, HN sau; trong mỗi khu vực việc nặng nhất đứng trước. */
const xepVung = l => [...l].sort((a, b) => a.v - b.v || (b.loai === 'kenh') - (a.loai === 'kenh') || b.nang - a.nang);
function dsViec(ht, l, k) {
  const id = 'ns|' + ht, het = S.mo[id] || l.length <= HIEN + 2, hien = xepVung(het ? l : [...l].sort((a, b) => (b.loai === 'kenh') - (a.loai === 'kenh') || b.nang - a.nang).slice(0, HIEN));
  let v = -1; return `<ul class="ds nhacs">${hien.map(x => { const dau = x.v !== v ? `<li class="khuv">${VUNG[v = x.v]}</li>` : ''; return dau + `<li><button type="button" data-lam="nhacmo" data-k="${esc(x.ht)}" data-c="${esc(x.ten || '')}"><b>${noi(x)}</b>${cau(x, k).map(c => `<span class="cauv">${c}</span>`).join('')}</button></li>`; }).join('')}</ul>${het ? '' : `<button class="them" data-lam="mo" data-k="${esc(id)}">Xem thêm ${l.length - HIEN} nơi</button>`}`;
}
/* Gom theo bạn sale, rồi theo kênh. ban = chỉ một bạn, ht = chỉ một kênh, cua = chỉ một cửa hàng. */
function gomSale({ ban = '', ht = '', cua = '' } = {}) {
  const r = nhacSale(), m = {}; for (const x of r.ds) { const s = saleCua(x.ht); if (ban && s !== ban || ht && x.ht !== ht || cua && x.ten !== cua) continue; ((m[s] ||= {})[x.ht] ||= []).push(x); }
  const nang = l => l.reduce((a, x) => a + x.nang, 0);
  return { ...r, k: r.moc && ky(r.moc), sale: Object.entries(m).map(([sale, o]) => { const kenh = Object.entries(o).map(([ten, l]) => ({ ten, l, nang: nang(l), so: demViec(l) })).sort((a, b) => b.nang - a.nang); return { sale, kenh, nang: nang(kenh.flatMap(x => x.l)), so: kenh.reduce((a, x) => a + x.so, 0) }; }).sort((a, b) => b.nang - a.nang) };
}
/* Tin gửi cho một bạn sale: luôn là tiếng Việt, chỉ có chữ. */
function tinSale(ban, ht = '') {
  const g = gomSale({ ban, ht }), s = g.sale[0]; if (!s) return '';
  const ra = [`${ban ? tenGoi(ban) + ', các' : 'Các'} mục cần đẩy sale ${g.k.nay} (${g.k.khoang}), so với ${g.k.truoc}:`];
  for (const k of s.kenh) { ra.push('', k.ten.toUpperCase()); const l = [...k.l].sort((a, b) => (b.loai === 'kenh') - (a.loai === 'kenh') || b.nang - a.nang).slice(0, DEMDAI), haiVung = new Set(k.l.map(x => x.v)).size > 1; for (const x of xepVung(l)) ra.push(`- ${tho(noi(x))}${haiVung && x.loai !== 'kenh' && x.v && !/Hà Nội/.test(x.ten) ? ' (HN)' : ''}: ${cau(x, g.k).map(tho).join('; ')}`); if (k.l.length > l.length) ra.push(`- Và ${k.l.length - l.length} nơi khác, xem trong app`); }
  return ra.join('\n');
}
const GHI = g => `<p class="mo nho tren_"><span>So theo đơn vị bán, không gồm hàng tặng và ký gửi.</span> <span>Kênh giao vào kho chung thì chỉ biết tới kho, không biết từng cửa hàng.</span>${g.het.length ? ` <span>Không nhắc vì kho sắp hết:</span> ${g.het.map(x => `<span>${esc(x)}</span>`).join(', ')}.` : ''}</p>`;
const dauG = g => p(`${g.k.nay} (${g.k.khoang}) so với ${g.k.truoc} và nhịp đặt 4 tuần trước.`);
/* Mục ở trang Kênh khi chưa chọn kênh: mỗi bạn sale một nhóm. */
function mucNhac(ban = '') {
  const g = gomSale({ ban }); if (!g.moc) return '';
  return `<section class="cach" id="nhacsale"><div class="dautm"><h2>Cần đẩy sale</h2></div>${!g.sale.length ? '<p class="mo">Mọi cửa hàng đều đặt đúng nhịp.</p>' : `<p class="mo nho duoi_">${dauG(g)} <span>Bấm vào từng bạn để xem, bấm vào một dòng để mở cửa hàng đó.</span></p>${g.sale.map(s => { const id = 'nsb|' + s.sale; return `<details class="gapl bgk" data-mo="${esc(id)}" ${S.mo[id] ?? !!ban ? 'open' : ''}><summary>${ic('phai')}<span class="t"><b translate="no">${esc(tenGoi(s.sale))}</b><span class="mo nho">${s.kenh.map(k => `<span>${esc(k.ten)}</span>`).join(', ')}</span></span><span class="mo nho dem">${p(`${s.so} mục`)}</span></summary><div class="nhacb"><button class="nut phu" data-lam="hop" data-hop="nhac" data-id="${esc(s.sale)}">Soạn tin gửi <span translate="no">${esc(tenGoi(s.sale))}</span></button>${s.kenh.map(k => `<h3>${esc(k.ten)} <span class="mo nho">${p(`${k.so} mục`)}</span></h3>${dsViec(k.ten, k.l, g.k)}`).join('')}</div></details>`; }).join('')}`}${GHI(g)}</section>`;
}
/* Mục trong một kênh, hoặc một cửa hàng của kênh. */
function mucNhacKenh(ht, cua = '') {
  const g = gomSale({ ht, cua }), k = g.sale[0]?.kenh[0]; if (!g.moc || !k && cua) return '';
  return `<div class="nhack"><h3>Cần đẩy sale ${k ? `<span class="mo nho">${p(`${k.so} mục`)}</span>` : ''}</h3>${k ? `<p class="mo nho">${dauG(g)}</p>${cua ? `<ul class="ds nhacs">${k.l.map(x => `<li>${cau(x, g.k).map(c => `<span class="cauv">${c}</span>`).join('')}</li>`).join('')}</ul>` : dsViec(ht, k.l, g.k) + `<button class="nut phu" data-lam="hop" data-hop="nhac" data-id="${esc(g.sale[0].sale)}" data-kenh="${esc(ht)}">Soạn tin gửi <span translate="no">${esc(tenGoi(g.sale[0].sale))}</span></button>`}` : '<p class="mo">Mọi cửa hàng đều đặt đúng nhịp.</p>'}</div>`;
}
const HOP = { nhac: a => { const t = tinSale(a.id, a.kenh || ''); return { ten: 'Tin gửi ' + tenGoi(a.id), than: t ? `<p class="mo">Sửa thoải mái trước khi chép. Tin không có giá vốn, lãi hay doanh số.</p><label class="o"><span>Nội dung</span><textarea id="o-nhac" rows="16" translate="no">${esc(t)}</textarea></label>` : '<p>Không có mục nào cần đẩy.</p>', chan: t ? '<button type="button" class="nut" data-lam="chepnhac">Chép tin</button>' : '' }; } };
const LAM = { chepnhac: async () => { const o = document.getElementById('o-nhac'); try { await navigator.clipboard.writeText(o.value); tin('Đã chép tin. Dán vào Zalo để gửi.'); } catch { o.focus(); o.select(); tin('Máy chưa cho chép tự động. Nội dung đã được bôi đen, bấm Sao chép của máy.'); } } };
DH.NS = { nhacSale, gomSale, tinSale, mucNhac, mucNhacKenh, HOP, LAM };
}
