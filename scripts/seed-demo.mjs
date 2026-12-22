import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MongoClient } from "mongodb";
import { hashPassword } from "better-auth/crypto";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envLocal = path.resolve(__dirname, "../.env.local");
const envFile = path.resolve(__dirname, "../.env");
const envPath = fs.existsSync(envLocal) ? envLocal : envFile;
if (!fs.existsSync(envPath)) {
  throw new Error("Missing client .env.local (or .env) with BETTER_AUTH_DB_URL");
}
process.loadEnvFile(envPath);

const client = new MongoClient(process.env.BETTER_AUTH_DB_URL);
await client.connect();
const db = client.db(process.env.MONGODB_DB_NAME || "krishihaatDB");

const usersCol = db.collection("user");
const accountsCol = db.collection("account");
const cropsCol = db.collection("crops");
const batchesCol = db.collection("batches");
const ordersCol = db.collection("orders");
const paymentsCol = db.collection("payments");

const now = new Date();

/* ------------------------------------------------------------------ */
/* 1. Crops (12 crops covering all six categories)                    */
/* ------------------------------------------------------------------ */
const cropDefs = [
  {
    name: "Himsagar Mango",
    category: "Fruit",
    season: "May to July",
    description: "Tree-ripened, fiberless Rajshahi Himsagar mangoes packed in ventilated crates.",
    image: "/images/crop-fruit.svg",
  },
  {
    name: "Fazli Mango",
    category: "Fruit",
    season: "June to August",
    description: "Large late-season mangoes with a sweet, juicy pulp from Chapainawabganj orchards.",
    image: "/images/crop-fruit.svg",
  },
  {
    name: "Lychee",
    category: "Fruit",
    season: "May to June",
    description: "Juicy red Bombay and China-3 lychees harvested at dawn and dispatched chilled.",
    image: "/images/crop-fruit.svg",
  },
  {
    name: "Sylhet Kagzi Lemon",
    category: "Fruit",
    season: "June to September",
    description: "Thin-skinned, aromatic Kagzi lemons grown in the tea-garden hills of Sylhet.",
    image: "/images/crop-fruit.svg",
  },
  {
    name: "Chinigura Rice",
    category: "Rice & Grain",
    season: "November to January",
    description: "Small-grain aromatic rice ideal for polao and biriyani, freshly milled.",
    image: "/images/crop-rice.svg",
  },
  {
    name: "Kataribhog Rice",
    category: "Rice & Grain",
    season: "November to January",
    description: "Fragrant Dinajpur Kataribhog rice with a soft, sticky texture after cooking.",
    image: "/images/crop-rice.svg",
  },
  {
    name: "Winter Cauliflower",
    category: "Vegetable",
    season: "November to March",
    description: "Tight, crisp snowball cauliflowers grown with minimal pesticide use.",
    image: "/images/crop-vegetable.svg",
  },
  {
    name: "Padma Rui Fish",
    category: "Fish",
    season: "Year-round",
    description: "Fresh river rui sourced from local fishing cooperatives and iced for dispatch.",
    image: "/images/crop-fish.svg",
  },
  {
    name: "Sundarbans Honey",
    category: "Honey & Dairy",
    season: "March to June",
    description: "Unfiltered khalisha-flower honey collected by certified mouals in Satkhira.",
    image: "/images/crop-honey.svg",
  },
  {
    name: "Deshi Ghee",
    category: "Honey & Dairy",
    season: "Year-round",
    description: "Slow-churned clarified butter from grass-fed cows in Sirajganj dairy farms.",
    image: "/images/crop-honey.svg",
  },
  {
    name: "Red Chili Powder",
    category: "Spice",
    season: "December to March",
    description: "Sun-dried Pabna red chilies with deep colour and a clean, lingering heat.",
    image: "/images/crop-spice.svg",
  },
  {
    name: "Turmeric Powder",
    category: "Spice",
    season: "January to April",
    description: "High-curcumin dried turmeric fingers from Bogura spice growers.",
    image: "/images/crop-spice.svg",
  },
];

const cropIdByName = {};
for (const crop of cropDefs) {
  const existing = await cropsCol.findOne({ name: crop.name });
  if (existing) {
    await cropsCol.updateOne(
      { _id: existing._id },
      { $set: { ...crop, isActive: true, updatedAt: now } }
    );
    cropIdByName[crop.name] = existing._id;
  } else {
    const res = await cropsCol.insertOne({
      ...crop,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
    cropIdByName[crop.name] = res.insertedId;
  }
}

/* ------------------------------------------------------------------ */
/* 2. Demo users (admin, verified operators, pending operator, users) */
/* ------------------------------------------------------------------ */
async function upsertUser(def) {
  const passwordHash = await hashPassword(def.password);
  let user = await usersCol.findOne({ email: def.email });

  const baseFields = {
    name: def.name,
    email: def.email,
    emailVerified: true,
    image: def.image ?? null,
    role: def.role,
    phone: def.phone || "",
    district: def.district || "",
    address: def.address || "",
    farmName: def.farmName || "",
    isVerified: Boolean(def.isVerified),
    updatedAt: now,
  };

  if (user) {
    await usersCol.updateOne({ _id: user._id }, { $set: baseFields });
  } else {
    const res = await usersCol.insertOne({
      ...baseFields,
      createdAt: def.createdAt || now,
    });
    user = { _id: res.insertedId, ...baseFields };
  }

  const account = await accountsCol.findOne({
    userId: user._id,
    providerId: "credential",
  });
  if (account) {
    await accountsCol.updateOne(
      { _id: account._id },
      { $set: { password: passwordHash, updatedAt: now } }
    );
  } else {
    await accountsCol.insertOne({
      accountId: String(user._id),
      providerId: "credential",
      userId: user._id,
      password: passwordHash,
      createdAt: now,
      updatedAt: now,
    });
  }
  return user;
}

const admin = await upsertUser({
  name: "Admin Mama",
  email: "admin.mama@gmail.com",
  password: "Admin@1234",
  role: "admin",
  phone: "01700000000",
  district: "Dhaka",
  address: "KrishiHaat Head Office, Dhanmondi, Dhaka",
  farmName: "",
  isVerified: false,
  createdAt: new Date("2026-11-01T09:00:00Z"),
});

const operator1 = await upsertUser({
  name: "Rafiqul Islam",
  email: "operator1@krishihaat.bd",
  password: "Operator@1234",
  role: "operator",
  phone: "01711000001",
  district: "Rajshahi",
  address: "Barind Mango Growers, Godagari, Rajshahi",
  farmName: "Barind Mango Growers",
  isVerified: true,
  createdAt: new Date("2026-11-10T09:00:00Z"),
});

const operator2 = await upsertUser({
  name: "Shafiqul Alam",
  email: "operator2@krishihaat.bd",
  password: "Operator@1234",
  role: "operator",
  phone: "01711000002",
  district: "Chapainawabganj",
  address: "North Bengal Orchard Co-op, Shibganj, Chapainawabganj",
  farmName: "North Bengal Orchard Co-op",
  isVerified: true,
  createdAt: new Date("2026-11-11T09:00:00Z"),
});

await upsertUser({
  name: "Operator Mama",
  email: "operator.mama@gmail.com",
  password: "Operator@1234",
  role: "operator",
  phone: "01700000001",
  district: "Rajshahi",
  address: "Mama Agro Farm, Rajshahi",
  farmName: "Mama Agro Farm",
  isVerified: true,
  createdAt: new Date("2026-11-15T09:00:00Z"),
});

await upsertUser({
  name: "Farhana Akter",
  email: "pending.operator@krishihaat.bd",
  password: "Operator@1234",
  role: "operator",
  phone: "01711000003",
  district: "Sylhet",
  address: "Sylhet Hills Growers, Jaintiapur, Sylhet",
  farmName: "Sylhet Hills Growers",
  isVerified: false,
  createdAt: new Date("2026-12-18T09:00:00Z"),
});

const buyer1 = await upsertUser({
  name: "User Mama",
  email: "user.mama@gmail.com",
  password: "User@1234",
  role: "user",
  phone: "01700000002",
  district: "Dhaka",
  address: "House 14, Road 6, Dhanmondi, Dhaka 1205",
  farmName: "",
  isVerified: false,
  createdAt: new Date("2026-11-20T09:00:00Z"),
});

const buyer2 = await upsertUser({
  name: "Nusrat Jahan",
  email: "buyer2@krishihaat.bd",
  password: "User@1234",
  role: "user",
  phone: "01811000002",
  district: "Dhaka",
  address: "House 22, Road 9, Uttara Sector 7, Dhaka",
  farmName: "",
  isVerified: false,
  createdAt: new Date("2026-11-25T09:00:00Z"),
});

/* ------------------------------------------------------------------ */
/* 3. Attach cropId to every batch and add two fresh open batches     */
/* ------------------------------------------------------------------ */
const existingBatches = await batchesCol.find({}).toArray();
for (const batch of existingBatches) {
  const cropId = cropIdByName[batch.cropName];
  if (cropId) {
    await batchesCol.updateOne(
      { _id: batch._id },
      { $set: { cropId } }
    );
  }
}

const extraBatches = [
  {
    cropName: "Himsagar Mango",
    category: "Fruit",
    title: "Rajshahi Himsagar Mango, late harvest",
    description:
      "A second picking of tree-ripened Himsagar mangoes from Barind orchards, packed in ventilated crates for city delivery.",
    image: "/images/crop-fruit.svg",
    district: "Rajshahi",
    harvestDate: "2027-06-25T00:00:00.000Z",
    totalKg: 1200,
    availableKg: 1200,
    pricePerKg: 125,
    minOrderKg: 5,
    deliveryCharge: 120,
    status: "open",
    operatorName: "Rafiqul Islam",
    operatorEmail: "operator1@krishihaat.bd",
    farmName: "Barind Mango Growers",
    createdAt: new Date("2026-12-10T09:00:00Z"),
  },
  {
    cropName: "Lychee",
    category: "Fruit",
    title: "Dinajpur Late Variety Lychee lot",
    description:
      "Sweet late-variety lychees from Dinajpur orchards, harvested at dawn and dispatched in chilled packaging.",
    image: "/images/crop-fruit.svg",
    district: "Dinajpur",
    harvestDate: "2027-06-05T00:00:00.000Z",
    totalKg: 900,
    availableKg: 900,
    pricePerKg: 190,
    minOrderKg: 3,
    deliveryCharge: 130,
    status: "open",
    operatorName: "Shafiqul Alam",
    operatorEmail: "operator2@krishihaat.bd",
    farmName: "North Bengal Orchard Co-op",
    createdAt: new Date("2026-12-11T09:00:00Z"),
  },
];

for (const extra of extraBatches) {
  const exists = await batchesCol.findOne({ title: extra.title });
  if (!exists) {
    await batchesCol.insertOne({
      ...extra,
      cropId: cropIdByName[extra.cropName],
    });
  }
}

/* ------------------------------------------------------------------ */
/* 4. Orders + payments (consistent with each batch's availableKg)    */
/* ------------------------------------------------------------------ */
await ordersCol.deleteMany({ tranId: { $regex: "^KH-SEED-" } });
await paymentsCol.deleteMany({ tranId: { $regex: "^KH-SEED-" } });

const buyerByTitle = {
  "Rajshahi Himsagar Mango, early harvest": buyer1,
  "Dinajpur Bombay Lychee pre-order batch": buyer2,
  "Naogaon Aromatic Chinigura Rice (new mill)": buyer1,
  "Satkhira Raw Sundarbans Honey (unfiltered)": buyer2,
  "Bogura Fresh Snowball Cauliflower batch": buyer1,
  "Rajshahi Fresh River Rui harvest lot": buyer2,
  "Pabna Sun-Dried Whole Red Chili lot": buyer1,
  "Chapainawabganj Late Fazli Mango (Sold Out)": buyer2,
  "Dinajpur Kataribhog Dispatched Batch": buyer1,
  "Sirajganj Cow Ghee Delivered Harvest Lot": buyer2,
};

const cardTypes = ["bKash", "VISA", "Mastercard", "Nagad", "Rocket"];

let orderIndex = 0;
const paidBatches = existingBatches.filter(
  (b) => Number(b.totalKg) - Number(b.availableKg) > 0
);

for (const batch of paidBatches) {
  const soldKg = Number(batch.totalKg) - Number(batch.availableKg);
  const buyer = buyerByTitle[batch.title] || buyer1;
  const pricePerKg = Number(batch.pricePerKg);
  const deliveryCharge = Number(batch.deliveryCharge || 0);
  const totalAmount = soldKg * pricePerKg + deliveryCharge;
  const orderStatus =
    batch.status === "dispatched"
      ? "dispatched"
      : batch.status === "delivered"
      ? "delivered"
      : "confirmed";

  const createdAt = new Date(Date.now() - (orderIndex + 2) * 86400000);
  const tranId = `KH-SEED-${String(orderIndex + 1).padStart(3, "0")}`;

  const orderRes = await ordersCol.insertOne({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    image: batch.image,
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName,
    buyerName: buyer.name,
    buyerEmail: buyer.email,
    buyerPhone: buyer.phone,
    deliveryDistrict: buyer.district,
    deliveryAddress: buyer.address,
    quantityKg: soldKg,
    pricePerKg,
    deliveryCharge,
    totalAmount,
    status: orderStatus,
    paymentStatus: "paid",
    tranId,
    createdAt,
  });

  await paymentsCol.insertOne({
    orderId: orderRes.insertedId,
    batchId: batch._id,
    tranId,
    valId: `SEEDVAL-${String(orderIndex + 1).padStart(3, "0")}`,
    amount: totalAmount,
    currency: "BDT",
    status: "VALID",
    cardType: cardTypes[orderIndex % cardTypes.length],
    buyerEmail: buyer.email,
    operatorEmail: batch.operatorEmail,
    cropName: batch.cropName,
    createdAt,
  });

  orderIndex += 1;
}

// One failed payment attempt and one cancelled checkout (no stock change).
const failedBatch = existingBatches.find((b) =>
  b.title.includes("Himsagar Mango, early")
);
const cancelledBatch = existingBatches.find((b) =>
  b.title.includes("Bombay Lychee")
);

async function seedUnpaidOrder({ batch, buyer, quantityKg, orderStatus, paymentStatus, cardType, tranId, daysAgo }) {
  if (!batch) return;
  const pricePerKg = Number(batch.pricePerKg);
  const deliveryCharge = Number(batch.deliveryCharge || 0);
  const totalAmount = quantityKg * pricePerKg + deliveryCharge;
  const createdAt = new Date(Date.now() - daysAgo * 86400000);

  const orderRes = await ordersCol.insertOne({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    image: batch.image,
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName,
    buyerName: buyer.name,
    buyerEmail: buyer.email,
    buyerPhone: buyer.phone,
    deliveryDistrict: buyer.district,
    deliveryAddress: buyer.address,
    quantityKg,
    pricePerKg,
    deliveryCharge,
    totalAmount,
    status: orderStatus,
    paymentStatus: "unpaid",
    tranId,
    createdAt,
  });

  await paymentsCol.insertOne({
    orderId: orderRes.insertedId,
    batchId: batch._id,
    tranId,
    valId: null,
    amount: totalAmount,
    currency: "BDT",
    status: paymentStatus,
    cardType,
    buyerEmail: buyer.email,
    operatorEmail: batch.operatorEmail,
    cropName: batch.cropName,
    createdAt,
  });
}

await seedUnpaidOrder({
  batch: failedBatch,
  buyer: buyer2,
  quantityKg: 20,
  orderStatus: "failed",
  paymentStatus: "FAILED",
  cardType: "VISA",
  tranId: "KH-SEED-FAIL-001",
  daysAgo: 1,
});

await seedUnpaidOrder({
  batch: cancelledBatch,
  buyer: buyer1,
  quantityKg: 15,
  orderStatus: "cancelled",
  paymentStatus: "CANCELLED",
  cardType: "bKash",
  tranId: "KH-SEED-CANCEL-001",
  daysAgo: 1,
});

/* ------------------------------------------------------------------ */
/* Summary                                                            */
/* ------------------------------------------------------------------ */
const summary = {
  users: await usersCol.countDocuments(),
  verifiedOperators: await usersCol.countDocuments({
    role: "operator",
    isVerified: true,
  }),
  pendingOperators: await usersCol.countDocuments({
    role: "operator",
    isVerified: { $ne: true },
  }),
  crops: await cropsCol.countDocuments(),
  batches: await batchesCol.countDocuments(),
  orders: await ordersCol.countDocuments(),
  payments: await paymentsCol.countDocuments(),
  validPayments: await paymentsCol.countDocuments({ status: "VALID" }),
};
console.log("Seed complete:", JSON.stringify(summary));

await client.close();
