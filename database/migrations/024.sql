INSERT IGNORE INTO role_permissions(role_id,permission)
SELECT r.id,p.permission FROM roles r JOIN (
SELECT 'documents.view' permission UNION ALL SELECT 'documents.create'
UNION ALL SELECT 'documents.upload' UNION ALL SELECT 'documents.submit'
UNION ALL SELECT 'documents.download' UNION ALL SELECT 'document-categories.view'
UNION ALL SELECT 'documents.approve' UNION ALL SELECT 'documents.reject'
) p ON r.name IN ('Kế toán trưởng','Kế toán') AND (r.name='Kế toán trưởng' OR p.permission NOT IN ('documents.approve','documents.reject'));