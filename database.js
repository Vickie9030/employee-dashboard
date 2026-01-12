import initSqlJs from 'sql.js';

// Initialize SQLite database
let SQL;
let db;

// IndexedDB helper functions
const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('EmployeeDashboardDB', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('database')) {
        db.createObjectStore('database');
      }
    };
  });
};

const saveToIndexedDB = async (key, data) => {
  const idb = await openDB();
  const transaction = idb.transaction(['database'], 'readwrite');
  const store = transaction.objectStore('database');
  store.put(data, key);
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
};

const loadFromIndexedDB = async (key) => {
  const idb = await openDB();
  const transaction = idb.transaction(['database'], 'readonly');
  const store = transaction.objectStore('database');
  const request = store.get(key);
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const initializeDatabase = async () => {
  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: file => `https://sql.js.org/dist/${file}`
    });
  }

  if (!db) {
    // Try to load existing database from IndexedDB
    const savedDbData = await loadFromIndexedDB('employeeDatabase');
    if (savedDbData) {
      const dbArray = new Uint8Array(savedDbData);
      db = new SQL.Database(dbArray);
    } else {
      db = new SQL.Database();
      // Create employees table
      db.run(`
        CREATE TABLE employees (
          id TEXT PRIMARY KEY,
          profileImage TEXT,
          fullName TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          gender TEXT,
          dob TEXT,
          state TEXT,
          active INTEGER DEFAULT 1
        )
      `);
      await saveDatabase();
    }
  }
  return db;
};

const saveDatabase = async () => {
  if (db) {
    const data = db.export();
    const buffer = Array.from(data);
    await saveToIndexedDB('employeeDatabase', buffer);
  }
};

export const getAllEmployees = async () => {
  console.log('Database getAllEmployees called');
  await initializeDatabase();
  const result = db.exec("SELECT * FROM employees");
  console.log('Database query result:', result);
  if (result.length > 0) {
    const employees = result[0].values.map(row => ({
      id: row[0],
      profileImage: row[1],
      fullName: row[2],
      email: row[3],
      gender: row[4],
      dob: row[5],
      state: row[6],
      active: Boolean(row[7])
    }));
    console.log('Mapped employees:', employees);
    return employees;
  }
  console.log('No employees found');
  return [];
};

export const addEmployee = async (employee) => {
  console.log('Database addEmployee called with:', employee);
  await initializeDatabase();
  const stmt = db.prepare(`
    INSERT INTO employees (id, profileImage, fullName, email, gender, dob, state, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run([
    employee.id,
    employee.profileImage,
    employee.fullName,
    employee.email,
    employee.gender,
    employee.dob,
    employee.state,
    employee.active ? 1 : 0
  ]);
  stmt.free();
  await saveDatabase();
  console.log('Employee added to database successfully');
};

export const updateEmployee = async (employee) => {
  console.log('Database updateEmployee called with:', employee);
  await initializeDatabase();
  try {
    // Check if email is already used by another employee
    const checkStmt = db.prepare("SELECT id FROM employees WHERE email = ? AND id != ?");
    const existing = checkStmt.getAsObject([employee.email, employee.id]);
    checkStmt.free();
    if (existing.id) {
      throw new Error('Email already exists for another employee');
    }

    const stmt = db.prepare(`
      UPDATE employees
      SET profileImage = ?, fullName = ?, email = ?, gender = ?, dob = ?, state = ?, active = ?
      WHERE id = ?
    `);
    stmt.run([
      employee.profileImage,
      employee.fullName,
      employee.email,
      employee.gender,
      employee.dob,
      employee.state,
      employee.active ? 1 : 0,
      employee.id
    ]);
  stmt.free();
  await saveDatabase();
    console.log('Employee updated successfully');
  } catch (error) {
    console.error('Error updating employee:', error);
    throw error;
  }
};

export const deleteEmployee = async (id) => {
  await initializeDatabase();
  const stmt = db.prepare("DELETE FROM employees WHERE id = ?");
  stmt.run([id]);
  stmt.free();
  await saveDatabase();
};

export const getEmployeeById = async (id) => {
  await initializeDatabase();
  const stmt = db.prepare("SELECT * FROM employees WHERE id = ?");
  const result = stmt.getAsObject([id]);
  stmt.free();
  if (result.id) {
    return {
      ...result,
      active: Boolean(result.active)
    };
  }
  return null;
};
