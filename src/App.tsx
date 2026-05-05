import { useMemo, useState } from 'react'
import './App.css'

type Inputs = {
  totalStudents: number
  totalTeachingBudgetHours: number
  secureAssessmentMarkingBudgetPerStudent: number
  mentoringGroupSize: number
  mentoringSessionLength: number
  mentoringSessionsPerSemester: number
  mentorHourlyRate: number
}

const DEFAULT_INPUTS: Inputs = {
  totalStudents: 240,
  totalTeachingBudgetHours: 120,
  secureAssessmentMarkingBudgetPerStudent: 32,
  mentoringGroupSize: 12,
  mentoringSessionLength: 1.5,
  mentoringSessionsPerSemester: 10,
  mentorHourlyRate: 72,
}

const GROUP_SIZE_OPTIONS = Array.from({ length: 14 }, (_, i) => 4 + i * 2)
const SESSION_LENGTH_OPTIONS = Array.from({ length: 11 }, (_, i) => 0.5 + i * 0.25)

function formatHours(value: number): string {
  return `${value.toLocaleString(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} hrs`
}

function formatNumber(value: number): string {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

function calculateHours(inputs: Inputs) {
  const totalMentoringGroups =
    inputs.totalStudents / Math.max(1, inputs.mentoringGroupSize)
  const totalMentoringSessionsNeeded =
    totalMentoringGroups * inputs.mentoringSessionsPerSemester
  const assessmentHours =
    inputs.totalStudents * inputs.secureAssessmentMarkingBudgetPerStudent
  const mentoringHours =
    inputs.mentoringSessionLength *
    totalMentoringSessionsNeeded
  const totalBudgetHours = assessmentHours + inputs.totalTeachingBudgetHours
  const costHours = totalBudgetHours - mentoringHours

  return {
    totalMentoringGroups,
    totalMentoringSessionsNeeded,
    assessmentHours,
    mentoringHours,
    totalBudgetHours,
    costHours,
    costPerStudent: costHours / Math.max(1, inputs.totalStudents),
  }
}

function App() {
  const [inputs, setInputs] = useState<Inputs>(DEFAULT_INPUTS)

  const metrics = useMemo(() => calculateHours(inputs), [inputs])

  const heatmapData = useMemo(() => {
    const cells = SESSION_LENGTH_OPTIONS.map((sessionLength) =>
      GROUP_SIZE_OPTIONS.map((groupSize) => {
        const costHours = calculateHours({
          ...inputs,
          mentoringGroupSize: groupSize,
          mentoringSessionLength: sessionLength,
        }).costHours

        return {
          groupSize,
          sessionLength,
          costHours,
        }
      }),
    )

    const totals = cells.flat().map((cell) => cell.costHours)
    const minTotalHours = Math.min(...totals)
    const maxTotalHours = Math.max(...totals)

    return {
      cells,
      minTotalHours,
      maxTotalHours,
    }
  }, [inputs])

  const linePoints = useMemo(() => {
    const points = GROUP_SIZE_OPTIONS.map((groupSize, index) => {
      const costHours = calculateHours({
        ...inputs,
        mentoringGroupSize: groupSize,
      }).costHours
      return {
        x: index,
        y: costHours,
      }
    })

    const maxY = Math.max(...points.map((point) => point.y))
    const minY = Math.min(...points.map((point) => point.y))

    return {
      points,
      minY,
      maxY,
    }
  }, [inputs])

  const updateInput = (key: keyof Inputs, value: string) => {
    const parsed = Number(value)
    if (Number.isNaN(parsed)) {
      return
    }

    setInputs((current) => ({
      ...current,
      [key]: parsed,
    }))
  }

  const getHeatColor = (value: number) => {
    const range = heatmapData.maxTotalHours - heatmapData.minTotalHours || 1
    const ratio = (value - heatmapData.minTotalHours) / range
    const hue = 210 - ratio * 190
    return `hsl(${hue} 80% 52%)`
  }

  const lineChartPath = (() => {
    const width = 640
    const height = 220
    const xMax = GROUP_SIZE_OPTIONS.length - 1
    const yRange = linePoints.maxY - linePoints.minY || 1

    return linePoints.points
      .map(({ x, y }, idx) => {
        const px = (x / Math.max(1, xMax)) * width
        const py = height - ((y - linePoints.minY) / yRange) * height
        return `${idx === 0 ? 'M' : 'L'}${px},${py}`
      })
      .join(' ')
  })()

  return (
    <main className="layout">
      <header>
        <h1>Workshop Hours Planner</h1>
        <p>
          Calculate assessment, mentoring, total budget, and cost hours using your model.
        </p>
      </header>

      <section className="panel controls">
        <h2>Inputs</h2>
        <div className="form-grid">
          <label>
            Total students
            <input
              type="number"
              min={1}
              value={inputs.totalStudents}
              onChange={(event) => updateInput('totalStudents', event.target.value)}
            />
          </label>
          <label>
            Existing contact hours
            <input
              type="number"
              min={0}
              step="1"
              value={inputs.totalTeachingBudgetHours}
              onChange={(event) =>
                updateInput('totalTeachingBudgetHours', event.target.value)
              }
            />
          </label>
          <label>
            Secure assessment marking budget per student (hrs)
            <input
              type="number"
              min={0}
              step="0.1"
              value={inputs.secureAssessmentMarkingBudgetPerStudent}
              onChange={(event) =>
                updateInput('secureAssessmentMarkingBudgetPerStudent', event.target.value)
              }
            />
          </label>
          <label>
            Mentoring group size
            <input
              type="number"
              min={1}
              value={inputs.mentoringGroupSize}
              onChange={(event) =>
                updateInput('mentoringGroupSize', event.target.value)
              }
            />
          </label>
          <label>
            Mentoring session length (hours)
            <input
              type="number"
              min={0.25}
              step="0.25"
              value={inputs.mentoringSessionLength}
              onChange={(event) =>
                updateInput('mentoringSessionLength', event.target.value)
              }
            />
          </label>
          <label>
            Mentoring sessions / semester
            <input
              type="number"
              min={1}
              value={inputs.mentoringSessionsPerSemester}
              onChange={(event) =>
                updateInput('mentoringSessionsPerSemester', event.target.value)
              }
            />
          </label>
          <label>
            Mentor hourly rate (not used in hour outputs)
            <input
              type="number"
              min={1}
              step="1"
              value={inputs.mentorHourlyRate}
              onChange={(event) => updateInput('mentorHourlyRate', event.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="panel metrics">
        <h2>Calculated outputs</h2>
        <div className="stats-grid">
          <article>
            <h3>Existing contact hours</h3>
            <p>{formatHours(inputs.totalTeachingBudgetHours)}</p>
          </article>
          <article>
            <h3>Total students</h3>
            <p>{formatNumber(inputs.totalStudents)}</p>
          </article>
          <article>
            <h3>Total assessment hours</h3>
            <p>{formatHours(metrics.assessmentHours)}</p>
          </article>
          <article>
            <h3>Total mentoring groups</h3>
            <p>{formatNumber(metrics.totalMentoringGroups)}</p>
          </article>
          <article>
            <h3>Total mentoring sessions needed</h3>
            <p>{formatNumber(metrics.totalMentoringSessionsNeeded)}</p>
          </article>
          <article>
            <h3>Total mentoring hours</h3>
            <p>{formatHours(metrics.mentoringHours)}</p>
          </article>
          <article>
            <h3>Total budget (hrs)</h3>
            <p>{formatHours(metrics.totalBudgetHours)}</p>
          </article>
          <article>
            <h3>Cost (hrs)</h3>
            <p>{formatHours(metrics.costHours)}</p>
          </article>
          <article>
            <h3>Cost per student (hrs)</h3>
            <p>{formatHours(metrics.costPerStudent)}</p>
          </article>
        </div>
      </section>

      <section className="panel validation">
        <h2>Model calculation (validation view)</h2>
        <p>Each result below shows the exact equation and substituted values.</p>
        <ol className="validation-list">
          <li>
            <p className="formula-name">Total assessment hours</p>
            <p className="formula">
              totalAssessmentHours = totalStudents × secureAssessmentMarkingBudgetPerStudent (hrs)
              = {formatNumber(inputs.totalStudents)} ×{' '}
              {formatNumber(inputs.secureAssessmentMarkingBudgetPerStudent)} ={' '}
              {formatHours(metrics.assessmentHours)}
            </p>
          </li>
          <li>
            <p className="formula-name">Total mentoring groups</p>
            <p className="formula">
              totalMentoringGroups = totalStudents / mentoringGroupSize ={' '}
              {formatNumber(inputs.totalStudents)} / {formatNumber(inputs.mentoringGroupSize)} ={' '}
              {formatNumber(metrics.totalMentoringGroups)}
            </p>
          </li>
          <li>
            <p className="formula-name">Total mentoring sessions needed</p>
            <p className="formula">
              totalMentoringSessionsNeeded = totalMentoringGroups × mentoringSessionsPerSemester ={' '}
              {formatNumber(metrics.totalMentoringGroups)} ×{' '}
              {formatNumber(inputs.mentoringSessionsPerSemester)} ={' '}
              {formatNumber(metrics.totalMentoringSessionsNeeded)}
            </p>
          </li>
          <li>
            <p className="formula-name">Total mentoring hours</p>
            <p className="formula">
              totalMentoringHours = mentoringSessionLength × totalMentoringSessionsNeeded ={' '}
              {formatNumber(inputs.mentoringSessionLength)} × {formatNumber(metrics.totalMentoringSessionsNeeded)} ={' '}
              {formatHours(metrics.mentoringHours)}
            </p>
          </li>
          <li>
            <p className="formula-name">Total budget (hrs)</p>
            <p className="formula">
              totalBudgetHours = totalAssessmentHours + existingContactHours ={' '}
              {formatNumber(metrics.assessmentHours)} +{' '}
              {formatNumber(inputs.totalTeachingBudgetHours)} ={' '}
              {formatHours(metrics.totalBudgetHours)}
            </p>
          </li>
          <li>
            <p className="formula-name">Cost (hrs)</p>
            <p className="formula">
              cost = totalBudgetHours - totalMentoringHours ={' '}
              {formatNumber(metrics.totalBudgetHours)} - {formatNumber(metrics.mentoringHours)} ={' '}
              {formatHours(metrics.costHours)}
            </p>
          </li>
          <li>
            <p className="formula-name">Cost per student</p>
            <p className="formula">
              costPerStudent = cost / totalStudents = {formatNumber(metrics.costHours)} /{' '}
              {formatNumber(inputs.totalStudents)} = {formatHours(metrics.costPerStudent)}
            </p>
          </li>
        </ol>
      </section>

      <section className="panel visual">
        <h2>Interactive visualisation</h2>
        <p>
          Click any heatmap cell to apply that group size + session length to the
          model cost.
        </p>
        <div className="heatmap-wrapper" role="table" aria-label="Hours heatmap">
          <div className="heatmap header-row" role="row">
            <span className="corner" aria-hidden="true">
              hrs ↓ / group →
            </span>
            {GROUP_SIZE_OPTIONS.map((size) => (
              <span key={size} className="axis-label" role="columnheader">
                {size}
              </span>
            ))}
          </div>

          {heatmapData.cells.map((row, rowIndex) => (
            <div key={SESSION_LENGTH_OPTIONS[rowIndex]} className="heatmap" role="row">
              <span className="axis-label" role="rowheader">
                {SESSION_LENGTH_OPTIONS[rowIndex].toFixed(2)}
              </span>
              {row.map((cell) => {
                const isSelected =
                  cell.groupSize === inputs.mentoringGroupSize &&
                  cell.sessionLength === inputs.mentoringSessionLength

                return (
                  <button
                    key={`${cell.groupSize}-${cell.sessionLength}`}
                    type="button"
                    className={`heat-cell ${isSelected ? 'selected' : ''}`}
                    style={{ backgroundColor: getHeatColor(cell.costHours) }}
                    title={`Group ${cell.groupSize}, ${cell.sessionLength.toFixed(2)}h = ${formatHours(cell.costHours)}`}
                    onClick={() =>
                      setInputs((current) => ({
                        ...current,
                        mentoringGroupSize: cell.groupSize,
                        mentoringSessionLength: cell.sessionLength,
                      }))
                    }
                  >
                    {formatHours(cell.costHours)}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        <div className="line-chart">
          <h3>Cost (hrs) vs group size (current session length)</h3>
          <svg viewBox="0 0 680 260" role="img" aria-label="Hours line chart">
            <rect x="0" y="0" width="680" height="260" fill="transparent" />
            <line x1="20" y1="20" x2="20" y2="240" stroke="currentColor" />
            <line x1="20" y1="240" x2="660" y2="240" stroke="currentColor" />
            <path
              d={lineChartPath}
              transform="translate(20 20)"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </section>
    </main>
  )
}

export default App
