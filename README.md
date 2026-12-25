# Parv Mehta: portfolio

My portfolio, built around the work I do: turning old interfaces into modern ones. The page starts as plain HTML and migrates to its finished design as you drag the seam, scroll, or fill in the letter at the end.

## Built with

| Part | Tools |
| --- | --- |
| Site | React, Vite, Tailwind CSS, React Router |
| Motion | GSAP and ScrollTrigger (scroll scenes), Motion (interface and page changes), Lenis (smooth scrolling) |
| API | Node.js, Express, MongoDB with Mongoose, Nodemailer |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.15 or newer.

```bash
npm install
cp server/.env.example server/.env
npm run dev
```

- Site: http://localhost:5180
- API health check: http://localhost:5000/api/health

The site works without a database. Only the connect form needs `server/.env` filled in, as described below.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site and the API together |
| `npm test` | Runs the API tests |
| `npm run build` | Builds the site into `client/dist` |
| `npm start` | Starts only the API, as a server would |

## Change the content

| To change | Edit |
| --- | --- |
| Text, projects, skills, timeline, links | `client/src/data/portfolio.js` |
| Page titles and descriptions | `client/src/lib/meta.js` |
| Colours and fonts | `client/src/styles/index.css` |
| Animation speeds and easings | `client/src/lib/motion.js` |
| Resume | Save it as `client/public/resume.pdf`. The download link then appears |
| Share image | Replace `client/public/og.png` (1200 x 630) |

Fields set to `null` in `portfolio.js` stay hidden until you fill them in.

## Set up the connect form

A letter is checked, saved to MongoDB, and emailed to you. The visitor gets a short thank-you. Put the values below in `server/.env`. Never commit or share that file.

**MongoDB Atlas**

1. Create a free cluster at https://www.mongodb.com/cloud/atlas/register.
2. Under Database Access, add a user with a generated password.
3. Under Network Access, add your current IP address.
4. On the cluster, choose Connect, then Drivers, and copy the connection string into `MONGODB_URI`.
5. Replace the password placeholder and add `portfolio` before the `?`:
   `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/portfolio?retryWrites=true&w=majority`

**Gmail**

1. Turn on 2-Step Verification for the Google account.
2. Create an app password at https://myaccount.google.com/apppasswords.
3. Set `SMTP_USER` to the Gmail address and `SMTP_PASS` to the app password.

## Deploy

The site goes on Netlify, the API on Render and the data stays in Atlas. All three have free plans. Deploy the API first, because the site needs its address.

### 1. Email: Brevo

Render's free plan [blocks the ports Gmail uses](https://render.com/docs/outbound-connections), so the live API sends through Brevo's web API instead.

1. Create a free account at https://www.brevo.com.
2. Under Senders, add the address you want to send from and confirm it.
3. Under SMTP & API, create an **API key** (not an SMTP key).

With a Gmail sender, Brevo may show an address of its own to recipients. Replies still reach you. To send from your own name, use a domain you own and verify it in Brevo.

### 2. API: Render

1. Push the code to GitHub.
2. On https://dashboard.render.com, choose New, then Blueprint, and pick the repository. Render reads `render.yaml`.
3. Fill in the values it asks for:

   | Name | Value |
   | --- | --- |
   | `CLIENT_URL` | The site's address. Use `https://example.com` for now, and correct it in step 4 |
   | `MONGODB_URI` | The same string as in `server/.env` |
   | `BREVO_API_KEY` | The key from step 1 |
   | `MAIL_FROM` | The sender you confirmed in Brevo |
   | `NOTIFY_EMAIL` | Where you want to receive letters |

4. Let Render reach the database. On the service, open Connect, then Outbound, and add each address range shown to Network Access in Atlas.
5. Open `https://YOUR-SERVICE.onrender.com/api/health`. It should say `"database":"connected"`.

### 3. Site: Netlify

1. On https://app.netlify.com, choose to add a new project from GitHub, and pick the same repository.
2. Leave the base directory empty and the build settings alone. `netlify.toml` has them.
3. Add the environment variable `VITE_API_URL` with the Render address, such as `https://YOUR-SERVICE.onrender.com`.
4. Deploy.

### 4. Connect the two

1. In Render, set `CLIENT_URL` to the site's exact address, such as `https://your-site.netlify.app`, and save.
2. Send yourself a letter from the live site. Check that both emails arrive and that it appears in Atlas.

If you add your own domain in Netlify later, change `CLIENT_URL` to match and redeploy the site, so the sitemap and share links use it too.

### Good to know

- Free Render services sleep when idle, and waking up can take a minute. The site wakes the API as a visitor nears the form, and says so if it is still starting.
- The API accepts one address only, so the form does not work on Netlify's preview links.
- Changing `VITE_API_URL` needs a new Netlify deployment.
- On a host other than Netlify, set `SITE_URL` when building. The sitemap, canonical links and share image need it.

### If something goes wrong

| What you see | Likely cause |
| --- | --- |
| "I couldn't reach the server" | `VITE_API_URL` is wrong, or `CLIENT_URL` does not match the site's address |
| Health check says `disconnected` | Atlas is missing Render's address ranges, or the password in `MONGODB_URI` is wrong |
| Letters are saved but no email arrives | Look in Render's logs for `Could not send the`. A `401` from Brevo means a wrong key, or that Brevo is blocking an unknown IP address (see its security settings) |
| "That is a lot of letters" | The limit of 8 tries in 15 minutes was reached |
