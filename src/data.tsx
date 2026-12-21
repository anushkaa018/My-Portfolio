import { lazy, Suspense, useState } from "react";
import {
  review,
  source,
  money,
  sum,
  group,
  difference,
  rawTotal,
  cleanTotal,
  type Sale,
} from "./retail";
const Chart = lazy(() => import("./chart"));
export function Source() {
  const [page, setPage] = useState(-1);
  const start = page * 4;
  const sample =
    page < 0 ? [source[0], source.at(-1)!] : source.slice(start, start + 4);
  return (
    <>
      <div className="row">
        <h3>Retail sales.csv</h3>
        <button onClick={() => setPage(page < 0 ? 0 : -1)}>
          {page < 0 ? "All rows" : "Match pair"}
        </button>
      </div>
      <p>19 rows · One entry per month and region</p>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Month</th>
            <th>Region</th>
            <th>Sales</th>
          </tr>
        </thead>
        <tbody>
          {sample.map((r) => (
            <tr key={r.id} className={r.id === 1 || r.id === 19 ? "flag" : ""}>
              <td>{r.id}</td>
              <td>{r.month}</td>
              <td>{r.region}</td>
              <td>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {page < 0 ? (
        <strong>Rows 1 and 19 match. Which one should we keep?</strong>
      ) : (
        <div className="row">
          <button disabled={!page} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <small aria-live="polite">
            Rows {start + 1}–{start + sample.length} of {source.length}
          </small>
          <button
            disabled={start + 4 >= source.length}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
export function Cleaning({
  clean,
  change,
}: {
  clean: boolean;
  change: (v: boolean) => void;
}) {
  const conflict = review.conflicts.size > 0;
  return (
    <>
      <h3>January · North</h3>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Revenue</th>
            <th>Decision</th>
          </tr>
        </thead>
        <tbody>
          {[source[0], source[18]].map((row) => (
            <tr className={row.id === 19 ? "flag" : ""} key={row.id}>
              <td>{row.id}</td>
              <td>{row.value}</td>
              <td>
                {row.id === 1 ? "Original" : clean ? "Excluded" : "Repeat"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Standardize region names and parse rupees as numbers. Keep the first
        verified entry.
      </p>
      <div aria-live="polite">
        <b>
          {clean
            ? money(rawTotal) +
              " − " +
              money(difference) +
              " = " +
              money(cleanTotal)
            : money(rawTotal) + " · 19 rows"}
        </b>
      </div>
      <button disabled={conflict} onClick={() => change(!clean)}>
        {conflict
          ? "Conflicting values · review required"
          : clean
            ? "Undo · 18 rows kept"
            : "Exclude row 19"}
      </button>
    </>
  );
}
async function loadEngine() {
  const [{ default: init }, { default: url }] = await Promise.all([
    import("sql.js"),
    import("sql.js/dist/sql-wasm.wasm?url"),
  ]);
  return init({ locateFile: () => url });
}
let engine: ReturnType<typeof loadEngine> | undefined;
export function Query({ rows }: { rows: Sale[] }) {
  const [field, setField] = useState("region");
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<string[][]>([]);
  const sql =
    "SELECT " +
    field +
    ", SUM(sales) AS revenue\nFROM orders GROUP BY " +
    field +
    "\nORDER BY revenue DESC LIMIT 3;";
  async function run() {
    setStatus("Running…");
    try {
      const SQL = await (engine ??= loadEngine());
      const db = new SQL.Database();
      try {
        db.run("CREATE TABLE orders(month TEXT, region TEXT, sales INTEGER)");
        rows.forEach((r) =>
          db.run("INSERT INTO orders VALUES (?,?,?)", [
            r.month,
            r.region,
            r.amount,
          ]),
        );
        setResult(
          db
            .exec(sql)[0]
            .values.map(([key, n]) => [String(key), money(Number(n))]),
        );
        setStatus("");
      } finally {
        db.close();
      }
    } catch {
      engine = undefined;
      setStatus("Retry SQLite");
    }
  }
  return (
    <>
      <div className="row">
        <h3>Top three</h3>
        <select
          aria-label="Group revenue by"
          disabled={status === "Running…"}
          value={field}
          onChange={(e) => {
            setField(e.target.value);
            setResult([]);
          }}
        >
          <option value="region">Region</option>
          <option value="month">Month</option>
        </select>
      </div>
      <pre>{sql}</pre>
      <button onClick={run} disabled={status === "Running…"}>
        ▶ Run SQL
      </button>{" "}
      <span role="status">{status}</span>
      <div aria-live="polite">
        {result.map(([key, n]) => (
          <div key={key} className="row">
            {key}
            <b>{n}</b>
          </div>
        ))}
      </div>
    </>
  );
}
export function Dashboard({ rows }: { rows: Sale[] }) {
  const [region, setRegion] = useState("All regions");
  const filtered = rows.filter(
    (r) => region === "All regions" || r.region === region,
  );
  const series = group(filtered, "month");
  return (
    <>
      <div className="row">
        <h3>Monthly sales</h3>
        <select
          aria-label="Sales region"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          {["All regions", ...group(rows, "region").map((r) => r.name)].map(
            (n) => (
              <option key={n}>{n}</option>
            ),
          )}
        </select>
      </div>
      <p aria-live="polite">
        <b>{money(sum(filtered))}</b> total · June vs January{" "}
        <b>{((series[5].total / series[0].total - 1) * 100).toFixed(1)}%</b>
      </p>
      <Suspense fallback={<p>Loading chart…</p>}>
        <Chart series={series} />
      </Suspense>
      <small>
        {series.map((r) => r.name + " " + r.total / 1000 + "k").join(" · ")}
      </small>
    </>
  );
}
export function Cases({ rows }: { rows: Sale[] }) {
  const [tab, setTab] = useState(0);
  const top = group(rows, "region").sort((a, b) => b.total - a.total)[0];
  const months = group(rows, "month");
  const findings = [
    [
      "Quality",
      sum(rows) === rawTotal
        ? "Revenue is overstated by " + money(difference) + "."
        : "Removing row 19 reconciles sales to " + money(sum(rows)) + ".",
      "Check monthly imports for repeated region and month pairs. Flag conflicting amounts for review.",
    ],
    [
      "Regions",
      top.name +
        " leads at " +
        money(top.total) +
        " (" +
        ((100 * top.total) / sum(rows)).toFixed(1) +
        "%).",
      "Review stock availability in the leading region before the next promotion. Revenue alone cannot establish profitability.",
    ],
    [
      "Monthly change",
      "Sales rose from " +
        money(months[0].total) +
        " to " +
        money(months[5].total) +
        ".",
      "Compare January and June with prior years before inferring a seasonal pattern.",
    ],
  ];
  return (
    <>
      <div className="tabs">
        {findings.map(([name], i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => setTab(i)}>
            {name}
          </button>
        ))}
      </div>
      <article aria-live="polite">
        <h3>{findings[tab][1]}</h3>
        <p>{findings[tab][2]}</p>
      </article>
    </>
  );
}
