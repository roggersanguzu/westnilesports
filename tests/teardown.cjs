/* eslint-disable @typescript-eslint/no-require-imports */
module.exports=async()=>{
  const expected=process.env.E2E_DB;
  if(!expected||!/^wns_e2e_[a-z0-9_]+$/.test(expected))throw Error("Refusing to clean an unrecognised database.");
  process.env.MONGODB_DB=expected;
  require("../scripts/load-app.cjs");
  const mongoose=require("mongoose");
  try{const connection=await require("../src/lib/mongodb.ts").connectMongo();if(connection.connection.name!==expected)throw Error("Database cleanup target mismatch.");await connection.connection.db.dropDatabase();console.log("Removed isolated integration database.");}
  finally{await mongoose.disconnect();if(global.mongooseCache){global.mongooseCache.conn=null;global.mongooseCache.promise=null;}const fs=require("node:fs"),file=require("node:path").resolve(__dirname,"../test-results/db-fixtures.json");if(fs.existsSync(file))fs.unlinkSync(file);}
};
