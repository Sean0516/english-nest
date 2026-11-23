# English Nest

A small React + TypeScript English learning library. Content lives in JSON files under `src/content`; media files live under `public/media`.

## Run locally

Install Node.js 20 or newer, then run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). Use the **本地资料管理** link in the sidebar and choose this project's root folder. The browser asks for access only after you click the connect button. The manager reads and writes `src/content/*.json`, and uploads media into `public/media/audio`, `public/media/video`, or `public/media/covers`. It requires a current Chrome or Edge desktop browser with File System Access API support.

After saving a JSON file, Vite reloads the learning pages from that project data. Commit your JSON and media changes to make them part of the site.

## Deploy to GitHub Pages

Push the project to a GitHub repository on the `main` branch. In repository **Settings → Pages**, choose **GitHub Actions** as the build and deployment source. The workflow in `.github/workflows/deploy.yml` builds and publishes the site after each push. Vite sets the project base path from the repository name in Actions. Hash navigation supports direct links and page refreshes.

For a local production build, run `npm run build`; preview it with `npm run preview`.

Tags are stored in `src/content/tags.json`. In local tools, open **标签管理** to add, rename, or remove tags. Content forms let you select from the managed tags; renaming updates existing references, and removing a tag confirms before removing it from entries.

The selected project directory handle is remembered in the browser's IndexedDB (not `localStorage`). When read/write permission is still granted, the manager reconnects automatically on the same browser and local origin. If the browser asks again, click **继续访问已保存的项目**; you do not need to pick the folder again. Clearing site data or changing browser/profile may remove the saved handle.

## Organizing words, phrases, and notes

The **词汇与表达** collection can hold a single word or a reusable phrase. The `word` field stores either one; leave pronunciation blank for a phrase, set the part of speech to `expression`, and add a natural example plus its Chinese translation.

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
