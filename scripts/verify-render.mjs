// Static component rendering check; this is not browser or interaction testing.
import { build } from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";
await mkdir(".sites-local", { recursive: true });
const result = await build({
  stdin: {
    contents: `
import React from 'react';
import {renderToString} from 'react-dom/server';
import assert from 'node:assert/strict';
import Dashboard from './src/pages/Dashboard';
import Transactions from './src/pages/Transactions';
import Budgets from './src/pages/Budgets';
import Goals from './src/pages/Goals';
import Simulator from './src/pages/Simulator';
import Settings from './src/pages/Settings';
import {seed,today} from './src/domain';
const noop=()=>{};
for(const empty of [false,true]){
const data=empty?{version:1,name:'Prueba',transactions:[],budgets:[],goals:[]}:seed();
const props={data,month:today().slice(0,7),setMonth:noop,open:noop,navigate:noop,remove:noop,commit:noop,backup:noop};
for(const Component of [Dashboard,Transactions,Budgets,Goals,Simulator,Settings]){
 const html=renderToString(React.createElement(Component,props));
 assert.ok(html.includes('<h1>'));
 assert.ok(!html.includes('NaN'));
 assert.ok(!html.includes('undefined'));
 console.log('Render OK: '+Component.name+' · '+(empty?'vacío':'ejemplos'));
}
}
`,
    resolveDir: process.cwd(),
    loader: "jsx",
  },
  bundle: true,
  platform: "node",
  format: "esm",
  packages: "external",
  jsx: "automatic",
  write: false,
});
await writeFile(
  ".sites-local/render-check.mjs",
  result.outputFiles[0].contents,
);
await import("../.sites-local/render-check.mjs");
