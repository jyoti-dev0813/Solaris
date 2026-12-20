import { useState, type ChangeEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { DEMAND_CSV_TEMPLATE, ENERGY_CSV_TEMPLATE, SOLAR_CSV_TEMPLATE, downloadTextFile } from '../../data/csv'
import { generateSyntheticDataset, recordsToCsv } from '../../data/generateSynthetic'
import { useSolarisStore } from '../../store/useSolarisStore'

export function DataManagementPage() {
  const records = useSolarisStore((state) => state.records)
  const quality = useSolarisStore((state) => state.quality)
  const lastImport = useSolarisStore((state) => state.lastImport)
  const importCsv = useSolarisStore((state) => state.importCsv)
  const resetDemoData = useSolarisStore((state) => state.resetDemoData)
  const [status, setStatus] = useState('')

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const text = await file.text()
    const result = await importCsv(text)
    setStatus(`Imported ${result.records.length} valid rows from ${file.name}.`)
    event.target.value = ''
  }

  return (
    <div>
      <PageHeader
        eyebrow="Data"
        title="Data management"
        description="Upload CSVs, validate columns, inspect quality, export processed records, or restore the demo dataset."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl">Import CSV</h2>
          <p className="mt-2 text-sm text-muted">Accepts energy, demand, or solar files with a timestamp column.</p>
          <input className="mt-4 block w-full text-sm" type="file" accept=".csv,text/csv" onChange={onFile} />
          {status ? <p className="mt-3 text-sm text-success">{status}</p> : null}
        </Card>
        <Card>
          <h2 className="text-xl">Templates and samples</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => downloadTextFile('solaris-energy-template.csv', ENERGY_CSV_TEMPLATE)}>
              Energy template
            </Button>
            <Button variant="secondary" onClick={() => downloadTextFile('solaris-demand-template.csv', DEMAND_CSV_TEMPLATE)}>
              Demand template
            </Button>
            <Button variant="secondary" onClick={() => downloadTextFile('solaris-solar-template.csv', SOLAR_CSV_TEMPLATE)}>
              Solar template
            </Button>
            <Button
              variant="secondary"
              onClick={() => downloadTextFile('solaris-sample-90d.csv', recordsToCsv(generateSyntheticDataset(90)))}
            >
              Sample 90-day dataset
            </Button>
          </div>
        </Card>
      </div>
      {lastImport ? (
        <Card className="mt-6 overflow-x-auto">
          <h2 className="mb-4 text-xl">Upload preview</h2>
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="text-muted">
                {lastImport.headers.map((header) => (
                  <th key={header} className="py-2 pr-4">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lastImport.preview.map((row, index) => (
                <tr key={index} className="border-t border-white/5">
                  {lastImport.headers.map((header) => (
                    <td key={header} className="py-2 pr-4">
                      {row[header]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : null}
      {quality ? (
        <Card className="mt-6">
          <h2 className="text-xl">Data quality report</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-5">
            <p>Total rows: {quality.totalRows}</p>
            <p>Valid rows: {quality.validRows}</p>
            <p>Missing: {quality.missingValues}</p>
            <p>Duplicates: {quality.duplicateRecords}</p>
            <p>Invalid timestamps: {quality.invalidTimestamps}</p>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {quality.issues.slice(0, 12).map((issue, index) => (
              <li key={`${issue.row}-${index}`}>
                Row {issue.row}: {issue.message}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
      <Card className="mt-6">
        <h2 className="text-xl">Processed dataset</h2>
        <p className="mt-2 text-sm text-muted">{records.length.toLocaleString()} hourly records currently loaded.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => downloadTextFile('solaris-processed.csv', recordsToCsv(records))}>Export processed data</Button>
          <Button variant="danger" onClick={() => resetDemoData()}>
            Reset demo dataset
          </Button>
        </div>
      </Card>
    </div>
  )
}
