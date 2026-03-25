/**
 * Minimal sqlite3-style callback API on top of @libsql/client for Turso / remote libSQL.
 * Operations are serialized on a single queue (similar to a sqlite3 connection).
 */
class LibsqlSqliteAdapter {
  constructor(client) {
    this.client = client;
    this._tail = Promise.resolve();
  }

  _enqueue(task) {
    const run = this._tail.then(() => task());
    this._tail = run.catch((err) => {
      console.error('LibSQL queue:', err.message);
    });
    return run;
  }

  serialize(callback) {
    callback();
  }

  run(...args) {
    let sql;
    let params = [];
    let callback;

    if (typeof args[args.length - 1] === 'function') {
      callback = args.pop();
    }
    if (args.length === 1) {
      [sql] = args;
    } else {
      [sql, params] = args;
      if (!Array.isArray(params)) {
        params = [params];
      }
    }

    this._enqueue(async () => {
      const ctx = { lastID: 0, changes: 0 };
      try {
        const result = await this.client.execute({ sql, args: params });
        ctx.changes = result.rowsAffected ?? 0;
        const lid = result.lastInsertRowid;
        ctx.lastID =
          lid === undefined || lid === null ? 0 : typeof lid === 'bigint' ? Number(lid) : Number(lid);
        if (callback) {
          callback.call(ctx, null);
        }
      } catch (err) {
        if (callback) {
          callback.call(ctx, err);
        } else {
          console.error('LibSQL run error:', err.message, sql);
        }
      }
    });
  }

  get(...args) {
    let sql;
    let params = [];
    let callback;

    if (typeof args[args.length - 1] === 'function') {
      callback = args.pop();
    }
    if (args.length === 1) {
      [sql] = args;
    } else {
      [sql, params] = args;
      if (!Array.isArray(params)) {
        params = [params];
      }
    }

    this._enqueue(async () => {
      try {
        const result = await this.client.execute({ sql, args: params });
        const row = result.rows[0];
        const plain = row ? rowToPlain(row, result.columns) : undefined;
        if (callback) {
          callback(null, plain);
        }
      } catch (err) {
        if (callback) {
          callback(err, undefined);
        } else {
          console.error('LibSQL get error:', err.message, sql);
        }
      }
    });
  }

  all(...args) {
    let sql;
    let params = [];
    let callback;

    if (typeof args[args.length - 1] === 'function') {
      callback = args.pop();
    }
    if (args.length === 1) {
      [sql] = args;
    } else {
      [sql, params] = args;
      if (!Array.isArray(params)) {
        params = [params];
      }
    }

    this._enqueue(async () => {
      try {
        const result = await this.client.execute({ sql, args: params });
        const rows = result.rows.map((row) => rowToPlain(row, result.columns));
        if (callback) {
          callback(null, rows);
        }
      } catch (err) {
        if (callback) {
          callback(err, undefined);
        } else {
          console.error('LibSQL all error:', err.message, sql);
        }
      }
    });
  }

  close(callback) {
    this._enqueue(async () => {
      try {
        await this.client.close();
        if (callback) {
          callback(null);
        }
      } catch (err) {
        if (callback) {
          callback(err);
        }
      }
    });
  }
}

function rowToPlain(row, columns) {
  const o = {};
  for (let i = 0; i < columns.length; i++) {
    const key = columns[i];
    o[key] = row[key] !== undefined ? row[key] : row[i];
  }
  return o;
}

module.exports = LibsqlSqliteAdapter;
