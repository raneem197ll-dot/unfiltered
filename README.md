# UNFILTERED v0.1
Personal English world for Raneem. PWA + Cloudflare Worker.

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
