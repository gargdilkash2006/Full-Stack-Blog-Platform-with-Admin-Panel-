# Inkspire — Full-Stack Blog Platform with Admin Panel
### Continuous Evaluation 2 (CE2) Milestone — 100% Functional Completion

![Inkspire Hero](https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80)

**Inkspire** is a modern, editorial blog publishing and content management platform engineered with the **MERN stack** (MongoDB, Express.js, React 18, Node.js). Designed with a warm editorial aesthetic inspired by prestigious publications, Inkspire provides a responsive reader-facing blog, an author studio with live Markdown authoring & scheduling, and a full-featured super-admin moderation control panel.

---

## 1. Architecture & System Design

Inkspire follows a decoupled client-server architecture with strict separation of concerns across models, controllers, middleware, and presentation layers.

```
+-------------------------------------------------------------------------+
|                              FRONTEND                                   |
|   React 18 + Vite | React Router v6 | Tailwind CSS | DOMPurify          |
|   - Public Blog (/ , /explore , /post/:slug)                           |
|   - Auth Pages (/login , /register)                                     |
|   - Author Studio (/dashboard , /dashboard/posts , /posts/new)          |
+-------------------------------------------------------------------------+
                                    |
                    RESTful API (JSON / Bearer JWT)
                                    |
+-------------------------------------------------------------------------+
|                              BACKEND                                    |
|   Node.js + Express.js | express-validator | bcryptjs | jsonwebtoken    |
|   - Auth Middleware (JWT verification & Role-Based Access Control)      |
|   - Post Controller (Pagination, Regex search, Atomic view counters)    |
|   - Centralized Error Handling & Safe Status Codes                      |
+-------------------------------------------------------------------------+
                                    |
                         Mongoose ODM (Pool)
                                    |
+-------------------------------------------------------------------------+
|                              DATABASE                                   |
|   MongoDB Atlas / Local MongoDB 27017                                   |
|   - Collections: users, posts, comments                                |
|   - Unique slug indexing, populated relations                          |
+-------------------------------------------------------------------------+
```

---

## 2. Core Data Models & Relationships

### A. User Model (`User.js`)
| Field | Type | Attributes / Constraints |
| :--- | :--- | :--- |
| `name` | String | Required, minlength 2, maxlength 60 |
| `email` | String | Required, Unique, lowercase, validated format |
| `passwordHash` | String | Required, hashed via bcryptjs (10 salt rounds) |
| `role` | String | Enum: `reader`, `author`, `admin` (Default: `author`) |
| `bio` | String | Maxlength 300 |
| `avatarUrl` | String | Profile image URL |
| `createdAt` / `updatedAt` | Date | Mongoose timestamps |

### B. Post Model (`Post.js`)
| Field | Type | Attributes / Constraints |
| :--- | :--- | :--- |
| `authorId` | ObjectId | Ref: `User`, Required, indexed |
| `title` | String | Required, max 200 chars |
| `slug` | String | Required, Unique, lowercase, indexed for SEO URLs |
| `content` | String | Markdown content |
| `excerpt` | String | Required, summary for article cards, max 400 chars |
| `coverUrl` | String | High-resolution cover image URL |
| `categories` | [String] | Array of categories (`Technology`, `Design`, etc.) |
| `tags` | [String] | Array of tag strings |
| `status` | String | Enum: `draft`, `published` (Default: `draft`, indexed) |
| `publishedAt` | Date | Timestamp when status transitioned to published |
| `views` | Number | Default: 0, atomically incremented on read |
| `likes` | [ObjectId] | Array of `User` ObjectIds who liked the post |
| `readingMinutes` | Virtual | Computed dynamically (~200 words per minute) |

### C. Comment Model (`Comment.js`)
| Field | Type | Attributes / Constraints |
| :--- | :--- | :--- |
| `postId` | ObjectId | Ref: `Post`, Required, indexed |
| `userId` | ObjectId | Ref: `User`, Required, indexed |
| `parentId` | ObjectId | Ref: `Comment` (self-referencing for replies) |
| `body` | String | Required, max 1000 chars |
| `isApproved` | Boolean | Default: `true` |
| `createdAt` | Date | Mongoose timestamps |

---

## 3. CE1 Scope & Implementation Status

### Priority 1 Features (Completed 100%):
- [x] **Responsive Public Homepage (`/`)**: Editorial hero, featured story banner, category pills, latest stories grid, newsletter preview card, and footer.
- [x] **Blog Exploration Archive (`/explore`)**: Keyword search, category filtering, tag filtering, results count indicator, pagination/load-more mechanism, and clear filters.
- [x] **Slug-Based Article Page (`/post/:slug`)**: SEO-friendly slug URLs, cover image presentation, estimated read time, view counter, author byline, table of contents, and related articles.
- [x] **Safe Markdown Rendering**: Integrated with `DOMPurify` to eliminate stored XSS vulnerabilities while preserving typography hierarchy, lists, blockquotes, and code blocks.
- [x] **JWT Authentication (`/login`, `/register`)**: Bcrypt password hashing, token generation, auto-hydrating auth context, fast-fill demo credentials for evaluation.
- [x] **Role Authorization**: Role checks (`reader`, `author`, `admin`). Explicit protection preventing users from self-assigning `admin` during registration.
- [x] **Author Studio Dashboard (`/dashboard`)**: Author metrics calculated strictly from real database records (Total Posts, Published, Drafts, Views, Likes).
- [x] **Author Article Management (`/dashboard/posts`)**: Search within author's posts, status badges (`Draft` vs `Published`), views/likes indicators, edit shortcuts, and delete with confirmation modal.
- [x] **Article Editor (`/dashboard/posts/new`, `/dashboard/posts/:id/edit`)**: Split-screen live Markdown preview, auto-slug generation with custom slug override, cover image preview with stock presets, category selector, and Draft vs. Publish workflow.
- [x] **Draft Privacy Enforcement**: Draft posts are strictly invisible in public queries, search results, and 404 for unauthenticated public viewers.
- [x] **Author Ownership Checks**: Users cannot edit or delete articles authored by other accounts (enforced with HTTP 403 Forbidden).

### Priority 2 Features & CE2 Milestones (Completed 100%):
- [x] Live Split-View Markdown Editor & Real-Time Preview
- [x] Dynamic Reading-Time Calculation (words/200 min)
- [x] Interactive Article Like Action (`POST /api/posts/:id/like`)
- [x] Interactive Article Comments (`GET /api/posts/:id/comments`, `POST /api/comments`)
- [x] Dynamic Table of Contents extracted from Markdown `##` and `###` headings
- [x] Automated Seed Runner with realistic articles and demo accounts
- [x] **Super-Admin Control Panel (`/dashboard/admin`)**: Sitewide platform overview metrics, user role elevation/demotion, account activation/suspension.
- [x] **Article Moderation & Featuring**: Admins can feature stories (`PATCH /api/admin/posts/:id/feature`) and manage all platform posts.
- [x] **Threaded Nested Comments**: Recursive parent-child reply trees with author & admin badges and comment deletion.
- [x] **Scheduled Publishing (`node-cron` & background timer)**: Set `scheduledFor` datetime on articles, automatically auto-publishing when the timestamp arrives.
- [x] **Media Image Upload Pipeline (`POST /api/uploads/image`)**: Multipart form uploads for article covers and inline images with size validation and preview.
- [x] **Saved Reading List & Bookmarks (`/bookmarks`)**: Toggle bookmarks per user (`POST /api/posts/:id/bookmark`) and view saved stories.

---

## 4. API Endpoints Reference

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | System status and uptime monitor |
| `POST` | `/api/auth/register` | Public | Register new reader or author (rejects client admin) |
| `POST` | `/api/auth/login` | Public | Authenticate user & return signed JWT |
| `GET` | `/api/auth/me` | Authenticated | Retrieve current user profile |
| `PUT` | `/api/auth/profile` | Authenticated | Update user bio, avatar, or name |
| `GET` | `/api/posts` | Public | Paginated published posts (`?page=&category=&tag=&search=`) |
| `GET` | `/api/posts/featured` | Public | Top stories for homepage hero showcase |
| `GET` | `/api/posts/:slug` | Public / Author | Get post by slug, increment view count, fetch related |
| `GET` | `/api/posts/author/mine` | Author / Admin | Fetch author's posts with calculated analytics |
| `POST` | `/api/posts` | Author / Admin | Create post (unique slug generation, draft/published) |
| `PUT` | `/api/posts/:id` | Post Author / Admin | Update post (enforces author ownership) |
| `DELETE` | `/api/posts/:id` | Post Author / Admin | Delete post and cascade delete |
| `POST` | `/api/posts/:id/like` | Authenticated | Toggle like on an article |
| `GET` | `/api/posts/:id/comments` | Public | Retrieve comments for an article |
| `POST` | `/api/comments` | Authenticated | Submit a new comment |

---

## 5. Getting Started & Running the Project

### Prerequisites
- **Node.js**: v18.0.0 or higher (v25+ supported)
- **MongoDB**: Either local MongoDB server (listening on `127.0.0.1:27017`) or a MongoDB Atlas connection string.

### A. Environment Configuration

1. **Backend Configuration** (`backend/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/inkspire
JWT_SECRET=inkspire_super_secret_jwt_key_2026_ce1_secure
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

2. **Frontend Configuration** (`frontend/.env`):
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

### B. Installation Commands

In the root project directory:

```bash
# 1. Install Backend Dependencies
cd backend
npm install

# 2. Install Frontend Dependencies
cd ../frontend
npm install
```

---

### C. Seed the Database

Populate realistic technical articles, user accounts, and initial comments:

```bash
cd backend
npm run seed
```

**Pre-Configured Demo Credentials:**
- **Author (Sarah Jenkins)**: `author@inkspire.com` / `Author123!`
- **Admin (David Sterling)**: `admin@inkspire.com` / `Admin123!`
- **Reader (Maya Patel)**: `reader@inkspire.com` / `Reader123!`

*(Note: The login page also features 1-click "Fast-Fill" demo buttons for seamless evaluation).*

---

### D. Starting the Servers

Open two terminal windows:

**Terminal 1 — Backend API Server:**
```bash
cd backend
npm run dev
# Starts server at http://localhost:5000
```

**Terminal 2 — Frontend Application:**
```bash
cd frontend
npm run dev
# Starts Vite dev server at http://127.0.0.1:5173
```

---

### E. Running Automated Test Suite

A comprehensive end-to-end verification script testing 16 critical core flows (draft isolation, ownership authorization, slug routing, CRUD):

```bash
node test-core-flow.js
```

---

## 6. Demonstration Walkthrough (For Academic Evaluation)

Follow these steps to demonstrate the CE1 milestone to an instructor:

1. **Homepage & Editorial Layout**:
   - Open `http://127.0.0.1:5173`.
   - Show the editorial aesthetic: warm off-white background (`#FAF8F5`), serif headlines (`Newsreader`), custom quill branding, and clean card ratios.
   - Point out that all displayed articles feature realistic technical content (distributed systems, event loops, typography), with reading-time estimates and author details.
2. **Category & Live Search**:
   - Click the "Programming" category pill to filter articles.
   - Enter a keyword (e.g., `Distributed`) in the search bar and press Enter to demonstrate live server-side filtering on the `/explore` archive page.
3. **Reading Experience & Safe Markdown**:
   - Click an article to view `/post/:slug`.
   - Highlight the SEO slug URL (no raw MongoDB IDs).
   - Point out the automatically generated **Table of Contents** and click a heading to jump down.
   - Mention the XSS defense pipeline (`react-markdown` + `DOMPurify`) that sanitizes untrusted markup.
4. **Author Login**:
   - Click "Sign In" and use the fast-fill button for **Author (Sarah Jenkins)**.
   - Submit login. Show how the JWT is stored in local state and how the navigation header dynamically displays the author profile dropdown.
5. **Author Studio & Real Analytics**:
   - Navigate to `/dashboard`.
   - Point out that all metrics (Total Posts, Published, Drafts, Views, Likes) are computed from real MongoDB aggregation rather than hardcoded mock figures.
6. **Draft Isolation Verification**:
   - Go to "Write Story" (`/dashboard/posts/new`).
   - Title: `My Unpublished Microservices Guide`.
   - Enter sample markdown, select a category, and click **Save as Draft**.
   - Show that it appears in "My Articles" with a yellow `Draft` badge.
   - Open an incognito/private browser window (unauthenticated) to the homepage and verify the draft is **not visible**.
7. **Publishing & Real-Time Sync**:
   - Edit the draft in the author studio and click **Publish Article**.
   - Return to the public blog to demonstrate that the article is now immediately live.
8. **Security & Ownership Rejection**:
   - Show test results from `node test-core-flow.js` proving that cross-author edits return `403 Forbidden` and client self-admin attempts return `400 Bad Request`.

---

## 7. Viva & Technical Interview Discussion Points

### Q1: Why use slug-based URLs instead of MongoDB ObjectIds?
> **Answer**: Exposing raw database IDs (e.g., `/post/64f1c9d2a1b9`) leaks implementation details, hurts SEO ranking (search engine spiders prioritize relevant keywords in the URL path), and degrades user readability. A slug (e.g., `/post/the-architecture-of-modern-distributed-systems`) provides high contextual relevance and indexability.

### Q2: How do you guarantee slug uniqueness when two articles share the same title?
> **Answer**: In `backend/src/utils/slugify.js`, our `generateUniqueSlug()` helper executes an atomic pre-validation check against the collection. If a post with `my-first-post` already exists, it iterates with an incremental suffix (`my-first-post-1`, `my-first-post-2`), ensuring no collision against the unique index on `slug`.

### Q3: How do you prevent stored XSS attacks when rendering user-authored Markdown?
> **Answer**: If an author injects malicious HTML like `<script>alert('XSS')</script>` or `<img src="x" onerror="evil()"/>` inside markdown, rendering it directly without sanitization could execute arbitrary JavaScript in every reader's browser. We use **DOMPurify** in `MarkdownRenderer.jsx` to strip dangerous tags, event handlers (`onerror`, `onclick`), and `javascript:` protocols before mounting to the DOM sink.

### Q4: When is denormalizing the author name into the Post model better than Mongoose `populate()`?
> **Answer**: `populate()` is equivalent to a `$lookup` join in MongoDB. For read-heavy blog feeds where millions of queries fetch posts, joining collections on every request increases database CPU. Denormalizing basic author information (`authorName`, `authorAvatar`) into the post document allows a single index scan with zero joins. We use `populate()` in CE1 for normalized relational consistency, but can adopt denormalization as read throughput scales.

### Q5: How do you increment view counts without creating write contention on every request?
> **Answer**: Currently we use Mongoose `$inc: { views: 1 }` on published article requests. For production scaling, writing to MongoDB on every single HTTP GET can saturate disk I/O. The industry standard is to buffer view events in an in-memory Redis hyperloglog or cache, flushing aggregated view increments periodically to MongoDB in batches (e.g., every 60 seconds).
