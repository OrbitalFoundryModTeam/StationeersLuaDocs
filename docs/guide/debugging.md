# Debugging

## `print()`

Writes to the **Lua Debugger Logs** tab (per-chip, bounded, cleared on power cycle):

```lua
print("Temperature:", temp, "Pressure:", pressure)
-- Output: Temperature: 300 Pressure: 101.3
```

Multiple arguments are tab-separated.

## Lua Debugger Motherboard

The **MotherboardLuaDebugger** is a special motherboard you can craft and install in a computer on the same data network as your Lua chips. It provides:

- Current compile/runtime **error state**
- Full Lua **exception message** and **traceback**
- **Chip memory** window (peek at addresses)
- **Stack pointer** (`sp`) and **return address** (`ra`)
- Event/net **queue sizes** and **sleep state**
- **Library chip** status (modules provided/loaded)
- A **Copy** button to copy the snapshot to clipboard
- A **Detach** button (shown only while a VS Code debug session is attached to the selected chip) that force-resumes and closes that session
- An **Edit** button to open the IC10 editor for the selected target

Select a target chip from the dropdown to view its debug information.

## VS Code Debugger (Experimental)

StationeersLua also supports attaching the **VS Code debugger** to an in-game Lua chip. This feature requires `EnableExperimentalDebugger = true` in the `[MCP Server]` config section (disabled by default).

::: warning Experimental Feature
The VS Code debugger is experimental and may have bugs. If you encounter issues, please report them on the [Discord server](https://discord.gg/HxvySSu5G3).
:::

When attached, the debugger can:

- Set and clear **source breakpoints** (including per-file breakpoints for `require()`d modules)
- **Pause**, **continue**, **step over**, **step in**, and **step out**
- Inspect **stack frames**, **scopes**, and **variables**
- Surface `print(...)` output and runtime diagnostics in the **Debug Console** / **Output** view
- Attach to chips discovered from the current file, the in-game editor selection, or the chip explorer sidebar

### Session lifecycle and recovery

- Conditional breakpoints, hit-count filters, and logpoints are evaluated **after** the VM has stopped at the line (not nested inside the line hook). A false condition or a logpoint auto-resumes without showing a stop in VS Code.
- If VS Code disconnects or stops polling, the game force-resumes and closes the session after **`DebugSessionTimeoutSeconds`** (default 60, minimum 5) in the `[MCP Server]` config.
- You can also press **Detach** on the in-game debugger motherboard (visible only while a session is attached) to clear a stuck session immediately.
- For crash diagnosis only, set **`DebugVerboseLogging = true`** to write flushed stop-path stage markers (`hook-enter`, `cond-begin/end`, `snapshot-begin/end`, `notify-end`, `yield-begin/end`) to the BepInEx log.

## Output & Error Surfacing

- `print(...)` output is still written to the in-game **Lua Debugger Logs** tab
- When a VS Code debug session is attached, log output and runtime errors are also forwarded to the attached debug session
- Runtime errors include the cleaned error message plus the captured Lua traceback when available
- ScriptedScreens-hosted Lua chips also surface through the same debug event/output path; the host board or cartridge appears as the endpoint device
- Lua chips inside **Programmable Visor Glasses** are labelled with the **wearer's name** in the debugger dropdown and chip explorer, so you can tell visor targets apart at a glance

## Multiplayer & Remote Debugging

- All Lua execution remains **server-authoritative**
- In multiplayer, VS Code connects to a **local bridge in the player’s own game client**, not to the dedicated server over HTTP
- If the server has `AllowMultiplayerDebugProxy = true` **and** `EnableExperimentalDebugger = true` in the `[MCP Server]` config, that local bridge forwards debug traffic to the authoritative server over in-game mod network messages
- **Dedicated servers do not expose the HTTP/MCP listener**
- Multiplayer debug sessions are owned by the attaching client, so one client cannot drive another client’s active chip session
- Remote debug authority is **owner-aware**: the server checks a powered debugger computer on the chip’s network, or **that client’s** suit wireless development board with an installed debugger motherboard. Enabling the proxy alone is not enough - the same hardware rules apply as in single-player

## In-Game Lua Reference Panel

When the active formatter in the IC editor is Lua, the three reference buttons in the editor header open the Lua reference panel instead of the vanilla IC10 script help window:

| Button | Panel Tab            |
| ------ | -------------------- |
| `f`    | Functions            |
| `x`    | Logic Variables (LT) |
| `s(x)` | Slot Variables (LST) |

When ScriptedScreens is installed alongside StationeersLua, its API sections are appended to the panel.

With the **Lua** formatter active, the IC10Editor also applies **Lua auto-indent/dedent** (block keywords, `end`/`until` alignment, 4-space tab / Shift+Tab, Vim `>>` / `<<`).

## Debugger Availability

- The in-game debugger motherboard remains the authority gate for in-game debugging workflows.
- You must either have a debugger motherboard installed in a computer on the data network (and turned on), or have the wireless development board with a debugger motherboard installed.
- If the debugger is unavailable, the debugger reports the authoritative reason instead of pretending the transport is broken

## Checking Device Connections

```lua
-- What each pin is set to
for pin = 0, 5 do
    print("d" .. pin .. ": " .. (device_name(pin) or "not connected"))
end

-- Everything on the data network, with reference IDs
for _, device in ipairs(device_list()) do
    print(device.ref_id, device.display_name)
end
```

## Checking Nil Returns

`ic.read*` helpers return `nil` when a device is **missing or disconnected**. If the device is present but the logic type is not supported, they raise a Lua error instead:

```lua
local temp = ic.read(0, LT.Temperature)
if temp == nil then
    print("Device on d0 is not connected")
else
    print("Temperature: " .. temp)
end
```

## Common Issues

### Script Not Running

- Ensure the chip is an **Integrated Circuit (Lua)**, not a regular IC10 chip
- Check the chip is properly inserted in a powered housing
- Ensure the housing is switched **On** (green light)
- Look for error indicators on the housing (red light)
- Check BepInEx console for error messages

### Syntax Errors

- Lua uses `~=` for not-equal (not `!=`)
- Lua uses `and`/`or`/`not` (not `&&`/`||`/`!`)
- Lua arrays are 1-indexed by convention

### Performance Issues

- Keep code under the per-tick instruction budget (default 50,000; server/host can change **`TickInstructionLimit`** in **`[Lua VM]`** mod config; see [Sandbox & Limits](/guide/sandbox))
- Use `sleep()` or `yield()` in long loops
- Avoid creating many tables per tick
