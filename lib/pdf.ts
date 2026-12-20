// Générateur de PDF minimal (texte seul, police Helvetica), sans dépendance.
// Sert au reçu envoyé en pièce jointe après un achat.
export function genererPdf(lignes: string[]): Uint8Array {
  const echappe = (t: string) => t.replace(/[\\()]/g, (c) => '\\' + c).replace(/[^\x20-\x7e]/g, '?');
  let flux = 'BT /F1 12 Tf 16 TL 60 780 Td\n';
  for (const l of lignes) flux += `(${echappe(l)}) Tj T*\n`;
  flux += 'ET';
  const objets = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${flux.length} >>\nstream\n${flux}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objets.forEach((o, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objets.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => { pdf += o.toString().padStart(10, '0') + ' 00000 n \n'; });
  pdf += `trailer\n<< /Size ${objets.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}
