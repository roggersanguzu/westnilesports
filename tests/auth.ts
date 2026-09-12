import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import type {BrowserContext} from "@playwright/test";
export function fixtures(){return JSON.parse(readFileSync(resolve("test-results/db-fixtures.json"),"utf8")) as {actors:Record<string,{id:string;token:string}>};}
export function cookie(role="fan"){return `wns_session=${fixtures().actors[role].token}`;}
export async function authenticate(context:BrowserContext,role="fan"){await context.addCookies([{name:"wns_session",value:fixtures().actors[role].token,url:"http://localhost:3120",httpOnly:true,sameSite:"Lax"}]);}
