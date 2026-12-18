# Doc Assistant Client

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154)

Web client for **Doc Assistant**, a retrieval-augmented generation (RAG) app that lets a team upload company documents and ask questions about them. Admins build the document library. Employees chat with an assistant that answers from those documents and shows exactly where each answer came from.

The API lives in [Doc_project-Server](https://github.com/ShreyaDhaytonde2309/Doc_project-Server).

## Contents

- [Overview](#overview)
- [Features](#features)
- [Screens](#screens)
- [User flows](#user-flows)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

## Overview

The app has two portals behind one login page:

- **Admin**: uploads documents, watches them get processed, and manages the library.
- **Employee**: asks questions in a chat interface and opens the cited sources to verify an answer.

Each role only sees its own pages. Every protected page checks the session with the server before it renders.

## Features

**For admins**
- Drag-and-drop upload for PDF, DOCX, PPTX, XLSX and HTML, up to 10 files at a time and 25 MB each
- Per-file feedback, so one rejected file never blocks the rest of the batch
- Live library that refreshes every two seconds while documents are still processing
- Dashboard cards for document count, indexed chunks and total size
- Status for every document version (`Pending`, `Processed`, `Failed`), with the failure reason shown when you hover over a failed badge
- Download, preview and delete, with a confirmation before anything is removed

**For employees**
- Chat interface with suggested starter questions
- Answers grounded in the uploaded documents, with a citation drawer listing each excerpt, its page, heading and match percentage
- One-click preview of a cited source without leaving the chat
- Recent chats in the sidebar, kept in the browser, with a New chat button
- Read-only document library

**For everyone**
- In-browser previews for PDF, DOCX, XLSX (with merged cells and fills), HTML and PPTX (shown as PDF), with a download fallback for anything else
- Clear sign-in with a role switch, a "Remember me" option and a notice when a session has expired
- Readable error messages instead of raw failures

## Screens

| Route | Role | Description |
|---|---|---|
| `/` | any | Sends signed-in users to their home screen and everyone else to login |
| `/login` | public | Sign in through the employee or admin tab |
| `/admin/uploads` | admin | Upload documents and see library totals |
| `/admin/library` | admin | Review status, download, preview and delete documents |
| `/chatbot` | employee | Ask questions and read cited answers |
| `/library` | employee | Browse and preview documents |
| `/view/[id]` | admin, employee | Full-page document viewer |

Admins land on `/admin/uploads` after signing in. Employees land on `/chatbot`.

## User flows

### Uploading a document

```mermaid
sequenceDiagram
    actor Admin
    participant UI as Upload panel
    participant API as Server
    Admin->>UI: Drop files
    UI->>UI: Check batch size
    UI->>API: POST /api/ingest (multipart)
    API-->>UI: uploaded and failed lists
    UI-->>Admin: Success and error toasts
    loop while any document is pending
        UI->>API: GET /api/documents (every 2 s)
        API-->>UI: status per document
    end
    UI-->>Admin: Processed or Failed with reason
```

### Asking a question

```mermaid
sequenceDiagram
    actor Employee
    participant Chat as Chat page
    participant API as Server
    Employee->>Chat: Type or pick a question
    Chat->>API: POST /api/query
    API-->>Chat: answer and citations
    Chat->>Chat: Save the exchange to the browser
    Chat-->>Employee: Answer with sources
    Employee->>Chat: Open a citation
    Chat->>API: GET /api/documents/by-name/.../view
    API-->>Chat: Document file
    Chat-->>Employee: Preview of the source
```

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19 |
| Language | TypeScript |
| UI | HeroUI 3, Tailwind CSS 4, lucide-react icons |
| Data fetching and caching | TanStack Query 5 |
| Document previews | docx-preview for DOCX, SheetJS (xlsx) for spreadsheets, the browser's PDF viewer for PDF and PPTX |
| Linting | ESLint with the Next.js core-web-vitals and TypeScript rules |

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- The [Doc Assistant server](https://github.com/ShreyaDhaytonde2309/Doc_project-Server) running locally, with ChromaDB and an OpenAI key configured

### Install and run

```bash
git clone https://github.com/ShreyaDhaytonde2309/Doc_project-Client.git
cd Doc_project-Client
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with the admin or employee account that is configured on the server.

### Try it end to end

1. Start the server and sign in on the **Admin** tab.
2. Open **Uploads** and drop in a PDF or Word document.
3. Open **Document Library** and wait for the status to change to `Processed`.
4. Sign out, then sign in on the **Employee** tab.
5. Ask a question about the document and open a citation to see the source passage.

### Production build

```bash
npm run build
npm start
```

## Configuration

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | yes | Base URL of the API, for example `http://localhost:4000` |

Set it in `.env.local` for development. For a production build, set it before running `npm run build`, because `NEXT_PUBLIC_` values are baked in at build time.

The server must list this app's exact origin in its `FRONTEND_ORIGIN` setting. Requests send the auth cookie, so the browser enforces CORS with credentials.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## How it works

**Authentication and roles.** Sign-in sets an `httpOnly` cookie on the server, so the client never touches the token. `RequireRole` wraps every protected page: it loads `GET /api/auth/me`, shows a spinner while it waits, sends signed-out users to login, and sends a user who opens the wrong portal to their own home screen. The server enforces roles again on every request.

**API layer.** All requests go through `apiFetch` in `app/lib/api/client.ts`. It sends cookies, turns error responses into readable messages, and handles an expired session by remembering that fact and returning the user to the login page, where a notice explains what happened. Each endpoint has its own small module under `app/lib/api`.

**Data fetching.** TanStack Query caches the session and the document list, and invalidates the list after uploads and deletions. The library polls every two seconds only while a document is still `pending`.

**Previews.** The viewer fetches the file as a blob and picks a renderer from the extension. PPTX files are converted to PDF by the server, so they render like any other PDF. Unsupported types show a download prompt.

**Chat history.** Conversations live in `localStorage` under one key, limited to the five most recent. Nothing about them is stored on the server. A failed question is kept in the thread as an error message so the user can see what happened.

**Styling.** HeroUI components on top of Tailwind CSS 4, with shared accent classes in `app/constants/styles.ts`.

## Project structure

```
app/
├── admin/            Admin uploads and library pages
├── chatbot/          Employee chat page
├── library/          Employee document library
├── login/            Sign-in page with employee and admin tabs
├── view/[id]/        Full-page document viewer
├── components/       AppShell, AppHeader, Sidebar, RequireRole, UploadPanel,
│                     DocumentList, DocumentPreview, DocumentPreviewModal, CitationDrawer
├── lib/
│   ├── api/          Fetch wrapper and one module per endpoint
│   ├── format/       Date and file size formatting
│   ├── chatSessions  Browser-stored chat history
│   └── fileIcons     File type icons
├── constants/        Routes, navigation, login copy, upload, chat and style constants
├── types/            Shared TypeScript types
├── layout.tsx        Root layout
├── providers.tsx     TanStack Query and chat session providers
└── globals.css       Tailwind and HeroUI styles
```

## Troubleshooting

| Problem | Fix |
|---|---|
| Requests go to `undefined/api/...` | Set `NEXT_PUBLIC_API_URL` in `.env.local` and restart the dev server |
| Login succeeds but the next page sends you back to login | The cookie was blocked. Set the server's `FRONTEND_ORIGIN` to exactly `http://localhost:3000` and use the same host in the browser |
| CORS error in the console | Same fix: the server origin setting must match the page origin, including the port |
| A document stays `Pending` | Check that ChromaDB and the server are running. The list refreshes on its own |
| A document shows `Failed` | Hover over the `Failed` badge in the library to read the reason. Common causes are password-protected, scanned or flagged files |
| PPTX preview does not load | The server needs LibreOffice installed. Download still works |
| "Your session has expired" | Sign in again. Sessions last 8 hours |
| Changed `NEXT_PUBLIC_API_URL` but nothing happened | Restart `npm run dev`, or rebuild for production |

## Contributing

Work happens on short-lived branches named `feature/<area>` or `docs/<topic>` and lands on `main` through pull requests. Run `npm run lint` and `npm run build` before opening one.
