import "server-only";
import { GetSecretValueCommand, SecretsManagerClient } from "@aws-sdk/client-secrets-manager";

let client: SecretsManagerClient | undefined;

export async function mfaKey(): Promise<Buffer> {
  const arn = process.env.ADMIN_MFA_SECRET_ARN;
  let value = process.env.ADMIN_MFA_KEY;
  if (arn !== undefined) {
    const match = /^arn:aws:secretsmanager:([a-z0-9-]+):\d{12}:secret:[a-zA-Z0-9/_+=.@-]+-[a-zA-Z0-9]{6}$/.exec(arn);
    if (!match || value) throw new Error("Invalid Admin MFA key configuration");
    client ??= new SecretsManagerClient({region:match[1],maxAttempts:1});
    try {
      const secret = await client.send(new GetSecretValueCommand({SecretId:arn,VersionStage:"AWSCURRENT"}),{abortSignal:AbortSignal.timeout(3000)});
      value = secret.SecretString;
    } catch {
      throw new Error("Admin MFA key unavailable");
    }
  }
  if (!value || !/^[a-f0-9]{64}$/i.test(value)) throw new Error("Invalid Admin MFA key");
  return Buffer.from(value,"hex");
}
