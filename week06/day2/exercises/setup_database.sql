-- Exercise 1 : Restaurant Menu Manager
-- Part 1: create the database and Menu_Items table.
--
-- 1) Connect to the default "postgres" database and run:
CREATE DATABASE restaurant_menu_manager;

-- 2) Connect to restaurant_menu_manager and run:
CREATE TABLE Menu_Items (
    item_id SERIAL PRIMARY KEY,
    item_name VARCHAR(30) NOT NULL,
    item_price SMALLINT DEFAULT 0
);
