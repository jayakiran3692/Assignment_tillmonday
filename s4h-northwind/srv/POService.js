const cds = require("@sap/cds");
const axios = require("axios");
const { executeHttpRequest } = require("@sap-cloud-sdk/http-client");

module.exports = cds.service.impl(async function () {

  const { NWProducts, ExternalS4 } = this.entities;

  this.on("READ", NWProducts, async () => {
    const url =
      "https://services.odata.org/V4/Northwind/Northwind.svc/Products?$format=json";

    const response = await axios.get(url);

    return response.data.value.map(p => ({
      ProductID: p.ProductID,
      ProductName: p.ProductName,
      UnitPrice: p.UnitPrice,
      QuantityPerUnit: p.QuantityPerUnit
    }));
  });

  this.on("READ", ExternalS4, async () => {
    const response = await executeHttpRequest(
      { destinationName: "S4H" },
      {
        method: "GET",
        url: "/sap/opu/odata/sap/ZKNA1_REF_SRV_SRV/CustomerRefSet",
        params: {
          "sap-client": "100",
          "$format": "json"
        }
      }
    );

    const results = response.data.d.results;

    return results.map(r => ({
      id: r.Mandt,
      data: r.Kunnr
    }));
  });

});