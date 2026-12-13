---
layout: home
hero:
  name: StationeersLua
  text: Lua Scripting for Stationeers
  tagline: Write cleaner, more powerful automation code using Lua instead of IC10 assembly
  image:
    src: /logo.png
    alt: StationeersLua Logo
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: API Reference
      link: /api/device-io
    - theme: alt
      text: Steam Workshop
      link: https://steamcommunity.com/sharedfiles/filedetails/?id=3659911735

features:
  - icon: 🚀
    title: Full Lua 5.2 Runtime
    details: Write scripts using standard Lua syntax — loops, functions, tables, closures, and more. No more 16-register limits or jump-label spaghetti.
  - icon: 🔌
    title: Complete Device API
    details: Read/write logic values, slots, reagents, memory, and batch operations. Everything IC10 can do, but with clean function calls.
  - icon: 🌐
    title: Inter-Chip Networking
    details: Send messages, publish/subscribe to topics, and call remote procedures between Lua chips on the same data network.
  - icon: 📚
    title: Library Chips
    details: Write reusable modules on library chips. Other chips load them with require() — just like real Lua development.
  - icon: 🪲
    title: VS Code Debugging
    details: Attach from VS Code with breakpoints, pause/step controls, stack/scopes/variables, and runtime output routed into the debug session.
  - icon: 🤖
    title: MCP Server & AI Editors
    details: Built-in Model Context Protocol server lets AI-aware editors discover chips, read/write code, and drive the debugger.
  - icon: 💾
    title: Save/Load Persistence
    details: Chip memory persists automatically. Use ic.persist for custom string state across saves, housing power cycles, and chip pull/reinsert.
  - icon: 🎮
    title: ScriptedScreens Integration
    details: Build custom touchscreen UIs on computer consoles with the companion ScriptedScreens mod — buttons, charts, gauges, and more.
---

## Quick Example

```lua
-- Blink a light on d0 every second
local LT = ic.enums.LogicType
local on = false

while true do
    on = not on
    ic.write(0, LT.On, on and 1 or 0)
    sleep(1)
end
```

With the optional [StationeersLua AI (SLAI)](/guide/slai) add-on, you can ask a console to check a door or set up an intercom between rooms.

::: tip New to StationeersLua?
Check out the [Getting Started guide](/guide/getting-started) for a step-by-step walkthrough, or jump straight to the [API Reference](/api/device-io) if you know what you're looking for.
:::

::: warning AI-Generated Documentation
This documentation was AI-generated and may contain inaccuracies. If you find errors, please [submit a pull request](https://github.com/OrbitalFoundryModTeam/StationeersLuaDocs) with corrections.
:::
