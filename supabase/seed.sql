-- LezzetPOS Seed Data
-- Demo restaurant with menu, tables, and staff

-- PIN Hash function (matching the app's JS hash)
-- PIN 1234 => hash: '1o4svcg'
-- PIN 1111 => hash: 'pq7vf'  
-- PIN 2222 => hash: '1bnfei'
-- PIN 3333 => hash: '2d72o2'

-- Create demo restaurant
INSERT INTO restaurants (id, name, slug, address, phone, is_active, settings)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'Lezzet Cafe & Restaurant',
  'lezzet-cafe',
  'Bağdat Caddesi No:42, Kadıköy, İstanbul',
  '+90 216 555 0001',
  true,
  '{}'
);

-- Create staff
-- Super Admin (PIN: 1234)
INSERT INTO staff (id, restaurant_id, name, pin_hash, role, is_active)
VALUES (
  'b0000000-0000-0000-0000-000000000001',
  NULL,
  'Ahmet Yönetici',
  '1o4svcg',
  'super_admin',
  true
);

-- Restaurant Admin (PIN: 1111)
INSERT INTO staff (id, restaurant_id, name, pin_hash, role, is_active)
VALUES (
  'b0000000-0000-0000-0000-000000000002',
  'a0000000-0000-0000-0000-000000000001',
  'Mehmet Müdür',
  'pq7vf',
  'restaurant_admin',
  true
);

-- Garson (PIN: 2222)
INSERT INTO staff (id, restaurant_id, name, pin_hash, role, is_active)
VALUES (
  'b0000000-0000-0000-0000-000000000003',
  'a0000000-0000-0000-0000-000000000001',
  'Ali Garson',
  '1bnfei',
  'garson',
  true
);

-- Mutfak (PIN: 3333)
INSERT INTO staff (id, restaurant_id, name, pin_hash, role, is_active)
VALUES (
  'b0000000-0000-0000-0000-000000000004',
  'a0000000-0000-0000-0000-000000000001',
  'Hasan Aşçı',
  '2d72o2',
  'mutfak',
  true
);

-- Categories
INSERT INTO categories (id, restaurant_id, name, sort_order, is_active) VALUES
('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Kebaplar', 1, true),
('c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Dönerler', 2, true),
('c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Pideler', 3, true),
('c0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'Salatalar', 4, true),
('c0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'İçecekler', 5, true),
('c0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'Tatlılar', 6, true),
('c0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'Başlangıçlar', 7, true);

-- Menu Items: Kebaplar
INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, spice_level, ingredients, allergens, portion_info, kitchen_note, is_active, sort_order) VALUES
('d0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Adana Kebap', 'El yapımı acılı kıyma kebabı', 250.00, 3, 'Dana kıyma, kuyruk yağı, pul biber, tuz', 'Gluten yok', '1 porsiyon (250g)', 'Mangalda pişir', true, 1),
('d0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Urfa Kebap', 'Acısız el yapımı kıyma kebabı', 250.00, 0, 'Dana kıyma, kuyruk yağı, tuz', 'Gluten yok', '1 porsiyon (250g)', 'Mangalda pişir', true, 2),
('d0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Tavuk Şiş', 'Marine edilmiş tavuk göğsü şiş', 200.00, 1, 'Tavuk göğsü, zeytinyağı, baharatlar', 'Gluten yok', '1 porsiyon (200g)', NULL, true, 3),
('d0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Kuzu Şiş', 'Özel marine kuzu eti şiş', 350.00, 1, 'Kuzu eti, zeytinyağı, kekik', 'Gluten yok', '1 porsiyon (250g)', NULL, true, 4),
('d0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Karışık Izgara', 'Adana, tavuk şiş, kuzu şiş, kanat', 450.00, 2, 'Karışık etler', 'Gluten yok', '1 kişilik tabak', 'Geniş tabakta servis', true, 5),
('d0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Beyti Sarma', 'Lavaş içinde Adana kebap, yoğurtlu sos', 300.00, 2, 'Dana kıyma, lavaş, yoğurt, tereyağı', 'Gluten', '1 porsiyon', 'Soslu servis', true, 6);

-- Menu Items: Dönerler
INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, spice_level, is_active, sort_order) VALUES
('d0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'Et Döner Dürüm', 'Taze lavaşta et döner', 180.00, 1, true, 1),
('d0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'Tavuk Döner Dürüm', 'Taze lavaşta tavuk döner', 150.00, 0, true, 2),
('d0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'İskender', 'Tereyağlı domates soslu döner', 280.00, 1, true, 3),
('d0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'Döner Tabak', 'Pilav ve salata ile servis', 220.00, 0, true, 4);

-- Menu Items: Pideler
INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, spice_level, is_active, sort_order) VALUES
('d0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003', 'Karışık Pide', 'Kuşbaşı, kaşar, domates, biber', 200.00, 0, true, 1),
('d0000000-0000-0000-0000-000000000012', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003', 'Kuşbaşılı Pide', 'Dana kuşbaşı ile', 220.00, 0, true, 2),
('d0000000-0000-0000-0000-000000000013', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003', 'Kaşarlı Pide', 'Bol kaşar peynirli', 150.00, 0, true, 3),
('d0000000-0000-0000-0000-000000000014', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003', 'Lahmacun', 'İnce hamur, kıymalı', 80.00, 2, true, 4);

-- Menu Items: Salatalar
INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, spice_level, is_active, sort_order) VALUES
('d0000000-0000-0000-0000-000000000015', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000004', 'Çoban Salata', 'Domates, salatalık, soğan, maydanoz', 60.00, 0, true, 1),
('d0000000-0000-0000-0000-000000000016', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000004', 'Mevsim Salata', 'Mevsim yeşillikleri ile', 70.00, 0, true, 2),
('d0000000-0000-0000-0000-000000000017', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000004', 'Sezar Salata', 'Tavuk, marul, parmesan, kruton', 120.00, 0, true, 3);

-- Menu Items: İçecekler
INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, spice_level, is_active, sort_order) VALUES
('d0000000-0000-0000-0000-000000000018', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000005', 'Ayran', 'Ev yapımı ayran', 25.00, 0, true, 1),
('d0000000-0000-0000-0000-000000000019', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000005', 'Kola', 'Coca-Cola 330ml', 40.00, 0, true, 2),
('d0000000-0000-0000-0000-000000000020', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000005', 'Şalgam', 'Acılı şalgam suyu', 30.00, 2, true, 3),
('d0000000-0000-0000-0000-000000000021', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000005', 'Çay', 'Demlik çay', 15.00, 0, true, 4),
('d0000000-0000-0000-0000-000000000022', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000005', 'Türk Kahvesi', 'Geleneksel Türk kahvesi', 45.00, 0, true, 5),
('d0000000-0000-0000-0000-000000000023', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000005', 'Su', 'Su 500ml', 10.00, 0, true, 6);

-- Menu Items: Tatlılar
INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, spice_level, is_active, sort_order) VALUES
('d0000000-0000-0000-0000-000000000024', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000006', 'Künefe', 'Sıcak servis künefe, dondurma ile', 150.00, 0, true, 1),
('d0000000-0000-0000-0000-000000000025', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000006', 'Baklava', '6 dilim fıstıklı baklava', 180.00, 0, true, 2),
('d0000000-0000-0000-0000-000000000026', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000006', 'Sütlaç', 'Fırın sütlaç', 80.00, 0, true, 3);

-- Menu Items: Başlangıçlar
INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, spice_level, is_active, sort_order) VALUES
('d0000000-0000-0000-0000-000000000027', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000007', 'Mercimek Çorbası', 'Geleneksel kırmızı mercimek çorbası', 60.00, 0, true, 1),
('d0000000-0000-0000-0000-000000000028', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000007', 'Ezogelin Çorbası', 'Bulgur ve mercimekli çorba', 60.00, 1, true, 2),
('d0000000-0000-0000-0000-000000000029', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000007', 'Humus', 'Nohut ezmesi, zeytinyağı', 70.00, 0, true, 3),
('d0000000-0000-0000-0000-000000000030', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000007', 'Sigara Böreği', 'Peynirli sigara böreği (4 adet)', 80.00, 0, true, 4);

-- Modifier Groups
INSERT INTO modifier_groups (id, restaurant_id, name, min_selections, max_selections, is_required) VALUES
('e0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Kebap Seçenekleri', 0, 5, false),
('e0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Döner Ekstraları', 0, 5, false),
('e0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Pide Ekstraları', 0, 3, false),
('e0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'İçecek Seçenekleri', 0, 2, false);

-- Modifiers: Kebap Seçenekleri
INSERT INTO modifiers (id, modifier_group_id, name, price_delta, is_active, sort_order) VALUES
('f0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', 'Soğansız', 0, true, 1),
('f0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000001', 'Az acılı', 0, true, 2),
('f0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000001', 'Çok acılı', 0, true, 3),
('f0000000-0000-0000-0000-000000000004', 'e0000000-0000-0000-0000-000000000001', 'Double et', 100.00, true, 4),
('f0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000001', 'Extra kaşar', 30.00, true, 5),
('f0000000-0000-0000-0000-000000000006', 'e0000000-0000-0000-0000-000000000001', 'Yanında pilav', 40.00, true, 6);

-- Modifiers: Döner Ekstraları
INSERT INTO modifiers (id, modifier_group_id, name, price_delta, is_active, sort_order) VALUES
('f0000000-0000-0000-0000-000000000007', 'e0000000-0000-0000-0000-000000000002', 'Extra et', 50.00, true, 1),
('f0000000-0000-0000-0000-000000000008', 'e0000000-0000-0000-0000-000000000002', 'Kaşar ekle', 30.00, true, 2),
('f0000000-0000-0000-0000-000000000009', 'e0000000-0000-0000-0000-000000000002', 'Acısız', 0, true, 3),
('f0000000-0000-0000-0000-000000000010', 'e0000000-0000-0000-0000-000000000002', 'Bol soğanlı', 0, true, 4);

-- Modifiers: Pide Ekstraları
INSERT INTO modifiers (id, modifier_group_id, name, price_delta, is_active, sort_order) VALUES
('f0000000-0000-0000-0000-000000000011', 'e0000000-0000-0000-0000-000000000003', 'Extra kaşar', 30.00, true, 1),
('f0000000-0000-0000-0000-000000000012', 'e0000000-0000-0000-0000-000000000003', 'Yumurtalı', 15.00, true, 2),
('f0000000-0000-0000-0000-000000000013', 'e0000000-0000-0000-0000-000000000003', 'Sucuklu', 40.00, true, 3);

-- Modifiers: İçecek Seçenekleri
INSERT INTO modifiers (id, modifier_group_id, name, price_delta, is_active, sort_order) VALUES
('f0000000-0000-0000-0000-000000000014', 'e0000000-0000-0000-0000-000000000004', 'Şekersiz', 0, true, 1),
('f0000000-0000-0000-0000-000000000015', 'e0000000-0000-0000-0000-000000000004', 'Buzlu', 0, true, 2);

-- Link modifier groups to menu items
-- Kebap items get Kebap Seçenekleri
INSERT INTO menu_item_modifier_groups (menu_item_id, modifier_group_id) VALUES
('d0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001'),
('d0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000001'),
('d0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000001'),
('d0000000-0000-0000-0000-000000000004', 'e0000000-0000-0000-0000-000000000001'),
('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000001'),
('d0000000-0000-0000-0000-000000000006', 'e0000000-0000-0000-0000-000000000001');

-- Döner items get Döner Ekstraları
INSERT INTO menu_item_modifier_groups (menu_item_id, modifier_group_id) VALUES
('d0000000-0000-0000-0000-000000000007', 'e0000000-0000-0000-0000-000000000002'),
('d0000000-0000-0000-0000-000000000008', 'e0000000-0000-0000-0000-000000000002'),
('d0000000-0000-0000-0000-000000000009', 'e0000000-0000-0000-0000-000000000002'),
('d0000000-0000-0000-0000-000000000010', 'e0000000-0000-0000-0000-000000000002');

-- Pide items get Pide Ekstraları
INSERT INTO menu_item_modifier_groups (menu_item_id, modifier_group_id) VALUES
('d0000000-0000-0000-0000-000000000011', 'e0000000-0000-0000-0000-000000000003'),
('d0000000-0000-0000-0000-000000000012', 'e0000000-0000-0000-0000-000000000003'),
('d0000000-0000-0000-0000-000000000013', 'e0000000-0000-0000-0000-000000000003');

-- İçecek items get İçecek Seçenekleri
INSERT INTO menu_item_modifier_groups (menu_item_id, modifier_group_id) VALUES
('d0000000-0000-0000-0000-000000000018', 'e0000000-0000-0000-0000-000000000004'),
('d0000000-0000-0000-0000-000000000019', 'e0000000-0000-0000-0000-000000000004'),
('d0000000-0000-0000-0000-000000000020', 'e0000000-0000-0000-0000-000000000004');

-- Tables
INSERT INTO tables (id, restaurant_id, name, section, capacity, status, sort_order, is_active) VALUES
('t0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Masa 1', 'İç Salon', 4, 'available', 1, true),
('t0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Masa 2', 'İç Salon', 4, 'available', 2, true),
('t0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Masa 3', 'İç Salon', 6, 'available', 3, true),
('t0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'Masa 4', 'İç Salon', 6, 'available', 4, true),
('t0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'Masa 5', 'İç Salon', 2, 'available', 5, true),
('t0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'Masa 6', 'İç Salon', 8, 'available', 6, true),
('t0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'Teras 1', 'Teras', 4, 'available', 7, true),
('t0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000001', 'Teras 2', 'Teras', 4, 'available', 8, true),
('t0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000001', 'Teras 3', 'Teras', 6, 'available', 9, true),
('t0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000001', 'Teras 4', 'Teras', 2, 'available', 10, true),
('t0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000001', 'Bahçe 1', 'Bahçe', 4, 'available', 11, true),
('t0000000-0000-0000-0000-000000000012', 'a0000000-0000-0000-0000-000000000001', 'Bahçe 2', 'Bahçe', 6, 'available', 12, true),
('t0000000-0000-0000-0000-000000000013', 'a0000000-0000-0000-0000-000000000001', 'Bahçe 3', 'Bahçe', 8, 'available', 13, true),
('t0000000-0000-0000-0000-000000000014', 'a0000000-0000-0000-0000-000000000001', 'Bahçe 4', 'Bahçe', 4, 'available', 14, true),
('t0000000-0000-0000-0000-000000000015', 'a0000000-0000-0000-0000-000000000001', 'VIP 1', 'VIP', 6, 'available', 15, true),
('t0000000-0000-0000-0000-000000000016', 'a0000000-0000-0000-0000-000000000001', 'VIP 2', 'VIP', 10, 'available', 16, true);
