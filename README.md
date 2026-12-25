# Wazon Manager

A Discord.js bot for the Wazon Roblox clan server.

## What this first version does
- Registers `/setup`.
- Creates the Wazon categories, text/voice channels, and role names.
- Assigns the Recruit role to new members (if the role exists).
- Posts a welcome message (if the welcome channel exists).
- Does not delete or rename existing server content.

## Deploying on Render
1. Upload these files to a GitHub repository.
2. In Render, create a **Background Worker** from that repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables in Render:
   - `DISCORD_TOKEN` = your bot token
   - `CLIENT_ID` = your Discord application ID
6. Deploy.

Never commit `.env` or share your bot token. If the token is exposed, reset it in the Discord Developer Portal.

## Discord permissions
The bot needs Manage Roles, Manage Channels, View Channels, Send Messages, and Read Message History for this starter setup. Put the bot's role above the roles it needs to assign. Do not grant Administrator unless there is a specific need.
