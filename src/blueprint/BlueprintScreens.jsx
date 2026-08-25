import { useMemo, useState } from "react";
import {
  AI_BY_ROLE,
  BLUEPRINT_CAPABILITIES,
  COMMUNITIES,
  COMMUNITY_POSTS,
  GLOBAL_SIGNALS,
  HOME_BY_ROLE,
  INTERNAL_OPPORTUNITIES,
  JOBS,
  MENTORS,
  ORGANIZATIONS,
  PAYROLL_PEOPLE,
  PEOPLE,
  SKILL_DEMAND,
  WORKFLOWS,
  WORK_BY_ROLE,
} from "./blueprintData";
import {
  BlueprintFrame,
  EmptyState,
  Kicker,
  MetricGrid,
  PageTitle,
  ProgressBar,
  SectionHeading,
  Tag,
} from "./BlueprintUI";

const formatMoney = (value, country) => new Intl.NumberFormat(country.locale, {
  style: "currency",
  currency: country.currency,
  maximumFractionDigits: 0,
}).format(value * country.factor);

function AIDecisionCard({ item, onConfirm, onDismiss }) {
  return (
    <BlueprintFrame as="article" className="bp-ai-card">
      <div className="bp-ai-card-copy">
        <div className="bp-ai-meta"><Kicker>Scriza AI</Kicker><i /><Kicker muted>{item.impact}</Kicker></div>
        <h4>{item.title}</h4>
        <p>{item.insight}</p>
        <div className="bp-tag-row"><Tag>People directory</Tag><Tag>My Work</Tag><Tag>Country OS</Tag></div>
      </div>
      <div className="bp-ai-control">
        <div className="bp-confidence"><span>Confidence</span><strong>{item.confidence}%</strong></div>
        <ProgressBar value={item.confidence} label={`${item.confidence}% confidence`} />
        <button className="bp-btn bp-btn-primary" onClick={() => onConfirm(item)}>{item.action}</button>
        <button className="bp-btn" onClick={() => onDismiss(item.id)}>Not now</button>
        <small>Requires your confirmation. Nothing is applied automatically.</small>
      </div>
    </BlueprintFrame>
  );
}

export function CommandScreen({ role, country, countries, dismissed, onConfirm, onDismiss, onNavigate, onCountry }) {
  const home = HOME_BY_ROLE[role] || HOME_BY_ROLE.employee;
  const actions = (AI_BY_ROLE[role] || AI_BY_ROLE.employee).filter((item) => !dismissed.includes(item.id));
  const work = WORK_BY_ROLE.filter((item) => item.personas.includes(role)).slice(0, 4);
  return (
    <div className="bp-screen">
      <PageTitle
        kicker={home.eyebrow}
        title={home.title}
        subtitle={`${home.subtitle} ${country.country} operating context is active.`}
        actions={<>{["admin", "hr"].includes(role) ? <BlueprintFrame as="button" className="bp-btn bp-btn-primary" onClick={() => onNavigate("/people?add=1")}>Add employee</BlueprintFrame> : null}<button className="bp-btn" onClick={() => onNavigate("/scriza-ai")}>Ask Scriza AI</button></>}
      />
      <MetricGrid metrics={home.metrics} />
      <div className="bp-command-grid">
        <div className="bp-stack">
          <section><SectionHeading title="Decisions waiting on you" note="AI prepared · human confirms" />
            <div className="bp-stack bp-stack-tight">{actions.length ? actions.map((item) => <AIDecisionCard key={item.id} item={item} onConfirm={onConfirm} onDismiss={onDismiss} />) : <EmptyState>All prepared decisions handled. Scriza AI will surface the next one as data changes.</EmptyState>}</div>
          </section>
          <section><SectionHeading title="Priorities" action={<button className="bp-link" onClick={() => onNavigate("/my-work")}>Open My Work →</button>} />
            <div className="bp-list">{work.map((item) => <button className="bp-priority" key={item.id} onClick={() => onNavigate("/my-work")}><Kicker muted>{item.type}</Kicker><span><strong>{item.title}</strong><small>{item.description}</small></span><time>{new Date(item.dueAt).toLocaleDateString(country.locale, { day: "2-digit", month: "short" })}</time><Tag outline>{item.priority}</Tag></button>)}</div>
          </section>
        </div>
        <div className="bp-stack">
          <BlueprintFrame className="bp-panel"><SectionHeading title="Global footprint" note="Nine country workspaces" />
            <div className="bp-country-list">{countries.map((item) => <button key={item.id} onClick={() => { onCountry(item.id); onNavigate("/country-os"); }}><span>{item.flag} {item.country}</span><strong>{item.workforce}</strong><small>+{Math.max(3, Math.round(item.workforce / 14))}</small><ProgressBar value={item.readiness} label={`${item.country} readiness`} /><em>{item.readiness}</em></button>)}</div>
          </BlueprintFrame>
          <BlueprintFrame className="bp-panel"><SectionHeading title="Organization signals" />
            <div className="bp-signal-list">{GLOBAL_SIGNALS.map((signal) => <div key={signal.id}><span>{signal.label}</span><strong>{signal.value}</strong><small>{signal.delta}</small><ProgressBar value={signal.value} label={signal.label} /></div>)}</div>
          </BlueprintFrame>
          <BlueprintFrame className="bp-panel"><Kicker>Local operating context</Kicker><h4>{country.culturalCue}</h4><div className="bp-compliance-mini">{country.compliance.map((item) => <div key={item.id}><span>{item.label}</span><Tag accent={item.status === "Ready"}>{item.status}</Tag></div>)}</div><button className="bp-btn bp-btn-block" onClick={() => onNavigate("/country-os")}>Open Country OS</button></BlueprintFrame>
        </div>
      </div>
    </div>
  );
}

export function WorkScreen({ role, country }) {
  const work = WORK_BY_ROLE.filter((item) => item.personas.includes(role));
  return <div className="bp-screen"><PageTitle kicker="Prioritised operating inbox" title="My Work" subtitle="Every request, approval and follow-up in one calm decision queue." />
    <div className="bp-data-table bp-work-table"><div className="bp-table-head"><span>Type</span><span>Work item</span><span>Due</span><span>Priority</span><span>Action</span></div>{work.map((item) => <div className="bp-table-row" key={item.id}><Kicker muted>{item.type}</Kicker><span><strong>{item.title}</strong><small>{item.description}</small></span><time>{new Date(item.dueAt).toLocaleDateString(country.locale, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</time><Tag outline>{item.priority}</Tag><span className="bp-row-actions"><button className="bp-btn">Open</button><button className="bp-btn bp-btn-primary">Decide</button></span></div>)}</div>
  </div>;
}

const AI_QUESTIONS = [
  { question: "Where is attrition risk increasing?", metric: "14%", label: "highest team risk", trend: "+3.1% vs last quarter", answer: "Customer Success carries the highest modeled risk, concentrated among strong performers with 18–30 months of tenure." },
  { question: "Are we hiring fast enough?", metric: "24", label: "days median time-to-hire", trend: "3 days faster", answer: "Hiring velocity is improving. Engineering remains the longest cycle, while Nairobi customer roles are moving fastest." },
  { question: "What changed in payroll?", metric: "+5.8%", label: "monthly workforce cost", trend: "Within plan", answer: "The movement is primarily planned engineering hiring. Exception costs and overtime remain stable." },
  { question: "Which teams need attention?", metric: "2", label: "teams need manager focus", trend: "5 prepared actions", answer: "Engineering has overdue check-ins and Customer Success has the lowest engagement pulse this month." },
];

export function AIScreen({ role }) {
  const [active, setActive] = useState(0);
  const result = AI_QUESTIONS[active];
  return <div className="bp-screen"><PageTitle kicker="Explainable people intelligence" title="Scriza AI" subtitle="Ask the business question. See the evidence. Keep the human decision." />
    <div className="bp-ai-layout"><div className="bp-stack">
      <BlueprintFrame className="bp-ask"><Kicker>Ask</Kicker><input aria-label="Ask Scriza AI" defaultValue={result.question} /><button className="bp-btn bp-btn-primary">Answer</button></BlueprintFrame>
      <div className="bp-question-row">{AI_QUESTIONS.map((item, index) => <button className={index === active ? "is-active" : ""} key={item.question} onClick={() => setActive(index)}>{index === active ? <i /> : null}{item.question}</button>)}</div>
      <BlueprintFrame className="bp-ai-answer"><Kicker>{result.question}</Kicker><strong>{result.metric}</strong><h3>{result.label}</h3><span>{result.trend}</span><p>{result.answer}</p><div className="bp-answer-foot"><span>Read from <Tag>People directory</Tag> <Tag>Payroll</Tag> <Tag>My Work</Tag></span><span>Confidence <ProgressBar value={93} label="93% confidence" /></span><button className="bp-btn">Show the working</button></div></BlueprintFrame>
    </div><div className="bp-stack"><BlueprintFrame className="bp-panel"><SectionHeading title="What AI does here" />{["Explains signals in plain language", "Shows the datasets it read", "Prepares reviewable next steps"].map((item, index) => <div className="bp-numbered" key={item}><Kicker>0{index + 1}</Kicker><span>{item}</span></div>)}</BlueprintFrame><BlueprintFrame className="bp-panel"><SectionHeading title="What it never does" />{["— Decide someone’s employment outcome", "— Change pay or access silently", "— Hide confidence or reasoning"].map((item) => <p key={item}>{item}</p>)}</BlueprintFrame><BlueprintFrame className="bp-panel"><Kicker>Prepared for {role.replace("_", " ")}</Kicker><h4>Context and permissions follow the person asking.</h4></BlueprintFrame></div></div>
  </div>;
}

export function PeopleScreen({ role, country, onEmployee, onAdd }) {
  return <div className="bp-screen"><PageTitle kicker={`${PEOPLE.length} records · 6 departments · 7 countries`} title={country.vocabulary.people} subtitle="Every relationship and lifecycle record, organized as one global directory." actions={["admin", "hr"].includes(role) ? <BlueprintFrame as="button" className="bp-btn bp-btn-primary" onClick={onAdd}>Add employee</BlueprintFrame> : null} />
    <div className="bp-data-table bp-people-table"><div className="bp-table-head"><span>Person</span><span>Department</span><span>Location</span><span>Manager</span><span>Status</span></div>{PEOPLE.map((person) => <button className="bp-table-row" key={person.id} onClick={() => onEmployee(person.id)}><span><strong>{person.name}</strong><small>{person.title} · {person.tenure}</small></span><span>{person.department}</span><span>{person.flag} {person.location}</span><span>{person.manager}</span><Tag accent>{person.status}</Tag></button>)}</div>
  </div>;
}

export function EmployeeScreen({ employeeId, country, onBack }) {
  const employee = PEOPLE.find((item) => item.id === employeeId) || PEOPLE[1];
  const gross = 168000;
  return <div className="bp-screen"><button className="bp-link" onClick={onBack}>← Back to {country.vocabulary.people}</button><PageTitle kicker={`${employee.id.toUpperCase()} · Active`} title={employee.name} subtitle={`${employee.title} · ${employee.department} · reports to ${employee.manager}`} actions={<><BlueprintFrame className="bp-title-stat"><Kicker muted>Location</Kicker><strong>{employee.flag} {employee.location}</strong></BlueprintFrame><BlueprintFrame className="bp-title-stat"><Kicker muted>Tenure</Kicker><strong>{employee.tenure}</strong></BlueprintFrame></>} />
    <div className="bp-e360-grid"><div className="bp-stack"><BlueprintFrame className="bp-panel"><SectionHeading title="Journey" />{[["18 Dec 2023", "Joined Northstar", employee.title], ["12 Jun 2025", "Growth milestone", "Advanced product analytics"], ["03 Apr 2026", "Recognition", "Customer-first collaboration"], ["17 Aug 2026", "Goal completed", "Delivery reliability at 96%"]].map((row) => <div className="bp-journey" key={row[0]}><Kicker muted>{row[0]}</Kicker><span><strong>{row[1]}</strong><small>{row[2]}</small></span></div>)}</BlueprintFrame><BlueprintFrame className="bp-panel"><SectionHeading title="Documents" /><div className="bp-document-list">{country.documents.map((document) => <div key={document}><span>{document}</span><Tag accent>Verified</Tag></div>)}</div></BlueprintFrame></div>
      <div className="bp-stack"><BlueprintFrame className="bp-panel"><SectionHeading title="Compensation" /><div className="bp-money"><span>Gross</span><strong>{formatMoney(gross, country)}</strong></div><div className="bp-money"><span>{country.vocabulary.incomeTax}</span><em>−{formatMoney(gross * country.tax, country)}</em></div><div className="bp-money"><span>{country.vocabulary.retirement}</span><em>−{formatMoney(gross * country.retirement, country)}</em></div><div className="bp-money bp-money-net"><span>Net</span><strong>{formatMoney(gross * (1 - country.tax - country.retirement), country)}</strong></div></BlueprintFrame><BlueprintFrame className="bp-panel"><SectionHeading title={`${country.vocabulary.timeOff} balances`} />{[["Annual", 21, 30], ["Casual", 8, 12], ["Wellbeing", 4, 6]].map(([label, value, total]) => <div className="bp-balance" key={label}><span>{label}</span><strong>{value} days</strong><ProgressBar value={(value / total) * 100} label={`${label} balance`} /></div>)}</BlueprintFrame></div>
    </div></div>;
}

export function PayrollScreen({ country }) {
  const rows = PAYROLL_PEOPLE.map((person) => {
    const gross = person.base;
    const tax = gross * country.tax;
    const retirement = gross * country.retirement;
    const other = gross * 0.025;
    return { ...person, gross, tax, retirement, other, net: gross - tax - retirement - other };
  });
  const totals = rows.reduce((sum, row) => ({ gross: sum.gross + row.gross, tax: sum.tax + row.tax, retirement: sum.retirement + row.retirement, net: sum.net + row.net }), { gross: 0, tax: 0, retirement: 0, net: 0 });
  return <div className="bp-screen"><PageTitle kicker={`${country.flag} ${country.country} · August 2026 · ${rows.length} people`} title={`${country.vocabulary.payroll} review`} subtitle="Exception-led gross-to-net review. Approval is required before payment." actions={<><button className="bp-btn">Export register</button><BlueprintFrame as="button" className="bp-btn bp-btn-primary">Send for approval</BlueprintFrame></>} />
    <div className="bp-stage-strip">{["Draft", "Review", "Approve", "Pay"].map((stage, index) => <div className={index === 1 ? "is-current" : index < 1 ? "is-done" : ""} key={stage}><Kicker>0{index + 1}</Kicker><strong>{stage}</strong>{index === 1 ? <i /> : null}</div>)}</div>
    <MetricGrid metrics={[{ label: "Gross", value: formatMoney(totals.gross, country), trend: "Reconciled" }, { label: country.vocabulary.incomeTax, value: formatMoney(totals.tax, country), trend: "Statutory" }, { label: country.vocabulary.retirement, value: formatMoney(totals.retirement, country), trend: "Statutory" }, { label: "Net", value: formatMoney(totals.net, country), trend: "Ready for review" }]} />
    <div className="bp-data-table bp-pay-table"><div className="bp-table-head"><span>Employee</span><span>Gross</span><span>{country.vocabulary.incomeTax}</span><span>{country.vocabulary.retirement}</span><span>Other</span><span>Net</span></div>{rows.map((row) => <div className={`bp-table-row${row.flagged ? " is-flagged" : ""}`} key={row.id}><span><strong>{row.name}</strong><small>{row.code} · {row.department}</small></span><span>{formatMoney(row.gross, country)}</span><span>−{formatMoney(row.tax, country)}</span><span>−{formatMoney(row.retirement, country)}</span><span>−{formatMoney(row.other, country)}</span><strong>{formatMoney(row.net, country)}</strong>{row.flagged ? <small className="bp-pay-exception">▪ {row.reason} — explained by Scriza AI, needs confirmation.</small> : null}</div>)}</div>
    <div className="bp-register-foot"><span>2 exceptions · register reconciled against {country.country} pack</span><strong>Approval required before payment</strong></div>
  </div>;
}

export function TalentScreen() {
  const funnel = [["Applied", 248], ["Screened", 96], ["Interview", 34], ["Offer", 8], ["Hired", 5]];
  return <div className="bp-screen"><PageTitle kicker="Global talent system" title="Talent" subtitle="Evidence-led hiring, internal mobility and human-owned decisions." /><div className="bp-talent-grid"><BlueprintFrame className="bp-panel"><SectionHeading title="Funnel" note="Last 90 days" /><div className="bp-funnel">{funnel.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong><ProgressBar value={(value / 248) * 100} label={`${label} ${value}`} /></div>)}</div></BlueprintFrame><div className="bp-stack"><BlueprintFrame className="bp-panel"><SectionHeading title="Open roles" /><div className="bp-job-list">{JOBS.map((job) => <div key={job.role}><span><strong>{job.role}</strong><small>{job.department}</small></span><span>{job.flag} {job.location}</span><strong>{job.applicants}</strong><small>{job.days}d</small><Tag outline>{job.stage}</Tag></div>)}</div></BlueprintFrame><BlueprintFrame className="bp-panel"><Kicker>Shortlist prepared by Scriza AI</Kicker><h4>Ranked on scorecard evidence. Hiring decisions stay with the panel.</h4>{[["Mira Thomas", 94, "Portfolio evidence"], ["Omar Sheikh", 89, "System craft"], ["Lucy Mwangi", 86, "Customer depth"]].map(([name, value, note]) => <div className="bp-shortlist" key={name}><strong>{name}</strong><ProgressBar value={value} label={`${name} match`} /><span>{value}%</span><small>{note}</small></div>)}</BlueprintFrame></div></div></div>;
}

export function WorkflowsScreen() {
  return <div className="bp-screen"><PageTitle kicker="Human-controlled automation" title="Workflows" subtitle="Repeatable people operations, clearly showing where judgement stays human." /><div className="bp-stack">{WORKFLOWS.map((workflow) => <BlueprintFrame className="bp-workflow" key={workflow.id}><div className="bp-workflow-head"><span><h3>{workflow.name}</h3><p>{workflow.description}</p></span><div><Kicker muted>Steps</Kicker><strong>{workflow.steps}</strong></div><div><Kicker muted>Running</Kicker><strong>{workflow.active}</strong></div><div><Kicker muted>Owner</Kicker><strong>{workflow.owner}</strong></div></div><div className="bp-chain">{workflow.chain.map((step, index) => <div key={step}><Kicker muted>{String(index + 1).padStart(2, "0")}</Kicker><strong>{step}</strong>{workflow.human.includes(index) ? <span>▪ Human</span> : null}</div>)}</div></BlueprintFrame>)}</div></div>;
}

export function CountryScreen({ country }) {
  const vocabulary = [["People", country.vocabulary.people], ["Time off", country.vocabulary.timeOff], ["Pay", country.vocabulary.payroll], ["Income tax", country.vocabulary.incomeTax], ["Retirement / social", country.vocabulary.retirement], ["Identifier", country.vocabulary.identifier], ["Agreement", country.vocabulary.agreement], ["Exit", country.vocabulary.termination]];
  return <div className="bp-screen"><PageTitle kicker="Country operating pack · advisory" title={<>{country.flag} {country.country}</>} subtitle={country.culturalCue} actions={<><BlueprintFrame className="bp-title-stat"><Kicker muted>People</Kicker><strong>{country.workforce}</strong></BlueprintFrame><BlueprintFrame className="bp-title-stat"><Kicker muted>Readiness</Kicker><strong>{country.readiness}%</strong></BlueprintFrame><BlueprintFrame className="bp-title-stat"><Kicker muted>Currency</Kicker><strong>{country.currency}</strong></BlueprintFrame></>} />
    <div className="bp-country-grid"><BlueprintFrame className="bp-panel"><SectionHeading title="Local vocabulary" /><div className="bp-vocabulary">{vocabulary.map(([global, local]) => <div key={global}><Kicker muted>{global}</Kicker><strong>{local}</strong></div>)}</div></BlueprintFrame><div className="bp-stack"><BlueprintFrame className="bp-panel"><SectionHeading title="Regulatory readiness" />{country.compliance.map((item) => <div className="bp-rule" key={item.id}><span><strong>{item.label}</strong><small>{item.detail} · {item.due}</small></span><Tag accent={item.status === "Ready"}>{item.status}</Tag></div>)}<p className="bp-advisory">Advisory only. Validate every configuration with qualified local experts.</p></BlueprintFrame><BlueprintFrame className="bp-panel"><SectionHeading title="Authorities in scope" /><div className="bp-tag-row">{country.authorities.map((authority) => <Tag key={authority}>{authority}</Tag>)}</div><hr /><SectionHeading title="Document templates" />{country.documents.map((document) => <div className="bp-document" key={document}><span>{document}</span><Kicker>Localised</Kicker></div>)}<hr /><SectionHeading title="Calendar" />{country.holidays.map((holiday) => <div className="bp-holiday" key={holiday}><strong>{holiday.split(" · ")[1]}</strong><span>{holiday.split(" · ")[0]}</span></div>)}</BlueprintFrame></div></div>
  </div>;
}

export function PlatformScreen() {
  return <div className="bp-screen"><PageTitle kicker="Super Admin · global platform" title="Platform console" subtitle="Organizations, residency, access and system health in one operating view." /><MetricGrid metrics={[{ label: "Uptime", value: "99.98%", trend: "All regions" }, { label: "P95 response", value: "210 ms", trend: "Within SLO" }, { label: "Error rate", value: "0.04%", trend: "Stable" }, { label: "Open incidents", value: "0", trend: "All green" }]} /><div className="bp-platform-grid"><BlueprintFrame className="bp-panel"><SectionHeading title="Organizations" /><div className="bp-org-list">{ORGANIZATIONS.map((org) => <div key={org.name}><strong>{org.name}</strong><span>{org.region}</span><span>{org.seats}</span><span>{org.plan}</span><Tag outline={org.status !== "Active"} accent={org.status === "Active"}>{org.status}</Tag></div>)}</div></BlueprintFrame><div className="bp-stack"><BlueprintFrame className="bp-panel"><SectionHeading title="Data residency" />{[["Asia Pacific", "Mumbai", "6.8m records"], ["Africa", "Johannesburg", "2.4m records"], ["Europe", "Frankfurt", "3.1m records"]].map((row) => <div className="bp-residency" key={row[0]}><span><strong>{row[0]}</strong><small>{row[1]}</small></span><strong>{row[2]}</strong></div>)}</BlueprintFrame><BlueprintFrame className="bp-panel"><Kicker>Access review due</Kicker><h3>2 administrators retain billing access after 60 days inactive.</h3><button className="bp-btn bp-btn-primary bp-btn-block">Review on Command</button></BlueprintFrame></div></div></div>;
}

export function CommunityScreen() {
  const [liked, setLiked] = useState({});
  return <div className="bp-screen"><PageTitle kicker="Belonging infrastructure" title="Community" subtitle="Recognition and connection inside the operating system—not in another disconnected feed." /><div className="bp-community-grid"><div className="bp-stack"><BlueprintFrame className="bp-recognise"><Kicker>Recognise</Kicker><input aria-label="Recognition message" placeholder="Name someone and say what they did…" /><button className="bp-btn bp-btn-primary">Publish</button></BlueprintFrame>{COMMUNITY_POSTS.map((post) => <BlueprintFrame as="article" className="bp-post" key={post.id}><Kicker>{post.type}</Kicker><div className="bp-post-author"><strong>{post.author} {post.flag}</strong><span>{post.authorRole} · {post.time}</span></div><h3>{post.title}</h3><p>{post.body}</p><div className="bp-tag-row">{post.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}</div><div className="bp-post-actions"><button onClick={() => setLiked((current) => ({ ...current, [post.id]: !current[post.id] }))}>{liked[post.id] ? "♥" : "♡"} {post.reactions + (liked[post.id] ? 1 : 0)}</button><span>◇ {post.comments} comments</span></div></BlueprintFrame>)}</div><div className="bp-stack"><BlueprintFrame className="bp-panel"><SectionHeading title="Groups" />{COMMUNITIES.map((group) => <div className="bp-group" key={group.id}><strong>{group.emoji} {group.name}</strong><span>{group.members} members</span><small>{group.activity}</small></div>)}</BlueprintFrame><BlueprintFrame className="bp-panel"><SectionHeading title="Recognition by value" note="Quarter to date" />{[["Customer first", 92], ["Craft", 84], ["Ownership", 76], ["Belonging", 68]].map(([label, value]) => <div className="bp-value" key={label}><span>{label}</span><strong>{value}</strong><ProgressBar value={value} label={label} /></div>)}</BlueprintFrame></div></div></div>;
}

export function GrowthScreen() {
  return <div className="bp-screen"><PageTitle kicker="Mobility and mastery" title="Growth" subtitle="Make opportunity visible before talented people feel they need to leave." /><div className="bp-growth-grid"><BlueprintFrame className="bp-panel"><SectionHeading title="Open opportunities" />{INTERNAL_OPPORTUNITIES.map((item) => <div className="bp-opportunity" key={item.id}><div><h4>{item.title}</h4><Tag outline>{item.type}</Tag></div><span>{item.owner}</span><div className="bp-tag-row">{item.skills.map((skill) => <Tag key={skill}>{skill}</Tag>)}</div><small>{item.applicants} people interested</small><button className="bp-btn bp-btn-block">Express interest</button></div>)}</BlueprintFrame><BlueprintFrame className="bp-panel"><SectionHeading title="Mentoring in progress" />{MENTORS.map((mentor) => <div className="bp-mentor" key={mentor.pair}><strong>{mentor.pair}</strong><span>{mentor.focus}</span><small>{mentor.cadence} · {mentor.sessions} sessions</small></div>)}</BlueprintFrame><BlueprintFrame className="bp-panel"><SectionHeading title="Skill demand" />{SKILL_DEMAND.map((skill) => <div className="bp-skill" key={skill.label}><span>{skill.label}</span><strong>{skill.value}</strong><ProgressBar value={skill.value} label={skill.label} /></div>)}</BlueprintFrame></div></div>;
}

export function AppsScreen({ role, onNavigate }) {
  const [filter, setFilter] = useState("All");
  const visible = useMemo(() => BLUEPRINT_CAPABILITIES.filter((item) => item.roles.includes(role)), [role]);
  const categories = ["All", ...new Set(visible.map((item) => item.category))];
  const filtered = filter === "All" ? visible : visible.filter((item) => item.category === filter);
  return <div className="bp-screen"><PageTitle kicker="Complete capability directory" title="All Apps" subtitle={`${visible.length} capabilities available to this role. Nothing important is hidden.`} /><div className="bp-filter-row">{categories.map((category) => <button className={filter === category ? "is-active" : ""} key={category} onClick={() => setFilter(category)}>{filter === category ? <i /> : null}{category}<span>{category === "All" ? visible.length : visible.filter((item) => item.category === category).length}</span></button>)}</div><div className="bp-app-grid">{filtered.map((item) => <button key={item.id} onClick={() => onNavigate(item.blueprintPath)}><Kicker>{item.category}</Kicker><h4>{item.name}</h4><p>{item.description}</p><span>Open →</span></button>)}</div></div>;
}
