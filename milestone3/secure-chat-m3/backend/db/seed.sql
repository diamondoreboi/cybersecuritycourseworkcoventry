BEGIN;

INSERT INTO roles (name)
VALUES ('user'), ('moderator'), ('admin')
ON CONFLICT (name) DO NOTHING;

INSERT INTO permissions (name)
VALUES ('read_messages'), ('send_message'), ('delete_any_message'), ('manage_users')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM (VALUES
  ('user', 'read_messages'),
  ('user', 'send_message'),
  ('moderator', 'read_messages'),
  ('moderator', 'send_message'),
  ('moderator', 'delete_any_message'),
  ('admin', 'read_messages'),
  ('admin', 'send_message'),
  ('admin', 'delete_any_message'),
  ('admin', 'manage_users')
) AS grants(role_name, permission_name)
JOIN roles r ON r.name = grants.role_name
JOIN permissions p ON p.name = grants.permission_name
ON CONFLICT DO NOTHING;

COMMIT;
