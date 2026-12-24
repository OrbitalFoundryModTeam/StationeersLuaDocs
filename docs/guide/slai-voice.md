# Microphones and speakers

Turn on all three stages in [AI setup](./slai). A ScriptedScreens console already has a microphone and speaker, so you can run `Examples/chat_basic.lua` there right away. For an IC housing, wire up the room first.

## Build an intercom

1. At the Electronics Printer, print **Kit (Lua Audio)** and build the blue **Lua Microphone**. If you already have a Passive Speaker or Klaxon Speaker, use it. Otherwise, print a second kit and build the orange **Lua Speaker**.
2. Connect both devices to the housing's data network. Assign the mic to **d0** and the speaker to **d1**. Check the power and volume, then run the script. You won't hear a speaker in vacuum.
3. Stand within 4 m and aim at the mic or console. Press **V** to bring up the permission prompt. Once you allow push-to-talk, hold **V** while you speak and release it to send.

You can allow push-to-talk and decline automatic recording. Each choice applies to every chip using that mode until you leave the world. If you allow automatic recording, a chip can start recording right away. Your operating system may also ask for microphone access.

For a wake phrase, try `speech.listen({wake = "hey computer", require_ptt = true})`. Hold V as usual and start your question with "hey computer".

## Add a second room

Wire the second mic to **d2** and its speaker to **d3**. The first call listens on either mic. The second tests the selected speakers without waiting for input.

```lua
local speech, tts = slai.speech(), slai.tts()
local listen = speech.listen({microphones = {"d0", "d2"}, require_ptt = true})
local announcement = tts.speak("Speaker test.", {speakers = {"d1", "d3"}})
```

Listening and speaking are separate [jobs](./slai-tools). For one device, use `pin = 0` or `ref_id = id`. For a group, list 1–32 devices using pin names (`"d0"` through `"d5"`) or numeric reference IDs from `ic.find("Main Speaker")` or `device_list()`. In AI voice lists, a number is a device ID. Leave `pin` and `ref_id` out when you pass a list.

When you supply a list, the chip uses those devices in place of the built-in mic or speaker. It ignores duplicates. The host generates the announcement once. Everyone nearby hears it from the closest selected speaker.

If you get `invalid_audio_route`, check how you specified the devices. For `no_microphone` or `no_speaker`, check the wiring and power.

For music and video, [ScriptedScreens](https://orbitalfoundrymodteam.github.io/ScriptedScreensDocs/guide/speakers) uses `speakers` for numeric pins and `"console"`, and `speaker_ids` for device IDs.

## When two people talk at once

Track the source microphone for each request so overlapping replies go to the correct speaker.

Each listen handles one request. The game picks a mic based on where you're aiming and how close you are. With the second pair on **d2** and **d3**, try `Examples/intercom.lua`. It keeps four listens open and tracks each question separately.

| Question | Field to keep |
| --- | --- |
| Which request finished? | The job ID passed to `slai.completed` |
| Who spoke? | `result.human_ref_id` from the listen job |
| Where should the answer play? | Map `result.microphone_ref_id` to that room's speaker |

Save the player and room with each chat job until the answer arrives. If the agent remembers previous messages, give each player a separate session.
