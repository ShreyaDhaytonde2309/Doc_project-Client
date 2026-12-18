# Doc Assistant Client

Web client for **Doc Assistant**, a retrieval-augmented generation (RAG) app that lets a team upload company documents and ask questions about them. Admins manage the document library, and employees chat with an assistant that answers from those documents and cites its sources.

The API lives in [Doc_project-Server](https://github.com/ShreyaDhaytonde2309/Doc_project-Server).

## Features

- **Two roles** with their own portals and home screens: admin and employee
- **Admin uploads** with drag and drop, file type and batch size checks, and per-file results
- **Admin library** showing each document version with its processing status, chunk count, size and date, plus download and delete
- **Employee chat** with suggested prompts, readable error states and a citation drawer that shows the excerpts behind each answer with page, heading and match percentage
- **In-browser previews** for PDF, DOCX, XLSX and HTML files, with a download fallback for anything else
- **Chat history in the browser**: the latest five conversations are kept in `localStorage` and never sent to the server
- **Session handling** that redirects to login when the session expires

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19 |
| Language | TypeScript |
| UI | HeroUI 3, Tailwind CSS 4, lucide-react |
| Data fetching | TanStack Query 5 |
| Previews | docx-preview, SheetJS (xlsx) |

## Screens

| Route | Role | Description |
|---|---|---|
| `/` | any | Redirects to the right home screen, or to login |
| `/login` | public | Sign in through the admin or employee portal |
| `/admin/uploads` | admin | Upload documents |
| `/admin/library` | admin | Review, download and delete documents |
| `/chatbot` | employee | Ask questions and read cited answers |
| `/library` | employee | Browse and preview documents |
| `/view/[id]` | admin, employee | Full-page document viewer |

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- The [Doc Assistant server](https://github.com/ShreyaDhaytonde2309/Doc_project-Server) running locally

### Install and run

```bash
git clone https://github.com/ShreyaDhaytonde2309/Doc_project-Client.git
cd Doc_project-Client
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with the admin or employee account configured on the server.

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | yes | Base URL of the API, for example `http://localhost:4000` |

The server must allow this app's origin through its `FRONTEND_ORIGIN` setting, because requests send the auth cookie.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
app/
├── admin/            Admin uploads and library pages
├── chatbot/          Employee chat page
├── library/          Employee document library
├── login/            Sign-in page with admin and employee portals
├── view/[id]/        Full-page document viewer
├── components/       AppShell, header, sidebar, role guard, upload panel,
│                     document list, previews and citation drawer
├── lib/
│   ├── api/          Fetch wrapper and one module per endpoint
│   ├── format/       Date and file size formatting
│   ├── chatSessions  Browser-stored chat history
│   └── fileIcons     File type icons
├── constants/        Routes, navigation, upload and chat constants
├── types/            Shared TypeScript types
├── layout.tsx        Root layout
└── providers.tsx     TanStack Query and chat session providers
```

## How it works

- `RequireRole` wraps every protected page. It loads `GET /api/auth/me`, shows a spinner while it waits, sends signed-out users to login and sends users with the wrong role to their own home screen.
- `apiFetch` in `app/lib/api/client.ts` sends the auth cookie with every request and turns API errors into readable messages. A `401` on any other call stores a flag and returns the user to the login page.
- Uploads go to the server as multipart form data. The server queues processing in the background, so documents appear in the library as `pending` and change to `processed` or `failed`.
- Chat answers come back with citations. Opening one loads the source document into the preview modal.

## Contributing

Work happens on short-lived branches named `feature/<area>` or `docs/<topic>` and lands on `main` through pull requests. Run `npm run lint` and `npm run build` before opening one.
