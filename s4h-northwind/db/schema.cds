namespace com.example.po;

using { cuid } from '@sap/cds/common';

entity PoHeader {
  key ID        : Integer;
      poNumber  : String(50);
      vendor    : String(50);
      companyCode : String(10);
      documentDate : Date;
      totalPOValue : Decimal(15,2);
      currency  : String(3);
      status    : String(20);

  Items : Composition of many PoItem on Items.poHeader = $self;
}

entity PoItem {
  key ID        : Integer;
      poHeader  : Association to PoHeader;
      lineItemNo: Integer;
      material  : String(30);
      description : String(255);
      orderedQty  : Decimal(13,3);
      uom        : String(5);
      netPrice   : Decimal(13,2);
      lineItemNetValue : Decimal(15,2);
      status     : String(20);
}
