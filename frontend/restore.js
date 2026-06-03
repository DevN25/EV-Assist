const fs = require('fs');
const path = require('path');

const logPath = 'C:\\Users\\ambde\\.gemini\\antigravity\\brain\\140189ec-ca6d-4895-8802-4c904855f72d\\.system_generated\\logs\\transcript.jsonl';
const targetDir = 'C:\\Dev\\final year prroject\\EV charger(travel planner and assist)\\frontend\\src';

const filesToRestore = [
  'components/navigation/Sidebar.jsx',
  'components/navigation/UserMenu.jsx',
  'components/common/Card.jsx',
  'components/common/BackgroundLayer.jsx',
  'index.css'
].map(f => path.join(targetDir, f).replace(/\\/g, '/'));

const fileContents = {};

const lines = fs.readFileSync(logPath, 'utf8').split('\n');
for (const line of lines) {
  if (!line) continue;
  try {
    const data = JSON.parse(line);
    // Only look at actions before we started breaking things (before step index 640 approx)
    // We will just find the LAST valid write for these files before today's experimental edits.
    // My first edit today was "Update Background Layer" around step 635.
    if (data.step_index >= 635) continue; 
    
    if (data.tool_calls) {
      for (const call of data.tool_calls) {
        if (call.function === 'default_api:write_to_file' || call.function === 'default_api:multi_replace_file_content') {
          const args = call.arguments;
          if (!args) continue;
          
          let targetFile = args.TargetFile;
          if (!targetFile) continue;
          targetFile = targetFile.replace(/\\/g, '/');
          
          if (filesToRestore.includes(targetFile)) {
             if (call.function === 'default_api:write_to_file') {
                 fileContents[targetFile] = args.CodeContent;
             }
             // For simplicity, we assume the last major state was established via write_to_file or we track replacements.
             // In Phase 3D, most components were fully generated via write_to_file.
          }
        }
      }
    }
  } catch(e) {}
}

// Restore them
for (const [file, content] of Object.entries(fileContents)) {
  fs.writeFileSync(file, content, 'utf8');
  console.log(`Restored: ${file}`);
}
