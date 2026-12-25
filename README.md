# Parv Mehta: portfolio

React + Vite client and an Express + MongoDB server in one npm workspace. Needs Node.js 22.15 or newer.

```bash
npm install
npm run dev
```

- Site: http://localhost:5180
- API health check: http://localhost:5000/api/health

`npm test` runs the server tests. All site content is in `client/src/data/portfolio.js`.

## Setting up the connect form

Copy `server/.env.example` to `server/.env`. Never commit or share `.env`.

**MongoDB Atlas (saves the letters)**

1. Create a free account at https://www.mongodb.com/cloud/atlas/register and a free cluster.
2. Under Database Access, add a user with a generated password made of letters and numbers.
3. Under Network Access, add your current IP address.
4. On the cluster, choose Connect, then Drivers, and copy the connection string.
5. Paste it into `MONGODB_URI`. Replace the password placeholder, and add `portfolio` before the `?`:
   `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/portfolio?retryWrites=true&w=majority`

**Gmail (sends the emails)**

1. Turn on 2-Step Verification for the Google account.
2. Create an app password at https://myaccount.google.com/apppasswords.
3. Set `SMTP_USER` to the Gmail address and `SMTP_PASS` to the app password.

Restart `npm run dev`. The health check should say `"database":"connected"`.
