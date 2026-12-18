// Chart.js로 차트 4종 그리기 (막대·선·산점도·히스토그램)
import { BarElement, CategoryScale, Chart as ChartJS, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js'
import { Bar, Line, Scatter } from 'react-chartjs-2'
import { buildChart, chartTitle } from '../lib/charts.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip)

// 색약 학생도 구분하기 쉬운 진한 청록 한 가지 + 표식 모양으로 구분 (PRD 6.1)
const COLOR = '#0f766e'
const FILL = 'rgba(15, 118, 110, 0.75)'

export default function ChartView({ rows, spec, height = 260 }) {
  const d = buildChart(rows, spec)
  const axis = (title, extra = {}) => ({ title: { display: true, text: title, font: { size: 14 } }, ticks: { font: { size: 13 } }, ...extra })
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false, // PDF 캡처 때 그리다 만 차트가 찍히지 않도록
    plugins: { legend: { display: false } },
    scales: { x: axis(d.xTitle), y: axis(d.yTitle, { beginAtZero: spec.type !== 'line' && spec.type !== 'scatter' }) },
  }

  let chart
  if (spec.type === 'scatter') {
    chart = <Scatter data={{ datasets: [{ data: d.points, backgroundColor: 'rgba(15,118,110,0.45)', pointRadius: 3.5 }] }} options={options} />
  } else if (spec.type === 'line') {
    chart = <Line data={{ labels: d.labels, datasets: [{ data: d.values, borderColor: COLOR, backgroundColor: COLOR, pointRadius: 4, pointStyle: 'rectRot', tension: 0.2 }] }} options={options} />
  } else {
    const hist = spec.type === 'histogram'
    chart = (
      <Bar
        data={{ labels: d.labels, datasets: [{ data: d.values, backgroundColor: FILL, borderColor: COLOR, borderWidth: 1, ...(hist ? { barPercentage: 1, categoryPercentage: 1 } : {}) }] }}
        options={options}
      />
    )
  }

  return (
    <figure className="flex flex-col gap-1">
      <figcaption className="text-base font-semibold text-stone-800">{chartTitle(spec)}</figcaption>
      <div style={{ height }} role="img" aria-label={chartTitle(spec)}>
        {chart}
      </div>
      {d.note && <p className="text-sm text-stone-500">{d.note}</p>}
    </figure>
  )
}
