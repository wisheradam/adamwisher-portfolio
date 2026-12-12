export const maxAttachments = 12;

export function parseAttachmentIds(value: unknown): string[] {
  if (value == null) return [];
  const ids: unknown = typeof value === "string" ? JSON.parse(value) : value;
  if (!Array.isArray(ids) || ids.length > maxAttachments ||
      !ids.every(id => typeof id === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) ||
      new Set(ids).size !== ids.length) throw new Error("Invalid attachments");
  return ids;
}
