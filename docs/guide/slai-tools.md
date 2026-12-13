# Lua jobs and agent tools

For a one-off question, call `slai.chat("default", prompt)`. An agent can remember earlier questions and ask your script for live readings. You choose which Lua functions it can call.

## Give the assistant one read-only tool

Pick a chat profile that supports tool calls. Here, the agent can search Stationpedia to answer a question about a gas sensor. It can't change anything on the network.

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

The third argument to `slai.tool.register` is a JSON schema written as a string. It tells the model that the search needs a query. When the agent calls the tool, your callback gets the arguments as a JSON string. Decode it once and return the result as a string.

If a tool takes no arguments, skip the schema and put the callback right after the description.

For a follow-up question, wait for the current reply and reuse the same session. Call `agent.clear_history(session)` to start a fresh conversation.

## Handle jobs without a polling loop

Each chat, agent turn, listen or spoken reply gets a job ID. The polling loop above also runs pending tool calls on the Lua thread. If your chip uses events, register these handlers before you start any jobs.

```lua
ic.events.on("slai.tool_pending", function() slai.dispatch() end)
ic.events.on("slai.completed", function(id)
    local result = slai.poll(id)
    print(id, result.status, result.text or result.error)
end)
local job = slai.chat("default", "Give me a short station name.")
while true do ic.yield() end
```

The chip still needs to yield so it can receive events. You can look up the last 256 completed jobs. For [voice input](./slai-voice), keep track of who asked and which speaker should play the answer until the reply finishes.

## Before giving a tool write access

Try "open the door if it's closed" twice, once with the door open and once with it closed. `Examples/voice_door.lua` simulates the door. When you're ready to try a real one, run the ScriptedScreens example `ss_voice_door.lua` in a test world.

Have Lua match the name to a device. If two doors share a name, leave both alone and ask which one the player meant. Read the door's state before you change it, then read it again before telling the player it opened.

A remote chat provider can see what your tools return. If the question is about one door, send only the readings you need to answer it.
