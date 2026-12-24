INSERT IGNORE INTO role_permissions(role_id,permission)
SELECT role_id,REPLACE(permission,'invoices.','aging.') FROM role_permissions WHERE permission IN ('invoices.view','invoices.export')
UNION SELECT role_id,REPLACE(permission,'inventory.','stock-summary.') FROM role_permissions WHERE permission IN ('inventory.view','inventory.export')
UNION SELECT role_id,REPLACE(permission,'invoices.','cashflow.') FROM role_permissions WHERE permission IN ('invoices.view','invoices.export');