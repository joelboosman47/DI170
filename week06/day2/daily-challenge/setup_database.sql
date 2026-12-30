-- Daily Challenge: REST Countries
-- 1) Connect to the default "postgres" database and run:
CREATE DATABASE rest_countries;

-- 2) Connect to rest_countries and run:
CREATE TABLE countries (
    country_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    capital VARCHAR(100),
    flag VARCHAR(255),
    subregion VARCHAR(100),
    population BIGINT
);
