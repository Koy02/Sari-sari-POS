
// =========================
// 1. DATABASE CONFIGURATION
// =========================

const DB_NAME = "SariSariDB";
const DB_VERSION = 1;

let db;


// =========================
// 2. INITIALIZE DATABASE
// =========================

function initDB() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(
            DB_NAME,
            DB_VERSION
        );

        request.onupgradeneeded = (event) => {

            const database = event.target.result;

            const stores = [
                "products",
                "sales",
                "stockMovements",
                "expenses",
                "customers",
                "creditRecords"
            ];

            stores.forEach(storeName => {

                if (!database.objectStoreNames.contains(storeName)) {

                    const store = database.createObjectStore(
                        storeName,
                        {
                            keyPath: "id",
                            autoIncrement: true
                        }
                    );

                    if (storeName === "products") {

                        store.createIndex(
                            "name",
                            "name",
                            { unique: false }
                        );

                        store.createIndex(
                            "category",
                            "category",
                            { unique: false }
                        );

                        store.createIndex(
                            "barcode",
                            "barcode",
                            { unique: false }
                        );
                    }
                }
            });
        };

        request.onsuccess = (event) => {

            db = event.target.result;

            console.log("Database connected successfully.");

            resolve(db);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}


// =========================
// 3. ADD RECORD
// =========================

function addRecord(storeName, data) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            storeName,
            "readwrite"
        );

        const store = transaction.objectStore(storeName);
        const request = store.add(data);

        transaction.oncomplete = () => {
            resolve(request.result);
        };

        transaction.onabort = () => {
            reject(transaction.error);
        };
    });
}


// =========================
// 4. GET ALL RECORDS
// =========================

function getAllRecords(storeName) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            storeName,
            "readonly"
        );

        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}


// =========================
// 5. GET SINGLE RECORD
// =========================

function getRecord(storeName, id) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            storeName,
            "readonly"
        );

        const store = transaction.objectStore(storeName);
        const request = store.get(id);

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}


// =========================
// 6. UPDATE RECORD
// =========================

function updateRecord(storeName, data) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            storeName,
            "readwrite"
        );

        const store = transaction.objectStore(storeName);
        const request = store.put(data);

        transaction.oncomplete = () => {
            resolve(request.result);
        };

        transaction.onabort = () => {
            reject(transaction.error);
        };
    });
}


// =========================
// 7. DELETE RECORD
// =========================

function deleteRecord(storeName, id) {

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            storeName,
            "readwrite"
        );

        const store = transaction.objectStore(storeName);

        store.delete(id);

        transaction.oncomplete = () => {
            resolve();
        };

        transaction.onabort = () => {
            reject(transaction.error);
        };
    });
}
