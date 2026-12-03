# English Nest

A React + TypeScript English learning library backed by Supabase Auth, Postgres, and private Storage.

## Run locally

Install Node.js 20 or newer, then run:

```sh
npm install
cp .env.example .env.local
npm run dev
```

Before starting Vite, fill `.env.local` with the project's URL and publishable key. Apply the database schema in `supabase/migrations/` to the selected Supabase project, create a private `english-nest-media` bucket, and create an email/password user in Supabase Auth. Open the URL printed by Vite and sign in with that user. Each study page links to its own management page. **Manage entries** also opens the collection directory. Choose **Vocabulary**, **Listening**, **Drama**, or **Notes** to add, edit, or delete items in that collection.

The files under `src/content` and `public/media` are migration inputs. This version reads its content from Supabase and excludes those files from the Vite build.

Vocabulary supports words and longer expressions, Listening pairs audio with a transcript, Drama supports a video, cover image and dialogue, and Notes supports a category and Markdown. Use **Save** to apply text, tags, and attachment changes together. If an attachment fails, leave the editor open and press **Save** to retry. In the detail view, **Previous** and **Next** follow the current filtered list across pages. Replacing or unlinking an attachment leaves the previous file in private Storage.

## Deploy to GitHub Pages

Push the project to a GitHub repository on the `main` branch. In repository **Settings → Pages**, choose **GitHub Actions** as the build and deployment source. The workflow in `.github/workflows/deploy.yml` builds and publishes the site after each push. Vite sets the project base path from the repository name in Actions. Hash navigation supports direct links and page refreshes.

For a local production build, run `npm run build`; preview it with `npm run preview`.

## Use on a phone

Open the published HTTPS site. On iPhone, use Safari’s Share menu → Add to Home Screen and enable Open as Web App if shown. In Android Chrome, use the browser menu → Install app or Add to Home screen. Launch English Nest from its icon. Sign-in, learning materials and media require an internet connection.

## Organizing words, phrases, and notes

The **词汇与表达** collection supports words, phrases, expression lists, dialogues, and templates. For a long dialogue, paste the original into **英文原文** and optionally add **中文译文** and **重点表达**.

Use Notes for longer material such as meeting scripts and email templates. Keep one topic per note, use **分类** for the main grouping (for example `Meetings` or `Email templates`), and use tags for cross-cutting topics such as `business English`, `interruptions`, or `polite requests`. The Markdown body can use headings to separate the English source, Chinese translation, useful patterns, and replacement phrases. For example:

```md
## English
Would you be available for a 45-minute meeting next Tuesday morning?

## 中文
您下周二上午是否有时间安排 45 分钟的会议？

## Useful pattern
Would you be available for ...?
```

For the meeting material in your example, a tidy collection would be separate notes for **Meeting opening and interruptions**, **Meeting agenda**, and **Request for an executive meeting**. Store a reusable phrase such as “Can I chime in?” as a vocabulary and expression item, and keep the full email in a Markdown note.
