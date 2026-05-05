# Workshop Hours Planner

Single-page React app for academics to estimate semester workshop delivery hours and compare scenarios across mentoring group sizes and session lengths.

## What it calculates

- Existing contact hours
- Total students
- Secure assessment marking budget per student (hrs)
- Mentoring group size
- Mentoring session length (hours)
- Mentoring sessions per semester
- Total mentoring groups
- Total mentoring sessions needed
- Total assessment hours
- Total mentoring hours
- Total budget (hrs)
- Cost (hrs)
- Cost per student (hrs)

## Interactive visualisations

- Heatmap of cost (hrs) by group size and session length
- Cost (hrs) vs group-size line chart at the current session length
- Clickable heatmap cells to instantly apply scenario values

## Local development

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Notes

- Outputs are formatted in hours and can be adjusted in [src/App.tsx](src/App.tsx).
- Inputs are editable, so you can model different semester assumptions quickly.
