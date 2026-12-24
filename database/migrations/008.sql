CREATE TABLE IF NOT EXISTS payment_allocations (
payment_id INT NOT NULL,invoice_id INT NOT NULL,amount DECIMAL(20,2) NOT NULL,
PRIMARY KEY(payment_id,invoice_id), INDEX(invoice_id),
FOREIGN KEY(payment_id) REFERENCES documents(id), FOREIGN KEY(invoice_id) REFERENCES documents(id),
CHECK(amount<>0)) ENGINE=InnoDB;