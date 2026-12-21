<div align="center">

<picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/preview-1-dark.png" /><img alt="maiq preview" src=".github/assets/preview-1-light.png" /></picture>

[![CI][CI Badge]][CI]
[![Bun][Bun Badge]][Bun]
[![Svelte][Svelte Badge]][Svelte]
[![Discord][Discord Badge]][Carbon]
[![License][License Badge]](LICENSE)

</div>

Check the [maimai DX](https://maimai.sega.com/) queue before you head to a California arcade. Players post counts like `4p2q` for four people playing and two waiting. You can see when someone last checked and how many rounds you might sit out between turns.

- **On the web**, pick SoCal or NorCal and choose **Update a queue**. Share your location to see the closest arcades first, or pick a home arcade to sort by distance from there.
- **On Discord**, post a count in the arcade’s channel. The bot reacts with ✅ when it saves your report. Type `q?` to check the queue or look at the pinned message.

If you share your location and post within 400 meters of the arcade, we mark your count as verified. We prioritize verified counts and Discord updates over unverified web reports for 10 minutes.

To report a faulty button or a whole side that’s down, open the cabinet list on the website. You can also let people know when it works again.

---

| <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/preview-2-dark.png" /><img alt="Preview 2" src=".github/assets/preview-2-light.png" /></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/preview-3-dark.png" /><img alt="Preview 3" src=".github/assets/preview-3-light.png" /></picture> |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/preview-4-dark.png" /><img alt="Preview 4" src=".github/assets/preview-4-light.png" /></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/preview-5-dark.png" /><img alt="Preview 5" src=".github/assets/preview-5-light.png" /></picture> |

---

### Development

maiq requires [Bun v1.3+](https://bun.sh/) and Docker.

1. Install dependencies and the Git hooks:

   ```sh
   bun i
   prek install
   ```

2. Start the development database:

   ```sh
   docker compose -f compose.dev.yml up -d --wait
   ```

3. Start the API and the web app:

   ```sh
   bun dev
   ```

   The web app runs at http://localhost:5180 and proxies `/api` to the API on port 3000. `maiq.d/00-defaults.yaml` uses Cloudflare’s Turnstile test keys for local development.

Edit `packages/core/src/arcades.ts` to add an arcade or change its region (`socal` or `norcal`), coordinates, or hours. Set `unofficial` for cabinets outside SEGA’s network.

To redraw the California map, download the US Census Bureau’s [cartographic boundary files](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html). Extract California's rings from `cb_2023_us_state_500k` as a JSON array of `[lng, lat]` rings, then run `bun apps/web/scripts/california-outline.ts <rings.json> apps/web/src/lib/map/california.ts`.

Before committing, run `bun run lint`, `bun run format:check`, `bun run typecheck`, and `bun run test`. If you change `packages/db/src/schema.ts`, run `bun run db:generate` and commit the new migration.

### Deployment

Run the web app, API, and Discord bot behind nginx in one Docker container.

1. Copy `.env.example` to `.env` and fill it in. Set `MAIQ_PUBLIC_URL` and add keys from your own [Turnstile](https://developers.cloudflare.com/turnstile/) widget. You can’t start the app in production with test keys.
2. Start the stack:

   ```sh
   docker compose up --build -d
   ```

   The app listens on `127.0.0.1:8080`. Put a TLS proxy such as Caddy in front of it.

### Discord bot

1. Create an application in the [Discord developer portal](https://discord.com/developers/applications) and copy its application ID, public key, and bot token into `.env`.
2. Under **Bot**, enable the **Message Content** intent. The bot needs it to read counts from chat.
3. Set the interactions endpoint URL to `https://<your domain>/discord/interactions`.
4. Register the slash commands:

   ```sh
   bun run bot:deploy
   ```

5. Invite the bot with the `bot` and `applications.commands` scopes and the View Channel, Send Messages, Pin Messages, Add Reactions, and Read Message History permissions.
6. In each arcade's channel, run `/setup arcade:<arcade>` to post and pin its live status.

Use `/hours` to check when an arcade opens. If you ask about a queue or post a count while a SoCal arcade is closed, the bot tells you when it reopens.

### Admin dashboard

At `/admin`, you can hide a report without deleting it or mute someone to hide their future reports automatically. You can also send a test count. Players see it like any other count, so exclude rows marked `test` when you calculate statistics.

1. In the developer portal under **OAuth2**, add the redirect `https://<your domain>/auth/discord/callback` and copy the client secret into `MAIQ_DISCORD_CLIENT_SECRET`.
2. Set `MAIQ_SESSION_SECRET` to a random string of at least 32 characters, for example the output of `openssl rand -hex 32`.
3. Set `MAIQ_ADMIN_IDS` to a comma-separated list of the Discord user IDs allowed to sign in.

[CI]: https://github.com/socal-maimai/maiq/actions/workflows/ci.yml
[CI Badge]: https://img.shields.io/github/actions/workflow/status/socal-maimai/maiq/ci.yml?branch=main&label=ci&logo=github&color=8c2451&style=flat-square
[Bun]: https://bun.sh/
[Bun Badge]: https://img.shields.io/badge/bun-1.3-b82e69?logo=bun&logoColor=fff&style=flat-square
[Svelte]: https://svelte.dev/
[Svelte Badge]: https://img.shields.io/badge/svelte-5-e23d80?logo=svelte&logoColor=fff&style=flat-square
[Carbon]: https://carbon.buape.com/
[Discord Badge]: https://img.shields.io/badge/discord-carbon-ff5b9b?logo=discord&logoColor=fff&style=flat-square
[License Badge]: https://img.shields.io/badge/license-MIT-ffa3c4?style=flat-square
