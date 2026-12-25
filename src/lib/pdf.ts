/** Text out of a PDF, on the device. The worker is loaded on the main thread so it also works as one file. */
export async function pdfText(file: File, limit = 20000): Promise<string> {
  const g = globalThis as any
  g.pdfjsWorker ??= await import('pdfjs-dist/legacy/build/pdf.worker.mjs' as string)
  const pdf = await import('pdfjs-dist/legacy/build/pdf.mjs' as string)
  const doc = await pdf.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise
  let out = ''
  for (let n = 1; n <= doc.numPages && out.length < limit; n++) {
    const content = await (await doc.getPage(n)).getTextContent()
    out += content.items.map((i: any) => i.str ?? '').join(' ') + '\n'
  }
  return out.slice(0, limit).trim()
}
