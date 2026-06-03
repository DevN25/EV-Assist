const fs = require('fs');

const logPath = 'C:\\Users\\ambde\\.gemini\\antigravity\\brain\\140189ec-ca6d-4895-8802-4c904855f72d\\.system_generated\\logs\\transcript.jsonl';
const lines = fs.readFileSync(logPath, 'utf8').split('\n');

const history = {};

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
            if (f.includes('Sidebar.jsx') || f.includes('UserMenu.jsx')) {
                if (!history[f]) history[f] = [];
                history[f].push({
                    summary: args.toolSummary,
                    index: data.step_index
                });
            }
          }
        }
      }
    }
  } catch(e) {}
}

fs.writeFileSync('C:\\Dev\\final year prroject\\EV charger(travel planner and assist)\\frontend\\history_debug.json', JSON.stringify(history, null, 2), 'utf8');
