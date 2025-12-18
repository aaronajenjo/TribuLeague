# **App Name**: TRIBU .NET League

## Core Features:

- Data Ingestion from Azure DevOps: Fetch work items, pull requests, builds, and pipeline data from multiple Azure DevOps projects using the Azure DevOps REST API.
- Health Score Calculation: Calculate a health score for each project based on configurable rules that incorporate metrics such as bug counts, PR acceptance rates, and build success rates.
- Gamified Ranking: Display a global and monthly ranking of projects based on their health scores.  Track historical score evolution.
- Automated Badges: Award badges automatically based on project performance, such as 'Stable Project' for projects with zero critical bugs, stored in Firestore.
- AI Score Explanation: Use generative AI to explain each project's score in natural language and provide actionable recommendations for improvement. The LLM uses the health scores and contributing metrics as a tool in forming its response.
- Data Persistence: Store daily/weekly snapshots of project metrics and health scores in Firestore to maintain a historical record and track performance over time.
- User Interface: Dashboard with leaderboard, project scorecards, trend charts and badge displays

## Style Guidelines:

- Primary color: Azure Blue (#0078D4), reflecting the Azure DevOps ecosystem.
- Background color: Light gray (#F5F5F5) to ensure readability and a clean interface.
- Accent color: Emerald Green (#50C878) for positive feedback and highlights, indicating improvements or successes.
- Body and headline font: 'Inter' (sans-serif) for a modern, machined look and great readability.
- Use flat, modern icons to represent metrics, badges, and project status.
- Dashboard should have a clear hierarchy with the leaderboard prominently displayed. Use card-based layouts for project summaries.
- Subtle animations for score updates and badge achievements to provide visual feedback and engagement.