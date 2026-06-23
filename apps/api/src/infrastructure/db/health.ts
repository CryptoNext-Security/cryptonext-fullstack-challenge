import type postgres from "postgres";

export async function pingDatabase(client: postgres.Sql): Promise<boolean> {
  try {
    await client`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
