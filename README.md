# Ascent

A personal learning roadmap that opens on your next action. Built with React, Tailwind CSS, TanStack Router, React Hook Form, Zod and Vite. No backend, API key or account is required.

## Run locally

Use Node.js 22.12+ or 24 and npm. Open a terminal in this folder.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Use the same browser profile, hostname and port to keep access to existing progress. For a production preview run the following commands.

```sh
npm test
npm run build
npm run preview
```

Deploy the contents of dist to a static host. The app uses hash routing. Serve it over HTTPS or localhost for clipboard and UUID support.

## Upgrade safely

1. In the older app, export a JSON backup from Settings for each roadmap you use.
2. Run this project on the same origin, or choose Restore backup on the welcome screen.
3. Existing v1 progress records and v2 profiles retain their storage keys. The app adds a versioned flow record on load. Older plans start at the scheduled stage. Earlier stages still require explicit review.
4. Keep the backup. Storage belongs to the browser. Clearing site data clears local progress. The AI review text and Markdown report are summaries, not restorable backups.

## The first journey

- Choose **Import a roadmap** to use the included example in examples/roadmap-template.json. Enter your name, goal and time budget. Imported plans determine their own duration. Alternatively choose Begin your ascent to generate a prompt, paste it into the AI assistant you use, and import its JSON response. The backend engineering sample uses the original January 2027 to December 2028 calendar and shares the legacy demo slot.
- Check the preview, start the stage and open the first task. On a day with no scheduled work, use the next scheduled date or add a practice session in View stage.
- **Today** suggests the next action. Start a timer or work independently. Saving a focus session records time. Confirm task completion separately. Save a blocker and revisit it from Today.
- **Journey** contains stages, resources, projects and the final destination. Tick milestones when you can demonstrate the outcome. Project deliverables use those same milestones. Edit the project to add a repository link.
- **Skills** combines the prerequisite tree and journal. Review a stage after meeting its milestones. Full mastery requires the five checks and mastered prerequisites. Continuing with gaps records Needs review. Revisit the journal or reassess that stage later.
- Review a finished week to choose Advance, Deepen or Recover. Pinning a future task preserves its original identity. Adjust schedule spreads open work from visited weeks across preferred days. Existing future commitments are kept. An indivisible carried task may exceed the budget. If recurring tasks exceed the budget, the starting task rotates and a session can be shortened.
- **Progress** shows activity, reflections and achievements. Pause, archive, switch journeys or export a report here. Settings contains complete JSON backups. AI review prepares text for you to copy. Personal reflections are opt-in. Review the text before sharing.
- When every stage is reviewed, confirm the long-term goals in Final review. Confirm completion to see the summit. Recurring practice tasks are optional at this point. An expired deadline offers schedule changes and archiving without awarding completion.

## Data and behavior

The importer accepts the original version 1 JSON shape. Each weekly task can also carry objective and criteria strings, and a zero-based milestone index. Omitted details use the relevant milestone as a guide. Preferred weekdays use Monday = 0 through Sunday = 6. Schedule previews do not create historical missed tasks.

The source of journey decisions is src/features/journey/progression.js. The guided views are in Workspace.jsx, persistence checks in validation.js and src/lib/state.js, and weekly practice choices in src/features/learning/pace.js. Tests cover legacy imports, session timing, planner dates, progression, mastery, prerequisites and backups.

## Connected version

See [CONNECTED-README.md](../CONNECTED-README.md) for auth, API configuration, TanStack Query and cloud sync setup.
