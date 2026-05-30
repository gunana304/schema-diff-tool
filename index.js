#!/usr/bin/env node
const fs = require('fs');

function diffSchemas(oldSchema, newSchema) {
  const diff = { added: [], removed: [], modified: [] };
  
  const oldTables = new Map(oldSchema.tables.map(t => [t.name, t]));
  const newTables = new Map(newSchema.tables.map(t => [t.name, t]));
  
  newTables.forEach((table, name) => {
    if (!oldTables.has(name)) {
      diff.added.push({ type: 'table', name });
    }
  });
  
  oldTables.forEach((table, name) => {
    if (!newTables.has(name)) {
      diff.removed.push({ type: 'table', name });
    }
  });
  
  oldTables.forEach((oldTable, name) => {
    const newTable = newTables.get(name);
    if (newTable) {
      const oldCols = new Set(oldTable.columns.map(c => c.name));
      const newCols = new Set(newTable.columns.map(c => c.name));
      
      newTable.columns.forEach(col => {
        if (!oldCols.has(col.name)) {
          diff.added.push({ type: 'column', table: name, name: col.name });
        }
      });
      
      oldTable.columns.forEach(col => {
        if (!newCols.has(col.name)) {
          diff.removed.push({ type: 'column', table: name, name: col.name });
        }
      });
    }
  });
  
  return diff;
}

if (require.main === module) {
  const [oldPath, newPath] = process.argv.slice(2);
  
  if (!oldPath || !newPath) {
    console.error('Usage: schema-diff <old.json> <new.json>');
    process.exit(1);
  }
  
  const oldSchema = JSON.parse(fs.readFileSync(oldPath, 'utf8'));
  const newSchema = JSON.parse(fs.readFileSync(newPath, 'utf8'));
  const diff = diffSchemas(oldSchema, newSchema);
  
  console.log('Schema Differences:');
  console.log('Added:', diff.added);
  console.log('Removed:', diff.removed);
  console.log('Modified:', diff.modified);
}

module.exports = diffSchemas;
