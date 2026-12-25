require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType
} = require("discord.js");

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;

if (!token || !clientId) {
  console.error("Missing DISCORD_TOKEN or CLIENT_ID environment variable.");
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

const setupCommand = new SlashCommandBuilder()
  .setName("setup")
  .setDescription("Create the Wazon clan server layout (does not delete anything).")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

const commands = [setupCommand.toJSON()];

const layout = [
  {
    name: "┃👋︲WELCOME",
    channels: [
      ["👋︲ᴡᴇʟᴄᴏᴍᴇ", "text"],
      ["📜︲ʀᴜʟᴇs", "text"],
      ["👤︲ɪɴᴛʀᴏᴅᴜᴄᴛɪᴏɴs", "text"],
      ["🎭︲ɢᴇᴛ-ʀᴏʟᴇs", "text"]
    ]
  },
  {
    name: "┃📌︲INFORMATION",
    channels: [
      ["📢︲ᴀɴɴᴏᴜɴᴄᴇᴍᴇɴᴛs", "text"],
      ["🎭︲ʀᴏʟᴇs", "text"],
      ["❓︲ғᴀǫ", "text"]
    ]
  },
  {
    name: "┃💬︲COMMUNITY",
    channels: [
      ["🎮︲ʀᴏʙʟᴏx-ᴄʜᴀᴛ", "text"],
      ["🔗︲ᴘʀᴏғɪʟᴇs", "text"],
      ["📸︲sᴄʀᴇᴇɴsʜᴏᴛs", "text"],
      ["💡︲ɢᴀᴍᴇ-ᴅɪsᴄᴜssɪᴏɴ", "text"]
    ]
  },
  {
    name: "┃⚔️︲CLAN",
    channels: [
      ["⚔️︲ᴄʟᴀɴ-ᴄʜᴀᴛ", "text"],
      ["🏆︲ʀᴏsᴛᴇʀ", "text"],
      ["📊︲ʟᴇᴀᴅᴇʀʙᴏᴀʀᴅ", "text"],
      ["📨︲ʀᴇᴄʀᴜɪᴛᴍᴇɴᴛ", "text"],
      ["🎯︲ᴛʀʏᴏᴜᴛs", "text"],
      ["🎬︲ᴄʟɪᴘs", "text"]
    ]
  },
  {
    name: "┃🎫︲SUPPORT",
    channels: [
      ["🎫︲ᴄʀᴇᴀᴛᴇ-ᴛɪᴄᴋᴇᴛ", "text"],
      ["📩︲sᴜᴘᴘᴏʀᴛ", "text"]
    ]
  },
  {
    name: "┃🔊︲VOICE",
    channels: [
      ["🔊︲ɢᴇɴᴇʀᴀʟ", "voice"],
      ["🎮︲ɢᴀᴍɪɴɢ-1", "voice"],
      ["🎮︲ɢᴀᴍɪɴɢ-2", "voice"],
      ["🔒︲ᴄʟᴀɴ-ᴍᴇᴇᴛɪɴɢ", "voice"],
      ["💤︲ᴀғᴋ", "voice"]
    ]
  },
  {
    name: "┃🛡️︲STAFF",
    channels: [
      ["🛡️︲sᴛᴀғғ-ᴄʜᴀᴛ", "text"],
      ["📋︲ᴍᴏᴅ-ʟᴏɢs", "text"],
      ["🚨︲ʀᴇᴘᴏʀᴛs", "text"],
      ["🔧︲sᴛᴀғғ-ᴄᴏᴍᴍᴀɴᴅs", "text"]
    ]
  }
];

const roleNames = [
  "👑 Owner",
  "⚜️ Co-Owner",
  "🛡️ Head Admin",
  "🏅 Officer",
  "🏆 Member",
  "📨 Recruit",
  "🤖 Bots"
];

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);

  const rest = new REST({ version: "10" }).setToken(token);
  try {
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    console.log("Slash commands registered.");
  } catch (error) {
    console.error("Could not register slash commands:", error);
  }
});

client.on("guildMemberAdd", async (member) => {
  try {
    const recruitRole = member.guild.roles.cache.find(role => role.name === "📨 Recruit");
    if (recruitRole) await member.roles.add(recruitRole);
    const welcome = member.guild.channels.cache.find(
      channel => channel.name === "👋︲ᴡᴇʟᴄᴏᴍᴇ" && channel.isTextBased()
    );
    if (welcome) {
      await welcome.send(`Welcome ${member} to **Wazon**! Please read the rules and introduce yourself.`);
    }
  } catch (error) {
    console.error("Welcome/role assignment failed:", error);
  }
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "setup") return;

  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) {
    return interaction.reply({ content: "You need Manage Server permission to run this command.", ephemeral: true });
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    const guild = interaction.guild;
    let rolesCreated = 0;
    let categoriesCreated = 0;
    let channelsCreated = 0;

    // Create roles only when they do not already exist. Existing roles are left untouched.
    for (const roleName of roleNames) {
      const exists = guild.roles.cache.find(role => role.name === roleName);
      if (!exists) {
        await guild.roles.create({
          name: roleName,
          reason: "Wazon Manager server setup"
        });
        rolesCreated++;
      }
    }

    // Create missing categories and channels. Nothing is deleted or renamed.
    for (const category of layout) {
      let parent = guild.channels.cache.find(
        channel => channel.type === ChannelType.GuildCategory && channel.name === category.name
      );

      if (!parent) {
        parent = await guild.channels.create({
          name: category.name,
          type: ChannelType.GuildCategory,
          reason: "Wazon Manager server setup"
        });
        categoriesCreated++;
      }

      for (const [channelName, kind] of category.channels) {
        const exists = guild.channels.cache.find(
          channel => channel.name === channelName && channel.parentId === parent.id
        );
        if (exists) continue;

        await guild.channels.create({
          name: channelName,
          type: kind === "voice" ? ChannelType.GuildVoice : ChannelType.GuildText,
          parent: parent.id,
          reason: "Wazon Manager server setup"
        });
        channelsCreated++;
      }
    }

    await interaction.editReply(
      `Wazon setup finished. Created ${rolesCreated} roles, ${categoriesCreated} categories and ${channelsCreated} channels. Existing items were left untouched.`
    );
  } catch (error) {
    console.error("Setup failed:", error);
    await interaction.editReply("Setup hit an error. Check the Render logs; no existing channels or roles were intentionally deleted.");
  }
});

client.login(token);
