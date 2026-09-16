/* eslint-disable @typescript-eslint/no-require-imports */
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),ts=require('typescript');
const exportsObject={};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/homepageFeed.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:exportsObject});
test('homepage sorts newest first and removes duplicate destinations and headlines across sources',()=>{
  const rows=exportsObject.homepageFeed([
    {slug:'old',title:'Club wins derby!',publishedAt:'2026-09-01',image:'same.jpg'},
    {slug:'new',title:'Club wins derby',publishedAt:'2026-09-12',image:'same.jpg'},
    {slug:'another',href:'/stories/new',title:'Another headline for the same link',publishedAt:'2026-09-11',image:''},
    {slug:'third',title:'School final',publishedAt:'2026-09-10',image:'same.jpg'},
    {slug:'fourth',title:'Region report',publishedAt:'invalid',image:'hero.jpg'},
  ],['hero.jpg']);
  assert.equal(rows.map(row=>row.slug).join(','),'new,third,fourth');
  assert.equal(rows.filter(row=>row.image).length,1);
  assert.equal(rows[0].image,'same.jpg');
});

test('curated photo assets are unique and have source and licence records',()=>{
  const photos=JSON.parse(fs.readFileSync('src/lib/photoCredits.json','utf8'));
  const hashes=new Set();
  for(const photo of photos){
    assert.match(photo.source,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(photo.license,/^CC(?: BY-SA 4\.0|0)$/);
    assert.ok(photo.author && photo.alt && photo.licenseUrl);
    const hash=require('node:crypto').createHash('sha256').update(fs.readFileSync('public'+photo.src)).digest('hex');
    assert.ok(!hashes.has(hash),'Duplicate photo: '+photo.id);hashes.add(hash);
  }
});
