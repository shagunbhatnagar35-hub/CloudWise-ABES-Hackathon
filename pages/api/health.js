export default function handler(req, res) {
  res.status(200).json({
    status: "ok",
    roll_no: process.env.ROLL_NO || "ADD_YOUR_ROLL_NUMBER",
    problem: 2,
    commit: process.env.VERCEL_GIT_COMMIT_SHA || process.env.GIT_COMMIT || "LOCAL"
  });
}
