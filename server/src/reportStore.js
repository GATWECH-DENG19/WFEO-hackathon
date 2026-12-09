import crypto from "node:crypto";

// Shape sent to the frontend. `demo` is only present on seed data.
function toReport(row) {
  return {
    id: row.id,
    type: row.type,
    location: row.location,
    description: row.description,
    severity: row.severity,
    confirmations: row.confirmations,
    createdAt: row.created_at,
    ...(row.demo ? { demo: true } : {}),
  };
}

export function createReportStore(db) {
  const selectAll = db.prepare("SELECT * FROM reports ORDER BY created_at DESC, id DESC LIMIT ?");
  const selectOne = db.prepare("SELECT * FROM reports WHERE id = ?");
  const insertReport = db.prepare(`
    INSERT INTO reports (id, type, location, description, severity, confirmations, created_at, demo)
    VALUES (@id, @type, @location, @description, @severity, 0, @createdAt, 0)
  `);
  const insertVote = db.prepare(
    "INSERT OR IGNORE INTO confirmations (report_id, voter, created_at) VALUES (?, ?, ?)"
  );
  const bump = db.prepare("UPDATE reports SET confirmations = confirmations + 1 WHERE id = ?");

  // Check + vote + increment succeed or fail together.
  const confirmTx = db.transaction((id, voter) => {
    if (!selectOne.get(id)) return null;
    if (insertVote.run(id, voter, new Date().toISOString()).changes) bump.run(id);
    return toReport(selectOne.get(id));
  });

  return {
    list: (limit = 500) => selectAll.all(limit).map(toReport),
    create(value) {
      const row = { id: `r-${crypto.randomUUID()}`, createdAt: new Date().toISOString(), ...value };
      insertReport.run(row);
      return toReport(selectOne.get(row.id));
    },
    confirm: (id, voter) => confirmTx(id, voter),
  };
}
