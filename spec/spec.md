- its a web app
- It is mobile first, we will focus on a single design with mobile breakpoint in mind
- grey theme around 555638
- It's hard to keep session focus and progression data for indoor climbing. This app records a climbing or training "session" for tracking.
- main selling point: ease of use so that its compelling for climber to use inbetween climbs or sets

Version 1 Spec 
- Storage: local only (localStorage). No backend or accounts. JSON export/import later as a safeguard.
- Platform: mobile-first responsive web. No PWA (Progressive Web App) yet.
- Stack: Vite + React, TypeScript, React Router, plain CSS/CSS modules. 
- Navigation: preset single flow. App opens on the session preset picker, tapping a preset goes straight into the session. History is behind a different link in the opening page. Active session/preset takes the full screen
- Initially release with only one preset, grade logger for a session.
    - Logging: one-tap
    - Grades: V-scale only (V0-V17), stored as an integer.
    - List of last logged grades, with a easy, one-tap way to quickly remove the last one in case of accidentaly adding one
- Implement a very simple history to see past session summaries

