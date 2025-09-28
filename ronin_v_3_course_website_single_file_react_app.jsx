import React, { useState, useEffect } from "react";

// RoninV3 Course — Single-file React component
// - Tailwind CSS classes used for styling
// - Default export a React component
// - Contains a multi-lesson course, code examples, copy buttons, progress
// - Uses basic framer-motion-like subtle animations using CSS (no external imports needed)

export default function RoninCourse() {
  const lessons = [
    {
      id: "overview",
      title: "Course Overview",
      content: `What you'll learn\n\nThis short course teaches you how to write scripts for the RoninV3 Lua API.\n\nStructure:\n• Readable explanation of the docs\n• Practical examples (ESP, input, macros)\n• A final hands-on project (template)\n\nHow to use this site: Click a lesson on the left, read the notes, try the code example, and copy the sample scripts to your editor.`,
    },
    {
      id: "building-blocks",
      title: "Building Blocks: Classes & Types",
      content: `Classes: vector3, vector2, matrix3x3, RBXClass, ImColor\n\nWhy they matter:\n• vector3 / vector2 are the data types you will pass to render and camera functions.\n• RBXClass represents Roblox objects (players, parts, humanoids).\n• ImColor is used for color values in rendering.\n\nTip: Always check for nil before using RBXClass methods.`,
      code: `-- Example: convert player position to screen and draw text\nlocal player = globals.local_player()\nif player then\n  local char = player:ModelInstance()\n  if char then\n    local hrp = char:FindFirstChild("HumanoidRootPart")\n    if hrp then\n      local pos = hrp:Position()\n      local screen = utils.world_to_screen(pos)\n      if utils.on_screen(screen) then\n        local white = ImColor(255,255,255,255)\n        render.draw_text(vector2(screen.x, screen.y), "Hello", white)\n      end\n    end\n  end\nend`,
    },
    {
      id: "namespaces",
      title: "Namespaces & Their Uses",
      content: `render — draw to screen (text, boxes, circles)\nglobals — access game state (local_player, workspace, ping)\nmouse — move & click the mouse\ncamera — read/set camera transforms\nutils — helpers (key_state, sleep, world_to_screen)\ncheat — set callbacks (draw, think, cache)\n\nCombine these to make features: input-driven overlays, automation, and macros.`,
      code: `-- Simple FPS + Ping overlay\ncheat.set_callback("draw", function()\n  local fps = math.floor(1.0 / globals.delta_time())\n  local ping = globals.ping()\n  render.draw_text(vector2(10,10), "FPS: " .. fps, ImColor(255,255,255,255))\n  render.draw_text(vector2(10,30), "Ping: " .. ping .. "ms", ImColor(255,255,255,255))\nend)`,
    },
    {
      id: "practical",
      title: "Practical Example: ESP + Keybinds",
      content: `This lesson combines draw + think callbacks to show an ESP box and react to a key press.\nSteps: find players, project position to screen, draw shapes, react to keys.`,
      code: `local white = ImColor(255,255,255,255)\ncheat.set_callback("draw", function()\n  local player = globals.local_player()\n  if not player then return end\n  -- assume you have a function get_players() that returns other players\n  for _, p in pairs(get_players()) do\n    local char = p:ModelInstance()\n    if char then\n      local hrp = char:FindFirstChild("HumanoidRootPart")\n      if hrp then\n        local s = utils.world_to_screen(hrp:Position())\n        if utils.on_screen(s) then\n          render.draw_box(vector2(s.x-20, s.y-50), vector2(s.x+20, s.y+50), white, 4, false, 2)\n        end\n      end\n    end\n  end\nend)\n\ncheat.set_callback("think", function()\n  if utils.key_state(0x46) then -- F key\n    print("F pressed")\n  end\nend)`,
    },
    {
      id: "macro",
      title: "Macro & Automation Patterns",
      content: `Design pattern for macros: record events with timestamps, store in table, replay by sleeping the delta between events.\n\nBest practices:\n• Debounce inputs when recording\n• Serialize/export the table as Lua code for reuse\n• Provide UI toggles for loop vs single play`,
      code: `-- simplified snippet of recording table format\nlocal events = { {t = 0, type = "key", key = "W"}, {t = 150, type = "mouse", button = "left"} }\n-- to replay: iterate and utils.sleep(event_delta) then perform action`,
    },
    {
      id: "final-project",
      title: "Final Project: Master Template",
      content: `A single script that acts as a template: toggles, config, ESP, input handling, macro recorder, and safe checks.\n\nUse this template to build your own tools and expand feature-by-feature.`,
      code: `-- Template header\nlocal cfg = { esp = true, record_key = 0x77 }\n-- (fill in features...)\nprint("Template loaded")`,
    },
  ];

  const [active, setActive] = useState(lessons[0].id);
  const [progress, setProgress] = useState(() => {
    const saved = localStorage.getItem("ronin_progress");
    return saved ? JSON.parse(saved) : {};
  });
  const [copied, setCopied] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem("ronin_progress", JSON.stringify(progress));
  }, [progress]);

  function markComplete(id) {
    setProgress((p) => ({ ...p, [id]: true }));
  }

  function copyCode(code) {
    if (!code) return;
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  const filtered = lessons.filter((l) => l.title.toLowerCase().includes(search.toLowerCase()) || l.content.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <div className="max-w-6xl mx-auto p-6 grid grid-cols-4 gap-6">
        {/* Sidebar */}
        <aside className="col-span-1 bg-gray-800 rounded-2xl p-4 shadow-lg">
          <h1 className="text-xl font-bold mb-3">RoninV3 Course</h1>
          <p className="text-sm text-gray-300 mb-4">A compact interactive course for writing scripts with RoninV3.</p>

          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search lessons..." className="w-full px-3 py-2 rounded bg-gray-700 placeholder-gray-400 mb-3 outline-none" />

          <nav className="space-y-2 max-h-[60vh] overflow-auto pr-2">
            {filtered.map((l) => (
              <button key={l.id} onClick={() => setActive(l.id)} className={`w-full text-left p-2 rounded ${active === l.id ? 'bg-indigo-600' : 'hover:bg-gray-700'} flex items-center justify-between`}>
                <div>
                  <div className="font-medium">{l.title}</div>
                  <div className="text-xs text-gray-300">{l.content.split('\n')[0].slice(0, 60)}...</div>
                </div>
                <div className="ml-2 text-sm">{progress[l.id] ? '✓' : ''}</div>
              </button>
            ))}
          </nav>

          <div className="mt-4 border-t border-gray-700 pt-3 text-xs text-gray-400">
            Tip: Click a lesson then press "Mark complete" after reading.
          </div>
        </aside>

        {/* Content area */}
        <main className="col-span-3 bg-gray-800 rounded-2xl p-6 shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold">{lessons.find(l => l.id === active).title}</h2>
              <p className="text-sm text-gray-300 mt-1">Lesson {lessons.findIndex(l => l.id === active) + 1} of {lessons.length}</p>
            </div>
            <div className="space-x-2">
              <button onClick={() => markComplete(active)} className="px-3 py-2 bg-green-600 rounded">Mark complete</button>
              <button onClick={() => { setActive('overview'); }} className="px-3 py-2 bg-indigo-500 rounded">Home</button>
            </div>
          </div>

          <article className="mt-6 text-gray-200 leading-relaxed">
            {lessons.find(l => l.id === active).content.split('\n').map((p, i) => (
              <p key={i} className="mb-2">{p}</p>
            ))}

            {/* Code block if exists */}
            {lessons.find(l => l.id === active).code && (
              <div className="mt-4 bg-gray-900 rounded p-3 font-mono text-sm text-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs text-gray-400">Code example</div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => copyCode(lessons.find(l => l.id === active).code)} className="px-2 py-1 bg-indigo-600 rounded text-sm">Copy</button>
                    <button onClick={() => window.open('data:text/plain;charset=utf-8,' + encodeURIComponent(lessons.find(l => l.id === active).code))} className="px-2 py-1 bg-gray-700 rounded text-sm">Open raw</button>
                  </div>
                </div>
                <pre className="whitespace-pre-wrap">{lessons.find(l => l.id === active).code}</pre>
              </div>
            )}

            {/* Small quiz */}
            <div className="mt-6 bg-gray-900 p-4 rounded">
              <h3 className="font-semibold">Quick check</h3>
              <p className="text-sm text-gray-300">What are two callbacks provided by RoninV3?</p>
              <div className="mt-2 flex gap-2">
                <button onClick={() => alert('Correct! draw and think are two of them.')} className="px-3 py-1 bg-indigo-600 rounded text-sm">draw & think</button>
                <button onClick={() => alert('Not quite — try reviewing the cheat callbacks section.') } className="px-3 py-1 bg-gray-700 rounded text-sm">render & utils</button>
              </div>
            </div>

          </article>

          <div className="mt-6 text-xs text-gray-400">Progress saved locally in your browser.</div>

        </main>
      </div>

      {/* Floating copy toast */}
      {copied && (
        <div className="fixed right-6 bottom-6 bg-green-600 text-white px-4 py-2 rounded shadow">Copied to clipboard</div>
      )}

    </div>
  );
}
