-- 🌟 Exercise 2 : DVD Rental
-- Instructions
-- Use UPDATE to change the language of some films. Make sure that you use valid languages.
UPDATE film SET language_id = 2 WHERE film_id = 1 OR film_id = 2 OR film_id = 3;
-- language_id 2 is Italian, which exists in the language table.

-- Which foreign keys (references) are defined for the customer table? How does this affect the way in which we INSERT into the customer table?
-- customer.address_id references address.address_id.
-- rental.customer_id and payment.customer_id also reference customer.customer_id.
-- Because of the address foreign key, we can INSERT a customer only with an address_id that already exists in the address table.

-- We created a new table called customer_review. Drop this table. Is this an easy step, or does it need extra checking?
DROP TABLE customer_review;
-- This is an easy step, because no other table references customer_review.

-- Find out how many rentals are still outstanding (ie. have not been returned to the store yet).
SELECT COUNT(rental_id) FROM rental WHERE return_date IS NULL;
-- 183 outstanding rentals

-- Find the 30 most expensive movies which are outstanding (ie. have not been returned to the store yet)
SELECT DISTINCT film.film_id, film.title, film.rental_rate FROM rental INNER JOIN inventory ON rental.inventory_id = inventory.inventory_id INNER JOIN film ON inventory.film_id = film.film_id WHERE rental.return_date IS NULL ORDER BY film.rental_rate DESC LIMIT 30;

-- Your friend is at the store, and decides to rent a movie. He knows he wants to see 4 movies, but he can’t remember their names. Can you help him find which movies he wants to rent?
-- The 1st film : The film is about a sumo wrestler, and one of the actors is Penelope Monroe.
SELECT film.film_id, film.title, film.description FROM film INNER JOIN film_actor ON film.film_id = film_actor.film_id INNER JOIN actor ON film_actor.actor_id = actor.actor_id WHERE actor.first_name = 'Penelope' AND actor.last_name = 'Monroe' AND film.description ILIKE '%sumo wrestler%';
-- Park Citizen

-- The 2nd film : A short documentary (less than 1 hour long), rated “R”.
SELECT film.film_id, film.title, film.length, film.rating FROM film INNER JOIN film_category ON film.film_id = film_category.film_id INNER JOIN category ON film_category.category_id = category.category_id WHERE category.name = 'Documentary' AND film.length < 60 AND film.rating = 'R';
-- Cupboard Sinners

-- The 3rd film : A film that his friend Matthew Mahan rented. He paid over $4.00 for the rental, and he returned it between the 28th of July and the 1st of August, 2005.
SELECT DISTINCT film.film_id, film.title, payment.amount, rental.return_date FROM customer INNER JOIN rental ON customer.customer_id = rental.customer_id INNER JOIN payment ON payment.rental_id = rental.rental_id INNER JOIN inventory ON rental.inventory_id = inventory.inventory_id INNER JOIN film ON inventory.film_id = film.film_id WHERE customer.first_name = 'Matthew' AND customer.last_name = 'Mahan' AND payment.amount > 4.00 AND rental.return_date >= '2005-07-28' AND rental.return_date < '2005-08-02';
-- Sugar Wonka and Kissing Dolls

-- The 4th film : His friend Matthew Mahan watched this film, as well. It had the word “boat” in the title or description, and it looked like it was a very expensive DVD to replace.
SELECT film.film_id, film.title, film.description, film.replacement_cost FROM customer INNER JOIN rental ON customer.customer_id = rental.customer_id INNER JOIN inventory ON rental.inventory_id = inventory.inventory_id INNER JOIN film ON inventory.film_id = film.film_id WHERE customer.first_name = 'Matthew' AND customer.last_name = 'Mahan' AND (film.title ILIKE '%boat%' OR film.description ILIKE '%boat%') ORDER BY film.replacement_cost DESC LIMIT 1;
-- Stone Fire
