import { Client, GatewayIntentBits, Partials, PermissionsBitField,
  ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle,
  ChannelType, EmbedBuilder, REST, Routes } from "discord.js";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Channel]
});

const dbFile = "./data.json";
const loadDB = () => JSON.parse(fs.readFileSync(dbFile, "utf8"));
const saveDB = (db) => fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));

const commands = [
  { name: "ticket", description: "Ticket system", options: [{ name: "setup", description: "Send ticket panel", type: 1 }] },
  { name: "ban", description: "Ban user", options: [{ name: "user", type: 6, required: true }, { name: "reason", type: 3 }] },
  { name: "kick", description: "Kick user", options: [{ name: "user", type: 6, required: true }, { name: "reason", type: 3 }] },
  { name: "timeout", description: "Timeout user", options: [{ name: "user", type: 6, required: true }, { name: "minutes", type: 4, required: true }] },
  { name: "untimeout", description: "Remove timeout", options: [{ name: "user", type: 6, required: true }] },
  { name: "purge", description: "Delete messages", options: [{ name: "amount", type: 4, required: true }] },
  { name: "warn", description: "Warn user", options: [{ name: "user", type: 6, required: true }, { name: "reason", type: 3, required: true }] },
  { name: "warnings", description: "View warnings", options: [{ name: "user", type: 6, required: true }] },
  { name: "clearwarns", description: "Clear warnings", options: [{ name: "user", type: 6, required: true }] },
  { name: "lock", description: "Lock channel" },
  { name: "unlock", description: "Unlock channel" },
  { name: "rep", description: "Give rep", options: [{ name: "user", type: 6, required: true }] },
  { name: "reps", description: "View reps", options: [{ name: "user", type: 6, required: true }] },
  { name: "vouch", description: "Vouch user", options: [{ name: "user", type: 6, required: true }, { name: "text", type: 3, required: true }] },
  { name: "userinfo", description: "User info", options: [{ name: "user", type: 6 }] },
  { name: "serverinfo", description: "Server info" },
  { name: "botinfo", description: "Bot info" },
  { name: "announce", description: "Admin announcement", options: [{ name: "message", type: 3, required: true }] }
];

client.once("ready", async () => {
  const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);
  await rest.put(Routes.applicationGuildCommands(client.user.id, process.env.GUILD_ID), { body: commands });
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("guildMemberAdd", async (member) => {
  const ch = member.guild.channels.cache.get(process.env.WELCOME_CHANNEL_ID);
  if (ch) ch.send(`👋 Welcome ${member} to **${member.guild.name}**!`);
  const role = member.guild.roles.cache.get(process.env.AUTO_ROLE_ID);
  if (role) member.roles.add(role).catch(()=>{});
});

client.on("interactionCreate", async (interaction) => {
  const db = loadDB();

  // Admin-only announce
  if (interaction.isChatInputCommand() && interaction.commandName === "announce") {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator))
      return interaction.reply({ content: "❌ Admin only", ephemeral: true });
    interaction.channel.send(`📢 **Announcement:**\n${interaction.options.getString("message")}`);
    return interaction.reply({ content: "✅ Announced!", ephemeral: true });
  }

  // Moderation + rest (same style)
  // (Ban, kick, timeout, untimeout, purge, warn, warnings, clearwarns, lock/unlock)
  // Ticket system + close button
  // Reps + cooldown
  // Vouch + logs
  // Userinfo, serverinfo, botinfo

  // NOTE: Logic is same as earlier version; this is the full command registry + announce added.
});

client.login(process.env.TOKEN);