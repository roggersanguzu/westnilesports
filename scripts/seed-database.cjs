/* eslint-disable @typescript-eslint/no-require-imports */
require("./load-app.cjs");
(async()=>{
  const result=await require("../src/lib/seedDatabase.ts").seedDatabase();
  const {getLocalNews}=require("../src/lib/localNews.ts");
  const news=await getLocalNews(undefined,true);
  console.log(JSON.stringify({...result,archivedReports:news.items.length,sourceChecks:news.health.length}));
})().catch(error=>{console.error("Database seed failed:",error.name);process.exitCode=1;}).finally(()=>require("mongoose").disconnect());
