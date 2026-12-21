import { useState } from "react";
export const email = "anushkagupta12131@gmail.com";
export const stations = [
  [
    "Studio",
    "Data analyst",
    "Hi, I’m",
    "Anushka Gupta.",
    "I turn data into decisions. With a background in finance, I use data to spot patterns, explain what changed and help businesses decide what to do next.",
  ],
  [
    "About",
    "About me",
    "Curiosity drives",
    "my analysis.",
    "Accounting and finance got me interested in the stories behind the numbers. Today I use SQL, Python, Excel and Power BI to clean messy data, investigate anomalies and bring trends to life.",
  ],
  [
    "Education",
    "Education & training",
    "From finance",
    "to analytics.",
    "Studying accounts and finance taught me how to read a business through its numbers. I built on that foundation with a year of data analysis training.",
  ],
  [
    "Skills",
    "Technical skills",
    "The tools behind",
    "my analysis.",
    "I start with a business question, check the data and choose the right tools for the job. Explore my toolkit to see how I work.",
  ],
  [
    "Experience",
    "Professional experience",
    "Two years at",
    "TrideniumX.",
    "As a Data Analyst at TrideniumX Pvt. Ltd., I worked with business data from the first quality checks through to reporting and recommendations.",
  ],
  [
    "Projects",
    "Selected projects",
    "Three questions,",
    "three studies.",
    "Explore sample projects in retail, customer retention and finance. Select a study to see how I’d approach the question and what I’d look for.",
  ],
  [
    "Contact",
    "Get in touch",
    "Let’s find the story",
    "in your data.",
    "Have an interesting project, an opportunity or simply want to connect? I’d love to hear from you.",
  ],
];
const credentials = [
  [
    "BNM University",
    "2021 – 2024",
    "Bachelor of Commerce in Accounts and Finance",
    "First Class Honours",
  ],
  ["SM High School", "2019 – 2021", "Higher Secondary (10+2), PCM", "CGPA 7.6"],
  ["Coding Thinker", "Apr 2025 – Apr 2026", "Data Analysis Training", ""],
];
export function Education() {
  return (
    <div className="credentials">
      {credentials.map(([name, date, degree, grade]) => (
        <div className="certificate" key={name}>
          <small>{date}</small>
          <h3>{name}</h3>
          {degree}
          {grade && <b>{grade}</b>}
        </div>
      ))}
    </div>
  );
}
const skills = [
  [
    "Prepare",
    "SQL · MySQL · PostgreSQL",
    "I join tables, check for duplicates and validate totals before analysis.",
    "Excel · Power Query · Pivot Tables · XLOOKUP",
  ],
  [
    "Analyse",
    "Python · Pandas · NumPy",
    "I explore distributions, test hypotheses and check correlations to understand what drives a trend.",
    "Data cleaning · Exploratory data analysis · Descriptive statistics",
  ],
  [
    "Visualise",
    "Power BI · Tableau · DAX",
    "I build dashboards and track KPIs so a team can follow performance and act on changes.",
    "Matplotlib · Seaborn · Data storytelling",
  ],
  [
    "Finance",
    "Excel · Power BI",
    "I compare actuals with budget, trace changes in margins and summarise financial performance.",
    "Financial analysis · KPI tracking · Automated reporting",
  ],
];
export function Skills() {
  const [index, set] = useState(0);
  const [, tools, detail, more] = skills[index];
  return (
    <>
      <div className="choices">
        {skills.map(([name], i) => (
          <button key={name} aria-pressed={i === index} onClick={() => set(i)}>
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h3>{tools}</h3>
        <p>{detail}</p>
        <strong>{more}</strong>
      </div>
    </>
  );
}
export function Experience() {
  return (
    <>
      <h3>Data Analyst</h3>
      <strong>TrideniumX Pvt. Ltd. · 2 years</strong>
      <ol>
        {[
          "Cleaned and validated datasets for consistent reporting.",
          "Explored sales and performance trends to identify opportunities.",
          "Built interactive dashboards and automated recurring reports.",
          "Turned findings into recommendations for business teams.",
        ].map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
      <div className="thread" aria-hidden="true" />
    </>
  );
}
const projects = [
  [
    "Retail",
    "Retail Sales Intelligence",
    "Power BI · SQL · Excel",
    "Where is revenue growing?",
    "I’d reconcile order totals, group sales by region and compare buying patterns month by month.",
    "North led the sample in June. I’d check whether larger orders or more repeat purchases drove the increase.",
    [35, 49, 43, 66, 59, 88],
    "Monthly sales · Jan–Jun",
  ],
  [
    "Retention",
    "Customer Churn Prediction",
    "Python · Pandas · Scikit-learn",
    "Which customers might leave?",
    "I’d build a churn model from usage and tenure, then check precision and recall on a later cohort.",
    "Churn risk was highest in the first month. I’d test an onboarding check-in for low-usage customers.",
    [87, 69, 48, 39, 32, 20],
    "Churn risk · Months 1–6",
  ],
  [
    "Finance",
    "Financial Performance Analytics",
    "Excel · Power Query · Power BI · DAX",
    "Why did profit miss budget?",
    "I’d compare actuals with budget across departments, then break down the variance by revenue and expense.",
    "Costs rose faster than sales in May. I’d review the largest expense categories with their owners.",
    [66, 59, 73, 62, 29, 48],
    "Profit margin · Jan–Jun",
  ],
] as const;
export function Projects() {
  const [index, set] = useState(0);
  const [open, show] = useState(false);
  const [, name, tools, question, method, result, values, label] =
    projects[index];
  return (
    <>
      <div className="choices">
        {projects.map(([title], i) => (
          <button
            key={title}
            aria-pressed={index === i}
            onClick={() => {
              set(i);
              show(false);
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h3>{name}</h3>
        <strong>{tools}</strong>
        {open ? (
          <div className="insights">
            <p>{method}</p>
            <p>{result}</p>
          </div>
        ) : (
          <>
            <p>{question}</p>
            <div className="bars" aria-hidden="true">
              {values.map((v, i) => (
                <i key={i} style={{ height: v + "%" }} />
              ))}
            </div>
            <small>{label} · Illustrative data</small>
          </>
        )}
      </div>
      <button
        className="case-toggle"
        onClick={() => show(!open)}
        aria-expanded={open}
      >
        {open ? "Back to chart" : "View case study"} →
      </button>
    </>
  );
}
// The static figures illustrate the proposed projects.
export function Resume() {
  const sample = [
    "SAMPLE RÉSUMÉ",
    "Anushka Gupta | Data Analyst",
    email,
    "TrideniumX Pvt. Ltd. — 2 years",
    ...credentials.map((c) => c.join("  ")),
    ...skills.map((s) => s[1]),
  ].join("\n\n");
  return (
    <a
      download="Anushka-Gupta-sample-resume.txt"
      href={"data:text/plain;charset=utf-8," + encodeURIComponent(sample)}
    >
      Sample résumé ↓
    </a>
  );
}
