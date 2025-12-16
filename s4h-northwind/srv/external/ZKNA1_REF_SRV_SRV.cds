/* checksum : ce6a2adf4094c5c6ac1426d4ae6b93f6 */
@cds.external : true
@m.IsDefaultEntityContainer : 'true'
@sap.supported.formats : 'atom json xlsx'
service ZKNA1_REF_SRV_SRV {
  @cds.external : true
  @cds.persistence.skip : true
  @sap.creatable : 'false'
  @sap.updatable : 'false'
  @sap.deletable : 'false'
  @sap.pageable : 'false'
  @sap.content.version : '1'
  entity CustomerRefSet {
    @sap.unicode : 'false'
    @sap.label : 'Client'
    @sap.creatable : 'false'
    @sap.updatable : 'false'
    @sap.sortable : 'false'
    @sap.filterable : 'false'
    key Mandt : String(3) not null;
    @sap.unicode : 'false'
    @sap.label : 'Customer Number'
    @sap.creatable : 'false'
    @sap.updatable : 'false'
    @sap.sortable : 'false'
    @sap.filterable : 'false'
    key Kunnr : String(10) not null;
    @sap.unicode : 'false'
    @sap.label : 'Region'
    @sap.creatable : 'false'
    @sap.updatable : 'false'
    @sap.sortable : 'false'
    @sap.filterable : 'false'
    Regio : String(3) not null;
    @sap.unicode : 'false'
    @sap.label : 'Postal code'
    @sap.creatable : 'false'
    @sap.updatable : 'false'
    @sap.sortable : 'false'
    @sap.filterable : 'false'
    Pstlz : String(10) not null;
    @sap.unicode : 'false'
    @sap.label : 'Customer sort name/code'
    @sap.creatable : 'false'
    @sap.updatable : 'false'
    @sap.sortable : 'false'
    @sap.filterable : 'false'
    Sortl : String(10) not null;
  };
};

