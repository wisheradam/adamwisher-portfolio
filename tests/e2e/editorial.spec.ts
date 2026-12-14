import {randomUUID} from "node:crypto";
import {test,expect,type Page} from "@playwright/test";

async function login(page:Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(process.env.ADMIN_TEST_EMAIL??"admin@example.test");
  await page.getByLabel("Password").fill(process.env.ADMIN_TEST_PASSWORD!);
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await expect(page).toHaveURL(/\/admin$/);
  return {Origin:new URL(page.url()).origin};
}

test("case study edits preserve the original route and require explicit publication",async({page,request})=>{
  const headers=await login(page);
  page.setDefaultTimeout(8000);
  const route="/work/check2go";
  const endpoint="/api/admin/modules/case-studies/check2go";
  const title="Check2Go synthetic editorial update";
  const original=await (await page.request.get(endpoint)).json();
  try {
    await page.goto("/admin/case-studies");
    const row=page.getByRole("row").filter({hasText:"Check2Go"});
    await row.getByRole("button",{name:"Edit",exact:true}).click();
    const form=page.locator("form.admin-editor");
    await form.getByLabel("Title",{exact:true}).fill(title);
    await form.getByLabel("Visibility").selectOption("PUBLIC");
    await form.getByText("Detailed copy",{exact:true}).click();
    await form.getByRole("textbox",{name:"Investor readiness",exact:true}).fill("Reviewed investor readiness detail");
    await form.getByRole("button",{name:"Save draft",exact:true}).click();
    await expect(form).toHaveCount(0);
    expect(await (await request.get(route)).text()).not.toContain(title);
    await row.getByRole("link",{name:"Preview",exact:true}).click();
    await expect(page.getByRole("heading",{name:title})).toBeVisible();
    await page.goBack();
    await row.getByRole("button",{name:"Publish",exact:true}).click();
    await expect(row).toContainText("Published");
    const published=await (await request.get(route)).text();
    expect(published).toContain(title);
    expect(published).toContain("Reviewed investor readiness detail");
    await row.getByRole("button",{name:"Unpublish",exact:true}).click();
    await expect(row).toContainText("Unpublished");
    expect(await (await request.get(route)).text()).not.toContain(title);
  } finally {
    await page.request.patch(endpoint,{headers,data:{status:"ARCHIVED"}});
    await page.request.patch(endpoint,{headers,data:{title:original.title,summary:original.summary,body:original.body,details:original.details,visibility:original.visibility,status:"DRAFT"}});
  }
});

test("Ask Adam admits only published and cleared knowledge, and Settings revoke sessions",async({page,request})=>{
  const headers=await login(page);
  page.setDefaultTimeout(8000);
  const title=`Synthetic knowledge ${randomUUID()}`;
  await page.goto("/admin/knowledge");
  await expect(page.getByRole("heading",{name:"Knowledge Editor"})).toBeVisible();
  const base="/api/admin/modules/knowledge";
  const made=await page.request.post(base,{headers,data:{title,summary:"Synthetic public evidence fixture",category:"project",visibility:"PUBLIC",status:"DRAFT"}});
  expect(made.status()).toBe(201);
  const endpoint=`${base}/${(await made.json()).id}`;
  const retrieve=async()=>((await (await request.post("/api/ask-adam",{data:{question:title}})).json()).sources as {title:string}[]).some(row=>row.title===title);
  const patch=(data:object)=>page.request.patch(endpoint,{headers,data});
  try {
    expect(await retrieve()).toBe(false);
    expect((await patch({status:"PUBLISHED"})).status()).toBe(400);
    expect((await patch({status:"PUBLISHED",approved_for_public:true,evidence_label:"Synthetic fixture",evidence_url:"https://example.org/private/fixture"})).status()).toBe(400);
    expect((await patch({status:"PUBLISHED",approved_for_public:true,evidence_label:"Synthetic fixture",evidence_url:"https://example.org/public-evidence"})).status()).toBe(200);
    expect(await retrieve()).toBe(true);
    expect((await patch({status:"DRAFT",summary:"A newer working copy"})).status()).toBe(200);
    expect(await retrieve()).toBe(true);
    expect((await patch({status:"ARCHIVED"})).status()).toBe(200);
    expect(await retrieve()).toBe(false);
  } finally {await page.request.delete(endpoint,{headers});}
  await page.goto("/admin/settings");
  page.once("dialog",dialog=>dialog.accept());
  await page.getByRole("button",{name:"Sign out all sessions"}).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await page.request.get(base)).status()).toBe(401);
});


test("reconciled public knowledge retains its source ID and evidence",async({page,request})=>{
  const headers=await login(page);
  const id="project-check2go",endpoint=`/api/admin/modules/knowledge/${id}`;
  const response=await page.request.get(endpoint);
  expect(response.status()).toBe(200);
  const original=await response.json();
  const provenance=JSON.parse(original.source_payload);
  expect(provenance.id).toBe(id);
  expect(provenance.category).toBe("project");
  expect(provenance.evidence.some((item:{verified:boolean})=>item.verified)).toBe(true);
  const title="Check2Go reconciled verified editorial update";
  try{
    expect((await page.request.patch(endpoint,{headers,data:{title,approved_for_public:true,visibility:"PUBLIC",status:"PUBLISHED"}})).status()).toBe(200);
    const result=await request.post("/api/ask-adam",{data:{question:title}});
    const {sources}=await result.json();
    expect(sources.filter((item:{id:string})=>item.id===id)).toEqual([{id,title,category:"project"}]);
  }finally{
    await page.request.patch(endpoint,{headers,data:{status:"ARCHIVED"}});
    await page.request.patch(endpoint,{headers,data:{title:original.title,approved_for_public:original.approved_for_public,visibility:original.visibility,status:"DRAFT"}});
  }
});
