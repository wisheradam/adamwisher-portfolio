import {createHmac,randomUUID} from "node:crypto";
import {test,expect} from "@playwright/test";

function totp(key:string, offset=0) {
  const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits=[...key].map(letter=>alphabet.indexOf(letter).toString(2).padStart(5,"0")).join("");
  const secret=Buffer.from((bits.match(/.{8}/g)??[]).map(byte=>parseInt(byte,2)));
  const step=Buffer.alloc(8);
  step.writeBigInt64BE(BigInt(Math.floor(Date.now()/30_000)+offset));
  const mac=createHmac("sha1",secret).update(step).digest();
  return String((mac.readUInt32BE(mac[19]&15)&0x7fffffff)%1_000_000).padStart(6,"0");
}

test("Admin MFA enrollment, replay protection and safe authenticator recovery",async({page,browser})=>{
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(process.env.ADMIN_TEST_EMAIL??"admin@example.test");
  await page.getByLabel("Password").fill(process.env.ADMIN_TEST_PASSWORD!);
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await expect(page).toHaveURL(/\/admin$/);
  const origin=new URL(page.url()).origin;
  const email=`mfa-${randomUUID()}@example.test`,password=`Synthetic-${randomUUID()}`;
  const made=await page.request.post("/api/admin/users",{headers:{Origin:origin},data:{email,password,role:"EDITOR"}});
  expect(made.status()).toBe(201);
  const {id}=await made.json();
  const context=await browser.newContext(), other=await browser.newContext();
  const editor=await context.newPage();
  const post=(data:object)=>other.request.post(`${origin}/api/admin/login`,{headers:{Origin:origin},data:{email,password,...data}});
  try {
    await editor.goto("/admin/login");
    await editor.getByLabel("Email").fill(email);
    await editor.getByLabel("Password").fill(password);
    await editor.getByLabel("Set up an authenticator").check();
    await editor.getByRole("button",{name:"Sign in",exact:true}).click();
    const key=await editor.locator("form code").textContent();
    expect(key).toHaveLength(32);
    expect((await context.request.get(`${origin}/api/admin/records/projects`)).status()).toBe(401);
    const enrollmentCode=totp(key!,-1);
    await editor.getByLabel("Authenticator code").fill(enrollmentCode);
    await editor.getByRole("button",{name:"Verify authenticator"}).click();
    const savedCodes=editor.locator("li code");
    await expect(savedCodes).toHaveCount(10);
    const recovery=await savedCodes.allTextContents();
    await editor.getByRole("button",{name:"Continue to Admin Console"}).click();
    await expect(editor).toHaveURL(/\/admin$/);
    expect((await post({})).status()).toBe(202);
    expect((await post({code:enrollmentCode})).status()).toBe(401);
    expect((await post({code:totp(key!)})).status()).toBe(200);
    const replacement=await post({recovery:recovery[0]});
    expect(replacement.status()).toBe(202);
    const pending=await replacement.json();
    const recovered=await post({recovery:recovery[0],enrollment:pending.enrollment,code:totp(pending.key)});
    expect(recovered.status()).toBe(200);
    expect((await recovered.json()).recoveryCodes).toHaveLength(10);
    expect((await context.request.get(`${origin}/api/admin/records/projects`)).status()).toBe(401);
    expect((await post({recovery:recovery[0]})).status()).toBe(401);
    await page.goto("/admin/audit-log");
    const audit=page.getByRole("row").filter({hasText:id});
    await expect(audit.getByText("MFA_ENROLLED",{exact:true})).toBeVisible();
    await expect(audit.getByText("MFA_RECOVERED",{exact:true})).toBeVisible();
  } finally {
    await page.request.patch(`/api/admin/users/${id}`,{headers:{Origin:origin},data:{active:false,role:"EDITOR"}});
    await context.close();
    await other.close();
  }
});
