import { jsPDF } from 'jspdf'
import type { ForecastPoint } from '../types/forecast'
import { formatNumber } from './format'

export function downloadForecastCsv(filename: string, points: ForecastPoint[]): void {
  const header = 'timestamp,predicted,lower,upper,actual'
  const rows = points.map((point) =>
    [point.timestamp, point.predicted, point.lower, point.upper, point.actual ?? ''].join(','),
  )
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function downloadForecastPdf(title: string, summary: string[], points: ForecastPoint[]): void {
  const doc = new jsPDF()
  doc.setFontSize(18)
  doc.text(title, 14, 20)
  doc.setFontSize(11)
  summary.forEach((line, index) => doc.text(line, 14, 32 + index * 7))
  doc.text('Forecast sample', 14, 70)
  points.slice(0, 18).forEach((point, index) => {
    doc.text(
      `${point.timestamp}  ${formatNumber(point.predicted, 2)}  [${formatNumber(point.lower, 2)} - ${formatNumber(point.upper, 2)}]`,
      14,
      80 + index * 7,
    )
  })
  doc.save(`${title.toLowerCase().replace(/\s+/g, '-')}.pdf`)
}
