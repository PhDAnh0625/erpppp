CREATE OR REPLACE VIEW document_warehouses AS
SELECT i.doc_id, v.warehouse_id FROM items i JOIN inventory v ON i.lot_id=v.id
UNION SELECT m.doc_id,v.warehouse_id FROM movements m JOIN inventory v ON m.lot_id=v.id
UNION SELECT i.doc_id,v.warehouse_id FROM allocations a JOIN items i ON a.item_id=i.id JOIN inventory v ON v.id=a.lot_id
UNION SELECT d.id, CAST(d.attrs->>'$.warehouse_id' AS UNSIGNED) FROM documents d WHERE d.attrs->>'$.warehouse_id' IS NOT NULL
UNION SELECT d.id,v.warehouse_id FROM documents d JOIN inventory v ON d.attrs->>'$.lot_id'=v.id
UNION SELECT d.id,c.parent_id FROM documents d JOIN catalog c ON d.attrs->>'$.location_id'=c.id AND c.kind='locations'
UNION SELECT d.id,v.warehouse_id FROM documents d JOIN JSON_TABLE(d.attrs,'$.lots[*]' COLUMNS(lid INT PATH '$')) j JOIN inventory v ON j.lid=v.id;