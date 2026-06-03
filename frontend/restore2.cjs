const fs = require('fs');

const logPath = 'C:\\Users\\ambde\\.gemini\\antigravity\\brain\\140189ec-ca6d-4895-8802-4c904855f72d\\.system_generated\\logs\\transcript.jsonl';
const lines = fs.readFileSync(logPath, 'utf8').split('\n');

let bestSidebar = '';
let bestUserMenu = '';

for (const line of lines) {
  if (!line) continue;
  try {
    const data = JSON.parse(line);
    if (data.tool_calls) {
      for (const call of data.tool_calls) {
        if (call.function === 'default_api:write_to_file') {
          const args = call.arguments;
          if (args && args.TargetFile) {
            const f = args.TargetFile.replace(/\\/g, '/');
            
            if (f.includes('Sidebar.jsx')) {
              // The previous agent added "Active Route Rail"
              if (args.CodeContent.includes('Active Route Rail') || args.CodeContent.includes('touch-responsive')) {
                  bestSidebar = args.CodeContent;
              }
            }
            if (f.includes('UserMenu.jsx')) {
              // My edits today used toolSummary: "Update UserMenu", "Revert UserMenu", "Update UserMenu AutoClose", etc.
              // I will grab the last one that is NOT my edit today.
              if (!args.toolSummary.includes('Update UserMenu') && !args.toolSummary.includes('Revert') && !args.toolSummary.includes('Fix UserMenu')) {
                  bestUserMenu = args.CodeContent;
              }
            }
          }
        }
      }
    }
  } catch(e) {}
}

if (bestSidebar) {
  fs.writeFileSync('C:\\Dev\\final year prroject\\EV charger(travel planner and assist)\\frontend\\src\\components\\navigation\\Sidebar.jsx', bestSidebar, 'utf8');
  console.log('Restored Sidebar!');
}
if (bestUserMenu) {
  fs.writeFileSync('C:\\Dev\\final year prroject\\EV charger(travel planner and assist)\\frontend\\src\\components\\navigation\\UserMenu.jsx', bestUserMenu, 'utf8');
  console.log('Restored UserMenu!');
}
