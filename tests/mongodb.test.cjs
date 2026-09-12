/* eslint-disable @typescript-eslint/no-require-imports */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ts=require('typescript');

function connectionModule(mongoose){
  const output=ts.transpileModule(fs.readFileSync('src/lib/mongodb.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
  const exports={};
  vm.runInNewContext(output,{exports,require:name=>name==='mongoose'?mongoose:{},process:{env:{MONGODB_URI:'mongodb+srv://test:test@cluster.example.net/test',MONGODB_DB:'test'}},URLSearchParams,AbortSignal,Error,fetch:async url=>{if(url.startsWith('https://dns.google'))throw Error('resolver unavailable');return {ok:true,json:async()=>({Status:0,Answer:[{data:url.includes('type=SRV')?'0 0 27017 shard.example.net.':'"replicaSet=test"'}]})};}});
  return exports.connectMongo;
}

test('concurrent callers share the initial connection and DNS fallback',async()=>{
  let opens=0,disconnects=0;
  const mongoose={connection:{readyState:0},connect:async uri=>{
    opens++;
    await new Promise(resolve=>setTimeout(resolve,5));
    if(uri.startsWith('mongodb+srv:'))throw Error('querySrv ECONNREFUSED');
    mongoose.connection.readyState=1;return mongoose;
  },disconnect:async()=>{disconnects++;}};
  const connect=connectionModule(mongoose);
  const results=await Promise.all(Array.from({length:20},()=>connect()));
  assert.equal(opens,2);assert.equal(disconnects,1);
  assert.ok(results.every(result=>result===mongoose));
  await connect();assert.equal(opens,2);
});

test('failed shared connections can be retried',async()=>{
  let opens=0;
  const mongoose={connection:{readyState:0},connect:async()=>{if(++opens===1)throw Error('temporary failure');mongoose.connection.readyState=1;return mongoose;}};
  const connect=connectionModule(mongoose);
  const results=await Promise.allSettled(Array.from({length:20},()=>connect()));
  assert.ok(results.every(result=>result.status==='rejected'));
  assert.equal(opens,1);assert.equal(await connect(),mongoose);assert.equal(opens,2);
});
