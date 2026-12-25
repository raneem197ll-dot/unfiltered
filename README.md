# UNFILTERED v0.1
Personal English world for Raneem. PWA + Cloudflare Worker.

## Put it online from your phone (free)
1. On github.com, create an empty **private** repository called `unfiltered` and push this project to it.
2. On dash.cloudflare.com: Workers & Pages, Create, Import a repository, pick `unfiltered`.
3. Build command `npm run build`, deploy command `npx wrangler deploy`. The database and the hourly timer are created for you.
4. In the new Worker: Settings, Variables and Secrets, add a **secret** `APP_CODE` (16+ characters; shorter than 12 is refused).
5. Open the site in Safari, Share, Add to Home Screen. Open it from there, enter the code in Settings, turn on notifications.
6. Optional Spotify (needs Premium): create an app at developer.spotify.com, add the redirect URI shown in Rabbit Hole, paste the Client ID.

Free limits: Workers AI gives 10,000 neurons a day, shared by voice and chat. The natural voice stops at 4,000 characters a day and the phone voice takes over.

## Run
    npm install
    npm run dev        # Free Mode (no AI)
    npm test && npm run build

## Publish (Cloudflare free plan, one time, from a computer)
    npx wrangler login
    npx wrangler d1 create unfiltered        # paste database_id into wrangler.toml
    npx wrangler d1 migrations apply unfiltered --remote
    npx wrangler secret put APP_CODE         # long random text, 20+ characters
    npm run deploy
Open the URL in Safari > Share > Add to Home Screen > Settings > enter the code.

Optional pronunciation scores: `wrangler secret put AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` (free F0 resource).
