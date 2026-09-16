/* eslint-disable @typescript-eslint/no-require-imports */
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),ts=require('typescript');
const exportsObject={};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/feedImage.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:exportsObject,URL});
const {feedImage}=exportsObject;
test('RSS images preserve publisher article artwork and decode URL entities',()=>{
 assert.equal(feedImage('<description><![CDATA[<img src="https://example.org/photo.jpg?fit=1024&amp;ssl=1">]]></description>','https://kawowo.com/story'),'https://example.org/photo.jpg?fit=1024&ssl=1');
 assert.equal(feedImage('<img src="https://i0.wp.com/kawowo.com/wp-content/uploads/2026/photo.jpg?fit=1024&amp;ssl=1">','https://kawowo.com/story'),'https://kawowo.com/wp-content/uploads/2026/photo.jpg');
 assert.equal(feedImage('<media:thumbnail url="/photo.jpg"/>','https://example.org/story'),'https://example.org/photo.jpg');
 assert.equal(feedImage('<enclosure type="image/jpeg" url="https://example.org/a.jpg"/>','https://example.org'),'https://example.org/a.jpg');
});
test('feed image extraction rejects unsafe schemes, credentials and tracking GIFs',()=>{
 for(const src of ['javascript:alert(1)','data:image/png;base64,abc','https://user:pass@example.org/a.jpg','https://example.org/pixel.gif'])assert.equal(feedImage(`<img src="${src}">`,'https://example.org'),'');
 assert.equal(feedImage('<title>No photo</title>','https://example.org'),'');
});
