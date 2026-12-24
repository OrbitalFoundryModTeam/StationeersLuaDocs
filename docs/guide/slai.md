# StationeersLua AI (SLAI)

::: info Beta
StationeersLua AI is in public beta. Script APIs and settings may still change. Report problems in #bug-reports on [Discord](https://discord.gg/HxvySSu5G3).
:::

The optional StationeersLua AI add-on gives you the `slai` table on your Lua chips. You can try it with just a powered IC housing. Get a greeting in the chip log first, then [wire an intercom](./slai-voice) or [teach the assistant to look things up in Stationpedia](./slai-tools).

## Set up the host

1. Follow the [StationeersLua installation guide](./installation), then subscribe to **[StationeersLua AI](https://steamcommunity.com/sharedfiles/filedetails/?id=3862592432)** on the Steam Workshop. Everyone who joins needs the same mod order as the host. Enable IC10 Editor first, then StationeersLua, then StationeersLua AI. Add ScriptedScreens if you want a touchscreen.
2. The host sees the setup window on first launch. You can reopen it under **Settings → Gameplay → Manage AI Models**.
3. Choose **Chat and tools**. You can leave speech recognition and spoken replies off for now. Check the download size before you confirm, or choose **Later** to skip it for this session.
4. Put a Lua chip in the housing and run this script. You can also use `Examples/hello.lua` from the AI mod.

```lua
local id = slai.chat("default", "Greet the Mars crew in one sentence.")
while true do
    local result = slai.poll(id)
    if result.status == "done" then print(result.text) break end
    if result.status == "error" then print(result.error) break end
    ic.yield()
end
```

The greeting should appear in the chip log. While the model works on its reply, the loop yields between checks so the game can keep running.

If the chip can't find `slai`, check the host's load order. StationeersLua AI needs to load after StationeersLua.

## Where the work happens

By default, the host runs everything locally. If you want to use a cloud model for chat, you can keep speech recognition and spoken replies on the host. You can also turn off any stage. Only the host needs the models or API keys.

| Stage | Local download | Other choices |
| --- | --- | --- |
| Speech to text | Whisper, 161 MB for English, 375 MB for other languages | OpenAI |
| Chat and tools | Qwen3 1.7B, 1.42 GB | Ollama, OpenAI, Anthropic, Gemini or an OpenAI-compatible endpoint |
| Spoken replies | Piper, 67 MB per language | OpenAI Realtime or ElevenLabs |

The models download separately from the mod. All three downloads total about 1.65 GB for English and 1.86 GB for other languages. Leave a little extra room to unpack them. Local models need a Windows x64 host.

The host checks the files and saves them in `Documents/My Games/Stationeers/StationeersLuaAI/models`. After that, you can play offline. If a local model is missing, you get an error. The mod never switches that stage to a cloud provider on its own.

Local speech covers 19 languages. Pick yours under **Voice language** in **Manage AI Models**. A dedicated server uses `Language` under `[Local]` in its config file.

Prewarming loads the models in the background so your first question gets a quicker reply. If you'd prefer to load each model when you first use it, turn off prewarming in **Manage AI Models**.

Local models run on the CPU by default. On Windows, you can enable DirectML for chat.

## Dedicated servers

Open `BepInEx/config/zedle.stationeers.lua.ai.cfg` on the server and choose `Speech.Backend`, `Chat.Profile` and `Tts.Backend`.

- For local models, set `DownloadModels = true` under `[Local]` to allow the downloads on the next headless start.
- For remote chat, enable the provider's profile and enter its credentials on the server.

The `slai_status` MCP tool lists the host's providers and shows which models are installed.

::: warning Before inviting players
The host handles voice recordings. Tell players the voice is AI-generated and which services you're using. A speech recognition provider gets the recording, a chat provider gets the prompt and tool results, and a voice provider gets the reply text.

Providers may charge for these requests. The host stores API keys in plain text in its config file. Keep keys out of chip scripts, saves and shared logs.
:::
