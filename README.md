# PeopleOS — HRMS & Employee Operations Workspace

A React-based HRMS / people-operations workspace focused on employee management, internal workflows, operational visibility, and an AI-assisted work surface.

This repository is part of Karnveer Singh's public engineering portfolio and demonstrates product-oriented frontend architecture for a larger business system.

## Product areas visible in the codebase

The application includes dedicated modules and pages for:

- Employee onboarding through an `AddEmployeeWizard`
- Employee-level `Employee360` views
- People / organizational insights
- Workflow overview and internal task surfaces
- App / tool directory
- Community workspace
- Country / region-oriented views
- AI workspace integration surface
- Daily work / operations view

The codebase also includes separate API, services, routing, context, configuration, socket, feature, and design layers rather than keeping the application in one monolithic component.

## Architecture

```text
src/
├── api/                 # API-facing integration layer
├── blueprint/           # Main PeopleOS application composition
├── components/          # Shared UI components
├── config/              # Runtime/application configuration
├── context/             # Shared application state/context
├── features/
│   └── peopleos/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── design/
│       ├── pages/
│       └── services/
├── pages/               # Application pages
├── routes/              # Routing
├── services/            # Shared service layer
├── socket.js            # Realtime/socket integration surface
└── theme/               # UI theme system
```

## Representative PeopleOS pages

- `AddEmployeeWizard.jsx`
- `Employee360.jsx`
- `InsightsOverview.jsx`
- `WorkflowsOverview.jsx`
- `ScrizaAIWorkspace.jsx`
- `MyWork.jsx`
- `Today.jsx`
- `AppDirectory.jsx`
- `CommunityHub.jsx`
- `CountryOS.jsx`

## Stack

- React
- Vite
- JavaScript / JSX
- Modular feature architecture
- API/service abstraction
- Realtime socket layer
- Docker support
- Vercel configuration
- CI configuration

## Why this project matters

Many internal business systems fail because employee data, workflows, communication, reporting, and operational actions are split across unrelated tools. PeopleOS explores a unified product surface for those workflows, with room for automation and AI assistance where useful.

## Portfolio

Karnveer Singh — AI Automation Developer & Software Architect

- https://karnveer.com
- https://github.com/getkcoin-alt
- karnveer@scriza.in
