CREATE TABLE IF NOT EXISTS warehouse_limits (
role_id INT NOT NULL, warehouse_id INT NOT NULL, approval_limit DECIMAL(20,2) NOT NULL CHECK (approval_limit>=0),
PRIMARY KEY(role_id,warehouse_id), FOREIGN KEY(role_id,warehouse_id) REFERENCES role_warehouses(role_id,warehouse_id) ON DELETE CASCADE
) ENGINE=InnoDB;