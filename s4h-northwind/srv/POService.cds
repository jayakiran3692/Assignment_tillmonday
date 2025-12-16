using com.example.po as po from '../db/schema';

service POService {
  entity PoHeader as projection on po.PoHeader;
  entity PoItem   as projection on po.PoItem;

  @readonly
  entity NWProducts {
    key ProductID       : Integer;
        ProductName     : String;
        UnitPrice       : Decimal(10,2);
        QuantityPerUnit : String;
  }

  @readonly
  entity ExternalS4 {
    key id   : String;
        data : String;
  }
}