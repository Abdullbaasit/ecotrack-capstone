
# EcoTrack — Environmental Monitoring Dashboard

EcoTrack is a responsive environmental monitoring dashboard built with Next.js, React, TypeScript, and Tailwind CSS.

The application demonstrates environmental monitoring workflows using sample station readings from Lagos, Nigeria.

## Live Application

https://ecotrack-capstone.vercel.app/

## Features

- Environmental summary dashboard
- Searchable and filterable monitoring stations
- Environmental analytics and trend visualisation
- Active and acknowledged alert management
- Alert severity filtering
- Downloadable CSV environmental reports
- System health API and status page
- Reusable loading, empty and error components
- Responsive layouts

## Technology Stack

- Next.js 16.4.4
- React 19.3.0
- TypeScript
- Tailwind CSS 4
- Lucide React
- Vercel

## Getting Started

Clone the repository:

```bash
git clone https://github.com/Abdullbaasit/ecotrack-capstone.git
cd ecotrack-capstone
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Visit http://localhost:3000.

## Validation

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Application Routes

| Route | Description |
|---|---|
| / | Environmental dashboard |
| /stations | Monitoring station explorer |
| /analytics | Environmental analytics |
| /alerts | Alert management |
| /reports | Environmental reporting |
| /settings | Application settings |
| /health | Application health interface |
| /api/health | Health API endpoint |

## Data Disclaimer

EcoTrack currently uses illustrative environmental monitoring data.

Readings are not live measurements, official environmental warnings, or certifications of air or water safety.

## Future Improvements

- Verified environmental data integrations
- Historical environmental data storage
- Geographic monitoring visualisations
- Persistent alert management
- Automated tests

## Project Context

Developed as a React capstone project demonstrating reusable components, state management, TypeScript models, API integration and deployment.

## Repository

https://github.com/Abdullbaasit/ecotrack-capstone


## FE-07: Structured Tool Results

EcoTrack implements a server-side environmental station analysis tool.

The tool retrieves structured environmental readings from the application's demonstration dataset and returns validated results.

### Tool Name

`getStationAnalysis`

### Tool Description

Retrieve environmental readings for a specific monitoring station using its station ID.

### Input Schema

| Property | Type | Required | Description |
|---|---|---|---|
| stationId | string | Yes | Unique monitoring station identifier |

Example input:

```json
{
  "stationId": "ST-002"
}
```

### Output Schema

The tool returns:

```json
{
  "stationId": "ST-002",
  "name": "Ikeja Central",
  "area": "Ikeja",
  "readings": {
    "air": 112,
    "water": 71,
    "temperature": 31.2,
    "humidity": 68
  },
  "status": "Needs attention",
  "dataSource": "EcoTrack demonstration dataset",
  "disclaimer": "These measurements are illustrative and do not represent live environmental sensor data."
}
```

### Execution

The server-side execution function is:

`executeStationAnalysis()`

It validates incoming parameters, locates the requested monitoring station and validates the structured output using Zod.

### API Endpoint

`POST /api/station-analysis`

Example request:

```json
{
  "stationId": "ST-002"
}
```

Successful execution returns structured station analysis.

An invalid station identifier returns HTTP 404.

Invalid request parameters are rejected through input validation.

### Tool Interface States

The application demonstrates the following tool lifecycle states:

- Input available
- Output available
- Output error

Tool results are displayed through the Environmental Station Analysis interface.

### Technology Used

- Next.js API Routes
- TypeScript
- Zod schema validation
- React components

### Data Limitations

The tool uses EcoTrack's demonstration dataset. It does not retrieve live environmental sensor measurements or independently establish environmental safety conditions.



## FE-AA1: Buttons with a Brain — Motion & State Micro-interactions

EcoTrack implements reusable interactive action buttons that communicate their current state through visual feedback, animation and responsive interactions.

### Demo Route

`/button-lab`

The Button Lab provides an interactive demonstration of the button's different states and behaviours.

### Button States

The reusable `StatefulActionButton` component supports the following states:

| State | Behaviour |
|---|---|
| Idle | Displays the default label and Send icon |
| Hover | Changes background colour and applies a slight elevation |
| Active | Briefly scales down when pressed |
| Focus | Displays a visible keyboard focus outline |
| Loading | Displays a rotating spinner and Sending... label |
| Success | Displays a green background, animated checkmark and Sent! label |
| Error | Displays a red background, error icon and Failed – Retry label |
| Disabled | Prevents interaction while processing or when disabled externally |

### Interactive Demonstrations

The Button Lab provides three demonstration controls:

1. **Random Outcome:** Simulates an asynchronous action with an 80% success rate and a 20% failure rate.
2. **Force Success:** Consistently demonstrates successful action completion.
3. **Force Failure / Retry:** Demonstrates failure handling and recovery through a subsequent successful retry.

The failure and success triggers allow the different button states to be tested consistently.

### Component Architecture

The reusable component is located at:

`src/components/features/StatefulActionButton.tsx`

The demonstration page is located at:

`src/app/button-lab/page.tsx`

The component uses React state management to control loading, success, error and pressed states.

It also supports asynchronous callback functions and prevents duplicate activation while an action is processing.

### Motion and Animation Decisions

The implementation uses the following animation settings:

| Interaction | Duration | Easing |
|---|---|---|
| Hover and general transitions | 200ms | ease-out |
| Error shake | 300ms | ease-in-out |
| Success checkmark | 400ms | ease-out |
| Simulated action | 1,500ms | Asynchronous delay |

The loading spinner uses a continuous rotation animation.

Animations primarily use transform and opacity properties to provide smooth visual feedback without unnecessary layout changes.

### Accessibility

The implementation includes:

- Visible keyboard focus indicators using `:focus-visible`.
- Keyboard activation through standard button behaviour.
- Pointer interaction support for mouse and touch devices.
- Accessible icon labelling using `aria-hidden`.
- Loading-state communication through `aria-busy`.
- Reduced-motion support using `prefers-reduced-motion`.

When reduced motion is enabled, non-essential animations are suppressed while button functionality, state indicators and feedback remain available.

### Testing and Verification

The following tests were completed:

- Idle, hover and active interactions.
- Loading and success transitions.
- Error-state feedback.
- Retry after failure.
- Random success and failure outcomes.
- Prevention of repeated clicks during loading.
- Keyboard navigation and visible focus.
- Responsive layout testing.
- Actual iPhone Safari interaction testing.
- Reduced-motion accessibility testing.

### Technology Used

- React
- TypeScript
- Next.js
- Tailwind CSS
- Lucide React
- CSS keyframe animations
- React state management

### Implementation Notes

The Button Lab demonstrates simulated asynchronous actions. These demonstrations do not submit environmental records or modify EcoTrack monitoring data.
