import readCsvData from "./csvModule.js";
import jsonData from "./assets/1252_malls_final (2).json" with { type: "json" };
import { connectToReplicaSet } from "./dbModule.js";

const csvData = readCsvData();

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

async function getDbConnection() {
  const dbConnection = await connectToReplicaSet();
  if (dbConnection.error) {
    console.error("Failed to connect to MongoDB");
    return;
  }
  return dbConnection;
}

async function main() {
  const dbConnection = await getDbConnection();
  const result = await dbConnection.insertData(
    "ShopsWithVouchers",
    filteredData,
  );
}

main();
