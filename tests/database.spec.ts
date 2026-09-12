import {test,expect} from "@playwright/test";
import {randomUUID} from "node:crypto";
import {cookie,authenticate} from "./auth";

test("readers can register, log out and log back in without granting themselves admin access",async({request})=>{
  const account={name:"Integration Reader",email:`account-${randomUUID()}@integration.invalid`,password:`Test-${randomUUID()}!`,role:"SUPER_ADMIN"};
  const registered=await request.post("/api/auth/register",{data:account});
  expect(registered.status()).toBe(201);
  expect((await registered.json()).user.role).toBe("FAN");
  expect(registered.headers()["set-cookie"]).toContain("HttpOnly");
  expect((await request.post("/api/auth/logout")).status()).toBe(200);
  expect((await request.post("/api/auth/login",{data:{email:account.email,password:"incorrect-password"}})).status()).toBe(401);
  const login=await request.post("/api/auth/login",{data:{email:account.email,password:account.password}});
  expect(login.status()).toBe(200);
  expect((await request.post("/api/auth/register",{data:account})).status()).toBe(409);
});

test("publishing a draft puts it first and editing preserves its publication date",async({request})=>{
  const changes={title:"Newest newsroom publication",excerpt:"An integration report verifying publication order in the public archive.",content:[],sport:"Football",category:"news",format:"REPORT",status:"DRAFT"};
  const draft=await request.post("/api/admin/records",{headers:{cookie:cookie("admin")},data:{action:"create-news",changes}});
  expect(draft.status()).toBe(201);
  const {record}=await draft.json();
  expect(record.publishedAt).toBeFalsy();
  const hidden=await request.get("/api/local-news");
  expect((await hidden.json()).items.some((item:{id:string})=>item.id===record.externalId)).toBe(false);
  const publish=await request.patch("/api/admin/records",{headers:{cookie:cookie("admin")},data:{resource:"news",id:record._id,revision:0,changes:{...changes,status:"PUBLISHED"}}});
  expect(publish.status()).toBe(200);
  const published=(await publish.json()).record;
  const feed=await request.get("/api/local-news");
  expect((await feed.json()).items[0].id).toBe(record.externalId);
  const edit=await request.patch("/api/admin/records",{headers:{cookie:cookie("admin")},data:{resource:"news",id:record._id,revision:1,changes:{...changes,title:"Corrected newest newsroom publication",status:"PUBLISHED"}}});
  expect(edit.status()).toBe(200);
  expect((await edit.json()).record.publishedAt).toBe(published.publishedAt);
});

test("account submissions are persistent, idempotent and owner scoped",async({request})=>{
  expect((await request.get("/api/supporter")).status()).toBe(401);
  const body={requestId:randomUUID(),kind:"PREDICTION",data:{match:"Database integration derby",home:2,away:1}};
  const first=await request.post("/api/supporter",{headers:{cookie:cookie()},data:body});expect(first.status()).toBe(201);const saved=await first.json();
  const repeated=await request.post("/api/supporter",{headers:{cookie:cookie()},data:body});expect((await repeated.json()).id).toBe(saved.id);
  const reload=await request.get("/api/supporter",{headers:{cookie:cookie()}});expect((await reload.json()).book.match).toBe(body.data.match);
  const other=await request.get("/api/supporter",{headers:{cookie:cookie("other")}});expect((await other.json()).book.match).toBe("");
  expect((await request.get("/api/admin/records",{headers:{cookie:cookie()}})).status()).toBe(403);
  expect((await request.post("/api/supporter",{headers:{cookie:cookie()},data:{...body,requestId:randomUUID(),data:{match:"Bad",home:-1,away:0}}})).status()).toBe(400);
});

test("admins and superadmins review submissions with conflict protection",async({request})=>{
  const response=await request.post("/api/supporter",{headers:{cookie:cookie()},data:{requestId:randomUUID(),kind:"HOT_TAKE",data:{stance:"Invest in youth",take:"A consistent coaching programme gives young players a better route into the senior team."}}});const saved=await response.json();expect(response.status()).toBe(201);
  const list=await request.get("/api/admin/records?resource=submissions",{headers:{cookie:cookie("admin")}});const record=(await list.json()).records.find((row:{id:string})=>row.id===saved.id);expect(record.user.email).toContain("integration.invalid");
  const data={resource:"submissions",id:record.id,revision:record.revision,changes:{data:record.data,status:"APPROVED",adminNotes:"Reviewed by integration admin"}};
  expect((await request.patch("/api/admin/records",{headers:{cookie:cookie("admin")},data})).status()).toBe(200);
  expect((await request.patch("/api/admin/records",{headers:{cookie:cookie("superadmin")},data})).status()).toBe(409);
  const state=await request.get("/api/supporter",{headers:{cookie:cookie()}});expect((await state.json()).history.find((row:{id:string})=>row.id===record.id).adminNotes).toContain("Reviewed");
  const metrics=await request.get("/api/admin/analytics",{headers:{cookie:cookie("superadmin")}});expect(metrics.status()).toBe(200);expect((await metrics.json()).activities.some((row:{_id:{kind:string;status:string}})=>row._id.kind==="HOT_TAKE"&&row._id.status==="APPROVED")).toBe(true);
});

test("saved news is editable and editorial categories contain labelled content",async({request})=>{
  const publicNews=await request.get("/api/local-news");expect(publicNews.status()).toBe(200);const items=(await publicNews.json()).items;
  for(const category of ["breaking","analysis","opinion","transfers","grassroots"])expect(items.some((row:{category:string})=>row.category===category)).toBe(true);
  const records=await request.get("/api/admin/records?resource=news",{headers:{cookie:cookie("admin")}});const record=(await records.json()).records.find((row:{externalId:string})=>row.externalId==="guide-transfer-status");
  const changes={title:"Updated transfer verification guide",excerpt:record.excerpt,content:record.content,sport:record.sport,category:"transfers",format:"GUIDE",status:"PUBLISHED"};
  expect((await request.patch("/api/admin/records",{headers:{cookie:cookie("superadmin")},data:{resource:"news",id:record.id,revision:record.revision,changes}})).status()).toBe(200);
  const reloaded=await request.get("/api/local-news");expect((await reloaded.json()).items.find((row:{id:string})=>row.id===record.externalId).title).toBe(changes.title);
});

test("admins edit content definitions and contributors cannot publish them",async({request,page,context})=>{
  const response=await request.get("/api/content?manage=1",{headers:{cookie:cookie("admin")}});const record=(await response.json()).entries.find((row:{kind:string;slug:string})=>row.kind==="FEATURE"&&row.slug==="badges");
  const edit={...record,title:"Your account milestones",revision:record.revision||0};
  expect((await request.post("/api/content",{headers:{cookie:cookie("contributor")},data:edit})).status()).toBe(403);
  expect((await request.post("/api/content",{headers:{cookie:cookie("admin")},data:edit})).status()).toBe(200);
  await authenticate(context);await page.goto("/fan-zone/badges");await expect(page.locator("h1")).toHaveText("Your account milestones");
});

test("contact and newsletter submissions are available for admin review",async({request})=>{
  const email=`reader-${randomUUID()}@integration.invalid`;
  expect((await request.post("/api/newsletter",{data:{email}})).status()).toBe(201);
  expect((await request.post("/api/newsletter",{data:{email}})).status()).toBe(201);
  const newsletter=await request.get("/api/admin/records?resource=newsletter",{headers:{cookie:cookie("admin")}});expect((await newsletter.json()).records.filter((row:{email:string})=>row.email===email)).toHaveLength(1);
  expect((await request.post("/api/contact",{data:{name:"Integration Reader",email,subject:"Integration contact",message:"A test message to check database submission persistence."}})).status()).toBe(201);
  const contacts=await request.get("/api/admin/records?resource=contacts",{headers:{cookie:cookie("superadmin")}});expect((await contacts.json()).records.some((row:{senderEmail:string})=>row.senderEmail===email)).toBe(true);
});

test("newsroom dataset edits are served by the public competition API",async({request})=>{
  const listing=await request.get("/api/admin/records?resource=datasets",{headers:{cookie:cookie("admin")}});const record=(await listing.json()).records.find((row:{key:string})=>row.key==="football:big-league:fixtures");expect(record).toBeTruthy();
  const payload={...record.payload,matches:[{...record.payload.matches[0],home:"Edited database club"}]};
  expect((await request.patch("/api/admin/records",{headers:{cookie:cookie("admin")},data:{resource:"datasets",id:record.id,revision:record.revision,changes:{payload,editorialOverride:true}}})).status()).toBe(200);
  const publicData=await request.get("/api/local-football?league=big-league&view=fixtures");expect((await publicData.json()).matches[0].home).toBe("Edited database club");
});

test("admins can open analytics and the review workspace",async({page,context})=>{
  await authenticate(context,"admin");await page.goto("/admin?view=analytics");await expect(page.getByText("Supporter submissions",{exact:true})).toBeVisible();
  await page.goto("/admin?view=submissions");await expect(page.getByRole("heading",{name:"Submissions and stored news"})).toBeVisible();
  await page.getByRole("button",{name:"news",exact:true}).click();await expect(page.getByRole("button",{name:"Write a newsroom report"})).toBeVisible();
  await page.screenshot({path:"test-results/admin-records.png",fullPage:true});
});
