# Task Rewards App

## Current State
New project with no existing features.

## Requested Changes (Diff)

### Add
- Task board: browse available tasks with title, description, category, and point value
- Claim & complete flow: users claim a task (locks it to them), then mark it complete to earn points
- Points/rewards system: each task has a point value; completing a task credits points to the user
- User profile: shows total points, completed tasks, and claimed tasks in progress
- Admin panel: create, edit, and delete tasks; view all users and their points; approve or reject completed task submissions
- Role-based access: regular users vs admins
- Sample tasks and seed data to demonstrate the app

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Select `authorization` component for role-based access (user/admin roles)
2. Generate Motoko backend with:
   - Task entity: id, title, description, category, pointValue, status (available/claimed/completed/approved), claimedBy, createdAt
   - User points ledger: principal -> totalPoints, completedTaskIds
   - CRUD operations for tasks (admin only)
   - claimTask, submitCompletion, approveCompletion, rejectCompletion functions
   - getUserProfile returning points and task history
   - getLeaderboard returning top users by points
3. Frontend pages:
   - /board: task board with filter by category/status, claim button
   - /my-tasks: claimed tasks in progress and completed
   - /profile: user stats, points balance, completed task history
   - /admin: create/edit/delete tasks, review submissions, manage users
   - Shared nav with role-aware links
