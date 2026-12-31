/* Bộ tính số của app Điều hành bán hàng.
   Không chứa dữ liệu công ty: phân công, chiết khấu, target, mã khách, giá vốn
   đều nằm trong cấu hình (kho dữ liệu riêng), truyền vào qua tham số cfg.
   Quy tắc tính theo phan_tich.py của "Nhân viên sale HH". Sửa bên nào thì sửa cả hai. */
(function (g) {
'use strict';

/* ---------- 1. Đọc file .xlsx (zip + xml), không dùng thư viện ngoài ---------- */

async function giaiNen(u8) {
  const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

async function moZip(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  if (u8.length > 4 && u8[0] === 0xD0 && u8[1] === 0xCF)
    throw new Error('File này là .xls đời cũ hoặc có đặt mật khẩu. Mở bằng Excel, lưu lại thành .xlsx rồi nạp.');
  let e = -1;
  for (let i = u8.length - 22; i >= 0 && i > u8.length - 66000; i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('File này không phải Excel .xlsx. Tải lại từ Misa rồi nạp, đừng đổi tên file khác thành .xlsx.');
  const n = dv.getUint16(e + 10, true), td = new TextDecoder('utf-8'), muc = {};
  let p = dv.getUint32(e + 16, true);
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('File .xlsx bị hỏng.');
    const nen = dv.getUint16(p + 10, true), co = dv.getUint32(p + 20, true), tenDai = dv.getUint16(p + 28, true),
      them = dv.getUint16(p + 30, true), ghi = dv.getUint16(p + 32, true), o = dv.getUint32(p + 42, true),
      ten = td.decode(u8.subarray(p + 46, p + 46 + tenDai)).replace(/\\/g, '/');
    muc[ten] = { nen, co, o };
    p += 46 + tenDai + them + ghi;
  }
  return {
    ten: Object.keys(muc),
    async doc(ten) {
      const m = muc[ten] || muc[Object.keys(muc).find(k => k.toLowerCase() === ten.toLowerCase())];
      if (!m) return null;
      const d = m.o + 30 + dv.getUint16(m.o + 26, true) + dv.getUint16(m.o + 28, true), u = u8.subarray(d, d + m.co);
      if (m.nen !== 0 && m.nen !== 8) throw new Error('File .xlsx dùng kiểu nén lạ.');
      return td.decode(m.nen ? await giaiNen(u) : u);
    }
  };
}

const THUC = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const xml = s => s.indexOf('&') < 0 ? s : s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, k) =>
  k[0] === '#' ? String.fromCodePoint(k[1] === 'x' || k[1] === 'X' ? parseInt(k.slice(2), 16) : +k.slice(1)) : (THUC[k] || m));
const thuocTinh = (s, k) => { const m = new RegExp('(?:^|\\s)' + k + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')').exec(s); return m ? xml(m[2] ?? m[3]) : null; };
const chuTrong = s => { // mọi <t> trong một ô, bỏ phần phiên âm <rPh>
  let r = ''; s = s.replace(/<(?:\w+:)?rPh\b[\s\S]*?<\/(?:\w+:)?rPh>/g, '');
  for (const m of s.matchAll(/<(?:\w+:)?t(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?t>)/g)) r += xml(m[1] || '');
  return r;
};
const soCot = r => { let n = 0; for (let i = 0; i < r.length; i++) { const c = r.charCodeAt(i); if (c < 65 || c > 90) break; n = n * 26 + c - 64; } return n - 1; };

/* Ghi .xlsx. Mỗi sheet: { ten, rong: độ rộng từng cột, cao: { số hàng: độ cao }, dong: [[ô…]…], dinh: [hàng, cột] giữ lại khi cuộn, loc: [hàng tiêu đề, hàng cuối] có nút lọc }.
   Ô là null, chữ, số hoặc { v, f, s }: v giá trị, f công thức, s kiểu { dam, co, mau, nen, so, giua, xuong }. */
const CRC = Array.from({ length: 256 }, (_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? i >>> 1 ^ 0xEDB88320 : i >>> 1; return i >>> 0; });
const crc32 = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ c >>> 8; return ~c >>> 0; };
async function nenLai(u8) { // máy không có bộ nén thì để nguyên, file lớn hơn nhưng vẫn mở được
  try { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch { return null; }
}
async function dongZip(tep) {
  const te = new TextEncoder(), ra = [], muc = []; let o = 0;
  for (const [ten, chu] of tep) {
    const n = te.encode(ten), u = te.encode(chu), z = await nenLai(u), d = z || u, crc = crc32(u), a = new Uint8Array(30 + n.length), b = new Uint8Array(46 + n.length);
    const ghi = (x, dau, p) => { const v = new DataView(x.buffer); v.setUint32(0, dau, true); v.setUint16(p, 20, true); v.setUint16(p + 4, z ? 8 : 0, true); v.setUint16(p + 8, 33, true); v.setUint32(p + 10, crc, true); v.setUint32(p + 14, d.length, true); v.setUint32(p + 18, u.length, true); v.setUint16(p + 22, n.length, true); return v; };
    ghi(a, 0x04034b50, 4); a.set(n, 30); const v = ghi(b, 0x02014b50, 6); v.setUint16(4, 20, true); v.setUint32(42, o, true); b.set(n, 46);
    ra.push(a, d); muc.push(b); o += a.length + d.length;
  }
  const co = muc.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, muc.length, true); e.setUint16(10, muc.length, true); e.setUint32(12, co, true); e.setUint32(16, o, true);
  return new Uint8Array(await new Blob([...ra, ...muc, e.buffer]).arrayBuffer());
}
const tenCot = i => (i > 25 ? tenCot((i / 26 | 0) - 1) : '') + String.fromCharCode(65 + i % 26);
async function ghiXlsx(sheets) {
  const X = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const kho = (...san) => { const m = new Map(san.map((x, i) => [x, i])); return { so: x => { if (!m.has(x)) m.set(x, m.size); return m.get(x); }, ds: () => [...m.keys()].join(''), dem: () => m.size, m }; };
  const phong = (s = {}) => `<font>${s.dam ? '<b/>' : ''}<sz val="${s.co || 11}"/><color rgb="FF${s.mau || '13231A'}"/><name val="Calibri"/><family val="2"/></font>`, mau = c => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
  const chu = kho(), font = kho(phong()), nen = kho('<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'), so = kho(), xf = kho('<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>');
  const nhoKieu = new Map(), kieu = s => { if (!s) return 0; if (!nhoKieu.has(s)) nhoKieu.set(s, xf.so(`<xf numFmtId="${s.so ? 164 + so.so(s.so) : 0}" fontId="${font.so(phong(s))}" fillId="${s.nen ? nen.so(mau(s.nen)) : 0}" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"${s.giua ? ' horizontal="center"' : ''}${s.xuong ? ' wrapText="1"' : ''}/></xf>`)); return nhoKieu.get(s); };
  let dem = 0; const O = (c, i, r) => {
    if (c == null) return ''; const { v, f, s } = typeof c === 'object' ? c : { v: c }, a = `<c r="${tenCot(i)}${r}"${s ? ` s="${kieu(s)}"` : ''}`;
    if (v == null && !f) return a + '/>'; const F = f ? `<f>${X(f)}</f>` : '';
    if (typeof v === 'number') return `${a}>${F}<v>${v}</v></c>`; if (f) return `${a} t="str">${F}<v>${X(v ?? '')}</v></c>`; dem++; return `${a} t="s"><v>${chu.so(String(v))}</v></c>`;
  };
  const trang = sheets.map((t, i) => { const [h = 0, c = 0] = t.dinh || [], rong = Math.max(...t.dong.map(x => x.length)), goc = tenCot(c) + (h + 1), o = h && c ? 'bottomRight' : h ? 'bottomLeft' : 'topRight';
    return `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr>${t.cap ? '<outlinePr summaryBelow="0"/>' : ''}<pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${tenCot(rong - 1)}${t.dong.length}"/><sheetViews><sheetView${i ? '' : ' tabSelected="1"'} workbookViewId="0">${h || c ? `<pane${c ? ` xSplit="${c}"` : ''}${h ? ` ySplit="${h}"` : ''} topLeftCell="${goc}" activePane="${o}" state="frozen"/><selection pane="${o}" activeCell="${goc}" sqref="${goc}"/>` : ''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"${t.cap ? ' outlineLevelRow="1"' : ''}/><cols>${t.rong.map((w, j) => `<col min="${j + 1}" max="${j + 1}" width="${w}"${t.anCot?.includes(j) ? ' hidden="1"' : ''} customWidth="1"/>`).join('')}</cols><sheetData>${t.dong.map((x, j) => `<row r="${j + 1}"${t.cao?.[j + 1] ? ` ht="${t.cao[j + 1]}" customHeight="1"` : ''}${t.cap?.[j] === 1 ? ' outlineLevel="1" hidden="1"' : t.cap?.[j] === 2 ? ' collapsed="1"' : ''}>${x.map((y, z) => O(y, z, j + 1)).join('')}</row>`).join('')}</sheetData>${t.loc ? `<autoFilter ref="A${t.loc[0]}:${tenCot(rong - 1)}${t.loc[1]}"/>` : ''}<printOptions gridLines="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`; });
  const rieng = sheets.flatMap((t, i) => { const q = `'${t.ten.replace(/'/g, "''")}'!`, rong = Math.max(...t.dong.map(x => x.length)); return [t.loc && `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">${X(q)}$A$${t.loc[0]}:$${tenCot(rong - 1)}$${t.loc[1]}</definedName>`, t.dinh?.[0] && `<definedName name="_xlnm.Print_Titles" localSheetId="${i}">${X(q)}$1:$${t.dinh[0]}</definedName>`]; }).filter(Boolean).join('');
  const M = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', G = 'http://schemas.openxmlformats.org/', R = G + 'officeDocument/2006/relationships', L = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', P = G + 'package/2006/';
  return dongZip([
    ['[Content_Types].xml', `<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${L}sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${L}worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="${L}styles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="${L}sharedStrings+xml"/></Types>`],
    ['_rels/.rels', `<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<workbook xmlns="${G}spreadsheetml/2006/main" xmlns:r="${R}"><bookViews><workbookView activeTab="0"/></bookViews><sheets>${sheets.map((t, i) => `<sheet name="${X(t.ten)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${rieng ? `<definedNames>${rieng}</definedNames>` : ''}</workbook>`],
    ['xl/_rels/workbook.xml.rels', `<Relationships xmlns="${P}relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId${sheets.length + 2}" Type="${R}/sharedStrings" Target="sharedStrings.xml"/></Relationships>`],
    ['xl/styles.xml', `<styleSheet xmlns="${G}spreadsheetml/2006/main">${so.dem() ? `<numFmts count="${so.dem()}">${[...so.m].map(([k, i]) => `<numFmt numFmtId="${164 + i}" formatCode="${X(k)}"/>`).join('')}</numFmts>` : ''}<fonts count="${font.dem()}">${font.ds()}</fonts><fills count="${nen.dem()}">${nen.ds()}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xf.dem()}">${xf.ds()}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ['xl/sharedStrings.xml', `<sst xmlns="${G}spreadsheetml/2006/main" count="${dem}" uniqueCount="${chu.dem()}">${[...chu.m.keys()].map(s => `<si><t${/^\s|\s$/.test(s) ? ' xml:space="preserve"' : ''}>${X(s)}</t></si>`).join('')}</sst>`],
    ...trang.map((x, i) => [`xl/worksheets/sheet${i + 1}.xml`, x]),
  ].map(([a, b]) => [a, M + b]));
}

/* Trả về [{ten, dong:[[ô,…],…]}]. Ô là số, chữ, true/false hoặc null. Ngày là số thứ tự ngày của Excel. */
async function docXlsx(buf, chiSheet) {
  const z = await moZip(buf), wb = await z.doc('xl/workbook.xml');
  if (!wb) throw new Error('File không có bảng tính nào.');
  const rel = {}, rx = await z.doc('xl/_rels/workbook.xml.rels') || '';
  for (const m of rx.matchAll(/<(?:\w+:)?Relationship\b([^>]*)>/g)) rel[thuocTinh(m[1], 'Id')] = thuocTinh(m[1], 'Target');
  const chung = [], sx = await z.doc('xl/sharedStrings.xml');
  if (sx) for (const m of sx.matchAll(/<(?:\w+:)?si(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?si>)/g)) chung.push(chuTrong(m[1] || ''));
  const ra = [], he1904 = /date1904\s*=\s*["'](1|true)/.test(wb);
  for (const m of wb.matchAll(/<(?:\w+:)?sheet\b([^>]*?)\/?>/g)) {
    const ten = thuocTinh(m[1], 'name'), id = (/\w+:id\s*=\s*["']([^"']+)/.exec(m[1]) || [])[1];
    if (chiSheet && !chiSheet(ten)) continue;
    let t = rel[id]; if (!t) continue;
    t = t[0] === '/' ? t.slice(1) : 'xl/' + t.replace(/^\.\//, '');
    const x = await z.doc(t); if (!x) continue;
    const dong = []; let iR = -1;
    for (const r of x.matchAll(/<(?:\w+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g)) {
      const rr = thuocTinh(r[1], 'r'); iR = rr ? +rr - 1 : iR + 1;
      const o = []; let iC = -1;
      if (r[2]) for (const c of r[2].matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const cr = thuocTinh(c[1], 'r'); iC = cr ? soCot(cr) : iC + 1;
        if (!c[2]) continue;
        const k = thuocTinh(c[1], 't');
        if (k === 'inlineStr') { o[iC] = chuTrong(c[2]); continue; }
        const v = (/<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/.exec(c[2]) || [])[1];
        if (v == null) continue;
        o[iC] = k === 's' ? chung[+v] : k === 'str' ? xml(v) : k === 'b' ? v === '1' : k === 'e' ? null : k === 'd' ? v : +v;
      }
      for (let i = 0; i < o.length; i++) if (o[i] === undefined) o[i] = null;
      while (dong.length < iR) dong.push([]);
      dong[iR] = o;
    }
    ra.push({ ten, dong, he1904 });
  }
  return ra;
}

/* ---------- 2. Việc nhỏ dùng chung ---------- */

const sach = v => v == null ? '' : String(v).normalize('NFC').trim();
const so = v => {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  let s = sach(v).replace(/[\s\u00a0₫đ]/g, ''); if (!s) return 0;
  if (!isNaN(s) && !/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) return +s;
  const am = /^\(.*\)$/.test(s) || s[0] === '-'; s = s.replace(/[()+-]/g, '');
  const c = s.lastIndexOf('.'), p = s.lastIndexOf(',');
  if (c >= 0 && p >= 0) s = c > p ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(',', '.');
  else if (p >= 0) s = /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, '') : s.replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return isNaN(s) ? 0 : (am ? -s : +s);
};
const hai = n => (n < 10 ? '0' : '') + n;
const iso = (y, m, d) => y + '-' + hai(m) + '-' + hai(d);
/* Ngày luôn là chữ 'YYYY-MM-DD', tính bằng UTC nên không lệch múi giờ. */
const ngayCua = (v, he1904) => {
  if (typeof v === 'number' && v > 20000 && v < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + (Math.floor(v) + (he1904 ? 1462 : 0)) * 864e5);
    return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  }
  const s = sach(v); let m;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return iso(+m[1], +m[2], +m[3]);
  if ((m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/.exec(s))) return iso(+m[3], +m[2], +m[1]);
  return null;
};
const luiNgay = (n, k) => { const d = new Date(n + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
const cachNgay = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const thuCua = n => (new Date(n + 'T00:00:00Z').getUTCDay() + 6) % 7; // 0 = thứ Hai … 6 = Chủ nhật
const dauTuan = n => luiNgay(n, -thuCua(n));
const chuoiNgay = (a, b) => { const r = []; for (let n = a; n <= b; n = luiNgay(n, 1)) r.push(n); return r; };
const tron = (x, k) => { const p = 10 ** k; return Math.round((x + Number.EPSILON) * p) / p; };

const NHOM = [['dâu', 'Dâu tây'], ['mẫu đơn', 'Nho mẫu đơn'], ['mix', 'Nho khác'], ['nho', 'Nho khác'], ['việt quất', 'Việt quất'], ['hồng', 'Hồng giòn'],
  ['lê', 'Lê'], ['nấm', 'Nấm'], ['táo', 'Táo'], ['cherry', 'Cherry'], ['quýt', 'Cam quýt chanh'], ['cam', 'Cam quýt chanh'], ['chanh', 'Cam quýt chanh'], ['sâm', 'Sâm']];
const nhomCua = h => { const s = h.toLowerCase(); if (s.startsWith('tem ')) return 'Khác'; for (const [k, v] of NHOM) if (s.includes(k)) return v; return 'Khác'; };
/* Trái cây ngoài các nhóm trên (kiwi, kim quất, lựu…) vẫn là hàng bán; chỉ tem, vật tư và chiết khấu là không. */
const laHang = ten => !/^(tem|băng keo|chiết khấu|phí|cước)(\s|$)/i.test(ten);

/* Trọng lượng ghi trong tên hàng, quy ra kg. "5 gói" không phải 5 g nên phải chặn chữ có dấu phía sau. */
const nang = h => { const m = /(\d+(?:[.,]\d+)?)\s*(kg|gr?)(?![\p{L}\p{N}_])/iu.exec(h); return m ? parseFloat(m[1].replace(',', '.')) * (m[2].toLowerCase() === 'kg' ? 1 : .001) : null; };
const gonTen = h => h.replace(/\s+/g, ' ').trim().replaceAll(' Trái', ' trái');
const MOT_TRAI = /(^|[^\p{L}\p{N}_])1 trái/iu;

const KY = /\d{1,2}(?:\.\d{1,2})?\s*-\s*\d{1,2}\.\d{1,2}\.\d{2}/;
const BAC = /Hà Nộ|Ha Noi|Hanoi|Hưng Yên|Hải Phòng|Bắc Ninh|Quảng Ninh|Hải Dương|Long Biên|Từ Liêm|Mỹ Đình|Hoàng Mai/iu, MA_BAC = /(^|[^\p{L}\p{N}])HNI?(?![\p{L}\p{N}])/u, NAM = /HCM|(Hồ|Ho) *(Chí|Chi) *Minh/iu;

/* ---------- 3. Cấu hình ---------- */

/* cfg = {he:[{ten,sale,kenh,ck,target:{'2026-12':n}}], ma:[[mã,hệ thống]], quydoi:[[tên,đvt,công thức]],
          gia:{mã:giá}, tach:[…], vung:{…}, nguong:{…}} -> bảng tra nhanh */
function dungCfg(cfg) {
  const he = cfg.he || [], C = { ...cfg, he, theo: {}, loi: [], qd: new Map() };
  for (const h of he) C.theo[h.ten] = h;
  C.ma = (cfg.ma || []).map(([k, v]) => { const u = sach(k).toUpperCase(); return u.endsWith('*') ? [u.slice(0, -1), true, v] : [u, false, v]; });
  C.macDinh = cfg.macDinh || 'Khách sỉ';
  C.tach = (cfg.tach || []).map(t => ({ ...t, rx: t.re ? new RegExp(t.re, 'iu') : null }));
  const v = cfg.vung || {};
  C.v = { hau: v.hau ? new RegExp(v.hau) : null, tru: v.tru || null, trung: v.trung || null };
  const gia = {}; for (const k in cfg.gia || {}) if (typeof cfg.gia[k] === 'number') gia[sach(k)] = cfg.gia[k];
  C.gia = gia;
  for (const [ten, dvt, ct] of cfg.quydoi || []) {
    let t = 0;
    for (const p of String(ct).split('+')) {
      const i = p.indexOf('*'), k = sach(i < 0 ? p : p.slice(0, i)), n = i < 0 ? 1 : parseFloat(p.slice(i + 1)) || 1;
      if (!(k in gia)) { C.loi.push(k); t = null; break; }
      t += gia[k] * n;
    }
    if (t) C.qd.set(sach(ten).toLowerCase() + '|' + sach(dvt).toLowerCase(), t);
  }
  /* Tên gọn cửa hàng: cfg.ch = { kênh: { bo: 'từ đứng đầu cần bỏ', ten: { 'một phần địa chỉ hoặc mã': 'Tên gọn' } } }. Mẫu dài xét trước. */
  C.ch = {}; for (const h in cfg.ch || {}) { const { bo = '', ten = {} } = cfg.ch[h]; C.ch[h] = { bo: new Set(khoaTen(h + ' ' + bo).trim().split(' ')), ten: Object.entries(ten).map(([k, v]) => [khoaTen(k), v]).sort((a, b) => b[0].length - a[0].length) }; }
  C.kenh = h => (C.theo[h] || {}).kenh || 'Trực tiếp';
  C.sale = h => (C.theo[h] || {}).sale || 'Chưa phân công';
  C.kyGui = h => C.kenh(h) === 'Ký gửi';
  C.target = (h, thang) => ((C.theo[h] || {}).target || {})[thang] || 0;
  return C;
}

/* cuoi: n trong quy tắc tách = chỉ áp dụng cho n ngày cuối tháng, dành cho hóa đơn ký gửi gom cuối kỳ có mẫu giống hóa đơn bán trực tiếp. */
const cuoiThang = (ngay, n) => +ngay.slice(8, 10) > new Date(Date.UTC(+ngay.slice(0, 4), +ngay.slice(5, 7), 0)).getUTCDate() - n;
function heThong(r, C) {
  const m = r.mkh.toUpperCase(); let h = C.macDinh;
  for (const [k, dau, v] of C.ma) if (dau ? m.startsWith(k) : m === k) { h = v; break; }
  for (const t of C.tach) {
    if (t.goc !== h) continue;
    const dung = t.nv ? r.nv === t.nv : t.rx.test((t.tren || ['dc', 'kh', 'dg']).map(k => r[k]).join(' ')) && !(t.truKy && KY.test(r.dg));
    if (dung && (!t.cuoi || cuoiThang(r.ngay, t.cuoi))) return t.la;
    if (t.khac) return t.khac;
  }
  return h;
}

/* Kênh có doanh số một ngày cao bất thường so với mọi ngày trước đó: thường là hóa đơn ký gửi cuối kỳ bị xếp nhầm kênh. */
function votKenh(moi, cu, C) {
  const ds = d => { const m = {}; for (const r of d.r) m[d.T[r[0]]] = (m[d.T[r[0]]] || 0) + r[6]; return m; }, ra = [], nay = new Set(moi.map(d => d.ngay)), nen = [...cu.filter(d => !nay.has(d.ngay)), ...moi].map(d => [d.ngay, ds(d)]);
  for (const d of moi) { const truoc = nen.filter(([n]) => n < d.ngay); if (truoc.length < 10) continue;
    for (const [h, v] of Object.entries(ds(d))) { if (v < 2e8 || C.kenh(h) !== 'Trực tiếp') continue; const max = Math.max(...truoc.map(([, m]) => m[h] || 0)); if (v >= 5 * max) ra.push({ ngay: d.ngay, ten: h, ds: v, max }); } }
  return ra;
}

/* Vùng của một dòng: xem địa chỉ và mã khách trước. Địa chỉ không ghi thành phố thì xem tên khách và diễn giải. */
function vungCua(r, C) {
  const bac = s => BAC.test(s = s.replace(/xa lộ (hà nội|ha noi)/giu, '')) || MA_BAC.test(s), khac = NAM.test(r.dc) ? '' : r.kh + ' ' + r.dg;
  if (bac(r.dc) || (C.v.hau && C.v.hau.test(r.mkh.trim()) && !(C.v.tru && r.mkh.startsWith(C.v.tru)))) return 'Miền Bắc';
  if (C.v.trung && r.mkh.toUpperCase().includes(C.v.trung)) return 'Miền Trung';
  return bac(khac) ? 'Miền Bắc' : /(^|\P{L})Huế(?!\p{L})/iu.test(khac) ? 'Miền Trung' : 'HCM';
}

/* Nơi nhận hàng, ghi tên thật ngắn: trước hết tìm trong bảng tên của cấu hình, chưa có thì tự rút từ địa chỉ, diễn giải hoặc tên khách. */
const khoaTen = s => ' ' + sach(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
const CTY = /^(?:tổng\s+|chi nhánh\s+)*(?:tại\s+[^-]+-\s*)?(?:công ty|cty|hộ kinh doanh)(?:\s+(?:trách nhiệm hữu hạn|tnhh|cổ phần|cp|một thành viên|mtv|tm|dv|tmdv|xnk|kd|thương mại|dịch vụ|sản xuất|đầu tư|xuất nhập khẩu|cửa hàng|và|-)(?![\p{L}\p{N}]))*\s+/iu;
const GHI_CHU = /\s*-\s*(?:(?:ck|tt|tm)(?![\p{L}\p{N}]).*\d|(?:chuyển khoản|thanh toán|sampling|bù hàng|bù tem|đổi hàng|gửi mẫu)(?![\p{L}\p{N}])).*$/iu, SDT = /(?:\+?84|0)\d[\d .]{6,11}\d/;
const DUONG = /^(?:(?:số|so)\s*(?:nhà|nha)?\s*)?(\d[\dA-Za-z/.]*(?:\s*[-+&]\s*\d[\dA-Za-z/]*)*)\s+(?:(?:đường|duong|phố|pho)\s+)?(\p{L}.*)$/iu, CAT_DC = /\s*(?:\(|;|\s(?:phường|p\.|quận|q\.|tp\.?|thành phố|khu phố|phuong|thanh pho|khu pho)(?=[\s.\d])).*$/iu;
const hoaDau = s => s !== s.toUpperCase() ? s : s.replace(/\p{L}+/gu, w => w.length > 1 && /[aeiouy]/i.test(khoaTen(w)) ? w[0] + w.slice(1).toLowerCase() : w);
/* Khách lẻ hay trùng tên nên giữ 4 số cuối điện thoại. */
function tenKhach(s) { s = sach(s).replace(/\s+/g, ' '); const d = SDT.exec(s), g = s.replace(d ? d[0] : '\u0000', '').replace(GHI_CHU, '').replace(CTY, '').replace(/[\s\-–(,)]+(?:\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?)?[\s\-–(,)]*$/, '').replace(/\s+/g, ' ').trim() || s; return d && g !== s ? g + ' …' + d[0].replace(/\D/g, '').slice(-4) : g.length > 38 ? g.slice(0, 36).replace(/\s+\S*$/, '') + '…' : g; }
function rutDiaChi(dc, bo) {
  const s = dc.replace(/["“”]/g, '').replace(/\s+/g, ' ').trim().replace(/((?:số|so)\s*(?:nhà|nha)?\s*\d[\dA-Za-z/]*)\s*,\s*/iu, '$1 '), t = /^([^,]{2,48}?)(?:\s+[-–]\s*|\s*[-–]\s+|\s*:\s*)\S/.exec(s)?.[1];
  if (t && /^\p{L}/u.test(t) && !/^(số|so)\s*\d/i.test(t)) { const w = t.split(' '); while (w.length > 1 && bo?.has(khoaTen(w[0]).trim())) w.shift(); return hoaDau(w.join(' ')); }
  for (const p of s.split(/\s*,\s*/)) { const m = DUONG.exec(p); if (!m) continue; const d = m[2].replace(CAT_DC, '').replace(/[\s-]+$/, ''); if (/\p{L}{2}/u.test(d) && d.length < 34) return m[1].replace(/\s*([-+&])\s*/g, '$1') + ' ' + (/^(số|so)\s*\d/i.test(d) ? 'Đường ' + d.toLowerCase() : hoaDau(d)); }
  return s.split(',')[0].slice(0, 40).trim();
}
function tenCuaHang(x, h, C) {
  const b = C.ch[h];
  for (const o of b ? [x.dc, x.dg, x.kh] : []) { const k = khoaTen(o), t = b.ten.find(([m]) => k.includes(m)); if (t) return t[1]; }
  if (h === C.macDinh) return tenKhach(x.kh || x.mkh);
  if (x.dc && !CTY.test(x.dc + ' ')) return rutDiaChi(x.dc, b?.bo);
  const g = x.dg.replace(/\s*\d{1,2}(?:\.\d{1,2})?(?:\s*-\s*\d{1,2})?\.\d{1,2}\.\d{2,4}.*$/, '');
  return g !== x.dg && g.length > 1 && g.length < 25 ? g : /\b[A-Z]{1,3}\d{3,5}\b/.exec(x.dg)?.[0] || tenKhach(x.kh || x.mkh);
}

/* ---------- 4. Sổ chi tiết bán hàng Misa ---------- */

const COT = { 'Ngày hạch toán': 'ngay', 'Số chứng từ': 'so', 'Diễn giải chung': 'dg', 'Mã khách hàng': 'mkh', 'Tên khách hàng': 'kh', 'Địa chỉ': 'dc', 'Mã hàng': 'mh',
  'Tên hàng': 'hang', 'ĐVT': 'dvt', 'Tổng số lượng bán': 'sl', 'SL bán theo ĐVC': 'kg', 'Đơn giá': 'gia', 'Doanh số bán': 'ds', 'Mã nhân viên bán hàng': 'nv' };

function docSo(sheets) {
  let ly = null;
  for (const s of sheets) {
    const h = s.dong.slice(0, 15).findIndex(r => r.some(x => sach(x) === 'Ngày hạch toán'));
    if (h < 0) continue;
    const vt = {}; s.dong[h].forEach((x, i) => { const k = COT[sach(x)]; if (k && !(k in vt)) vt[k] = i; });
    const thieu = Object.keys(COT).filter(k => !(COT[k] in vt));
    if (thieu.length) { ly = 'Sổ thiếu cột: ' + thieu.join(', ') + '. Vào Misa bật lại các cột này rồi xuất lại.'; continue; }
    const dong = []; let cong = null;
    for (const r of s.dong.slice(h + 1)) {
      if (cong === null && sach(r[vt.ngay]).includes('Tổng cộng')) cong = so(r[vt.ds]);
      if (r[vt.so] == null || r[vt.so] === '') continue;
      const x = {}; for (const k in vt) x[k] = k === 'sl' || k === 'kg' || k === 'gia' || k === 'ds' ? so(r[vt[k]]) : k === 'ngay' ? ngayCua(r[vt.ngay], s.he1904) : sach(r[vt[k]]);
      if (!x.ngay) throw new Error('Có dòng không đọc được ngày hạch toán: ' + (sach(r[vt.ngay]) || 'ô trống') + ', chứng từ ' + x.so + '.');
      dong.push(x);
    }
    if (!dong.length) throw new Error('Sổ không có dòng bán hàng nào.');
    const tong = dong.reduce((a, x) => a + x.ds, 0);
    if (cong !== null && Math.abs(cong - tong) > 1)
      throw new Error('Tổng các dòng (' + Math.round(tong).toLocaleString('vi-VN') + ') khác dòng Tổng cộng (' + Math.round(cong).toLocaleString('vi-VN') + '). Chưa lưu gì. Xuất lại file từ Misa.');
    return { dong, tong, khop: cong !== null };
  }
  throw new Error(ly || 'Không thấy cột "Ngày hạch toán". Đây không phải Sổ chi tiết bán hàng của Misa.');
}

/* Gộp sổ thành bản lưu theo ngày. Chiết khấu lấy theo lúc nạp. Giá vốn cũng lưu theo lúc nạp, nhưng C.vonNgay có giá vốn của tuần đó thì gopKy dùng giá ấy; bu = chỉ điền cho dòng chưa có giá vốn.
   Mỗi dòng r = [hệ thống, hàng, đvt, 0đ?, sl, kg, doanh số, thực nhận, giá vốn|null, sl dương, kg dương]
   gia = những dòng có hơn một giá bán trong ngày: { thứ tự dòng: { giá: [thứ tự tên nơi nhận] } }; dòng không có trong đó thì giá là doanh số chia sl.
   ch = nơi nhận hàng: T là tên gọn, V là vùng của từng tên (0 HCM, 1 miền Bắc, 2 miền Trung), mỗi dòng r = [thứ tự dòng ở trên, thứ tự tên, sl, kg nếu không chia đều theo sl]. Không gồm hàng 0đ và ký gửi. */
const VUNG = ['HCM', 'Miền Bắc', 'Miền Trung'];
function gopNgay(so_, C) {
  const theo = new Map();
  for (const x of so_.dong) { if (!theo.has(x.ngay)) theo.set(x.ngay, []); theo.get(x.ngay).push(x); }
  return [...theo.keys()].sort().map(ngay => {
    const ds = theo.get(ngay), T = [], H = [], U = [], iT = {}, iH = {}, iU = {}, r = new Map(), don = {}, diem = {}, vung = {}, bac = {}, si = {}, am = [], ky = {}, nv = {}, TC = [], iC = {}, vt = new Map(), ch = new Map(), nho = new Map(), gb = {};
    const ma = (o, a, k) => k in o ? o[k] : (a.push(k), o[k] = a.length - 1);
    for (const x of ds) {
      const h = heThong(x, C), kenh = C.kenh(h), v = vungCua(x, C), tang = x.gia === 0 ? 1 : 0;
      const gv = C.qd.get(x.hang.toLowerCase() + '|' + x.dvt.toLowerCase());
      const net = kenh === 'Trực tiếp' && x.ds > 0 ? x.ds * (1 - ((C.theo[h] || {}).ck || 0)) : x.ds;
      const k = [ma(iT, T, h), ma(iH, H, x.hang), ma(iU, U, x.dvt), tang].join('|');
      let o = r.get(k); if (!o) { r.set(k, o = [...k.split('|').map(Number), 0, 0, 0, 0, gv == null ? null : 0, 0, 0]); vt.set(k, r.size - 1); }
      o[4] += x.sl; o[5] += x.kg; o[6] += x.ds; o[7] += net; if (gv != null) o[8] += x.sl * gv;
      if (x.sl > 0) { o[9] += x.sl; o[10] += x.kg; }
      if (!tang && x.sl && kenh !== 'Ký gửi' && laHang(gonTen(x.hang))) {
        const q = [h, x.dc, x.dg, x.kh].join('|'); if (!nho.has(q)) nho.set(q, tenCuaHang(x, h, C));
        const c = ma(iC, TC, VUNG.indexOf(v) + nho.get(q)), j = k + '|' + c; let z = ch.get(j); if (!z) ch.set(j, z = [vt.get(k), c, 0, 0, o]); z[2] += x.sl; z[3] += x.kg;
        if (x.sl > 0 && x.ds > 0) ((gb[vt.get(k)] ||= {})[Math.round(x.ds / x.sl)] ||= new Set()).add(c);
      }
      (don[h] ||= new Set()).add(x.so); if (x.dc) (diem[h] ||= new Set()).add(x.dc);
      vung[v] = (vung[v] || 0) + x.ds; if (v === 'Miền Bắc') bac[h] = (bac[h] || 0) + x.ds;
      if (kenh === 'Khách sỉ') { const s = si[x.kh || x.mkh] ||= [0, new Set()]; s[0] += x.ds; s[1].add(x.so); }
      if (x.ds < 0) am.push([h, x.hang, tron(x.sl, 2), Math.round(x.ds), x.so, x.dg.slice(0, 120)]);
      if (kenh === 'Ký gửi') { const m = KY.exec(x.dg); if (m) { const q = h + '|' + m[0]; ky[q] = (ky[q] || 0) + x.ds; } }
      if (x.nv) { const q = nv[x.nv] ||= {}; q[h] = (q[h] || 0) + x.ds; }
    }
    // mã nhân viên trong Misa lệch với phân công: mã thuộc về người có doanh số lớn nhất dưới mã đó
    const lech = [];
    for (const m in nv) {
      const s = {}; for (const h in nv[m]) s[C.sale(h)] = (s[C.sale(h)] || 0) + nv[m][h];
      const chu = Object.keys(s).sort((a, b) => s[b] - s[a])[0];
      for (const h in nv[m]) if (C.sale(h) !== chu && nv[m][h] > 5e6 && C.kenh(h) !== 'Khách sỉ') lech.push([h, m, chu, Math.round(nv[m][h])]);
    }
    const dem = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.size])), nguyen = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)]));
    return {
      ngay, dong: ds.length, tong: Math.round(ds.reduce((a, x) => a + x.ds, 0)), T, H, U,
      r: [...r.values()].map(o => [o[0], o[1], o[2], o[3], tron(o[4], 3), tron(o[5], 3), Math.round(o[6]), Math.round(o[7]), o[8] == null ? null : Math.round(o[8]), tron(o[9], 3), tron(o[10], 3)]),
      ch: { T: TC.map(x => x.slice(1)), V: TC.map(x => x[0]).join(''), r: [...ch.values()].map(([i, c, sl, kg, o]) => o[4] && Math.abs(o[5] * sl / o[4] - kg) < .0005 ? [i, c, tron(sl, 3)] : [i, c, tron(sl, 3), tron(kg, 3)]) },
      gia: Object.fromEntries(Object.entries(gb).filter(([, g]) => Object.keys(g).length > 1).map(([i, g]) => [i, Object.fromEntries(Object.entries(g).map(([p, c]) => [p, [...c]]))])),
      don: dem(don), diem: dem(diem), vung: nguyen(vung), bac: nguyen(bac),
      si: Object.entries(si).map(([k, v]) => [k, Math.round(v[0]), v[1].size]).sort((a, b) => b[1] - a[1]).slice(0, 60),
      am: am.sort((a, b) => a[3] - b[3]).slice(0, 60), lech, ky: Object.entries(ky).map(([k, v]) => [...k.split('|'), Math.round(v)])
    };
  });
}

/* ---------- 5. Gộp nhiều ngày và quy đổi đơn vị ---------- */

/* Đầu vào: các bản lưu ngày. Đầu ra: dòng gộp theo hệ thống + hàng + đvt + 0đ, đã quy thùng về hộp/gói/kg và tính kg. */
function gopKy(ngays, C) {
  const m = new Map();
  for (const d of ngays) { const v = C.vonNgay?.(d.ngay), qd = v?.qd; for (const r of d.r) {
    const ht = d.T[r[0]], hang = d.H[r[1]], dvt = d.U[r[2]], g1 = qd ? qd.get(hang.toLowerCase() + '|' + dvt.toLowerCase()) : null, gv = !qd || v.bu && r[8] != null ? r[8] : g1 == null ? null : Math.round(r[4] * g1), k = ht + '|' + hang + '|' + dvt + '|' + r[3];
    let o = m.get(k);
    if (!o) m.set(k, o = { ht, hang, dvt, tang: r[3] === 1, mat: gonTen(hang), nhom: nhomCua(gonTen(hang)), kenh: C.kenh(ht), sl: 0, kg: 0, ds: 0, net: 0, von: 0, netVon: 0, slVon: 0, coVon: false, slD: 0, kgD: 0 });
    o.sl += r[4]; o.kg += r[5]; o.ds += r[6]; o.net += r[7]; o.slD += r[9]; o.kgD += r[10];
    if (gv != null) { o.coVon = true; o.von += gv; o.netVon += r[7]; o.slVon += r[4]; }
  } }
  const a = [...m.values()];
  for (const o of a) { const u = o.dvt === 'Vỉ' ? 'Gói' : o.dvt; o.dv = u === 'Hộp' && MOT_TRAI.test(o.mat) ? 'Trái' : u; }
  // đơn vị bán lẻ chính của từng mặt hàng, dùng để quy thùng
  const nho = new Map();
  for (const o of a) if (o.dv !== 'Thùng' && o.slD > 0) { const k = o.mat + '\u0000' + o.dv, q = nho.get(k) || [0, 0]; q[0] += o.slD; q[1] += o.kgD; nho.set(k, q); }
  const le = {};
  for (const k of [...nho.keys()].sort()) {
    const [mat, dv] = k.split('\u0000'), [s, kg] = nho.get(k);
    if (!(mat in le) || s > le[mat][2]) le[mat] = [dv, (dv === 'kg' ? 1 : nang(mat)) || kg / s, s];
  }
  for (const o of a) {
    const n = nang(o.mat); [o.dvq, o.w] = o.dv !== 'Thùng' ? [o.dv, 0] : le[o.mat] && le[o.mat][1] ? le[o.mat] : n ? ['Hộp', n] : ['kg', 1];
    [o.slq, o.kgq] = quyPhan(o, o.sl, o.kg);
  }
  return a;
}
/* Đổi sl và kg của cả dòng, hoặc của riêng một cửa hàng trong dòng, ra đơn vị bán và kg. */
const quyPhan = (o, sl, kg) => o.w ? [kg / o.w, kg] : [sl, o.dv === 'kg' ? sl : nang(o.mat) ? sl * nang(o.mat) : kg];
/* 1 nếu nơi nhận thứ c của bản ngày d ở miền Bắc. cu là vùng theo tên ở những ngày khác, dùng cho ngày nạp từ bản app chưa ghi vùng. */
const laBac = (d, c, ht, cu = {}) => d.ch.V ? +(d.ch.V[c] === '1') : cu[ht + '|' + d.ch.T[c]] || 0;
/* Số bán để tính doanh số: bỏ hẳn ký gửi, vì ký gửi có app riêng. gopKy chỉ còn dùng cho sức bán của tồn kho và cho bảng cửa hàng. */
const gopBan = (ngays, C) => gopKy(ngays, C).filter(o => o.kenh !== 'Ký gửi');
/* Từng cửa hàng trong một bản ngày; g là gopKy([d]) của đúng ngày đó, nên cộng các cửa hàng lại bằng số của kênh. */
function cuaHang(d, g, cu) {
  const m = new Map(g.map(o => [[o.ht, o.hang, o.dvt, +o.tang].join('|'), o]));
  return (d.ch?.r || []).map(([i, c, sl, kg]) => { const r = d.r[i], o = m.get([d.T[r[0]], d.H[r[1]], d.U[r[2]], r[3]].join('|')), [slq, kgq] = quyPhan(o, sl, kg ?? r[5] * sl / r[4]); return { ht: o.ht, mat: o.mat, dvq: o.dvq, ten: d.ch.T[c], bac: laBac(d, c, o.ht, cu), slq, kgq }; });
}

const cong = (o, k, v) => { o[k] = (o[k] || 0) + v; };

/* Số lượng từng mặt hàng: ban = bán không gồm 0đ và ký gửi; kenh = theo hệ thống, gồm ký gửi. */
function soLuong(g, truoc, C) {
  const m = new Map(), lay = (o, tao) => { const k = o.mat + '|' + o.dvq; if (!m.has(k) && tao) m.set(k, { k, mat: o.mat, dv: o.dvq, nhom: o.nhom, ban: 0, tang: 0, kyGui: 0, kg: 0, ds: 0, dsKyGui: 0, net: 0, von: 0, netVon: 0, truoc: truoc ? 0 : null, kgTruoc: truoc ? 0 : null, kenh: {}, kenhTruoc: {} }); return m.get(k); };
  for (const o of g) {
    if (!laHang(o.mat)) continue;
    const x = lay(o, true), kg = o.kenh === 'Ký gửi';
    if (o.tang) x.tang += o.slq; else { cong(x.kenh, o.ht, o.slq); if (kg) x.kyGui += o.slq; else { x.ban += o.slq; x.kg += o.kgq; } }
    if (kg) x.dsKyGui += o.ds; else x.ds += o.ds;
    if (o.coVon) { x.von += o.von; x.netVon += o.netVon; }
    x.net += o.net;
  }
  if (truoc) for (const o of truoc) {
    if (!laHang(o.mat) || o.tang || o.kenh === 'Ký gửi') continue;
    const x = lay(o, true); x.truoc += o.slq; x.kgTruoc += o.kgq; cong(x.kenhTruoc, o.ht, o.slq);
  }
  return [...m.values()].sort((a, b) => b.ds - a.ds || b.ban - a.ban);
}

/* Đối chiếu tuần: gom một kỳ theo mặt hàng ('mat'), kênh ('kenh') hoặc sale ('sale'). Không gồm ký gửi. sl, kg không gồm hàng tặng, tem nhãn và chiết khấu; ds gồm hết. */
function gomTuan(g, C, theo) {
  const m = {}, t = { sl: 0, kg: 0, ds: 0 };
  for (const o of g) {
    if (o.kenh === 'Ký gửi') continue;
    const khac = !laHang(o.mat), ten = theo === 'kenh' ? o.ht : theo === 'sale' ? C.sale(o.ht) || 'Chưa phân công' : khac ? 'Hàng khác, chiết khấu' : o.mat, dv = theo === 'mat' ? khac ? '' : o.dvq : 'kg', x = m[ten + '|' + dv] ||= { k: ten + '|' + dv, ten, dv, sl: 0, kg: 0, ds: 0 };
    x.ds += o.ds; t.ds += o.ds; if (khac || o.tang) continue;
    x.sl += theo === 'mat' ? o.slq : o.kgq; x.kg += o.kgq; t.kg += o.kgq; t.sl += o.kgq;
  }
  return { m, t };
}

/* Kg theo nhóm hàng, không gồm 0đ và ký gửi. */
function theoNhom(g, truoc) {
  const m = {};
  const di = (a, k) => { for (const o of a || []) if (laHang(o.mat) && !o.tang && o.kenh !== 'Ký gửi') { const nhom = o.nhom === 'Khác' ? 'Hàng khác' : o.nhom, x = m[nhom] ||= { nhom, kg: 0, truoc: truoc ? 0 : null, ds: 0 }; x[k] += o.kgq; if (k === 'kg') x.ds += o.ds; } };
  di(g, 'kg'); di(truoc, 'truoc');
  return Object.values(m).sort((a, b) => b.kg - a.kg);
}

/* Bảng theo hệ thống hoặc theo sale. thang = tháng của ngày cuối kỳ, nd = số ngày trong kỳ. */
function theoNguon(ngays, g, ngaysTruoc, C, thang, nd, khoa) {
  const ra = {}, k = khoa === 'sale' ? C.sale : h => h;
  const lay = t => ra[t] ||= { ten: t, ds: 0, tinhTarget: 0, target: 0, truoc: ngaysTruoc ? 0 : null, net: 0, von: 0, netVon: 0, don: 0, diem: 0, bac: 0, cl: 0, tang: 0, he: [] };
  for (const h of C.he) { if (C.kyGui(h.ten)) continue; const x = lay(k(h.ten)); x.target += C.target(h.ten, thang) * nd / 7; if (!x.he.includes(h.ten)) x.he.push(h.ten); }
  for (const o of g) {
    if (o.kenh === 'Ký gửi') continue;
    const x = lay(k(o.ht)); x.ds += o.ds; x.net += o.net; if (C.target(o.ht, thang)) x.tinhTarget += o.ds;
    if (o.coVon) { x.von += o.von; x.netVon += o.netVon; if (o.tang) x.tang += o.von; }
    if (o.nhom === 'Nho mẫu đơn' || o.nhom === 'Dâu tây') x.cl += o.ds;
    if (!x.he.includes(o.ht)) x.he.push(o.ht);
  }
  for (const d of ngays) { for (const h in d.don) if (!C.kyGui(h)) lay(k(h)).don += d.don[h]; for (const h in d.diem) if (!C.kyGui(h)) { const x = lay(k(h)); x.diem = Math.max(x.diem, d.diem[h]); } for (const h in d.bac) if (!C.kyGui(h)) lay(k(h)).bac += d.bac[h]; }
  if (ngaysTruoc) for (const d of ngaysTruoc) for (const r of d.r) { const h = d.T[r[0]]; if (!C.kyGui(h) && (khoa !== 'sale' || C.target(h, thang))) lay(k(h)).truoc += r[6]; }
  for (const x of Object.values(ra)) {
    x.lai = x.netVon - x.von; x.laiPct = x.netVon > 0 ? x.lai / x.netVon : null; x.phuVon = x.net ? x.netVon / x.net : null;
    x.dat = x.target ? x.tinhTarget / x.target : null; x.ss = x.truoc ? (khoa === 'sale' ? x.tinhTarget : x.ds) / x.truoc - 1 : null;
  }
  return Object.values(ra);
}

/* Hàng bán lỗ hoặc lãi mỏng, tính cả hàng tặng 0đ. */
function banLo(g, C, nguong) {
  const m = new Map();
  for (const o of g) if (o.coVon) {
    const k = o.ht + '|' + o.hang + '|' + o.dvt; let x = m.get(k);
    if (!x) m.set(k, x = { ht: o.ht, hang: o.hang, dvt: o.dvt, nhom: o.nhom, sl: 0, tang: 0, ds: 0, net: 0, von: 0 });
    x.sl += o.slVon; if (o.tang) x.tang += o.slVon; x.ds += o.ds; x.net += o.netVon; x.von += o.von;
  }
  return [...m.values()].map(x => ({ ...x, lai: x.net - x.von, pct: x.net ? (x.net - x.von) / x.net : null, nhan: x.sl ? x.net / x.sl : 0, gv: x.sl ? x.von / x.sl : 0 }))
    .filter(x => x.ds > 0 && x.pct < nguong).sort((a, b) => a.lai - b.lai);
}

const thieuVon = g => { const m = {}; for (const o of g) if (!o.coVon && o.ds > 0) { const x = m[o.hang + '|' + o.dvt] ||= { hang: o.hang, dvt: o.dvt, ds: 0, nhom: o.nhom }; x.ds += o.ds; } return Object.values(m).sort((a, b) => b.ds - a.ds); };

const hangTang = g => { const m = {}; for (const o of g) if (o.tang && laHang(o.mat)) { const x = m[o.ht] ||= { ht: o.ht, von: 0, hang: {}, ds: 0 }; if (o.coVon) x.von += o.von; cong(x.hang, o.mat + '|' + o.dvq, o.slq); }
  for (const o of g) if (!o.tang && m[o.ht]) m[o.ht].ds += o.ds; return Object.values(m).sort((a, b) => b.von - a.von); };

/* Kênh ngừng đặt: trước đó đặt đều, nay quá lâu chưa đặt lại. den = ngày đang xem; ngays = các ngày đã lưu trong 21 ngày gần nhất.
   "Đặt đều" = có đơn từ 4 ngày trở lên trong 21 ngày. Báo khi khoảng nghỉ dài hơn 2 lần nhịp thường, và ít nhất 3 ngày. */
function ngungDat(ngays, den, C) {
  const co = ngays.filter(d => d.ngay <= den && cachNgay(d.ngay, den) < 21).sort((a, b) => a.ngay < b.ngay ? -1 : 1); if (co.length < 7) return [];
  const m = new Map();
  for (const d of co) for (const o of gopKy([d], C)) {
    if (o.tang || o.nhom === 'Khác' || o.kenh !== 'Trực tiếp' || o.slq <= 0) continue;
    const k = o.ht + '|' + o.mat + '|' + o.dvq; let x = m.get(k); if (!x) m.set(k, x = { ht: o.ht, mat: o.mat, dv: o.dvq, nhom: o.nhom, ngay: new Set(), sl: 0, ds: 0 });
    x.ngay.add(d.ngay); x.sl += o.slq; x.ds += o.ds;
  }
  const ra = [];
  for (const x of m.values()) {
    const n = [...x.ngay].sort(); if (n.length < 4) continue;
    const cuoi = n[n.length - 1], nhip = cachNgay(n[0], cuoi) / (n.length - 1);
    // chỉ đếm những ngày thật sự có sổ, để ngày chưa nạp không bị tính là ngày kênh ngừng đặt
    const nghi = co.filter(d => d.ngay > cuoi).length;
    if (nghi >= 3 && nghi > 2 * nhip) ra.push({ ...x, lan: n.length, ngay: undefined, cuoi, nghi, nhip, tbLan: x.sl / n.length, dsLan: x.ds / n.length });
  }
  return ra.sort((a, b) => b.dsLan - a.dsLan);
}

/* Khách sỉ mua đều mà lâu chưa đặt lại, cùng cách tính nhịp. */
function siNgung(ngays, den) {
  const co = ngays.filter(d => d.ngay <= den && cachNgay(d.ngay, den) < 28).sort((a, b) => a.ngay < b.ngay ? -1 : 1); if (co.length < 7) return [];
  const m = {}; for (const d of co) for (const [ten, ds] of d.si || []) if (ds > 0) { const x = m[ten] ||= { ten, ngay: [], ds: 0 }; x.ngay.push(d.ngay); x.ds += ds; }
  return Object.values(m).filter(x => x.ngay.length >= 3).map(x => { const cuoi = x.ngay[x.ngay.length - 1]; return { ten: x.ten, ds: x.ds, lan: x.ngay.length, cuoi, nhip: cachNgay(x.ngay[0], cuoi) / (x.ngay.length - 1), nghi: co.filter(d => d.ngay > cuoi).length }; })
    .filter(x => x.nghi >= 3 && x.nghi > 2 * x.nhip).sort((a, b) => b.ds - a.ds);
}

/* ---------- 6. Tồn kho ---------- */

/* Sức bán bình quân ngày (kg theo nhóm, và theo từng mặt hàng), không gồm 0đ; gồm cả ký gửi vì hàng cũng ra từ kho,
   nhưng ký gửi ghi sổ dồn theo kỳ đối soát nên chia đều cho 15 ngày của kỳ. */
function sucBan(ngays, den, soNgay, C) {
  const co = ngays.filter(d => d.ngay <= den && cachNgay(d.ngay, den) < soNgay), n = co.length; if (!n) return null;
  const nhom = {}, mat = {};
  for (const o of gopKy(co, C)) if (!o.tang && o.nhom !== 'Khác' && o.kenh !== 'Ký gửi') { cong(nhom, o.nhom, o.kgq / n); cong(mat, o.mat.toLowerCase(), o.kgq / n); }
  const nua = ngays.filter(d => d.ngay <= den && cachNgay(d.ngay, den) < 31), nn = nua.length ? Math.max(15, Math.min(31, cachNgay(nua.reduce((a, d) => d.ngay < a ? d.ngay : a, den), den) + 1)) : 0;
  if (nn) for (const o of gopKy(nua, C)) if (!o.tang && o.nhom !== 'Khác' && o.kenh === 'Ký gửi') { cong(nhom, o.nhom, o.kgq / nn); cong(mat, o.mat.toLowerCase(), o.kgq / nn); }
  return { nhom, mat, n };
}

/* Đọc báo cáo tồn kho: nhận mọi bảng có cột tên hàng và cột số lượng tồn/cuối kỳ. */
function docTon(sheets) {
  const TEN = /^tên (hàng|vật tư|sản phẩm)/i, DV = /^(đvt|đơn vị( tính)?)/i, TON = /(tồn cuối|cuối kỳ|sl tồn|số lượng tồn|tồn kho|^tồn$)/i;
  for (const s of sheets) for (let h = 0; h < Math.min(20, s.dong.length); h++) {
    const r = (s.dong[h] || []).map(sach), r2 = (s.dong[h + 1] || []).map(sach), iTen = r.findIndex(x => TEN.test(x)); if (iTen < 0) continue;
    let iTon = r.findIndex(x => TON.test(x)); if (iTon < 0) continue;
    const phu = r2.some(x => /^số lượng$/i.test(x)); // tiêu đề hai tầng: Cuối kỳ -> Số lượng | Giá trị
    if (phu) for (let i = iTon; i < iTon + 4; i++) if (/^số lượng$/i.test(r2[i] || '')) { iTon = i; break; }
    const iDv = r.findIndex(x => DV.test(x)), ra = [];
    for (const d of s.dong.slice(h + (phu ? 2 : 1))) { const ten = sach(d[iTen]), sl = so(d[iTon]); if (ten && sl && !/^(tổng|cộng)/i.test(ten)) ra.push({ ten, dv: iDv < 0 ? '' : sach(d[iDv]), sl }); }
    if (ra.length) return ra;
  }
  throw new Error('Không thấy cột tên hàng và cột tồn cuối kỳ trong file này.');
}

/* Kg của một đơn vị tồn. Thùng: số hộp hoặc kg mỗi thùng trong bảng giá vốn. Hàng đếm trái: kg bình quân trong sổ (ban). 0 = chưa biết, phải hỏi. */
/* Gộp các dòng của báo cáo tồn: cùng mặt hàng, cùng đơn vị ở nhiều kho thành một dòng; bỏ hàng ngoài trái cây, nấm; tồn âm tính là 0. */
function gopTon(dong, kgDv) {
  const m = new Map(), bo = []; let am = 0;
  for (const x of dong) {
    const ten = gonTen(x.ten), nhom = nhomCua(ten), dv = x.dv || 'kg'; if (nhom === 'Khác') { bo.push(x.ten); continue; }
    if (x.sl < 0) am++;
    const k = ten.toLowerCase() + '|' + dv.toLowerCase(), o = m.get(k), n = Math.max(0, x.sl); if (o) o.sl += n; else m.set(k, { ten, nhom, sl: n, dv, kgDv: kgDv(x.ten, dv) });
  }
  const ds = [...m.values()].filter(t => t.sl > 0); for (const t of ds) t.sl = Math.round(t.sl * 1000) / 1000;
  return { ds, bo, am };
}

function kgDonVi(ten, dv, quydoi = [], thung = {}, ban = []) {
  const u = sach(dv).toLowerCase(), t = gonTen(ten).toLowerCase();
  if (u === 'kg') return 1; if (u === 'gram' || u === 'g') return .001;
  if (u === 'thùng') { for (const [h, d, ma] of quydoi) if (sach(d).toLowerCase() !== 'thùng' && gonTen(h).toLowerCase() === t && thung[ma]) { const k = kgDonVi(ten, d, quydoi, thung, ban); if (k) return thung[ma] * k; } return 0; }
  const n = nang(ten); if (n) return n;
  const x = ban.find(b => b.mat.toLowerCase() === t && b.dv.toLowerCase() === u && b.ban > 0 && b.kg > 0); return x ? x.kg / x.ban : 0;
}

/* ---------- 7. Đọc file cấu hình và file giá vốn ---------- */

const sauTieuDe = (s, cot) => { const h = s.dong.findIndex(r => sach(r[0]) === cot); if (h < 0) throw new Error('Sheet "' + s.ten + '" thiếu cột "' + cot + '".'); return { dau: s.dong[h].map(sach), dong: s.dong.slice(h + 1).filter(r => sach(r[0])) }; };
function docCauHinh(sheets) {
  const t = n => { const s = sheets.find(x => sach(x.ten) === n); if (!s) throw new Error('File thiếu sheet "' + n + '".'); return s; };
  const a = sauTieuDe(t('Hệ thống'), 'Hệ thống'), i = k => a.dau.indexOf(k);
  const he = a.dong.map(r => { const target = {}; a.dau.forEach((h, j) => { const m = /^Target (\d{4}-\d{2})$/.exec(h); if (m && so(r[j])) target[m[1]] = so(r[j]); }); return { ten: sach(r[0]), sale: sach(r[i('Sale')]), kenh: sach(r[i('Kênh')]), ck: so(r[i('Chiết khấu')]), target }; });
  const ma = sauTieuDe(t('Mã khách'), 'Mã KH').dong.map(r => [sach(r[0]), sach(r[1])]);
  const quydoi = sauTieuDe(t('Quy đổi giá vốn'), 'Tên hàng (Misa)').dong.map(r => [sach(r[0]), sach(r[1]), sach(r[2])]);
  return { he, ma, quydoi };
}
function docGiaVon(sheets) {
  const s = sheets.find(x => sach(x.ten) === 'Quy cách bán'); if (!s) throw new Error('File thiếu sheet "Quy cách bán".');
  const h = s.dong.findIndex(r => r.some(x => sach(x) === 'Tổng giá vốn')); if (h < 0) throw new Error('Sheet "Quy cách bán" thiếu cột "Tổng giá vốn".');
  const dau = s.dong[h].map(sach), iG = dau.indexOf('Tổng giá vốn'), iT = dau.findIndex(x => /đơn vị\/thùng/i.test(x)), iL = dau.findIndex(x => /lãi\/thùng/i.test(x)), gia = {}, thung = {};
  for (const r of s.dong.slice(h + 1)) { const m = sach(r[0]); if (!m) continue; if (typeof r[iG] === 'number') gia[m] = r[iG]; if (iT >= 0 && so(r[iT]) > 0 && (iL < 0 || r[iL] === true || r[iL] === 1 || sach(r[iL]).toUpperCase() === 'TRUE')) thung[m] = so(r[iT]); }
  /* Giá nhập và cách chia ra từng mã, cho trang Giá vốn. Hàng nhập theo gói (giá ghi cho 1 gói) có goiT là số gói một thùng, 0 là chưa biết. */
  const sp = {}, ma = {}, g = sheets.find(x => sach(x.ten) === 'Giá vốn'), hg = g ? g.dong.findIndex(r => r.some(x => /^Giá thùng \(-VAT\)/.test(sach(x)))) : -1, dung = x => x === true || x === 1 || sach(x).toUpperCase() === 'TRUE', n_ = x => { const v = so(x); return v > 0 ? v : null; };
  if (hg >= 0) {
    const d = g.dong[hg].map(sach), c = q => d.findIndex(x => q.test(x)), iv = c(/^VAT/), ix = c(/^Xuất xứ/), ih = c(/^Số hộp/), ik = c(/^Số kg/), it = c(/^Số trái/), ic_ = c(/^Ghi chú/), in_ = c(/^Ngày nhập/), ig = c(/^Giá thùng \(-VAT\)/);
    for (const r of g.dong.slice(hg + 1)) { const t = sach(r[0]); if (t) sp[t] = { xx: sach(r[ix]), thung: typeof r[ig] === 'number' && r[ig] > 0 ? r[ig] : null, vat: typeof r[iv] === 'number' ? r[iv] : .05, hop: n_(r[ih]), kg: n_(r[ik]), trai: n_(r[it]), ghi: sach(r[ic_]), ngay: ngayCua(r[in_]) || null }; }
    const iP = dau.findIndex(x => /^Sản phẩm/.test(x)), iC = dau.indexOf('Tính theo'), iS = dau.indexOf('Số lượng'), iD = dau.indexOf('Chi phí đóng gói'), iR = dau.findIndex(x => /^Làm tròn/.test(x)), iN = dau.indexOf('Ghi chú'), THEO = { 'kg': 'kg', 'trái': 'trai', 'hộp': 'hop' }, bo = x => x.toUpperCase().replace(/\s+/g, ' ').trim();
    for (const r of s.dong.slice(h + 1)) {
      const m = sach(r[0]), p = bo(sach(r[iP])); if (!m || !p) continue; const hai = /\(50\/50\)/.test(p) ? p.replace('(50/50)', '').split('+').map(bo) : [p]; if (!hai.every(x => sp[x])) continue;
      ma[m] = { sp: hai[0], ...(hai[1] ? { sp2: hai[1] } : {}), theo: THEO[sach(r[iC]).toLowerCase()] || 'hop', sl: typeof r[iS] === 'number' ? r[iS] : so(r[iS]) || 1, goi: n_(r[iD]) || 0, tron: dung(r[iR]), ghi: sach(r[iN]) };
      if (!hai[1] && iL >= 0 && !dung(r[iL]) && sp[p].hop === 1) sp[p].goiT ??= 0;
    }
  }
  return { gia, thung, nhap: { sp, ma } };
}

/* ---------- 8. Cảnh báo ---------- */

const so0 = n => Math.round(n).toLocaleString('vi-VN');
const so1 = n => (Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 10) / 10).toLocaleString('vi-VN');
const ngan = n => +n.slice(8) + '.' + +n.slice(5, 7);
const tienGon = n => { const a = Math.abs(n); return a >= 1e9 ? (Math.round(n / 1e7) / 100).toLocaleString('vi-VN') + ' tỷ' : a >= 1e6 ? so1(n / 1e6) + ' tr' : a >= 1e3 ? so0(n / 1e3) + ' nghìn' : so0(n) + ' đ'; };
const DE_HONG = ['Dâu tây', 'Hồng giòn', 'Nấm', 'Cherry', 'Việt quất', 'Nho mẫu đơn', 'Nho khác'];

/* Sổ nạp giữa ngày (dodang) mới có một phần đơn: không dùng để tính nhịp bán, mức giảm hay kênh ngừng đặt. */
const duNgay = ngays => { const d = ngays.filter(x => !x.dodang); return d.length ? d : ngays; };

/* Tồn kho theo nhóm hàng: đủ bán mấy ngày. ton = [{ten, nhom, sl, dv, kgDv, ngay}] */
function phuTon(ton, ngays, C, ng) {
  const du = duNgay(ngays), sb = du.length ? sucBan(du, du.reduce((a, d) => d.ngay > a ? d.ngay : a, ''), 7, C) : null, m = {};
  for (const t of ton) {
    const kg = t.sl * (t.kgDv || 0), x = m[t.nhom] ||= { nhom: t.nhom, kg: 0, ngay: t.ngay, mat: [], thieuKg: 0, noi: t.noi || '' };
    x.kg += kg; if (!t.kgDv && t.sl) x.thieuKg++; if (t.ngay < x.ngay) x.ngay = t.ngay;
    const b = sb ? sb.mat[gonTen(t.ten).toLowerCase()] || 0 : 0; x.mat.push({ ...t, kg, ban: b, du: b > 0 ? kg / b : null });
  }
  return Object.values(m).map(x => { const ban = sb ? sb.nhom[x.nhom] || 0 : 0, max = (ng.nhom || {})[x.nhom] || null; return { ...x, ban, du: ban > 0 ? x.kg / ban : null, max, soNgay: sb ? sb.n : 0 }; })
    .filter(x => x.kg > 0 || x.thieuKg).sort((a, b) => (b.du ?? 1e9) / (b.max || 7) - (a.du ?? 1e9) / (a.max || 7));
}

/* Cảnh báo cho giám đốc. muc: 'do' xử lý ngay, 'vang' cần xem, 'xanh' theo dõi. Luôn tính đến ngày sổ mới nhất (den). */
function canhBao({ ngays, den, homNay, C, ton, lo, loi, giaban, ng, han = [] }) {
  const ra = [], cua = (a, b) => ngays.filter(d => d.ngay >= a && d.ngay <= b), them = x => ra.push({ tien: 0, ...x, sale: x.sale || (x.ht ? C.sale(x.ht) : '') });
  const giam = (ng.giam || 30) / 100, nguongLai = (ng.lai || 10) / 100;
  const du = duNgay(ngays), denDu = du.reduce((a, d) => !a || d.ngay > a ? d.ngay : a, null), giua = ngays.filter(d => d.dodang && d.ngay > denDu);
  const cuaDu = (a, b) => du.filter(d => d.ngay >= a && d.ngay <= b);

  // lô sắp tới hạn tồn mà sức bán hiện tại không kịp; mỗi nhóm chỉ báo lô gần hạn nhất
  const coHan = new Set();
  for (const x of han) if (x.con <= 7 && x.du > Math.max(20, x.kg * .05) && !coHan.has(x.nhom)) {
    coHan.add(x.nhom); const thung = k => so0(x.kg ? k / x.kg * x.thung : 0) + ' thùng';
    them({ khoa: 'han-' + x.nhom + '-' + x.han, loai: 'ton', muc: x.con <= 3 || x.du > x.kg / 2 ? 'do' : 'vang', tien: x.du, ten: x.nhom + ' còn ' + thung(x.kg) + (x.con ? ', hạn tồn ' : ', đã quá hạn tồn ') + ngan(x.han),
      ct: (x.con ? 'Bán ' + so0(x.suc) + ' kg mỗi ngày thì tới hạn còn dư khoảng ' + thung(x.du) + '.' : 'Kiểm chất lượng rồi quyết định đẩy hay bỏ.') + ' Nhiều nhất là ' + x.lo.slice(0, 2).map(l => so0(l.tong) + ' thùng ' + l.ten).join(' và ') + '.', hang: x.nhom, viec: x.con ? 'Đẩy ' + thung(x.kg) + ' ' + x.nhom + ' trước ' + ngan(x.han) : 'Kiểm chất lượng ' + thung(x.kg) + ' ' + x.nhom + ' đã quá hạn tồn' });
  }

  // hàng tồn
  const phu = phuTon(ton, ngays, C, ng); let fileCu = 0;
  for (const x of phu) {
    const cu = cachNgay(x.ngay, homNay), kg = so0(x.kg) + ' kg' + (x.noi ? ' ở ' + x.noi : '');
    if (!den || !x.soNgay || coHan.has(x.nhom)) { /* chưa có sổ thì chưa tính được sức bán */ }
    else if (x.du === null && x.kg > 0) them({ khoa: 'ton-' + x.nhom, loai: 'ton', muc: 'do', ten: x.nhom + ' tồn ' + kg + ', 7 ngày qua không bán được', ct: 'Kiểm hàng thực tế trước khi chào tiếp.', hang: x.nhom, viec: 'Kiểm và đẩy tồn ' + x.nhom + ' (' + kg + ')' });
    else if (x.max && x.du > x.max) them({ khoa: 'ton-' + x.nhom, loai: 'ton', muc: x.du > x.max * 1.5 ? 'do' : 'vang', tien: x.kg, ten: x.nhom + ' tồn đủ bán ' + so1(x.du) + ' ngày, ngưỡng ' + x.max + ' ngày', ct: 'Tồn ' + kg + ', đang bán ' + so0(x.ban) + ' kg mỗi ngày. Dư khoảng ' + so0(x.kg - x.max * x.ban) + ' kg.', hang: x.nhom, viec: 'Đẩy ' + so0(x.kg - x.max * x.ban) + ' kg ' + x.nhom + ' đang dư' });
    else if (x.du < 1) them({ khoa: 'het-' + x.nhom, loai: 'ton', muc: 'vang', ten: x.nhom + ' sắp hết: chỉ đủ bán ' + so1(x.du) + ' ngày', ct: 'Tồn ' + kg + ', đang bán ' + so0(x.ban) + ' kg mỗi ngày.', hang: x.nhom, viec: 'Bổ sung ' + x.nhom + ' hoặc báo kênh giảm đơn' });
    if (cu > (ng.tonCu || 2) && x.noi) { if (!fileCu++) them({ khoa: 'toncu-kho', loai: 'dulieu', muc: 'xanh', ten: 'File ' + x.noi + ' đã ' + cu + ' ngày chưa nạp', ct: 'Bản mới nhất là sáng ' + ngan(x.ngay) + '. Số tồn và số bán mỗi ngày đang thiếu.', viec: 'Nạp file tồn của ba kho' }); }
    else if (cu > (ng.tonCu || 2)) them({ khoa: 'toncu-' + x.nhom, loai: 'dulieu', muc: 'xanh', ten: 'Số tồn ' + x.nhom + ' đã ' + cu + ' ngày chưa cập nhật', ct: 'Kiểm ngày ' + ngan(x.ngay) + '. Cảnh báo tồn phía trên có thể đã lệch.', viec: 'Cập nhật tồn ' + x.nhom });
  }

  // lô hàng sắp về
  for (const l of lo) {
    if (l.tt === 've' || !l.eta) continue;
    const k = cachNgay(homNay, l.eta), p = phu.find(x => x.nhom === l.nhom), day = p && p.max && p.du > p.max;
    if (k < 0) them({ khoa: 'lo-' + l.id, loai: 'lo', muc: 'vang', ten: 'Lô ' + l.ten + ' quá ngày dự kiến ' + -k + ' ngày', ct: 'Dự kiến về ' + ngan(l.eta) + ', chưa đánh dấu đã về.' + (l.hang ? ' Hàng: ' + l.hang + '.' : ''), hang: l.hang || '', viec: 'Xác nhận lô ' + l.ten + ' đã về kho chưa', loId: l.id });
    else if (k <= 3) them({ khoa: 'lo-' + l.id, loai: 'lo', muc: day ? 'do' : 'xanh', ten: 'Lô ' + l.ten + (k === 0 ? ' về hôm nay' : k === 1 ? ' về ngày mai' : ' về ngày ' + ngan(l.eta)), ct: (l.hang ? 'Hàng: ' + l.hang + '. ' : '') + (day ? 'Hàng cũ còn đủ bán ' + so1(p.du) + ' ngày, cần đẩy trước khi hàng mới vào.' : 'Chốt kênh nhận hàng trước khi lô vào kho.'), hang: l.hang || '', viec: 'Chốt phân bổ lô ' + l.ten + ' theo kênh đã có đơn', loId: l.id });
  }

  // chất lượng hàng do người dùng ghi
  for (const l of loi) if (!l.xong) them({ khoa: 'loi-' + l.id, loai: 'chat', muc: cachNgay(l.ngay, homNay) <= 7 ? 'do' : 'vang', ten: l.hang + (l.noi ? ' ở ' + l.noi : '') + ': ' + l.moTa, ct: 'Ghi ngày ' + ngan(l.ngay) + (l.nguon ? ', theo ' + l.nguon : '') + '.', hang: l.hang, ht: C.theo[l.noi] ? l.noi : '', viec: 'Xử lý ' + l.hang.toLowerCase() + (l.noi ? ' ở ' + l.noi : '') + ': ' + l.moTa, loiId: l.id });

  const g7 = den ? cua(luiNgay(den, -6), den) : [], d7 = denDu ? cuaDu(luiNgay(denDu, -6), denDu) : [], t7 = denDu ? cuaDu(luiNgay(denDu, -13), luiNgay(denDu, -7)) : [];
  if (g7.length) {
    const G = gopBan(g7, C), tu = g7.length === 1 ? 'ngày ' + ngan(den) : 'trong 7 ngày đến ' + ngan(den);
    // mặt hàng sụt mạnh: so cùng những ngày trong tuần có đủ sổ ở cả hai tuần
    const cap = d7.filter(d => t7.some(t => t.ngay === luiNgay(d.ngay, -7)));
    if (cap.length) {
      const a = soLuong(gopBan(cap, C), gopBan(t7.filter(t => cap.some(d => luiNgay(d.ngay, -7) === t.ngay)), C), C), n = cap.length;
      for (const x of a) {
        if (!(x.truoc > 0)) continue;
        const mat = 1 - x.ban / x.truoc, gia = x.ban ? x.ds / x.ban : 0, tien = gia ? (x.truoc - x.ban) * gia : 0;
        if (mat < giam || (x.ban > 0 && tien < 5e6) || (!x.ban && x.kgTruoc < 20)) continue;
        const h = Object.keys(x.kenhTruoc).map(k => [k, (x.kenhTruoc[k] || 0) - (x.kenh[k] || 0)]).sort((p, q) => q[1] - p[1])[0];
        them({ khoa: 'giam-' + x.mat, loai: 'ban', muc: mat >= .5 && DE_HONG.includes(x.nhom) && n >= 3 ? 'do' : 'vang', tien, ten: x.mat + (x.ban ? ' giảm ' + so0(mat * 100) + '%' : ' không bán được') + ' so với cùng ' + (n === 1 ? 'thứ' : n + ' ngày') + ' tuần trước',
          ct: so1(x.ban) + ' ' + x.dv.toLowerCase() + ', trước đó ' + so1(x.truoc) + '. Giảm nhiều nhất ở ' + h[0] + ' (' + so1(h[1]) + ' ' + x.dv.toLowerCase() + ').', hang: x.mat, ht: h[0], viec: 'Hỏi ' + h[0] + ' vì sao giảm ' + x.mat });
      }
    }
    // bán lỗ, lãi mỏng
    const bl = banLo(G, C, nguongLai), lo_ = bl.filter(x => x.lai < 0), mong = bl.filter(x => x.lai >= 0);
    const loNho = lo_.filter(x => x.lai > -2e5);
    if (loNho.length) them({ khoa: 'lo-nho', loai: 'lai', muc: 'xanh', tien: loNho.reduce((a, x) => a - x.lai, 0), ten: loNho.length + ' mã khác bán dưới giá vốn, mỗi mã lỗ dưới 200 nghìn', ct: loNho.slice(0, 4).map(x => gonTen(x.hang) + ' ở ' + x.ht).join('; ') + (loNho.length > 4 ? '; và ' + (loNho.length - 4) + ' mã khác' : '') + '. Cộng lại ' + tienGon(loNho.reduce((a, x) => a - x.lai, 0)) + ' ' + tu + '.', viec: 'Rà giá các mã lỗ nhỏ' });
    for (const x of lo_.filter(x => x.lai <= -2e5)) them({ khoa: 'lai-' + x.ht + '-' + x.hang + x.dvt, loai: 'lai', muc: x.lai <= -1e6 ? 'do' : 'vang', tien: -x.lai, ten: gonTen(x.hang) + ' ở ' + x.ht + ' bán dưới giá vốn', ct: 'Thực nhận ' + so0(x.nhan) + ' đ mỗi ' + x.dvt.toLowerCase() + ', giá vốn ' + so0(x.gv) + ' đ. Lỗ khoảng ' + tienGon(-x.lai) + ' ' + tu + (x.tang ? ', gồm ' + so1(x.tang) + ' ' + x.dvt.toLowerCase() + ' tặng 0đ' : '') + '.', ht: x.ht, hang: gonTen(x.hang), viec: 'Rà lại giá ' + gonTen(x.hang) + ' ở ' + x.ht });
    if (mong.length) them({ khoa: 'mong', loai: 'lai', muc: 'xanh', ten: mong.length + ' mã lãi dưới ' + (ng.lai || 10) + '%', ct: mong.slice(0, 4).map(x => gonTen(x.hang) + ' ở ' + x.ht + ' (' + so1(x.pct * 100) + '%)').join('; ') + (mong.length > 4 ? '; và ' + (mong.length - 4) + ' mã khác' : '') + '.', viec: 'Rà giá các mã lãi dưới ' + (ng.lai || 10) + '%' });
    // hàng tặng nhiều
    for (const x of hangTang(G)) if (x.von >= (ng.tang || 5e6)) { const [k, v] = Object.entries(x.hang).sort((a, b) => b[1] - a[1])[0], [mat, dv] = k.split('|');
      them({ khoa: 'tang-' + x.ht, loai: 'lai', muc: 'vang', tien: x.von, ten: x.ht + ' nhận hàng 0đ trị giá vốn ' + tienGon(x.von), ct: 'Nhiều nhất: ' + so1(v) + ' ' + dv.toLowerCase() + ' ' + mat + ', ' + tu + '. Bằng ' + (x.ds > 0 ? so1(x.von / x.ds * 100) + '% doanh số kênh này.' : 'toàn bộ, vì kênh chưa có doanh số.'), ht: x.ht, hang: mat, viec: 'Kiểm tra chương trình tặng hàng ở ' + x.ht }); }
    // hàng trả, bù
    const tra = {}; for (const d of g7) for (const [ht, hang, sl, tien, , dg] of d.am || []) { if (C.kyGui(ht)) continue; const x = tra[ht + '|' + hang] ||= { ht, hang, sl: 0, tien: 0, dg }; x.sl += sl; x.tien += tien; }
    for (const x of Object.values(tra)) if (x.tien <= -1e6) them({ khoa: 'tra-' + x.ht + x.hang, loai: 'chat', muc: x.tien <= -1e7 ? 'do' : 'vang', tien: -x.tien, ten: x.ht + ' trả hàng hoặc giảm trừ ' + tienGon(-x.tien) + ': ' + gonTen(x.hang), ct: (x.dg ? 'Trong sổ ghi “' + x.dg + '”. ' : '') + 'Kiểm tra có phải do chất lượng hàng không.', ht: x.ht, hang: gonTen(x.hang), viec: 'Hỏi ' + x.ht + ' lý do trả ' + gonTen(x.hang) });
    // thiếu giá vốn
    const tv = thieuVon(G).filter(x => x.ds > 5e6);
    if (tv.length) them({ khoa: 'thieuvon', loai: 'dulieu', muc: 'xanh', tien: tv.reduce((a, x) => a + x.ds, 0), ten: tv.length + ' mặt hàng chưa có giá vốn, doanh số ' + tienGon(tv.reduce((a, x) => a + x.ds, 0)), ct: tv.slice(0, 4).map(x => gonTen(x.hang) + ' ' + tienGon(x.ds)).join('; ') + '. Chưa tính được lãi các mã này.', viec: 'Bổ sung giá vốn ' + tv.slice(0, 2).map(x => gonTen(x.hang)).join(', ') });
  } else if (giaban && giaban.ds) {
    // chưa có sổ: dùng bảng giá trong file giá vốn, [hệ thống, mã, giá bán, thực nhận, giá vốn, lãi, % lãi, ngày, doanh số]
    const am = giaban.ds.filter(x => x[5] < 0).map(x => ({ x, tien: -x[5] / x[2] * (x[8] || 0) })).sort((a, b) => b.tien - a.tien);
    for (const { x, tien } of am.slice(0, 8)) them({ khoa: 'gia-' + x[0] + '-' + x[1], loai: 'lai', muc: tien >= 1e6 ? 'do' : 'vang', tien, ten: tenMa(x[1]) + ' ở ' + x[0] + ' bán dưới giá vốn', ct: 'Thực nhận ' + so0(x[3]) + ' đ, giá vốn ' + so0(x[4]) + ' đ, lãi ' + so1(x[6] * 100) + '%. Theo giá ngày ' + ngan(x[7]) + ' trong file giá vốn.', ht: x[0], hang: tenMa(x[1]), viec: 'Rà lại giá ' + tenMa(x[1]) + ' ở ' + x[0] });
    if (am.length > 8) them({ khoa: 'gia-khac', loai: 'lai', muc: 'xanh', ten: (am.length - 8) + ' mã khác cũng đang dưới giá vốn', ct: am.slice(8, 13).map(({ x }) => tenMa(x[1]) + ' ở ' + x[0]).join('; ') + (am.length > 13 ? '…' : '.'), viec: 'Rà giá các mã dưới giá vốn trong file giá vốn' });
  }

  // kênh và khách ngừng đặt
  if (den) {
    const lai_ = new Set(), laiSi = new Set(); for (const d of giua) { for (const o of gopBan([d], C)) if (!o.tang && o.slq > 0) lai_.add(o.ht + '|' + o.mat + '|' + o.dvq); for (const [ten] of d.si || []) laiSi.add(ten); }
    for (const x of ngungDat(du, denDu, C)) if (!lai_.has(x.ht + '|' + x.mat + '|' + x.dv)) { const nhip = Math.max(1, x.nhip), tuan = x.dsLan * 7 / nhip; them({ khoa: 'ngung-' + x.ht + '-' + x.mat, loai: 'ban', muc: tuan >= 2e7 ? 'do' : 'vang', tien: tuan, ten: x.ht + ' ngừng đặt ' + x.mat, ct: 'Trước đây ' + (nhip < 1.3 ? 'ngày nào cũng đặt' : 'khoảng ' + so0(nhip) + ' ngày đặt một lần') + ', mỗi lần ' + so0(x.tbLan) + ' ' + x.dv.toLowerCase() + '. Lần cuối ' + ngan(x.cuoi) + ', mất khoảng ' + tienGon(tuan) + ' mỗi tuần.', ht: x.ht, hang: x.mat, viec: 'Hỏi lại đơn ' + x.mat + ' ở ' + x.ht }); }
    for (const x of siNgung(du, denDu)) if (!laiSi.has(x.ten)) { const nhip = Math.max(1, x.nhip), tuan = x.ds / x.lan * 7 / nhip; them({ khoa: 'si-' + x.ten, loai: 'ban', muc: tuan >= 5e7 ? 'do' : 'vang', tien: tuan, ten: 'Khách sỉ ' + x.ten + ' lâu chưa đặt lại', ct: 'Lần cuối ' + ngan(x.cuoi) + ', trước đây khoảng ' + so0(nhip) + ' ngày một lần, mỗi lần ' + tienGon(x.ds / x.lan) + '.', ht: C.macDinh, viec: 'Gọi lại khách sỉ ' + x.ten }); }
    const cu = ngays.filter(d => d.tam && d.ngay < homNay && cachNgay(d.ngay, homNay) < 14).map(d => d.ngay).sort();
    if (cu.length) them({ khoa: 'tam-' + cu[cu.length - 1], loai: 'dulieu', muc: 'xanh', ten: 'Số ngày ' + cu.map(ngan).join(', ') + ' còn là tạm tính', ct: 'Sổ được nạp ngay trong ngày, sau đó kế toán có thể đã nhập bổ sung.', viec: 'Nạp lại sổ ngày ' + cu.map(ngan).join(', ') });
    // ngày thiếu sổ
    const dau = ngays.reduce((a, d) => d.ngay < a ? d.ngay : a, den), tu = luiNgay(homNay, -13) > dau ? luiNgay(homNay, -13) : dau, thieu = chuoiNgay(tu, luiNgay(homNay, -1)).filter(n => !ngays.some(d => d.ngay === n));
    if (thieu.length) them({ khoa: 'thieuso', loai: 'dulieu', muc: thieu.length > 2 ? 'vang' : 'xanh', ten: 'Thiếu sổ ' + thieu.length + ' ngày: ' + thieu.slice(0, 5).map(ngan).join(', ') + (thieu.length > 5 ? '…' : ''), ct: 'Thiếu ngày thì so sánh và nhịp đặt hàng sẽ lệch.', viec: 'Nạp sổ Misa các ngày còn thiếu' });
  }
  const B = { do: 0, vang: 1, xanh: 2 };
  return ra.sort((a, b) => B[a.muc] - B[b.muc] || UU[a.loai] - UU[b.loai] || b.tien - a.tien);
}
const UU = { ton: 0, chat: 1, lo: 2, ban: 3, lai: 4, dulieu: 5 };
/* "NHO MẪU ĐƠN 450G" -> "Nho mẫu đơn 450g" */
const tenMa = m => { const s = m.toLowerCase(); return (s[0].toUpperCase() + s.slice(1)).replace(/hàn quốc/g, 'Hàn Quốc').replace(/ba lan/g, 'Ba Lan').replace(/ mỹ/g, ' Mỹ').replace(/ úc/g, ' Úc').replace(/ s(\d)/g, ' S$1').replace(/ (envy|gala|ambrosia|fuji|crisp red)\b/g, x => x.replace(/ [a-z]/g, c => c.toUpperCase())).replace(/ nzl\b/g, ' NZL'); };

/* Tối đa 3 việc nên làm, mỗi loại rủi ro lấy cái nặng nhất trước để không dồn hết vào một chỗ. */
function goiY(cb, viec, toiDa = 3) {
  const co = new Set(viec.map(v => v.khoa).filter(Boolean)), con = cb.filter(x => x.viec && x.muc !== 'xanh' && !co.has(x.khoa)), ra = [], loai = new Set();
  for (const x of con) if (ra.length < toiDa && !loai.has(x.loai)) { ra.push(x); loai.add(x.loai); }
  for (const x of con) if (ra.length < toiDa && !ra.includes(x)) ra.push(x);
  return ra;
}

/* Nhịp tuần của ngày n so với target tuần; target theo tháng của ngày cuối tuần, như báo cáo tuần. */
function nhipTuan(ngays, n, C) {
  const dau = dauTuan(n), cuoi = luiNgay(dau, 6), thang = cuoi.slice(0, 7), target = C.he.reduce((a, h) => a + (C.kyGui(h.ten) ? 0 : C.target(h.ten, thang)), 0);
  const ngay = chuoiNgay(dau, cuoi).map(k => { const d = ngays.find(x => x.ngay === k); return { ngay: k, ds: d ? d.r.reduce((a, r) => a + (!C.kyGui(d.T[r[0]]) && C.target(d.T[r[0]], thang) ? r[6] : 0), 0) : null, dodang: d ? !!d.dodang : false }; });
  const cong_ = a => a.reduce((t, x) => t + x.ds, 0), co = ngay.filter(x => x.ds !== null), du = co.some(x => !x.dodang) ? co.filter(x => !x.dodang) : co, luyDu = cong_(du);
  /* luy: đã bán, kể cả ngày đang dở. dat, chuan, duBao: chỉ tính trên những ngày đã đủ sổ. */
  return { dau, cuoi, thang, target, ngay, luy: cong_(co), so: du.length, dodang: co.length > du.length, dat: target ? luyDu / target : null, chuan: du.length / 7, duBao: target && du.length ? luyDu / du.length * 7 / target : null };
}

/* Các ngày chốt kỳ đối soát ký gửi sắp tới. lich = [{ten, chot:[15, 0]}], 0 = ngày cuối tháng. */
function chotKyGui(tu, soNgay, lich) {
  const ra = [];
  for (const n of chuoiNgay(tu, luiNgay(tu, soNgay))) { const d = +n.slice(8), cuoi = luiNgay(n, 1).slice(8) === '01', ten = (lich || []).filter(l => l.chot.includes(d) || (cuoi && l.chot.includes(0))).map(l => l.ten); if (ten.length) ra.push({ ngay: n, ten: ten.join(', ') }); }
  return ra;
}

const TinhSo = { votKenh, docXlsx, ghiXlsx, tenCot, docSo, gopNgay, dungCfg, gopKy, gopBan, cuaHang, tenCuaHang, khoaTen, gomTuan, soLuong, theoNhom, theoNguon, banLo, thieuVon, hangTang, ngungDat, siNgung, sucBan, duNgay, docTon, gopTon, kgDonVi, docCauHinh, docGiaVon, canhBao, phuTon, goiY, nhipTuan, chotKyGui, tenMa, tienGon,
  heThong, vungCua, laBac, nhomCua, laHang, nang, gonTen, so, sach, iso, ngayCua, luiNgay, cachNgay, thuCua, dauTuan, chuoiNgay, tron, NHOM: [...new Set(NHOM.map(x => x[1]))] };
if (typeof module !== 'undefined' && module.exports) module.exports = TinhSo; else g.TinhSo = TinhSo;
})(typeof self !== 'undefined' ? self : this);
