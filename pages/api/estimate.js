const { estimate } = require("../../lib/engine");
export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try { return res.status(200).json(estimate(req.body)); }
  catch (error) { return res.status(400).json({ error: error.message }); }
}
