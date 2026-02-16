import readCsvData from "./csvModule.js";
import jsonData from "./assets/1252_malls_final (2).json" with { type: "json" };
import { connectToReplicaSet } from "./dbModule.js";

const csvData = readCsvData();

console.log("[Voucher] Processing vouchers");

const filteredVoucherStores = csvData.map((voucher) => {
  return voucher.name
    ?.replace("Instant Vouchers", "")
    .replace("Instant Voucher", "")
    .toLowerCase();
});

const getSubString = (str1, str2) => {
  let subString = "";
  for (let j = 0; j < str2.split(" ").length; j++) {
    if (str1.includes(str2.split(" ")[j])) {
      subString += str2.split(" ")[j];
    } else {
      break;
    }
  }

  return subString?.length ? subString : undefined;
};
console.log("[Voucher] Vouchers processed successfully");

console.log("[Mall] Processing malls and vouchers");
const filteredData = jsonData.map((mall) => {
  const shops = mall.directory;

  const filteredShops = shops.filter((shop) => {
    const shopName = shop.toLowerCase().split(",")[0];
    const shopNameArray = filteredVoucherStores
      .map((voucher) => {
        return getSubString(shopName, voucher);
      })
      .filter(Boolean);

    const subString = shopNameArray.filter((subString) => {
      return subString?.length > 2 ? shop : "";
    });
    return subString;
  });

  mall.directory = filteredShops;
  return mall;
});

console.log("[Mall] Malls and vouchers processed successfully");

console.log("[Mall] Inserting malls and vouchers into database");

async function getDbConnection() {
  return await connectToReplicaSet();
}

async function main() {
  const dbConnection = await getDbConnection();
  const result = await dbConnection.insertData(
    "ShopsWithVouchers",
    filteredData,
  );
  if (result.flag) {
    console.log("[Mall] Malls and vouchers inserted successfully");
  } else {
    console.log("[Mall] Malls and vouchers insertion failed");
  }
}

main();
