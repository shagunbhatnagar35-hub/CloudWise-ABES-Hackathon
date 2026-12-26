const { randomUUID } = require("crypto");
const { getPool, ensureTable } = require("../../../lib/db");
export default async function handler(req, res) {
  try {
    await ensureTable();
    if (req.method === "GET") {
      const result = await getPool().query("SELECT id, name, workload, result, created_at FROM scenarios ORDER BY created_at DESC LIMIT 100");
      return res.status(200).json({ scenarios: result.rows });
    }
    if (req.method === "POST") {
      const { name, workload, result } = req.body || {};
      if (!name || !workload || !result) return res.status(400).json({ error: "name, workload and result are required" });
      const id = randomUUID().replace(/-/g, "").slice(0, 12);
      const saved = await getPool().query(
        "INSERT INTO scenarios (id,name,workload,result) VALUES ($1,$2,$3,$4) RETURNING id,name,workload,result,created_at",
        [id, String(name).slice(0,100), JSON.stringify(workload), JSON.stringify(result)]
      );
      return res.status(201).json({ scenario: saved.rows[0] });
    }
    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) { return res.status(500).json({ error: error.message }); }
}
