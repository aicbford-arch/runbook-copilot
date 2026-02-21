import { promises as fs } from "fs";
import path from "path";

export type WaitlistEntryInput = {
  email: string;
  company?: string;
};

export type WaitlistEntry = WaitlistEntryInput & {
  createdAt: string;
};

const dataDir = path.join(process.cwd(), "data");
const waitlistFile = path.join(dataDir, "waitlist-submissions.json");

export async function saveWaitlistEntry(entry: WaitlistEntryInput) {
  const normalizedEmail = entry.email.trim().toLowerCase();
  const normalizedCompany = entry.company?.trim();

  const record: WaitlistEntry = {
    email: normalizedEmail,
    company: normalizedCompany?.length ? normalizedCompany : undefined,
    createdAt: new Date().toISOString(),
  };

  await fs.mkdir(dataDir, { recursive: true });

  let existing: WaitlistEntry[] = [];
  try {
    const content = await fs.readFile(waitlistFile, "utf-8");
    existing = JSON.parse(content) ?? [];
  } catch (error) {
    // File does not exist yet — safe to ignore
  }

  const deduped = existing.filter((item) => item.email !== record.email);
  deduped.push(record);

  await fs.writeFile(waitlistFile, JSON.stringify(deduped, null, 2), "utf-8");

  return record;
}
