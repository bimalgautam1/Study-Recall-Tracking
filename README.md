Recall Tracker

Recall Tracker is a spaced repetition learning app that helps users remember topics more effectively by scheduling reviews at increasing intervals.

Starting the app:
1. Clone the repo
2. cd Study-Recall-Tracking
3. cd backend & npm install {Same for frontend}
4. add a supabase database url {direct url}
5. npm start {for backend and frontend}
6. frontend url:http://localhost:5173/

Instead of cramming, users can add topics, track their confidence, and review them on a planned schedule: Day 1, Day 3, Day 7, Day 14, and Day 30.

Key Features

- Add, edit, and delete learning topics
- Organize topics by subject, type, and priority
- Add confidence ratings, notes, and recall prompts
- Automatically schedule reviews using spaced repetition
- Track review status such as Overdue, Due Today, Upcoming, and Completed
- View progress through an interactive dashboard
- See upcoming reviews in a calendar view
- Customize subjects, exam dates, and review intervals

Tech Stack

Frontend: React, Vite, Tailwind CSS, React Router, Recharts, Axios  
Backend: Node.js, Express, Sequelize, PostgreSQL / Supabase

How It Works

Each topic follows a 5-stage review cycle:

1. Day 1
2. Day 3
3. Day 7
4. Day 14
5. Day 30

When a review is completed, the app automatically updates the topic’s progress and schedules the next review.

Main Pages

- Dashboard — shows learning progress, due reviews, and statistics
- Topic Tracker — manage all learning topics
- Add/Edit Topic — create or update topic details
- Calendar — view reviews by date
- Setup — configure subjects, dates, and review intervals

API Overview

The backend includes APIs for:

- Topic management
- Dashboard statistics
- Calendar review data
- App setup and configuration

Purpose

Recall Tracker is built for students, exam aspirants, and self-learners who want a simple way to stay consistent with revision and improve long-term memory.
