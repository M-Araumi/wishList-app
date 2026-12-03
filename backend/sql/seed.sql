INSERT INTO item_statuses (statusId, status)
VALUES
    (1, '申請中'),
    (2, '検討中'),
    (3, '承認'),
    (4, '却下'),
    (5, '購入準備中'),
    (6, '購入済み'),
    (7, 'キャンセル');

INSERT INTO item_categories (categoryName)
VALUES
    ('生活用品'),
    ('ゲーム'),
    ('趣味'),
    ('旅行'),
    ('学校'),
    ('会社'),
    ('その他（詳細は事由）');

INSERT INTO users (usrId, loginId, usrName, usrType, passwordHash)
VALUES ('test-user-001', 'test-login-001', 'テストユーザー', 2, 'test-password');