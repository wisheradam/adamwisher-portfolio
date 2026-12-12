import {test, expect} from "@playwright/test";
import {randomUUID} from "node:crypto";

const documentBytes = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n");

for (const kind of ["projects", "products"] as const) test(`${kind} attachments are ordered and public only through publication`, async ({page, request}) => {
  page.setDefaultTimeout(8000);
  const isApp = kind === "products";
  const section = isApp ? "apps" : "projects";
  const slug = `attachments-${randomUUID()}`;
  const filenames = [`${slug}-a.pdf`, `${slug}-b.pdf`];
  const route = `/${isApp ? "apps" : "work"}/${slug}`;
  const endpoint = `/api/admin/records/${kind}`;
  const ids: string[] = [];
  let id: string | undefined;
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(process.env.ADMIN_TEST_EMAIL ?? "admin@example.test");
  await page.getByLabel("Password").fill(process.env.ADMIN_TEST_PASSWORD!);
  await page.getByRole("button", {name:"Sign in"}).click();
  await expect(page).toHaveURL(/\/admin$/);
  const headers = {Origin:new URL(page.url()).origin};
  const countPublicLinks = async () => (await (await request.get(route)).text());

  try {
    await page.goto(`/admin/${section}`);
    await page.getByRole("button",{name:isApp ? "New app" : "New project",exact:true}).click();
    const form=page.locator("form.admin-editor");
    await form.getByLabel("Title",{exact:true}).fill(slug);
    await form.getByLabel("Slug",{exact:true}).fill(slug);
    await form.getByRole("combobox",{name:"Visibility",exact:true}).selectOption("PUBLIC");
    for (const name of filenames) {
      const uploaded=page.waitForResponse(r=>r.url().endsWith("/api/admin/media")&&r.request().method()==="POST");
      await form.getByLabel("Upload attachment",{exact:false}).setInputFiles({name,mimeType:"application/pdf",buffer:documentBytes});
      const response=await uploaded;
      expect(response.status()).toBe(201);
      ids.push((await response.json()).id);
      await expect(form.getByRole("link",{name})).toBeVisible();
    }
    await form.getByRole("button",{name:`Move ${filenames[1]} up`}).click();
    const saved=page.waitForResponse(r=>r.url().endsWith(endpoint)&&r.request().method()==="POST");
    await form.getByRole("button",{name:"Save draft",exact:true}).click();
    const created=await saved;expect(created.status()).toBe(201);id=(await created.json()).id;
    expect((await request.get(`/api/media/${ids[0]}`)).status()).toBe(404);
    expect((await page.request.delete(`/api/admin/media/${ids[0]}`,{headers})).status()).toBe(409);
    const recordEndpoint=`${endpoint}/${id}`;
    expect((await page.request.patch(recordEndpoint,{headers,data:{attachment_ids:[ids[0],ids[0]]}})).status()).toBe(400);
    expect((await page.request.patch(recordEndpoint,{headers,data:{status:"PUBLISHED"}})).status()).toBe(200);
    const html=await countPublicLinks();
    expect(html).toContain(filenames[0]);expect(html).toContain(filenames[1]);expect(html.indexOf(filenames[1])).toBeLessThan(html.indexOf(filenames[0]));
    const download=await request.get(`/api/media/${ids[0]}?download=1`);
    expect(download.status()).toBe(200);
    expect(download.headers()["content-disposition"]).toContain("attachment");
    expect(await download.body()).toEqual(documentBytes);
    await page.reload();
    await page.getByLabel("Search",{exact:true}).fill(slug);
    await page.locator("tbody tr").filter({hasText:slug}).getByRole("button",{name:"Edit",exact:true}).click();
    await expect(form.getByRole("link",{name:filenames[0]})).toBeVisible();
    await form.getByRole("button",{name:`Remove ${filenames[0]}`}).click();
    // App working edits use its snapshot. Projects retain the existing owner-only published edit model.
    if(!isApp) await form.getByRole("combobox",{name:"Status",exact:true}).selectOption("DRAFT");
    await form.getByRole("button",{name:"Save draft",exact:true}).click();
    await expect(form).toHaveCount(0);
    expect((await request.get(`/api/media/${ids[0]}`)).status()).toBe(isApp?200:404);
    if(isApp) {
      expect(await countPublicLinks()).toContain(filenames[0]);
      expect((await page.request.delete(`/api/admin/media/${ids[0]}`,{headers})).status()).toBe(409);
    }
    expect((await page.request.patch(recordEndpoint,{headers,data:{status:"PUBLISHED"}})).status()).toBe(200);
    expect(await countPublicLinks()).not.toContain(filenames[0]);
    expect((await request.get(`/api/media/${ids[0]}`)).status()).toBe(404);
    expect((await page.request.patch(recordEndpoint,{headers,data:{status:"ARCHIVED"}})).status()).toBe(200);
    expect((await request.get(`/api/media/${ids[1]}`)).status()).toBe(404);
  } finally {
    if(id) await page.request.delete(`${endpoint}/${id}`,{headers});
    for(const asset of ids) await page.request.delete(`/api/admin/media/${asset}`,{headers});
  }
});
