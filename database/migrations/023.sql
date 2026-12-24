INSERT IGNORE INTO role_permissions(role_id,permission)
SELECT r.id,p.permission FROM roles r JOIN (
 SELECT 'step-rules.view' permission UNION ALL SELECT 'step-rules.create'
 UNION ALL SELECT 'step-rules.update' UNION ALL SELECT 'step-rules.delete'
 UNION ALL SELECT 'step-rules.export' UNION ALL SELECT 'costs.approve'
 UNION ALL SELECT 'costs.reject' UNION ALL SELECT 'costs.view'
) p ON (p.permission LIKE 'step-rules.%' AND r.name IN ('Quản trị viên','Quản lý nhân sự','Quản lý sản xuất')) OR (p.permission LIKE 'costs.%' AND r.name IN ('Quản trị viên','Giám đốc','Kế toán trưởng'));