// 화면을 그대로 PDF·PNG로 저장 (PRD 5.5, 5.6)
// html2canvas-pro: Tailwind v4의 oklch 색을 지원하는 html2canvas 포크.
// 두 라이브러리는 크기가 커서 저장 버튼을 누를 때만 불러온다.

import { downloadBlob } from './storage.js'

async function capture(el) {
  const { default: html2canvas } = await import('html2canvas-pro')
  await document.fonts.ready // Pretendard가 다 불러와진 뒤에 찍어야 글꼴이 빠지지 않는다
  return html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false })
}

/** A4 쪽 요소들을 쪽마다 따로 찍어 PDF 한 파일로 합친다 */
export async function savePagesAsPdf(pages, fileName, onProgress = () => {}) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  for (let i = 0; i < pages.length; i++) {
    onProgress(i + 1, pages.length)
    const canvas = await capture(pages[i])
    if (i > 0) pdf.addPage()
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297)
  }
  downloadBlob(pdf.output('blob'), fileName)
}

/** 요소 하나를 PNG로 저장 */
export async function saveElementAsPng(el, fileName) {
  const canvas = await capture(el)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  downloadBlob(blob, fileName)
}
