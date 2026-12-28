# RPC (Remote Procedure Calls)

Request/response pattern with correlation IDs and timeouts. Call a function on another chip and get a result back.

## Server Side — Register Methods

```lua
-- Register an RPC method
ic.net.register("get_status", function(payload, fromId, fromName)
    print("get_status called by " .. fromName)
    
    local temp = ic.read(0, ic.enums.LogicType.Temperature)
    local pressure = ic.read(0, ic.enums.LogicType.Pressure)
    
    -- Return value becomes the response payload
    return {
        temp = temp,
        pressure = pressure,
        uptime = util.game_time()
    }
end)

-- If the handler throws, the error is sent back to the caller
ic.net.register("set_mode", function(payload, fromId, fromName)
    if type(payload) ~= "table" or payload.mode == nil then
        error("expected payload with 'mode' field")
    end
    mem_write(0, payload.mode)
    return { ok = true }
end)

-- Unregister a method
ic.net.unregister("get_status")

-- Keep alive to process incoming requests
while true do yield() end
```

### Handlers with `yield()` or `sleep()`

RPC handlers may call `yield()` or `sleep()` before returning. The runtime resumes the handler through the RPC machinery only (not the generic user-coroutine scheduler), honors the sleep duration, and delivers the handler's return value or error to the caller when the handler finishes.

```lua
ic.net.register("slow_status", function(payload, fromId, fromName)
    sleep(2)  -- pause inside the handler; caller waits until this completes or times out
    return { ok = true, from = fromName }
end)
```

If the handler throws (including after a `yield()` or `sleep()`), the caller receives `ok = false` and `err` contains the message.

## Client Side — Call Methods

```lua
-- Call by target name or ID
ic.net.request("ServerChip", "get_status", nil,
    function(ok, payload, err, fromId, fromName)
        if ok then
            print("Temp: " .. tostring(payload.temp))
            print("Pressure: " .. tostring(payload.pressure))
        else
            print("RPC failed: " .. tostring(err))
        end
    end,
    10,  -- Timeout in seconds (default 10, max 120)
    function(requestId)  -- Optional: runs instead of the callback if no reply came in time
        print("No answer from ServerChip")
    end
)

-- Call with parameters
ic.net.request("ServerChip", "set_mode", { mode = 3 },
    function(ok, payload, err)
        if ok then print("Mode set!") end
    end
)

-- Keep alive to receive callbacks
while true do yield() end
```

### When No Reply Comes

*Requires StationeersLua 1.1.3 or later.*

The callback runs only when a reply arrives, including one that says the handler failed. Pass `on_timeout` as the last argument to also find out when no reply came in time, because the target never registered the method or took too long.

```lua
local function askStatus(triesLeft)
    ic.net.request("ServerChip", "get_status", nil,
        function(ok, payload, err)
            if ok then print("Temp: " .. tostring(payload.temp)) end
        end,
        5,
        function(requestId)
            if triesLeft > 0 then
                askStatus(triesLeft - 1)
            else
                print("ServerChip is not answering")
            end
        end
    )
end

askStatus(2)
while true do yield() end
```

- For each request, either the callback or `on_timeout` runs, never both. A reply that arrives after the timeout is ignored.
- `requestId` is the value `ic.net.request` returned for that request.
- `on_timeout` can be a function or the name of a global function. Pass `nil` as the timeout to keep the 10 second default.
- Without `on_timeout`, a request that gets no reply expires silently.
- A target that isn't on the network is not a timeout: `ic.net.request` raises an error right away. Wrap the call in `pcall` if the target may be missing.

## RPC Rules

| Rule | Detail |
|---|---|
| Method name max | 64 characters |
| Timeout | Default 10s, max 120s |
| Handler pauses | `yield()` and `sleep()` are allowed; return value and errors reach the caller when the handler completes |
| Error handling | If handler throws, `ok = false` and `err` contains the message |
| Timed-out requests | The callback never runs. `on_timeout(requestId)` runs if you passed one; see [When No Reply Comes](#when-no-reply-comes) |

## Function Reference

| Function | Returns | Description |
|---|---|---|
| `ic.net.register(method, handler)` | — | Register RPC method |
| `ic.net.unregister(method)` | — | Unregister RPC method |
| `ic.net.request(target, method, payload, callback [, timeout [, on_timeout]])` | request ID | Call RPC method. `on_timeout(requestId)` runs instead of `callback` when no reply came in time (StationeersLua 1.1.3) |
