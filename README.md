# Hammam Dawakhana — Clinic Website & Admin Panel

A complete, self-contained website for **Hammam Dawakhana®** with a built-in admin
panel where you can edit **everything** — clinic details, treatments, doctors,
photos, reviews and patient appointment requests — without touching any code.

Built with Node.js + Express + EJS. The database is a single file
(`db/data.sqlite`), so there is **nothing extra to install or configure** — no
separate database server, no cloud account needed to run it.

---

## What you get

**Public website** (what your patients see)
- Home, About, Treatments, Doctors, Gallery and Contact pages
- "Book an appointment" form — submissions land in your admin panel
- Click-to-call and WhatsApp buttons
- Google rating, opening hours, address and map

**Admin panel** (only you can see this, at `/admin`)
- **Dashboard** — quick overview + newest appointment requests
- **Appointments** — every form submission, with New / Contacted / Done status
- **Treatments** — add, edit, reorder, hide or delete services
- **Doctors** — add, edit, upload photos
- **Gallery** — upload multiple photos at once
- **Reviews** — manage patient testimonials
- **Site Settings** — edit the clinic name, phone numbers, email, address, map,
  opening hours, social links, homepage text, about section, footer — everything
- **My Account** — change your username and password

---

## How to run it (step by step)

You need **Node.js version 22.5 or newer** installed
(download from https://nodejs.org — choose the "LTS" version).

1. Open a terminal / command prompt **inside this folder**.
2. Install the required packages (only needed once):
   ```
   npm install
   ```
3. Start the website:
   ```
   npm start
   ```
4. Open your web browser and go to:
   - Website: **http://localhost:3000**
   - Admin panel: **http://localhost:3000/admin**

To stop the website, press `Ctrl + C` in the terminal.

---

## Logging in to the admin panel

The first time it runs, a default admin account is created:

| | |
|---|---|
| **Username** | `admin` |
| **Password** | `admin123` |

> ⚠️ **Change this password immediately.** Log in, go to **My Account**, and set a
> new username and password. This protects your patient data.

---

## Editing your content

Everything on the public site comes from the admin panel:

- **Change phone number, address, hours, clinic text** → *Site Settings*
- **Add or edit a treatment** → *Treatments*
- **Add a doctor with a photo** → *Doctors*
- **Add clinic photos** → *Gallery*
- **Add a patient review** → *Reviews*
- **See who requested an appointment** → *Appointments*

Changes appear on the live website instantly after you click **Save**.

---

## Your data

- All text and settings live in the file `db/data.sqlite`.
- All uploaded photos live in the `public/uploads/` folder.
- **To back up your site, copy these two things.** That's your entire site.

---

## Putting it online (optional)

The site runs anywhere that supports Node.js. Easiest free/low-cost options:

- **Render.com** or **Railway.app** — connect this folder (or a GitHub copy),
  set the start command to `npm start`, and it goes live on the internet.
- Make sure the host gives you a **persistent disk** for the `db/` and
  `public/uploads/` folders so your data and photos are not lost on restart.
- In `server.js`, change the session secret
  (`change-this-secret-in-production-hammam`) to your own random text before
  going live.

If you'd like, your developer can set custom domain (e.g. `hammamdawakhana.com`)
on the hosting provider.

---

## Folder map (for a developer)

```
server.js              → starts the app
db/database.js         → database + first-run seed data
routes/public.js       → public website pages
routes/admin.js        → admin panel + form handling
middleware/auth.js     → login protection
views/                 → page templates (EJS)
public/css, js, img    → styling, scripts, images
public/uploads/        → photos you upload via admin
```

---

*Built for Hammam Dawakhana® — trusted healing since 1860.*
