import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BLUEPRINT_CAPABILITIES,
  BLUEPRINT_COUNTRIES,
  PEOPLE,
  ROLE_OPTIONS,
} from "./blueprintData";
import { BlueprintFrame, CornerMarks, Kicker, ProgressBar, Tag } from "./BlueprintUI";
import {
  AIScreen,
  AppsScreen,
  CommandScreen,
  CommunityScreen,
  CountryScreen,
  EmployeeScreen,
  GrowthScreen,
  PayrollScreen,
  PeopleScreen,
  PlatformScreen,
  TalentScreen,
  WorkflowsScreen,
  WorkScreen,
} from "./BlueprintScreens";

const NAV_GROUPS = [
  {
    number: "01",
    label: "Operate",
    items: [
      { label: "Command", path: "/dashboard", mark: "⌂" },
      { label: "My Work", path: "/my-work", mark: "✓" },
      { label: "Scriza AI", path: "/scriza-ai", mark: "✦" },
    ],
  },
  {
    number: "02",
    label: "Organization",
    items: [
      { label: "People", path: "/people", mark: "◎" },
      { label: "Payroll", path: "/payroll", mark: "₹", roles: ["admin", "hr", "super_admin"] },
      { label: "Talent", path: "/talent", mark: "↗", roles: ["admin", "hr", "manager", "super_admin"] },
      { label: "Workflows", path: "/workflows", mark: "⌘", roles: ["admin", "hr", "super_admin"] },
    ],
  },
  {
    number: "03",
    label: "Collective",
    items: [
      { label: "Country OS", path: "/country-os", mark: "◉" },
      { label: "Community", path: "/community", mark: "◇" },
      { label: "Growth", path: "/growth", mark: "↗" },
      { label: "Platform", path: "/platform", mark: "□", roles: ["super_admin"] },
    ],
  },
];

const PATH_LABELS = {
  "/dashboard": "Command",
  "/my-work": "My Work",
  "/scriza-ai": "Scriza AI",
  "/people": "People",
  "/payroll": "Payroll",
  "/talent": "Talent",
  "/workflows": "Workflows",
  "/country-os": "Country OS",
  "/platform": "Platform",
  "/community": "Community",
  "/growth": "Growth",
  "/apps": "All Apps",
};

function canSee(item, role) {
  return !item.roles || item.roles.includes(role);
}

function isCurrent(pathname, path) {
  if (path === "/people") return pathname.startsWith("/people");
  return pathname === path;
}

function RailGroup({ group, role, pathname, onNavigate }) {
  const items = group.items.filter((item) => canSee(item, role));
  if (!items.length) return null;
  return (
    <section className="bp-rail-group">
      <div className="bp-rail-label"><span>{group.number}</span>{group.label}</div>
      <nav aria-label={group.label}>
        {items.map((item) => (
          <button
            className={isCurrent(pathname, item.path) ? "is-active" : ""}
            key={item.path}
            onClick={() => onNavigate(item.path)}
          >
            <i>{item.mark}</i><span>{item.label}</span>{isCurrent(pathname, item.path) ? <em /> : null}
          </button>
        ))}
      </nav>
    </section>
  );
}

function CountryMenu({ countries, countryId, onSelect, onClose }) {
  return (
    <BlueprintFrame className="bp-switch-menu bp-country-menu" role="dialog" aria-label="Select operating country">
      <div className="bp-switch-menu-head"><span><Kicker>Operating context</Kicker><strong>Choose country</strong></span><button aria-label="Close country menu" onClick={onClose}>×</button></div>
      <div className="bp-switch-scroll">
        {countries.map((country) => (
          <button className={country.id === countryId ? "is-active" : ""} key={country.id} onClick={() => onSelect(country.id)}>
            <span className="bp-flag">{country.flag}</span>
            <span><strong>{country.country}</strong><small>{country.code}</small></span>
            <span className="bp-country-ready"><ProgressBar value={country.readiness} label={`${country.country} readiness`} /><small>{country.readiness}% ready</small></span>
            {country.id === countryId ? <b>✓</b> : null}
          </button>
        ))}
      </div>
      <p>Vocabulary, calendars and payroll terminology adapt to the selected operating country.</p>
    </BlueprintFrame>
  );
}

function RoleMenu({ roles, roleId, onSelect, onClose }) {
  return (
    <BlueprintFrame className="bp-switch-menu bp-role-menu" role="dialog" aria-label="Switch demo role">
      <div className="bp-switch-menu-head"><span><Kicker>Perspective</Kicker><strong>View as</strong></span><button aria-label="Close role menu" onClick={onClose}>×</button></div>
      {roles.map((role, index) => (
        <button className={role.id === roleId ? "is-active" : ""} key={role.id} onClick={() => onSelect(role.id)}>
          <span className={`bp-avatar bp-avatar-${index + 1}`}>{role.person.slice(0, 2).toUpperCase()}</span>
          <span><strong>{role.label}</strong><small>{role.scope}</small></span>
          {role.id === roleId ? <b>✓</b> : null}
        </button>
      ))}
      <p>Demo mode · data stays local to this browser.</p>
    </BlueprintFrame>
  );
}

function CommandPalette({ open, query, onQuery, role, country, onNavigate, onClose }) {
  const searchRef = useRef(null);
  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const capabilities = BLUEPRINT_CAPABILITIES.filter((item) => item.roles.includes(role));
    if (!needle) return capabilities.slice(0, 8);
    return capabilities.filter((item) => `${item.name} ${item.description} ${item.category}`.toLowerCase().includes(needle)).slice(0, 8);
  }, [query, role]);

  if (!open) return null;
  return (
    <div className="bp-overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <BlueprintFrame className="bp-palette" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="bp-palette-search"><span>⌕</span><input ref={searchRef} value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Search people, actions and apps…" aria-label="Search commands" /><kbd>ESC</kbd></div>
        <div className="bp-palette-context"><Tag>{country.flag} {country.country}</Tag><Tag outline>{ROLE_OPTIONS.find((item) => item.id === role)?.label}</Tag></div>
        <div className="bp-palette-results">
          <Kicker muted>{query ? `${results.length} matches` : "Suggested"}</Kicker>
          {results.length ? results.map((item, index) => (
            <button key={item.id} onClick={() => onNavigate(item.blueprintPath)}>
              <span>{String(index + 1).padStart(2, "0")}</span><div><strong>{item.name}</strong><small>{item.description}</small></div><Tag>{item.category}</Tag><b>↵</b>
            </button>
          )) : <p className="bp-no-result">No exact match. Try “payroll”, “people”, “growth” or “country”.</p>}
        </div>
        <footer><span><kbd>↵</kbd> Open</span><span><kbd>⌘ K</kbd> Toggle</span><span>Human decisions remain explicit</span></footer>
      </BlueprintFrame>
    </div>
  );
}

const WIZARD_STEPS = [
  { label: "Identity", note: "Legal and preferred identity" },
  { label: "Work", note: "Role, team and manager" },
  { label: "Country", note: "Local terms and documents" },
  { label: "Review", note: "Confirm before creation" },
];

function EmployeeWizard({ open, step, country, onStep, onClose }) {
  if (!open) return null;
  const localFields = [country.vocabulary.identifier, country.vocabulary.agreement, country.vocabulary.retirement];
  return (
    <div className="bp-overlay bp-wizard-overlay" role="presentation">
      <BlueprintFrame className="bp-wizard" role="dialog" aria-modal="true" aria-label="Add employee">
        <aside>
          <img src="/assets/Scriza.svg" alt="Scriza" />
          <Kicker>Guided setup</Kicker>
          <h2>Add employee</h2>
          <p>Build one trusted record and launch the right local workflow.</p>
          <div className="bp-wizard-steps">{WIZARD_STEPS.map((item, index) => <button className={index === step ? "is-active" : index < step ? "is-done" : ""} key={item.label} onClick={() => index <= step && onStep(index)}><i>{index < step ? "✓" : String(index + 1).padStart(2, "0")}</i><span><strong>{item.label}</strong><small>{item.note}</small></span></button>)}</div>
        </aside>
        <main>
          <button className="bp-modal-close" aria-label="Close add employee" onClick={onClose}>×</button>
          <div className="bp-wizard-title"><Kicker>Step {step + 1} of {WIZARD_STEPS.length}</Kicker><h3>{WIZARD_STEPS[step].label}</h3></div>
          {step === 0 ? <div className="bp-form-grid"><label>Legal first name<input defaultValue="Amara" /></label><label>Legal last name<input defaultValue="Okoye" /></label><label>Preferred name<input defaultValue="Amara" /></label><label>Work email<input defaultValue="amara.okoye@northstar.demo" type="email" /></label></div> : null}
          {step === 1 ? <div className="bp-form-grid"><label>Job title<input defaultValue="Regional People Partner" /></label><label>Department<select defaultValue="People"><option>People</option><option>Engineering</option><option>Finance</option><option>Product</option></select></label><label>Manager<select defaultValue="Nikhil Jain"><option>Nikhil Jain</option><option>Priya Sharma</option><option>Aarav Mehta</option></select></label><label>Start date<input defaultValue="2026-09-01" type="date" /></label></div> : null}
          {step === 2 ? <div className="bp-local-step"><BlueprintFrame><span className="bp-local-flag">{country.flag}</span><div><Kicker>{country.code}</Kicker><h3>{country.country}</h3><p>{country.culturalCue}</p></div></BlueprintFrame><div className="bp-form-grid">{localFields.map((field, index) => <label key={field}>{field}<input defaultValue={["Pending verification", "Local full-time", "Enroll on start date"][index]} /></label>)}</div><p className="bp-advisory">Country packs are operational guidance, not legal advice. Confirm configuration with a qualified local expert.</p></div> : null}
          {step === 3 ? <div className="bp-review-grid"><BlueprintFrame><Kicker muted>Employee</Kicker><h3>Amara Okoye</h3><p>Regional People Partner · People</p></BlueprintFrame><BlueprintFrame><Kicker muted>Operating country</Kicker><h3>{country.flag} {country.country}</h3><p>{country.vocabulary.agreement}</p></BlueprintFrame><BlueprintFrame><Kicker muted>Workflow</Kicker><h3>8 coordinated steps</h3><p>Documents, payroll, access, buddy and check-ins</p></BlueprintFrame><div className="bp-human-note"><strong>Human confirmation</strong><p>This creates the mock employee record and starts a local onboarding workflow. No external system will be contacted.</p></div></div> : null}
          <footer><button className="bp-btn" onClick={() => step ? onStep(step - 1) : onClose()}>{step ? "Back" : "Cancel"}</button><BlueprintFrame as="button" className="bp-btn bp-btn-primary" onClick={() => step < WIZARD_STEPS.length - 1 ? onStep(step + 1) : onClose()}>{step < WIZARD_STEPS.length - 1 ? "Continue" : "Create employee"}</BlueprintFrame></footer>
        </main>
      </BlueprintFrame>
    </div>
  );
}

function ConfirmationDialog({ item, onClose, onConfirm }) {
  if (!item) return null;
  return (
    <div className="bp-overlay" role="presentation">
      <BlueprintFrame className="bp-confirm" role="dialog" aria-modal="true" aria-label="Confirm prepared action">
        <Kicker>Human decision point</Kicker><h2>Confirm “{item.action}”?</h2><p>Scriza AI prepared this from visible mock data. Review the recommendation before it is marked as handled.</p>
        <div className="bp-confidence"><span>AI confidence</span><strong>{item.confidence}%</strong></div><ProgressBar value={item.confidence} label={`${item.confidence}% confidence`} />
        <footer><button className="bp-btn" onClick={onClose}>Keep reviewing</button><button className="bp-btn bp-btn-primary" onClick={() => onConfirm(item.id)}>Confirm action</button></footer>
      </BlueprintFrame>
    </div>
  );
}

function MobilePreview({ open, role, country, onClose }) {
  const roleInfo = ROLE_OPTIONS.find((item) => item.id === role);
  if (!open) return null;
  return (
    <div className="bp-overlay bp-preview-overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="bp-preview-wrap">
        <div className="bp-preview-note"><Kicker>Responsive preview</Kicker><h2>The same operating system, in hand.</h2><p>Designed for field managers, distributed teams and countries where mobile is the primary workplace.</p><button className="bp-btn" onClick={onClose}>Close preview</button></div>
        <div className="bp-phone"><div className="bp-phone-notch" /><div className="bp-phone-screen"><header><img src="/assets/Scriza.svg" alt="Scriza" /><button>⌕</button></header><section><Kicker>{country.flag} {country.country} · {roleInfo?.label}</Kicker><h2>Good morning,<br />{roleInfo?.person}.</h2><p>Your people operation is calm. Two decisions are ready.</p></section><div className="bp-phone-metrics"><div><Kicker muted>People</Kicker><strong>1,284</strong><small>+8.4%</small></div><div><Kicker muted>Work</Kicker><strong>05</strong><small>2 today</small></div></div><BlueprintFrame className="bp-phone-card"><Kicker>Scriza AI prepared</Kicker><h3>Payroll variance explained</h3><p>New joiners account for 82% of this month’s movement.</p><button className="bp-btn bp-btn-primary">Review</button></BlueprintFrame><nav>{["⌂", "✓", "✦", "◎", "◫"].map((item, index) => <button className={index === 0 ? "is-active" : ""} key={`${item}-${index}`}>{item}</button>)}</nav></div></div>
      </div>
    </div>
  );
}

function ScreenRouter({ pathname, role, country, countries, dismissed, onConfirm, onDismiss, onNavigate, onCountry, onAdd }) {
  if (pathname === "/my-work") return <WorkScreen role={role} country={country} />;
  if (pathname === "/scriza-ai") return <AIScreen role={role} />;
  if (pathname.match(/^\/people\/(?:employees\/)?[^/]+$/)) return <EmployeeScreen employeeId={pathname.split("/").pop()} country={country} onBack={() => onNavigate("/people")} />;
  if (pathname === "/people") return <PeopleScreen role={role} country={country} onEmployee={(id) => onNavigate(`/people/${id}`)} onAdd={onAdd} />;
  if (pathname === "/payroll") return <PayrollScreen country={country} />;
  if (pathname === "/talent") return <TalentScreen />;
  if (pathname === "/workflows") return <WorkflowsScreen />;
  if (pathname === "/country-os") return <CountryScreen country={country} />;
  if (pathname === "/platform") return <PlatformScreen />;
  if (pathname === "/community") return <CommunityScreen />;
  if (pathname === "/growth") return <GrowthScreen />;
  if (pathname === "/apps") return <AppsScreen role={role} onNavigate={onNavigate} />;
  return <CommandScreen role={role} country={country} countries={countries} dismissed={dismissed} onConfirm={onConfirm} onDismiss={onDismiss} onNavigate={onNavigate} onCountry={onCountry} />;
}

export default function BlueprintPeopleOS() {
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState("admin");
  const [countryId, setCountryId] = useState("india");
  const [openSwitch, setOpenSwitch] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [dismissed, setDismissed] = useState([]);
  const [confirmItem, setConfirmItem] = useState(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(0);
  const [mobilePreview, setMobilePreview] = useState(false);
  const country = BLUEPRINT_COUNTRIES.find((item) => item.id === countryId) || BLUEPRINT_COUNTRIES[0];
  const roleInfo = ROLE_OPTIONS.find((item) => item.id === role) || ROLE_OPTIONS[1];
  const visibleCapabilityCount = BLUEPRINT_CAPABILITIES.filter((item) => item.roles.includes(role)).length;

  const goTo = (path) => {
    navigate(path);
    setOpenSwitch(null);
    setPaletteOpen(false);
    setPaletteQuery("");
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setOpenSwitch(null);
        setConfirmItem(null);
        setMobilePreview(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("add") === "1") {
      setWizardOpen(true);
      setWizardStep(0);
      navigate("/people", { replace: true });
    }
  }, [location.search, navigate]);

  useEffect(() => {
    const restricted = NAV_GROUPS.flatMap((group) => group.items).find((item) => isCurrent(location.pathname, item.path) && !canSee(item, role));
    if (restricted) navigate("/dashboard", { replace: true });
  }, [location.pathname, navigate, role]);

  const selectRole = (nextRole) => {
    setRole(nextRole);
    setOpenSwitch(null);
    navigate("/dashboard");
  };

  const breadcrumb = location.pathname.startsWith("/people/") ? `People / ${PEOPLE.find((item) => item.id === location.pathname.split("/").pop())?.name || "Employee"}` : PATH_LABELS[location.pathname] || "Command";

  return (
    <div className="bp-app">
      <aside className="bp-rail">
        <div className="bp-brand"><img src="/assets/Scriza.svg" alt="Scriza" /><span>PEOPLE OS</span></div>
        <div className="bp-rail-nav">{NAV_GROUPS.map((group) => <RailGroup key={group.number} group={group} role={role} pathname={location.pathname} onNavigate={goTo} />)}</div>
        <div className="bp-rail-foot"><button className={location.pathname === "/apps" ? "is-active" : ""} onClick={() => goTo("/apps")}><span>◫</span><strong>All Apps</strong><small>{visibleCapabilityCount}</small></button><button onClick={() => setPaletteOpen(true)}><span>⌕</span><strong>Search</strong><kbd>⌘K</kbd></button><div><span className="bp-rail-status" /><small>Design prototype<br />Local mock data</small></div></div>
      </aside>

      <main className="bp-workspace">
        <header className="bp-topbar">
          <div className="bp-breadcrumb"><Kicker>Northstar / {country.code}</Kicker><strong>{breadcrumb}</strong></div>
          <button className="bp-search-trigger" onClick={() => setPaletteOpen(true)}><span>⌕</span><span>Search people, actions and apps</span><kbd>⌘ K</kbd></button>
          <div className="bp-top-actions">
            <button className="bp-preview-button" aria-label="Open mobile preview" onClick={() => setMobilePreview(true)}>▯</button>
            <div className="bp-switch-wrap">
              <button className={`bp-country-trigger${openSwitch === "country" ? " is-active" : ""}`} onClick={() => setOpenSwitch((current) => current === "country" ? null : "country")}><span>{country.flag}</span><span><strong>{country.country}</strong><small>Country OS</small></span><b>⌄</b></button>
              {openSwitch === "country" ? <CountryMenu countries={BLUEPRINT_COUNTRIES} countryId={countryId} onSelect={(id) => { setCountryId(id); setOpenSwitch(null); }} onClose={() => setOpenSwitch(null)} /> : null}
            </div>
            <button className="bp-alert" aria-label="Notifications">○<i>2</i></button>
            <div className="bp-switch-wrap">
              <button className={`bp-role-trigger${openSwitch === "role" ? " is-active" : ""}`} onClick={() => setOpenSwitch((current) => current === "role" ? null : "role")}><span className="bp-avatar">{roleInfo.person.slice(0, 2).toUpperCase()}</span><span><strong>{roleInfo.person}</strong><small>{roleInfo.label}</small></span><b>⌄</b></button>
              {openSwitch === "role" ? <RoleMenu roles={ROLE_OPTIONS} roleId={role} onSelect={selectRole} onClose={() => setOpenSwitch(null)} /> : null}
            </div>
          </div>
        </header>

        <div className="bp-context-strip"><span><i />Live operating context</span><strong>{country.flag} {country.country}</strong><span>{roleInfo.label} perspective</span><span>{country.currency} · {country.locale}</span><em>Demo data only</em></div>

        <div className="bp-content">
          <ScreenRouter pathname={location.pathname} role={role} country={country} countries={BLUEPRINT_COUNTRIES} dismissed={dismissed} onConfirm={setConfirmItem} onDismiss={(id) => setDismissed((current) => [...current, id])} onNavigate={goTo} onCountry={setCountryId} onAdd={() => { setWizardOpen(true); setWizardStep(0); }} />
        </div>
      </main>

      <nav className="bp-mobile-nav" aria-label="Mobile navigation">{[
        ["⌂", "Command", "/dashboard"], ["✓", "Work", "/my-work"], ["✦", "AI", "/scriza-ai"], ["◎", "People", "/people"], ["◫", "Apps", "/apps"],
      ].map(([mark, label, path]) => <button className={isCurrent(location.pathname, path) ? "is-active" : ""} key={path} onClick={() => goTo(path)}><i>{mark}</i><span>{label}</span></button>)}</nav>

      <CommandPalette open={paletteOpen} query={paletteQuery} onQuery={setPaletteQuery} role={role} country={country} onNavigate={goTo} onClose={() => setPaletteOpen(false)} />
      <EmployeeWizard open={wizardOpen} step={wizardStep} country={country} onStep={setWizardStep} onClose={() => setWizardOpen(false)} />
      <ConfirmationDialog item={confirmItem} onClose={() => setConfirmItem(null)} onConfirm={(id) => { setDismissed((current) => [...current, id]); setConfirmItem(null); }} />
      <MobilePreview open={mobilePreview} role={role} country={country} onClose={() => setMobilePreview(false)} />
    </div>
  );
}
