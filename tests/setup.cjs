/* eslint-disable @typescript-eslint/no-require-imports */
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
module.exports=async()=>{
  if(!/^wns_e2e_[a-z0-9_]+$/.test(process.env.E2E_DB||""))throw Error("A dedicated E2E database is required.");
  process.env.MONGODB_DB=process.env.E2E_DB;
  require("../scripts/load-app.cjs");
  const mongoose=require("mongoose");
  try{
    await require("../src/lib/seedDatabase.ts").seedDatabase();
    const {User}=require("../src/models/User.ts"),{NewsSyncState}=require("../src/models/NewsSyncState.ts"),{SourceData}=require("../src/models/SourceData.ts");
    const {SignJWT}=await import("jose");
    const actors={};
    for(const [label,role] of Object.entries({fan:"FAN",other:"FAN",admin:"ADMIN",superadmin:"SUPER_ADMIN",contributor:"CONTRIBUTOR"})){
      const user=await User.create({name:`Integration ${label}`,email:`${label}@integration.invalid`,passwordHash:"not-a-login-password",role,status:"ACTIVE"});
      const token=await new SignJWT({sub:String(user._id),email:user.email,name:user.name,role}).setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("1h").sign(new TextEncoder().encode(process.env.AUTH_SECRET||process.env.JWT_SECRET));
      actors[label]={id:String(user._id),token};
    }
    for(const scope of ["all","Football","Rugby","Netball","Volleyball","Basketball","Athletics","Hockey","Tennis","Boxing","Motorsport"]){await NewsSyncState.create({scope,checkedAt:new Date(),lockUntil:new Date(0),health:[{source:"Integration archive",sport:scope,status:"available",items:5}]});}
    const leagues=["big-league","uganda-premier-league","west-nile-regional","west-nile-fourth","arua-fifth","maracha-fifth"];
    for(const league of leagues)for(const view of ["fixtures","results","standings"]){await SourceData.create({key:`football:${league}:${view}`,fetchedAt:new Date(),payload:{status:"available",matches:view==="standings"?[]:[{id:`${league}-1`,home:"Integration Home",away:"Integration Away",status:view==="fixtures"?"UPCOMING":"FINAL",date:"8 Sep 2026",score:view==="fixtures"?null:"2-1",league,sourceUrl:"https://example.org/fixture"}],rows:[],competitions:[],competition:{id:league,name:league},source:{name:"Integration source"}}});}
    for(const name of ["SupporterSubmission","SupporterBadge","AnalyticsEvent","NewsletterSubscription","ContactSubmission"]){const exported=require(`../src/models/${name}.ts`);await exported[name].init();}
    fs.mkdirSync(path.resolve(__dirname,"../test-results"),{recursive:true});
    fs.writeFileSync(path.resolve(__dirname,"../test-results/db-fixtures.json"),JSON.stringify({database:process.env.E2E_DB,actors,runId:crypto.randomUUID()}),{mode:0o600});
    console.log("Seeded isolated database for account and admin integration checks.");
  }finally{await mongoose.disconnect();if(global.mongooseCache){global.mongooseCache.conn=null;global.mongooseCache.promise=null;}}
};
