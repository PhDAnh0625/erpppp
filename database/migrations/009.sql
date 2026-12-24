INSERT IGNORE INTO payment_allocations(payment_id,invoice_id,amount)
SELECT p.id,d.id,p.amount FROM documents p JOIN documents d ON p.source_id=d.id
WHERE p.kind='payments' AND d.kind='invoices' AND p.amount>0;