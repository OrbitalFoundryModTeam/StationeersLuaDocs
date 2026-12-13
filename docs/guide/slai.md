# StationeersLua AI (SLAI)

StationeersLua AI is an optional add-on. It gives Lua chips a `slai` table for chat, voice and tools. Start with a text reply in the chip log. Once that works you can [wire a room intercom](./slai-voice) or [give the assistant a tool](./slai-tools).

## Set up the host

1. Follow the [StationeersLua installation guide](./installation). Enable IC10 Editor, StationeersLua and StationeersLua AI in that order on the host and clients. Add ScriptedScreens if you want an interactive display.
2. On the host, open **Settings → Gameplay → Manage AI Models**. The setup window also appears on first run.
3. For the first test, choose **Chat and tools** and turn off speech recognition and spoken replies. Review the download size and confirm. **Later** skips the download for this session.
4. Put a Lua chip in a powered IC housing. Run the following script or open `Examples/hello.lua` from the AI mod.

```lua
local id = slai.chat("default", "Greet the Mars crew in one sentence.")
while true do
    local result = slai.poll(id)
    if result.status == "done" then print(result.text) break end
    if result.status == "error" then print(result.error) break end
    ic.yield()
end
```

Look in the chip log for the greeting. The job runs in the background. Yielding gives the game time to process it. If `slai` is missing, check that the host loaded the add-on after StationeersLua.

## Pick each stage separately

Only the host needs models or provider keys. Local is the default for all three stages. Each stage can also use a provider or be switched off.

| Stage | Local download | Other choices |
| --- | --- | --- |
| Speech to text | Whisper Base.en, English, 161 MB | OpenAI |
| Chat and tools | Qwen3 1.7B, 1.42 GB | Ollama, OpenAI, Anthropic, Gemini or an OpenAI-compatible endpoint |
| Spoken replies | Piper LJ Speech, US English, 67 MB | OpenAI Realtime or ElevenLabs |

The mod ships without weights. Budget about **1.65 GB** for all three downloads plus space for extraction. The host checks the files and caches them in `Documents/My Games/Stationeers/StationeersLuaAI/models`. Once installed, local stages work offline. A missing model produces an error. It won't send that job to a cloud provider.

Prewarming loads installed models in the background. Switch it off in **Manage AI Models** to defer loading until first use. Windows hosts can opt into DirectML for chat. The native Apple Silicon and Linux builds use CPU inference.

## Dedicated servers

In `BepInEx/config/zedle.stationeers.lua.ai.cfg`, choose `Speech.Backend`, `Chat.Profile` and `Tts.Backend`. To authorize the local downloads, set `DownloadModels = true` under `[Local]` for the next headless start. For remote chat, enable the selected provider profile and set its credentials on the host. Use `slai_status` in MCP to check the host's providers and local model status.

::: warning Before inviting players
The host processes recordings. A remote transcription service receives audio, remote chat receives prompts and tool results, and remote speech synthesis receives reply text. Tell players which stages use external services and that the voice is generated. Providers may charge for use. Keys are stored in plain text in the host config. Keep them out of chip scripts, saves and shared logs.
:::
