# Lua jobs and agent tools

Use `slai.chat("default", prompt)` for a standalone question. Use an agent when a reply needs live game data or conversation history. The script decides which tools the agent can call.

## Give the assistant one read-only tool

This chip can look up a Stationpedia entry. It has no tool for changing a device. Select a chat profile that supports tool calls.

```lua
local book = slai.stationpedia()
slai.tool.register("lookup", "Search Stationpedia by name.", [[
  {"type":"object","properties":{"query":{"type":"string"}},"required":["query"]}
]], function(json)
    local args = util.json.decode(json)
    return book.search({query = args.query:sub(1, 100), max_results = 3})
end)

local agent = slai.agent()
local session = agent.create("default", {
    instructions = "Use lookup to answer. If it finds nothing, say so.",
    tools = {"lookup"}
})
local job = agent.run(session, "What does a gas sensor measure?")
while true do
    local result = slai.poll(job)
    if result.status == "done" then print(result.text) break end
    if result.status == "error" then print(result.error) break end
    ic.yield()
end
```

The third argument to `slai.tool.register` is a JSON schema **string**. The callback receives a JSON string with the arguments. Decode it once and return a string. For a tool with no arguments, omit the schema and pass the callback after the description.

Reuse the session for follow-up questions. Finish the current turn before starting another on the same session. Use `agent.clear_history(session)` to start over.

## Handle jobs without a polling loop

Chat, agent runs, listening and speech synthesis return job IDs. Polling services tool calls on the Lua thread. For an event-driven chip, register these handlers before starting jobs.

```lua
ic.events.on("slai.tool_pending", function() slai.dispatch() end)
ic.events.on("slai.completed", function(id)
    local result = slai.poll(id)
    print(id, result.status, result.text or result.error)
end)
local job = slai.chat("default", "Give me a short station name.")
while true do ic.yield() end
```

Keep yielding. The last 256 completed jobs remain available to poll. For [voice input](./slai-voice), keep the speaker and player for each job until the reply finishes.

## Before giving a tool write access

Start with `Examples/voice_door.lua`, which simulates a door. The ScriptedScreens example `ss_voice_door.lua` operates a real one. In a test world, try “open the door if it's closed” with the door in both states.

Resolve device names in Lua. If more than one device matches, ask which one and leave them alone. Check the actual state before writing and read it back before reporting success. Send only the small set of readings the assistant needs. A remote model provider can see tool results.
