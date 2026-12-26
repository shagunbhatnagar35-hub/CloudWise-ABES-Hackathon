const { getPool, ensureTable } = require("../../../lib/db");
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  try {
    await ensureTable();
    const result = await getPool().query("SELECT id,name,workload,result,created_at FROM scenarios WHERE id=$1", [req.query.id]);
    if (!result.rowCount) return res.status(404).json({ error: "Scenario not found" });
    return res.status(200).json({ scenario: result.rows[0] });
  } catch (error) { return res.status(500).json({ error: error.message }); }
}
