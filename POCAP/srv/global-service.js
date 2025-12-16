const cds = require("@sap/cds");

module.exports = cds.service.impl(async function () {

  const db = await cds.connect.to("db");

  const {
    vendormaster,
    mastermaterial,
    poheader,
    poitem,
    gr_header,
    gr_item,
    inv_header,
    inv_item,
    audit
  } = db.entities("po.ust");

  this.before("CREATE", "Vendors", async (req) => {
    const { vm_code, vm_gstno, vm_email } = req.data;

    if (!vm_code) req.error(400, "Vendor Code is required.");
    if (!vm_gstno) req.error(400, "Vendor GST Number is required.");
    if (vm_email && !vm_email.includes("@")) req.error(400, "Invalid email format.");

    const exists = await SELECT.one.from(vendormaster).where({ vm_code });
    if (exists) req.error(400, "Vendor Code already exists.");
  });

  this.before("CREATE", "Materials", async (req) => {
    const { mm_code, mm_gstno } = req.data;

    if (!mm_code) req.error(400, "Material Code is required.");
    if (!mm_gstno) req.error(400, "Material GST Number is required.");

    const exists = await SELECT.one.from(mastermaterial).where({ mm_code });
    if (exists) req.error(400, "Material Code already exists.");
  });

  this.before("CREATE", "POHeaders", async (req) => {
    const { po_vm_id, po_number } = req.data;

    if (!po_vm_id) req.error(400, "Vendor ID is required.");
    if (!po_number) req.error(400, "PO Number is required.");

    const vend = await SELECT.one.from(vendormaster).where({ vm_id: po_vm_id });
    if (!vend) req.error(400, "Vendor does not exist.");

    const exists = await SELECT.one.from(poheader).where({ po_number });
    if (exists) req.error(400, "PO Number already exists.");
  });

  this.before("CREATE", "POItems", async (req) => {
    const { po_id, po_lineitem_number, po_item_material_id, po_item_quan } =
      req.data;

    if (!po_id) req.error(400, "PO ID is required.");
    if (!po_lineitem_number) req.error(400, "Line Item Number is required.");
    if (!po_item_material_id) req.error(400, "Material ID is required.");
    if (!po_item_quan || po_item_quan.order_quan <= 0)
      req.error(400, "Order quantity must be greater than 0.");

    const poExists = await SELECT.one.from(poheader).where({ po_id });
    if (!poExists) req.error(400, "PO Header does not exist.");

    const matExists = await SELECT.one.from(mastermaterial).where({
      mm_id: po_item_material_id,
    });
    if (!matExists) req.error(400, "Material does not exist.");

    const dupe = await SELECT.one.from(poitem).where({
      po_id,
      po_lineitem_number,
    });
    if (dupe) req.error(400, "PO Item with same Line Item already exists.");
  });

  this.before("CREATE", "GRItems", async (req) => {
    const { gr_item_po_id, gr_item_poitem_id, gr_item_received_quan } =
      req.data;

    if (!gr_item_po_id) req.error(400, "PO ID is required.");
    if (!gr_item_poitem_id) req.error(400, "PO Item Material ID is required.");

    const poItem = await SELECT.one.from(poitem).where({
      po_id: gr_item_po_id,
      po_item_material_id: gr_item_poitem_id,
    });

    if (!poItem) req.error(400, "PO Item does not exist.");

    const orderedQty = poItem.po_item_quan.order_quan;
    const alreadyReceived = poItem.po_item_received_quan || 0;
    const openQty = orderedQty - alreadyReceived;

    if (gr_item_received_quan > openQty)
      req.error(400, `Cannot receive more than open quantity (${openQty}).`);
  });

  this.after("CREATE", "GRItems", async (data) => {
    const poItem = await SELECT.one.from(poitem).where({
      po_id: data.gr_item_po_id,
      po_item_material_id: data.gr_item_poitem_id
    });

    const received = (poItem.po_item_received_quan || 0) + data.gr_item_received_quan;
    const ordered = poItem.po_item_quan.order_quan;
    const open = ordered - received;

    await UPDATE(poitem)
      .set({
        po_item_received_quan: received,
        po_item_open_quan: open
      })
      .where({
        po_id: data.gr_item_po_id,
        po_item_material_id: data.gr_item_poitem_id
      });
  });

  this.before("CREATE", "InvoiceItems", async (req) => {
    const { inv_item_po_id, inv_item_lineitem, inv_item_quaninv } = req.data;

    const poItem = await SELECT.one.from(poitem).where({
      po_id: inv_item_po_id,
      po_lineitem_number: inv_item_lineitem
    });

    if (!poItem) req.error(400, "PO Item does not exist.");

    const openQty = poItem.po_item_open_quan;

    if (inv_item_quaninv.order_quan > openQty)
      req.error(400, `Invoice quantity cannot exceed open quantity (${openQty}).`);
  });

  this.after("CREATE", "InvoiceItems", async (data) => {
    const poItem = await SELECT.one.from(poitem).where({
      po_id: data.inv_item_po_id,
      po_lineitem_number: data.inv_item_lineitem
    });

    const qty = data.inv_item_quaninv.order_quan;
    const newOpen = poItem.po_item_open_quan - qty;

    await UPDATE(poitem)
      .set({ po_item_open_quan: newOpen })
      .where({
        po_id: data.inv_item_po_id,
        po_lineitem_number: data.inv_item_lineitem
      });
  });

});