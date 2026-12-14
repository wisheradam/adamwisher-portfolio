import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";


const password = process.env.ADMIN_TEST_PASSWORD;
if (!password) throw new Error("Set ADMIN_TEST_PASSWORD to the credential configured for the isolated test server");
const slug = () => `qa-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
async function signIn(page:import("@playwright/test").Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(process.env.ADMIN_TEST_EMAIL??"admin@example.test");
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button",{name:"Sign in"}).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("admin session, invalid login, logout and anonymous API protection",async({page,request})=>{
  const anonymous=await request.get("/api/admin/records/projects");expect(anonymous.status()).toBe(401);
  await page.goto("/admin");await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel("Email").fill(process.env.ADMIN_TEST_EMAIL??"admin@example.test");await page.getByLabel("Password").fill("invalid-credential");await page.getByRole("button",{name:"Sign in"}).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("Sign in failed");
  await signIn(page);await expect(page.getByRole("heading",{name:"Overview"})).toBeVisible();
  await page.getByRole("button",{name:"Sign out"}).click();await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin/projects");await expect(page).toHaveURL(/\/admin\/login$/);
});

test("invalid and expired admin sessions cannot access content",async({page})=>{
  await page.context().addCookies([{name:"adam_admin_session",value:"invalid",domain:"127.0.0.1",path:"/"}]);
  await page.goto("/admin/projects");await expect(page).toHaveURL(/\/admin\/login$/);
  const denied=await page.request.get("/api/admin/records/projects");expect(denied.status()).toBe(401);
  await page.context().addCookies([{name:"adam_admin_session",value:"0".repeat(64),domain:"127.0.0.1",path:"/"}]);
  await page.goto("/admin/projects");await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await page.request.get("/api/admin/records/projects")).status()).toBe(401);
  await signIn(page);
  await page.context().clearCookies();
  await page.goto("/admin/preview/nonexistent");await expect(page).toHaveURL(/\/admin\/login$/);
});

test("admin search and pagination remain usable with growing records",async({page})=>{
  await signIn(page);const prefix=slug();const origin=new URL(page.url()).origin;
  for(let n=0;n<26;n++) {
    const response=await page.request.post("/api/admin/records/products",{headers:{Origin:origin},data:{slug:`${prefix}-${n}`,title:`Pagination ${prefix} ${n}`,type:"WEB_APP",status:"CONCEPT"}});
    expect(response.status()).toBe(201);
  }
  await page.goto("/admin/apps");await page.getByLabel("Search").fill(prefix);
  await expect(page.locator("tbody tr")).toHaveCount(25);
  await page.getByRole("button",{name:"Next"}).click();await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByRole("button",{name:"Previous"}).click();await expect(page.locator("tbody tr")).toHaveCount(25);
});

test("project draft, edit, preview, publish, search, unpublish and soft delete",async({page,request})=>{
  const projectSlug=slug();await signIn(page);await page.goto("/admin/projects");
  await page.getByRole("button",{name:"New project"}).click();
  const form=page.locator("form.admin-editor");await form.getByLabel("Title").fill("QA Project");await form.getByLabel("Slug").fill(projectSlug);
  await form.getByLabel("Summary").fill("Initial summary");await form.getByLabel("Full description").fill("Initial body");
  await form.getByLabel("Visibility").selectOption("PUBLIC");await form.getByRole("button",{name:"Save draft"}).click();
  await expect(page.getByRole("cell",{name:/QA Project/})).toBeVisible();
  expect((await request.get(`/work/${projectSlug}`)).status()).toBe(404);
  await page.getByLabel("Search").fill(projectSlug);
  await page.getByRole("button",{name:"Edit"}).click();await expect(form.getByLabel("Full description")).toHaveValue("Initial body");
  await form.getByLabel("Summary").fill("Edited summary");await form.getByRole("button",{name:"Save draft"}).click();
  await page.getByRole("link",{name:"Preview"}).click();await expect(page.getByText("Edited summary")).toBeVisible();
  await page.goBack();await page.getByLabel("Search").fill(projectSlug);
  const row=page.locator("tbody tr").filter({hasText:projectSlug});
  await row.getByRole("button",{name:"Publish",exact:true}).click();
  await expect(row.getByRole("cell",{name:"Published",exact:true})).toBeVisible();
  const publicPage=await request.get(`/work/${projectSlug}`);expect(publicPage.status()).toBe(200);expect(await publicPage.text()).toContain("Edited summary");
  await row.getByRole("button",{name:"Edit"}).click();
  await form.getByLabel("Summary").fill("Unapproved working summary");
  await form.getByRole("button",{name:"Save draft"}).click();
  await expect(row).toContainText("Published with unpublished changes");
  const afterDraft=await (await request.get(`/work/${projectSlug}`)).text();
  expect(afterDraft).toContain("Edited summary");expect(afterDraft).not.toContain("Unapproved working summary");
  await row.getByRole("button",{name:"Publish",exact:true}).click();
  await expect(row.getByRole("cell",{name:"Published",exact:true})).toBeVisible();
  await row.getByRole("button",{name:"Revision history"}).click();
  await expect(row.getByRole("button",{name:"Restore as Draft"})).toHaveCount(2);
  page.once("dialog",dialog=>dialog.accept());
  await row.getByRole("button",{name:"Restore as Draft"}).last().click();
  await expect(row).toContainText("Restored as Draft");
  await row.getByRole("button",{name:"Edit"}).click();
  await expect(form.getByLabel("Summary")).toHaveValue("Edited summary");
  await form.getByRole("button",{name:"Cancel"}).click();
  expect(await (await request.get(`/work/${projectSlug}`)).text()).toContain("Unapproved working summary");
  await row.getByRole("button",{name:"Unpublish",exact:true}).click();
  await expect(row.getByRole("cell",{name:"Unpublished",exact:true})).toBeVisible();
  expect((await request.get(`/work/${projectSlug}`)).status()).toBe(404);
  const rows=await page.request.get("/api/admin/records/projects?q="+projectSlug);const record=(await rows.json()).records[0];
  expect((await page.request.delete(`/api/admin/records/projects/${record.id}`,{headers:{Origin:new URL(page.url()).origin}})).status()).toBe(204);
});

test("admin API validates input, duplicate slugs, CSRF and missing records",async({page,request})=>{
  await signIn(page);const name=slug();const origin=new URL(page.url()).origin;
  const post=(data:unknown,headers:Record<string,string>={Origin:origin})=>page.request.post("/api/admin/records/projects",{data,headers});
  expect((await post({slug:"Bad Slug",title:"Invalid"})).status()).toBe(400);
  expect((await post({slug:name,title:"One",status:"DRAFT"})).status()).toBe(201);
  const duplicate=await post({slug:name,title:"Two",status:"DRAFT"});expect(duplicate.status()).toBe(500);
  expect((await page.request.get("/api/admin/records/projects/nonexistent")).status()).toBe(404);
  expect((await request.get("/admin/preview/nonexistent",{maxRedirects:0})).status()).toBe(307);
  expect((await page.request.post("/api/admin/records/projects",{data:{slug:slug(),title:"CSRF"},headers:{Origin:"https://attacker.example"}})).status()).toBe(403);
});

test("apps and tools creation, editing and search remain private",async({page,request})=>{
  const name=slug();await signIn(page);await page.goto("/admin/apps");await page.getByRole("button",{name:"New app"}).click();
  const form=page.locator("form.admin-editor");await form.getByLabel("Title").fill("QA App");await form.getByLabel("Slug").fill(name);
  await form.getByLabel("Type").selectOption("AI_TOOL");await form.getByRole("button",{name:"Save draft"}).click();
  await expect(form).toHaveCount(0);
  await page.getByRole("textbox",{name:"Search",exact:true}).fill(name);await expect(page.getByRole("cell",{name:/QA App/})).toBeVisible();
  await page.locator("tbody tr").filter({hasText:name}).getByRole("button",{name:"Edit"}).click();await form.getByLabel("Summary").fill("Updated app");await form.getByRole("button",{name:"Save draft"}).click();
  expect((await request.get(`/apps/${name}`)).status()).toBe(404);
});

for(const width of [1440,1280,768,390,320]) {
  test(`admin responsive navigation and form at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:900});await signIn(page);await page.goto("/admin/projects");
    await expect(page.getByRole("navigation",{name:"Admin navigation"})).toBeVisible();
    await page.getByRole("button",{name:"New project"}).click();await expect(page.getByLabel("Slug")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.keyboard.press("Tab");expect(await page.evaluate(()=>getComputedStyle(document.activeElement!).outlineStyle)).not.toBe("none");
    if(width===1440||width===390) {
      const a11y=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
      expect(a11y.violations.map(v=>({id:v.id,target:v.nodes.map(n=>n.target)}))).toEqual([]);
    }
  });
}

test("Super Admin manages roles; Editor and Read Only API restrictions persist",async({page,browser})=>{
  await signIn(page);const origin=new URL(page.url()).origin,tag=slug();
  const provision=async(role:string)=>{const email=`${role.toLowerCase()}-${tag}@example.test`,pass=`Temporary-${tag}-Secret`;const r=await page.request.post("/api/admin/users",{headers:{Origin:origin},data:{email,password:pass,role}});expect(r.status()).toBe(201);return {...await r.json(),pass};};
  const editor=await provision("EDITOR"),reader=await provision("READ_ONLY");
  await page.goto("/admin/users");await expect(page.getByRole("heading",{name:"Users"})).toBeVisible();await expect(page.getByText(editor.email)).toBeVisible();
  const editorContext=await browser.newContext(),editorPage=await editorContext.newPage();await editorPage.goto("/admin/login");await editorPage.getByLabel("Email").fill(editor.email);await editorPage.getByLabel("Password").fill(editor.pass);await editorPage.getByRole("button",{name:"Sign in"}).click();await expect(editorPage).toHaveURL(/\/admin$/);
  await editorPage.goto("/admin/projects");await expect(editorPage.getByRole("button",{name:"New project"})).toBeVisible();
  expect((await editorPage.request.get("/api/admin/users")).status()).toBe(403);
  const draft=await editorPage.request.post("/api/admin/records/projects",{headers:{Origin:origin},data:{slug:`editor-${tag}`,title:"Editor draft",status:"DRAFT",visibility:"PRIVATE"}});expect(draft.status()).toBe(201);const project=await draft.json();
  expect((await editorPage.request.patch(`/api/admin/records/projects/${project.id}`,{headers:{Origin:origin},data:{status:"PUBLISHED"}})).status()).toBe(403);
  const published = await page.request.patch(`/api/admin/records/projects/${project.id}`, {
    headers:{Origin:origin},data:{status:"PUBLISHED"},
  });
  expect(published.status()).toBe(200);
  await editorPage.getByLabel("Search").fill(`editor-${tag}`);
  const publishedRow = editorPage.getByRole("row").filter({hasText:`editor-${tag}`});
  await expect(publishedRow.getByRole("cell",{name:"Published",exact:true})).toBeVisible();
  await expect(publishedRow.getByRole("button",{name:"Edit"})).toBeVisible();
  await expect(publishedRow.getByRole("button",{name:"Delete"})).toHaveCount(0);
  await expect(publishedRow.getByRole("link",{name:"Preview"})).toBeVisible();
  expect((await editorPage.request.delete(`/api/admin/records/projects/${project.id}`,{headers:{Origin:origin}})).status()).toBe(403);
  expect((await editorPage.request.patch(`/api/admin/records/projects/${project.id}`,{headers:{Origin:origin},data:{title:"Editor working revision",status:"DRAFT"}})).status()).toBe(200);
  expect((await editorPage.request.patch(`/api/admin/records/projects/${project.id}`,{headers:{Origin:origin},data:{status:"ARCHIVED"}})).status()).toBe(403);
  const readerContext=await browser.newContext(),readerPage=await readerContext.newPage();await readerPage.goto("/admin/login");await readerPage.getByLabel("Email").fill(reader.email);await readerPage.getByLabel("Password").fill(reader.pass);await readerPage.getByRole("button",{name:"Sign in"}).click();await expect(readerPage).toHaveURL(/\/admin$/);
  await readerPage.goto("/admin/projects");await expect(readerPage.getByRole("button",{name:"New project"})).toHaveCount(0);
  expect((await readerPage.request.post("/api/admin/records/projects",{headers:{Origin:origin},data:{slug:`reader-${tag}`,title:"Denied"}})).status()).toBe(403);
  expect((await readerPage.goto(`/admin/preview/${project.id}`))?.status()).toBe(404);
  await page.request.patch(`/api/admin/users/${editor.id}`,{headers:{Origin:origin},data:{role:"READ_ONLY",active:true}});
  expect((await editorPage.request.get("/api/admin/records/projects")).status()).toBe(401);
  expect((await page.request.delete(`/api/admin/records/projects/${project.id}`,{headers:{Origin:origin}})).status()).toBe(204);
  await editorContext.close();await readerContext.close();
});

test("Apps Draft, Preview, Publish and Unpublish are server enforced",async({page,request})=>{
  await signIn(page);const appSlug=slug();await page.goto("/admin/apps");await page.getByRole("button",{name:"New app"}).click();const form=page.locator("form.admin-editor");
  await form.getByLabel("Title").fill("Stage Five App");await form.getByLabel("Slug").fill(appSlug);await form.getByLabel("Type").selectOption("WEB_APP");await form.getByLabel("Visibility").selectOption("PUBLIC");await form.getByRole("button",{name:"Save draft"}).click();
  expect((await request.get(`/apps/${appSlug}`)).status()).toBe(404);
  await page.getByLabel("Search").fill(appSlug);const row=page.locator("tbody tr").filter({hasText:appSlug});await expect(row).toHaveCount(1);await row.getByRole("link",{name:"Preview"}).click();await expect(page.getByRole("heading",{name:"Stage Five App"})).toBeVisible();
  await page.goBack();await page.getByLabel("Search").fill(appSlug);const matchingRow=page.locator("tbody tr").filter({hasText:appSlug});await expect(matchingRow).toHaveCount(1);await matchingRow.getByRole("button",{name:"Edit"}).click();
  await form.getByRole("button",{name:"Cancel",exact:true}).click();await matchingRow.getByRole("button",{name:"Publish",exact:true}).click();await expect(matchingRow).toContainText("Published");
  expect((await request.get(`/apps/${appSlug}`)).status()).toBe(200);
  await page.getByRole("button",{name:"Unpublish",exact:true}).click();await expect(page.getByRole("cell",{name:"Unpublished",exact:true})).toBeVisible();
  expect((await request.get(`/apps/${appSlug}`)).status()).toBe(404);
});

test("login limits repeated failures without revealing account existence",async({request})=>{
  const email=`unknown-${slug()}@example.test`,base="http://127.0.0.1:3100";
  for(let n=0;n<5;n++)expect((await request.post("/api/admin/login",{headers:{Origin:base},data:{email,password:"incorrect"}})).status()).toBe(401);
  expect((await request.post("/api/admin/login",{headers:{Origin:base},data:{email,password:"incorrect"}})).status()).toBe(429);
});

test("structured Experience and Education records remain draft until explicit publication",async({page})=>{
  await signIn(page);const tag=slug();await page.goto("/admin/experience");
  await page.getByRole("button",{name:"New record"}).click();const form=page.locator("form.admin-editor");
  await form.getByLabel("Company",{exact:true}).fill(`Company ${tag}`);await form.getByLabel("Title",{exact:true}).fill(`Role ${tag}`);
  await form.getByRole("button",{name:"Save draft",exact:true}).click();await expect(page.getByRole("status")).toContainText("Saved successfully");
  await page.getByLabel("Search Experience").fill(tag);await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByRole("button",{name:"Edit"}).click();await expect(form.getByLabel("Company",{exact:true})).toHaveValue(`Company ${tag}`);
  await form.getByLabel("Status").selectOption("REVIEW");await form.getByRole("button",{name:"Save draft",exact:true}).click();
  await expect(page.getByRole("cell",{name:"Unpublished",exact:true})).toBeVisible();
  const savedReview=await page.request.get("/api/admin/modules/experience?q="+tag);expect((await savedReview.json()).records[0].status).toBe("REVIEW");
  await page.goto("/admin/education");await page.getByRole("button",{name:"New record"}).click();
  await page.getByLabel("Institution",{exact:true}).fill(`School ${tag}`);await page.getByLabel("Program",{exact:true}).fill(`Program ${tag}`);
  await page.locator("form.admin-editor").getByRole("button",{name:"Save draft",exact:true}).click();await expect(page.getByRole("status")).toContainText("Saved successfully");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
});

test("media rejects unsupported files and keeps preview behind login",async({page,request})=>{
  await signIn(page);await page.goto("/admin/media");await expect(page.getByRole("heading",{name:"Media Library"})).toBeVisible();
  await page.getByLabel(/Upload PNG/).setInputFiles({name:"unsafe.svg",mimeType:"image/svg+xml",buffer:Buffer.from("<svg/>")});
  await expect(page.getByText("Unsupported file type",{exact:true})).toBeVisible();
  expect((await request.get("/api/admin/media")).status()).toBe(401);
});

test("capture review screenshots of the Admin console",async({page},testInfo)=>{
  await page.setViewportSize({width:1440,height:900});await signIn(page);await page.goto("/admin/experience");
  await expect(page.getByRole("heading",{name:"Experience"})).toBeVisible();
  await expect(page.locator(".site-footer")).toBeHidden();
  await page.screenshot({path:testInfo.outputPath("admin-experience-desktop.png"),fullPage:true});
  await page.evaluate(()=>localStorage.setItem("adam-theme","dark"));await page.reload();
  expect(await page.locator(".admin-card").first().evaluate(el=>getComputedStyle(el).backgroundColor)).toBe("rgb(36, 50, 68)");
  await page.screenshot({path:testInfo.outputPath("admin-experience-dark.png"),fullPage:true});
  await page.evaluate(()=>localStorage.setItem("adam-theme","light"));await page.reload();
  await page.setViewportSize({width:390,height:844});await page.goto("/admin/media");
  await expect(page.getByRole("heading",{name:"Media Library"})).toBeVisible();
  await expect(page.locator(".site-footer")).toBeHidden();
  await page.screenshot({path:testInfo.outputPath("admin-media-mobile.png"),fullPage:true});
});

test("public feature flags change Apps and Ask Adam behavior after explicit cutover",async({page,request})=>{
  await signIn(page);const origin=new URL(page.url()).origin;
  const make=async(flag_key:string)=>{const response=await page.request.post('/api/admin/modules/feature-flags',{headers:{Origin:origin},data:{flag_key,description:flag_key,enabled:false}});expect(response.status()).toBe(201);return (await response.json()).id as string;};
  const apps=await make('show_apps');
  try{expect((await request.get('/apps')).status()).toBe(404);
    const enabled=await page.request.patch(`/api/admin/modules/feature-flags/${apps}`,{headers:{Origin:origin},data:{enabled:true}});expect(enabled.status()).toBe(200);
    expect((await request.get('/apps')).status()).toBe(200);
    const ask=await make('enable_ask_adam');
    try{expect((await request.post('/api/ask-adam',{data:{question:'Hello'}})).status()).toBe(503);}
    finally{expect((await page.request.delete(`/api/admin/modules/feature-flags/${ask}`,{headers:{Origin:origin}})).status()).toBe(204);}
  }finally{expect((await page.request.delete(`/api/admin/modules/feature-flags/${apps}`,{headers:{Origin:origin}})).status()).toBe(204);}
});

test("managed SEO metadata and HTTP redirects run only in review cutover",async({page,request})=>{
  await signIn(page);const origin=new URL(page.url()).origin,source=`/old-${slug()}`;
  const seo=await page.request.post('/api/admin/modules/seo',{headers:{Origin:origin},data:{path:'/about',seo_title:'Review SEO Title',og_title:'Review OG Title',canonical_url:'https://adamwisher.com/about',indexable:false,followable:false}});expect(seo.status()).toBe(201);const seoId=(await seo.json()).id;
  const redirect=await page.request.post('/api/admin/modules/redirects',{headers:{Origin:origin},data:{source_path:source,destination_path:'/about',status_code:'301',enabled:true}});expect(redirect.status()).toBe(201);const redirectId=(await redirect.json()).id;
  try{const html=await (await request.get('/about')).text();expect(html).toContain('Review SEO Title');expect(html).toContain('Review OG Title');expect(html).toContain('noindex');const response=await request.get(source,{maxRedirects:0});expect(response.status()).toBe(301);expect(new URL(response.headers()['location']).pathname).toBe('/about');expect((await request.get('/admin/login',{maxRedirects:0})).status()).toBe(200);}
  finally{await page.request.delete(`/api/admin/modules/redirects/${redirectId}`,{headers:{Origin:origin}});await page.request.delete(`/api/admin/modules/seo/${seoId}`,{headers:{Origin:origin}});}
});

test("Content links to managed modules and owners can delete Projects and Apps from their lists", async ({page}) => {
  await signIn(page);
  await page.goto("/admin/content");
  for (const [label, route] of [["Projects","projects"],["Apps & Tools","apps"],["Experience","experience"],["Education","education"],["Certifications","certifications"],["Releases","releases"],["Timeline","timeline"]]) {
    await expect(page.getByRole("main").getByRole("list").getByRole("link", {name:label})).toHaveAttribute("href", `/admin/${route}`);
  }

  await page.goto("/admin/ask-adam");
  await expect(page.getByRole("heading",{name:"Ask Adam knowledge"})).toBeVisible();
  await expect(page.getByRole("link",{name:"Experience records"})).toHaveAttribute("href","/admin/experience");
  await expect(page.getByRole("link",{name:"Education records"})).toHaveAttribute("href","/admin/education");
  await expect(page.getByRole("link",{name:"Certification and course records"})).toHaveAttribute("href","/admin/certifications");

  const origin = new URL(page.url()).origin;
  for (const [kind, section] of [["projects","projects"],["products","apps"]]) {
    const recordSlug = slug();
    const created = await page.request.post(`/api/admin/records/${kind}`, {
      headers:{Origin:origin},
      data:{slug:recordSlug,title:recordSlug,status:"DRAFT",...(kind==="products"?{type:"WEB_APP"}:{})},
    });
    expect(created.status()).toBe(201);
    const record = await created.json();
    await page.goto(`/admin/${section}`);
    await page.getByLabel("Search").fill(recordSlug);
    const row = page.getByRole("row").filter({hasText:recordSlug});
    await expect(row).toHaveCount(1);
    page.once("dialog", dialog => dialog.accept());
    await row.getByRole("button",{name:"Delete"}).click();
    await expect(row).toHaveCount(0);
    expect((await page.request.get(`/api/admin/records/${kind}/${record.id}`)).status()).toBe(404);
  }
});
