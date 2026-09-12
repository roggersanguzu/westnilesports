/* eslint-disable @typescript-eslint/no-require-imports */
// Run maintenance scripts against the same TypeScript modules as the application.
const path=require("node:path"),Module=require("node:module"),fs=require("node:fs"),ts=require("typescript");
require("@next/env").loadEnvConfig(path.resolve(__dirname,".."));
const resolve=Module._resolveFilename,load=Module._load;
Module._resolveFilename=function(request,parent,...args){return resolve.call(this,request.startsWith("@/")?path.resolve(__dirname,"../src",request.slice(2)):request,parent,...args);};
Module._load=function(request,...args){if(request==="server-only")return {};return load.call(this,request,...args);};
require.extensions[".ts"]=function(module,filename){module._compile(ts.transpileModule(fs.readFileSync(filename,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true,resolveJsonModule:true}}).outputText,filename);};
