import db from "@/app/lib/db";
import { NextResponse } from "next/server";

/**
 * POST /api/DesignTeamAPI/assign-roundrobin
 * Distribute all unassigned completed orders equally among active designTeam users.
 */
export async function POST() {
  let conn;
  try {
    // 0) single-run guard (avoid parallel runs)
    conn = await (db.getConnection ? db.getConnection() : db);
    await conn.query(`SELECT GET_LOCK('design_rr_lock', 10)`);

    // 1) start txn
    if (conn.beginTransaction) await conn.beginTransaction();

    // 2) designTeam users (active only)
    const [users] = await conn.query(
      `SELECT id, email
       FROM users
       WHERE type='designTeam' AND (active=1 OR active IS NULL) 
       ORDER BY id ASC`
    );
    if (!users.length) {
      throw new Error("No active designTeam users found");
    }

    // 3) unassigned completed orders (lock rows)
    const [orders] = await conn.query(
      `SELECT id
       FROM orders_shopify
       WHERE order_status='completed'
         AND (captured_by IS NULL OR captured_by='')
       ORDER BY created_at ASC, id ASC
       FOR UPDATE`
    );
    if (!orders.length) {
      // nothing to assign
      if (conn.commit) await conn.commit();
      await conn.query(`SELECT RELEASE_LOCK('design_rr_lock')`);
      return NextResponse.json({ success: true, assigned: 0, distribution: [] });
    }

    // 4) current load per user (completed & already captured but still pending)
    const inQ = users.map(() => "?").join(",");
    const [loadRows] = await conn.query(
      `SELECT captured_by AS email, COUNT(*) AS cnt
       FROM orders_shopify
       WHERE order_status='completed' AND captured_by IN (${inQ})
       GROUP BY captured_by`,
      users.map(u => u.email)
    );
    const load = new Map(users.map(u => [u.email, 0]));
    loadRows.forEach(r => load.set(r.email, Number(r.cnt || 0)));

    // helper: always pick the user with the *least* load (fair distribution)
    const pickNextUser = () => {
      // sort by load ASC then id ASC
      const sorted = [...users].sort((a, b) => {
        const da = load.get(a.email) ?? 0;
        const dbb = load.get(b.email) ?? 0;
        return da - dbb || a.id - b.id;
      });
      return sorted[0];
    };

    // 5) assign one-by-one (keeps diff <= 1)
    const assignments = []; // [ [email, orderId], ... ]
    for (const o of orders) {
      const u = pickNextUser();
      assignments.push([u.email, o.id]);
      load.set(u.email, (load.get(u.email) ?? 0) + 1);
    }

    // 6) persist (atomic)
    // small batches are fine; if orders are huge, batch in chunks of 500
    for (const [email, orderId] of assignments) {
      await conn.query(
        `UPDATE orders_shopify
         SET captured_by=?, captured_at=NOW()
         WHERE id=? AND (captured_by IS NULL OR captured_by='')`,
        [email, orderId]
      );
    }

    if (conn.commit) await conn.commit();
    await conn.query(`SELECT RELEASE_LOCK('design_rr_lock')`);

    // distribution summary
    const summary = users.map(u => ({
      email: u.email,
      assigned_now: assignments.filter(a => a[0] === u.email).length,
      total_after: load.get(u.email) ?? 0,
    }));

    return NextResponse.json({
      success: true,
      assigned: assignments.length,
      distribution: summary,
    });
  } catch (err) {
    try {
      if (conn?.rollback) await conn.rollback();
      if (conn) await conn.query(`SELECT RELEASE_LOCK('design_rr_lock')`);
    } catch {}
    console.error("assign-roundrobin error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  } finally {
    conn?.release?.();
  }
}
