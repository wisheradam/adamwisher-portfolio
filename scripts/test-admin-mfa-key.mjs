import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const hex = "2a".repeat(32);
const arn = "arn:aws:secretsmanager:eu-north-1:000000000000:secret:synthetic-mfa-abcdef";
const code = ts.transpileModule(readFileSync("lib/admin/mfa-key.ts","utf8"),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
}).outputText;
function load(env,send) {
  const exports={};
  vm.runInNewContext(code,{exports,Buffer,AbortSignal,process:{env},require:id=>{
    if(id==="server-only")return {};
    assert.equal(id,"@aws-sdk/client-secrets-manager");
    return {
      SecretsManagerClient:class {
        constructor(config){
          assert.equal(config.region,"eu-north-1");
          assert.equal(config.maxAttempts,1);
        }
        async send(command,options){
          assert.ok(options.abortSignal instanceof AbortSignal);
          assert.equal(command.input.SecretId,arn);
          assert.equal(command.input.VersionStage,"AWSCURRENT");
          return send();
        }
      },
      GetSecretValueCommand:class { constructor(input){this.input=input;} },
    };
  }});
  return exports.mfaKey;
}
const never=()=>assert.fail("Unexpected Secrets Manager request");
assert.equal((await load({ADMIN_MFA_KEY:hex},never)()).toString("hex"),hex);
assert.equal((await load({ADMIN_MFA_SECRET_ARN:arn},()=>({SecretString:hex}))()).toString("hex"),hex);
await assert.rejects(load({ADMIN_MFA_SECRET_ARN:arn,ADMIN_MFA_KEY:hex},never),/Invalid Admin MFA key configuration/);
await assert.rejects(load({ADMIN_MFA_SECRET_ARN:"unbound",ADMIN_MFA_KEY:hex},never),/Invalid Admin MFA key configuration/);
await assert.rejects(load({ADMIN_MFA_SECRET_ARN:arn},()=>({SecretString:"invalid"})),/Invalid Admin MFA key/);
await assert.rejects(load({ADMIN_MFA_SECRET_ARN:arn},()=>{throw new Error("Synthetic AWS response detail");}),
  error=>error.message==="Admin MFA key unavailable");
console.log("MFA key source: 6 cases passed (mocked Secrets Manager, no live secret access)");
