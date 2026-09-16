import {test,expect} from "@playwright/test";
import {authenticate,cookie} from "./auth";
test.beforeEach(async({context})=>{await authenticate(context);});

test("homepage keeps the hero first and does not repeat reports or photographs",async({page})=>{
  const reports=Array.from({length:10},(_,index)=>({id:`report-${index}`,title:`Uganda match report ${index}`,excerpt:"Published local competition coverage.",source:"Uganda desk",sport:"Football",url:`/newswire/report-${index}`,publishedAt:`2026-09-${String(16-index).padStart(2,"0")}`}));
  await page.route("**/api/articles*",route=>route.fulfill({json:{articles:[]}}));
  await page.route("**/api/local-news*",route=>route.fulfill({json:{items:[...reports,{...reports[0],id:"duplicate"}],health:[]}}));
  await page.goto("/");
  await expect(page.locator(".lead-story h3")).toHaveText(reports[0].title);
  await expect(page.locator("main > section").first()).toHaveClass(/hero/);
  const headlines=await page.locator("#latest h3,.external-desk h3").allTextContents();
  expect(headlines).toHaveLength(10);expect(new Set(headlines).size).toBe(10);
  const images=await page.locator("main img").evaluateAll(nodes=>nodes.map(node=>{const src=new URL((node as HTMLImageElement).src);return src.searchParams.get("url")||src.pathname;}));
  expect(new Set(images).size).toBe(images.length);
  expect(images.every(src=>!/-report\.jpg|community-sport|editorial\.png/.test(src))).toBe(true);
  await expect.poll(()=>page.locator(".hero > img").evaluate(node=>(node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.screenshot({path:"test-results/reorganised-desktop.png"});
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const hero=await page.locator(".hero").boundingBox(),latest=await page.locator("#latest").boundingBox();
  expect(hero!.y+hero!.height).toBeLessThan(latest!.y);
  await page.screenshot({path:"test-results/reorganised-mobile.png"});
});

test("sport desks use credited local photos and compact navigation fits mobile",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  for(const sport of ["football","volleyball","basketball","netball","rugby","athletics","boxing","tennis"]){
    await page.goto(`/sports/${sport}`);
    await expect(page.locator(".context-page > header img")).toHaveAttribute("src",/^\/images\/uganda\//);
    await expect(page.locator(".context-page > .editorial-photo-credit")).toContainText("Archive photo:");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.goto("/image-credits");
  await expect(page.locator(".photo-credit-list article")).toHaveCount(11);
  await expect(page.getByRole("navigation",{name:"Main navigation"})).toBeVisible();
});

test("publisher photos reach reporting cards and unavailable images degrade gracefully",async({page})=>{
  const reports=Array.from({length:6},(_,index)=>({id:`photo-${index}`,title:`Publisher report ${index}`,excerpt:"Local reporting",source:"Publisher desk",sport:"Volleyball",url:`/newswire/photo-${index}`,publishedAt:`2026-09-${16-index}`,image:`https://publisher.example/${index}.jpg`}));
  await page.route("https://publisher.example/**",route=>route.request().url().endsWith("1.jpg")?route.fulfill({status:404}):route.fulfill({path:"public/images/uganda/makerere-volleyball.webp",contentType:"image/webp"}));
  await page.route("**/api/articles*",route=>route.fulfill({json:{articles:[]}}));
  await page.route("**/api/local-news*",route=>route.fulfill({json:{items:reports,health:[]}}));
  await page.goto("/");
  await expect(page.locator(".lead-image img")).toHaveAttribute("src",reports[0].image);
  await expect.poll(()=>page.locator(".lead-image img").evaluate(node=>(node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator(".lead-story")).toContainText("Via Publisher desk");
  await expect(page.locator(".brief").first().locator(".report-image-unavailable")).toBeVisible();
  await expect(page.locator(".external-desk .wire-photo img")).toHaveCount(2);
  await page.setViewportSize({width:320,height:800});
  await page.locator("#latest").scrollIntoViewIfNeeded();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:"test-results/reporting-photos-mobile.png"});
});

test("photo sport cards fit small phones through desktop and respect reduced motion",async({page})=>{
  await page.goto("/");
  const cards=page.locator(".sports-hub .sport-tile");
  await expect(cards).toHaveCount(10);
  await expect(cards.locator("img")).toHaveCount(8);
  for(const width of [320,390,768,1024,1440]){
    await page.setViewportSize({width,height:900});
    await cards.first().scrollIntoViewIfNeeded();
    if(width<480){
      const photo=await cards.first().locator(".sport-photo").boundingBox();
      const copy=await cards.first().locator(".sport-copy").boundingBox();
      expect(photo!.y+photo!.height).toBeLessThanOrEqual(copy!.y+1);
    }
    expect(await cards.evaluateAll(nodes=>nodes.every(node=>{
      const card=node.getBoundingClientRect();
      return [...node.querySelectorAll("h3,p,footer")].every(child=>{
        const box=child.getBoundingClientRect();
        return child.scrollWidth<=child.clientWidth+1 && box.left>=card.left && box.right<=card.right+1;
      });
    })),`Text fits at ${width}px`).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.setViewportSize({width:390,height:844});
  await cards.first().scrollIntoViewIfNeeded();
  await expect.poll(()=>cards.first().locator("img").evaluate(node=>(node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.screenshot({path:"test-results/photo-cards-mobile.png"});
  await cards.first().focus();
  expect(await cards.first().evaluate(node=>getComputedStyle(node).outlineStyle)).toBe("solid");
  expect(await cards.first().evaluate(node=>getComputedStyle(node).transitionDuration)).toBe("0s");
  await page.emulateMedia({reducedMotion:"no-preference"});
  expect(await page.locator("#sports").evaluate(node=>getComputedStyle(node).animationName)).toBe("editorial-arrive");
});

test("deployment health and branded browser assets are available",async({request})=>{
  const health=await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect((await health.json()).database).toBe("connected");
  for(const path of ["/favicon.ico","/favicon-32.png","/apple-icon.png","/icon-192.png","/icon-512.png","/images/official-logo-source.png"]){
    const asset=await request.get(path);expect(asset.status(),path).toBe(200);expect(asset.headers()["content-type"]).toMatch(/^image\//);
  }
  const manifest=await request.get("/manifest.webmanifest");
  expect((await manifest.json()).icons).toHaveLength(2);
});

test("homepage puts the hero first and orders reports newest first",async({page})=>{
  await page.route("**/api/articles*",route=>route.fulfill({json:{articles:[{slug:"older",title:"Older newsroom story",summary:"Earlier coverage",category:"Football",publishedAt:"2026-09-01"}]}}));
  await page.route("**/api/local-news*",route=>route.fulfill({json:{health:[],items:[{id:"newest",title:"Newest published report",excerpt:"Latest coverage",source:"West Nile Sports",sport:"Football",url:"/newswire/newest",publishedAt:"2026-09-12"}]}}));
  await page.goto("/");
  await expect(page.locator(".lead-story h3")).toHaveText("Newest published report");
  expect(await page.locator(".hero").evaluate(node=>node.compareDocumentPosition(document.querySelector("#latest")!)&Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
  await expect(page.locator(".official-logo").first()).toHaveAttribute("src",/official-logo-source/);
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
  await page.screenshot({path:"test-results/homepage-mobile.png",fullPage:true});
});

test("supporter destinations have distinct tools and following persists",async({page})=>{
  await page.goto("/fan-zone");
  await expect(page.locator(".fan-destination-grid>a")).toHaveCount(6);
  const routes=["following","hot-takes","predictions","referee-ratings","voice","badges"];
  const titles=new Set<string>();
  for(const route of routes){await page.goto(`/fan-zone/${route}`);await expect(page.locator("h1")).toBeVisible();titles.add(await page.locator("h1").innerText());}
  expect(titles.size).toBe(6);
  await page.goto("/fan-zone/following");
  const club=page.getByRole("button",{name:/Onduparaka FC/});if(await club.getAttribute("aria-pressed")!=="true")await club.click();await expect(club).toHaveAttribute("aria-pressed","true");
  await page.reload();await expect(page.getByRole("button",{name:/Onduparaka FC/})).toHaveAttribute("aria-pressed","true");
  await page.goto("/fan-zone/badges");await expect(page.locator(".earned-badges article").filter({has:page.getByRole("heading",{name:"Club follower",exact:true})}).getByText("Reached on your account",{exact:true})).toBeVisible();
});

test("news categories filter records and keep reading inside the site",async({page})=>{
  await page.route("**/api/local-news*",route=>route.fulfill({json:{health:[{status:"available"}],items:[
    {id:"one",title:"Analysis: midfield decisions",sport:"Football",source:"Test desk",url:"https://example.org/one",publishedAt:"2026-09-01"},
    {id:"two",title:"Club signs a new player",sport:"Football",source:"Test desk",url:"https://example.org/two",publishedAt:"2026-09-02"},
    {id:"three",title:"Opinion: investing in youth",sport:"Football",source:"Test desk",url:"https://example.org/three",publishedAt:"2026-09-03"},
  ]}}));
  await page.route("**/api/articles*",route=>route.fulfill({json:{articles:[]}}));
  for(const [type,title] of [["analysis","Analysis: midfield decisions"],["transfers","Club signs a new player"],["opinion","Opinion: investing in youth"]]){
    await page.goto(`/latest?type=${type}`);const cards=page.locator(".news-report-grid>a");await expect(cards).toHaveCount(1);await expect(cards.first()).toContainText(title);await expect(cards.first()).toHaveAttribute("href",/^\/newswire\//);
  }
});

test("league directory, scores and venue links open different destinations",async({page})=>{
  await page.goto("/competitions");await expect(page.locator(".league-directory>a")).toHaveCount(5);
  const titles=new Set<string>();for(const route of ["/competitions?league=big-league","/competitions?league=west-nile-regional","/scores?view=fixtures","/scores?view=results","/scores?view=live"]){await page.goto(route);titles.add(await page.locator("h1").innerText());}expect(titles.size).toBe(5);
  await page.goto("/venues");await expect(page.locator(".venue-feature img")).toBeVisible();
  for(const slug of ["namboole","matchday-checklist","away-day-planner"]){await page.goto(`/venues/${slug}`);await expect(page.locator(".guide-steps article")).toHaveCount(4);}
});

test("homepage restores supporter section and reveals match cards in batches",async({page})=>{
  await page.route("**/api/live",route=>route.fulfill({contentType:"text/event-stream",body:"event: matches\ndata: []\n\n"}));
  await page.route("**/api/local-football*",route=>route.fulfill({json:{matches:Array.from({length:20},(_,i)=>({id:String(i),league:"Uganda Premier League",home:`Home ${i}`,away:`Away ${i}`,status:"UPCOMING",date:"8 Sep 2026",sourceUrl:"https://example.org"})),rows:[]}}));
  await page.goto("/");await expect(page.locator(".match-grid>.score-card")).toHaveCount(16);await page.getByRole("button",{name:"Show more",exact:true}).click();await expect(page.locator(".match-grid>.score-card")).toHaveCount(20);
  expect(await page.locator("#latest").evaluate(node=>node.compareDocumentPosition(document.querySelector("#features")!)&Node.DOCUMENT_POSITION_FOLLOWING)).toBeTruthy();
  await page.locator("#features").screenshot({path:"test-results/supporter-desktop.png"});
});

test("mobile supporter tool fits the viewport",async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto("/fan-zone/predictions");await expect(page.getByLabel("Home goals")).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
  await page.screenshot({path:"test-results/predictions-mobile.png",fullPage:true});
});

test("voice recorder produces a database recording visible only to its owner and admins",async({page,request})=>{
  await page.goto("/fan-zone/voice");
  await page.getByRole("button",{name:"Record reaction",exact:true}).click();
  await expect(page.locator(".real-recorder h2")).toHaveText(/00:0[1-9]/);
  await page.getByRole("button",{name:"Stop recording",exact:true}).click();
  await expect(page.locator("audio")).toHaveAttribute("src",/^blob:/);
  await expect(page.getByRole("link",{name:"Download my reaction"})).toHaveAttribute("download",/^west-nile-reaction\./);
  await expect(page.getByRole("status")).toContainText("has not been uploaded");
  const upload=page.waitForResponse(response=>response.url().endsWith("/api/supporter/audio")&&response.request().method()==="POST");
  await page.getByRole("button",{name:"Submit recording",exact:true}).click();
  expect((await upload).status()).toBe(201);
  await expect(page.getByRole("status")).toContainText("saved in the database");
  const state=await request.get("/api/supporter",{headers:{cookie:cookie()}});const recording=(await state.json()).history.find((item:{kind:string})=>item.kind==="VOICE");expect(recording.audioUrl).toBeTruthy();
  expect((await request.get(recording.audioUrl,{headers:{cookie:cookie("other")}})).status()).toBe(404);
  expect((await request.get(recording.audioUrl,{headers:{cookie:cookie("admin")}})).status()).toBe(200);
});
