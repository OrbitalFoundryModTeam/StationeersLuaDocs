# Microphones and speakers

Enable all three stages in [AI setup](./slai) and try `Examples/chat_basic.lua`. A ScriptedScreens console has a built-in microphone and speaker. In an IC housing, wire a microphone to **d0** and a speaker to **d1**.

## Build an intercom

1. Print **Kit (Lua Audio)** at the Electronics Printer. Choose the blue **Lua Microphone**. Print another kit for the orange **Lua Speaker**, or use a vanilla Passive Speaker or Klaxon Speaker.
2. Connect the devices to the housing's data network. Assign the pins and check power and volume. World speakers need atmosphere.
3. Stand within 4 m of the microphone, aim at it and press **V**. Approve push-to-talk, then hold **V** to talk and release to send. On a console, aim at the console itself.

Push-to-talk and automatic recording have separate permissions. Each choice applies to all chips using that mode until you leave the world. Automatic capture can start immediately when you approve it. The operating system may ask for microphone permission too.

## Choose a room

```lua
local speech, tts = slai.speech(), slai.tts()
local listen = speech.listen({microphones = {"d0", "d2"}, require_ptt = true})
local announcement = tts.speak("Shift change.", {speakers = {"d1", "d3"}})
```

These are independent [jobs](./slai-tools). For a single endpoint, use `pin = 0` or `ref_id = id`. For a group, supply 1–32 pin names (`"d0"` through `"d5"`) or numeric reference IDs from `device_list()`. A number in a group is a device ID. Don't combine a group with `pin` or `ref_id`.

An explicit list replaces the built-in devices. Duplicates count once. An invalid selection gives `invalid_audio_route`. Check the wiring and power for `no_microphone` or `no_speaker`. A broadcast synthesizes the reply once. Each nearby player hears it from the closest selected speaker. Other people in the room can hear it too.

For music and video, pass the same speaker list to [ScriptedScreens](https://orbitalfoundrymodteam.github.io/ScriptedScreensDocs/guide/speakers). Playing a recording doesn't need an AI model.

## When two people talk at once

One listen takes one utterance. The game uses aim and proximity to pick a microphone. For two rooms, put the second pair on **d2** and **d3** and run the add-on's `Examples/intercom.lua`. It keeps four listens open and matches each completed job to its own room.

| Question | Field to keep |
| --- | --- |
| Which request finished? | The job ID passed to `slai.completed` |
| Who spoke? | `result.human_ref_id` from the listen job |
| Where should the answer play? | Map `result.microphone_ref_id` to that room's speaker |

Keep this mapping with the chat job until its reply is ready. A single “last speaker” variable can send one player's answer to another room. If you use an agent with history, give each player a separate session.

For a wake phrase, try `speech.listen({wake = "hey computer", require_ptt = true})`. The phrase filters the utterance. You still hold V in this example.
