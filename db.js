
// =========================
// CLOUD DATABASE
// =========================

async function initDB() {

    const { error } = await supabaseClient
        .from("products")
        .select("id")
        .limit(1);

    if (error) throw error;

    console.log("Cloud database connected.");
}


// =========================
// DATA CONVERSION
// =========================

function toLocalProduct(product) {

    return {
        id: product.id,
        name: product.name,
        barcode: product.barcode || "",
        category: product.category,
        unit: product.unit,
        cost: Number(product.cost),
        price: Number(product.price),
        stock: Number(product.stock),
        lowStock: Number(product.low_stock),
        createdAt: product.created_at,
        updatedAt: product.updated_at
    };
}


function toCloudProduct(product) {

    return {
        name: product.name,
        barcode: product.barcode || null,
        category: product.category,
        unit: product.unit,
        cost: product.cost,
        price: product.price,
        stock: product.stock,
        low_stock: product.lowStock,
        updated_at: new Date().toISOString()
    };
}


// =========================
// ADD RECORD
// =========================

async function addRecord(storeName, data) {

    const { data: result, error } =
        await supabaseClient
            .from(storeName)
            .insert(toCloudProduct(data))
            .select()
            .single();

    if (error) throw error;

    return result.id;
}


// =========================
// GET ALL RECORDS
// =========================

async function getAllRecords(storeName) {

    let records = [];
    let start = 0;
    const pageSize = 500;

    while (true) {

        const { data, error } =
            await supabaseClient
                .from(storeName)
                .select("*")
                .order("id")
                .range(start, start + pageSize - 1);

        if (error) throw error;

        records.push(...data);

        if (data.length < pageSize) break;

        start += pageSize;
    }

    return records.map(toLocalProduct);
}


// =========================
// GET SINGLE RECORD
// =========================

async function getRecord(storeName, id) {

    const { data, error } =
        await supabaseClient
            .from(storeName)
            .select("*")
            .eq("id", id)
            .maybeSingle();

    if (error) throw error;

    return data ? toLocalProduct(data) : null;
}


// =========================
// UPDATE RECORD
// =========================

async function updateRecord(storeName, data) {

    const { data: result, error } =
        await supabaseClient
            .from(storeName)
            .update(toCloudProduct(data))
            .eq("id", data.id)
            .select()
            .single();

    if (error) throw error;

    return result.id;
}


// =========================
// DELETE RECORD
// =========================

async function deleteRecord(storeName, id) {

    throw new Error(
        "Product deletion is currently disabled."
    );
}
