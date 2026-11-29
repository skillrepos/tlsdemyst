// Builds a PDF of the answers right in the page and downloads it as a file,
// so there is no print screen to go through. Uses vendor/jspdf.umd.min.js (MIT licence).
// Input is the same plain text that "Copy my answers" produces:
// a title line, then section names, each followed by answer lines indented two spaces.
(function () {
  // The built-in PDF fonts cover Western European letters only; swap anything else for a near match.
  const SWAP = { '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-', '…': '...', '→': '->', '←': '<-', '≤': '<=', '≥': '>=', '•': '-', ' ': ' ', '✓': 'yes', '✕': 'x', '×': 'x' };
  const clean = (s) => s.replace(/[^\x20-\x7E¡-ÿ]/g, (c) => SWAP[c] ?? '?');

  window.saveAnswersPdf = function (text, fileName) {
    if (!window.jspdf) return false;
    const doc = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter' });
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
    const M = 54, width = W - 2 * M;
    let y = M;
    const room = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };
    const write = (str, size, bold, indent, gapAfter) => {
      doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size);
      const lh = size * 1.3;
      for (const part of doc.splitTextToSize(clean(str), width - indent)) { room(lh); doc.text(part, M + indent, y + size); y += lh; }
      y += gapAfter;
    };
    const lines = text.split('\n');
    write(lines[0] || 'My answers', 17, true, 0, 2);
    write('Saved ' + new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }), 10, false, 0, 14);
    for (const line of lines.slice(1)) {
      if (!line.trim()) { y += 6; continue; }
      if (!line.startsWith(' ')) { room(40); y += 4; write(line, 13, true, 0, 4); continue; }
      const body = line.replace(/^ {2}/, '');
      const m = body.match(/^([^:]{1,90}):\s(.*)$/);
      if (m && !/^\s/.test(body)) {
        // short answer: bold label and the answer on one line; longer: label, then the answer under it
        doc.setFontSize(11); doc.setFont('helvetica', 'bold'); const lw = doc.getTextWidth(clean(m[1]) + ': ');
        doc.setFont('helvetica', 'normal'); const vw = doc.getTextWidth(clean(m[2]));
        if (lw + vw <= width - 10) {
          room(14.3); doc.setFont('helvetica', 'bold'); doc.text(clean(m[1]) + ':', M + 10, y + 11);
          doc.setFont('helvetica', 'normal'); doc.text(clean(m[2]), M + 10 + lw, y + 11); y += 14.3 + 5;
        } else { write(m[1] + ':', 11, true, 10, 0); write(m[2], 11, false, 22, 5); }
      }
      else write(body.trim(), 11, false, /^\s/.test(body) ? 22 : 10, 5);
    }
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(120);
      doc.text('Page ' + i + ' of ' + n, W - M, H - 30, { align: 'right' });
    }
    doc.save(clean(fileName).replace(/[\\/:*?"<>|]+/g, '-') + '.pdf');
    return true;
  };
})();
