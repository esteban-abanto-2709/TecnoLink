SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE `administrators` (
  `position` varchar(255) NOT NULL,
  `id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `FK3w6wcfo04i0l5sfxgcf6iq0yh` FOREIGN KEY (`id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `benefits` (
  `id` varchar(255) NOT NULL,
  `cost` int NOT NULL,
  `description` varchar(1000) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `categories` (
  `id` varchar(255) NOT NULL,
  `active` bit(1) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `kind` enum('PRODUCT','SERVICE') NOT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `clients` (
  `address` varchar(255) DEFAULT NULL,
  `dni` varchar(8) DEFAULT NULL,
  `region` varchar(255) DEFAULT NULL,
  `id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK7lb86p1hnr0kauij7t55krebo` (`dni`),
  CONSTRAINT `FK1hgwdp9vl25xl9i7s354sifey` FOREIGN KEY (`id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `comparison_products` (
  `comparison_id` bigint NOT NULL,
  `product_id` varchar(255) NOT NULL,
  `position` int NOT NULL,
  PRIMARY KEY (`comparison_id`,`position`),
  CONSTRAINT `FKoicehcydibpvm89tenfskiwj1` FOREIGN KEY (`comparison_id`) REFERENCES `comparisons` (`id`),
  CONSTRAINT `comparison_products_chk_1` CHECK ((`position` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `comparisons` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `client_id` varchar(255) NOT NULL,
  `comparison_date` date NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_comparison_client` (`client_id`),
  CONSTRAINT `FKck1l9amkuxk222kefc5hx3olg` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `listing_images` (
  `listing_id` varchar(255) NOT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `position` int NOT NULL,
  PRIMARY KEY (`listing_id`,`position`),
  CONSTRAINT `FKq8bkplrutxrfur5u7pppml04y` FOREIGN KEY (`listing_id`) REFERENCES `listings` (`id`),
  CONSTRAINT `listing_images_chk_1` CHECK ((`position` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `listings` (
  `id` varchar(255) NOT NULL,
  `category_id` varchar(255) NOT NULL,
  `description` varchar(1000) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `price` double NOT NULL,
  `published_on` date DEFAULT NULL,
  `status` enum('ACTIVE','ARCHIVED','PAUSED') NOT NULL,
  `supplier_id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKbyfn7t3i7g0f11pcy5veh088p` (`category_id`),
  KEY `FKc0xpw5qun2kn9eowv2vncfoqb` (`supplier_id`),
  CONSTRAINT `FKbyfn7t3i7g0f11pcy5veh088p` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  CONSTRAINT `FKc0xpw5qun2kn9eowv2vncfoqb` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `order_details` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `listing_id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `quantity` int NOT NULL,
  `subtotal` double NOT NULL,
  `unit_price` double NOT NULL,
  `order_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK2xnwtfml6ahmoqd1xmu4th9uy` (`listing_id`),
  KEY `FKjyu2qbqt8gnvno9oe9j2s2ldk` (`order_id`),
  CONSTRAINT `FK2xnwtfml6ahmoqd1xmu4th9uy` FOREIGN KEY (`listing_id`) REFERENCES `listings` (`id`),
  CONSTRAINT `FKjyu2qbqt8gnvno9oe9j2s2ldk` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `orders` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `client_id` varchar(255) NOT NULL,
  `order_date` date NOT NULL,
  `payment_method` enum('CARD','CASH','TRANSFER') NOT NULL,
  `total` double NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKm2dep9derpoaehshbkkatam3v` (`client_id`),
  CONSTRAINT `FKm2dep9derpoaehshbkkatam3v` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `points_movements` (
  `id` varchar(255) NOT NULL,
  `benefit_id` varchar(255) DEFAULT NULL,
  `movement_date` date NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `points` int NOT NULL,
  `type` enum('EARN','REDEEM') NOT NULL,
  `user_id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKghuhuqofpxfiudxsigrog5ne4` (`benefit_id`),
  KEY `FKo9ujvaaj6o9bfbe2kjj641nh6` (`user_id`),
  CONSTRAINT `FKghuhuqofpxfiudxsigrog5ne4` FOREIGN KEY (`benefit_id`) REFERENCES `benefits` (`id`),
  CONSTRAINT `FKo9ujvaaj6o9bfbe2kjj641nh6` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `product_specifications` (
  `product_id` varchar(255) NOT NULL,
  `spec_name` varchar(255) NOT NULL,
  `spec_unit` varchar(255) DEFAULT NULL,
  `spec_value` varchar(255) NOT NULL,
  `position` int NOT NULL,
  PRIMARY KEY (`product_id`,`position`),
  CONSTRAINT `FKbets5sov4bn9d2wy8vqathw6d` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `product_specifications_chk_1` CHECK ((`position` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `products` (
  `brand` varchar(255) NOT NULL,
  `model` varchar(255) DEFAULT NULL,
  `stock` int NOT NULL,
  `id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `FKm0b4b3mpisvogqcw4sgbbkv7g` FOREIGN KEY (`id`) REFERENCES `listings` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `quote_requests` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `client_id` varchar(255) NOT NULL,
  `listing_id` varchar(255) NOT NULL,
  `quantity` int NOT NULL,
  `request_date` date NOT NULL,
  `requirement` varchar(1000) NOT NULL,
  `status` enum('ANSWERED','EXPIRED','SENT') NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_quote_request_client` (`client_id`),
  KEY `ix_quote_request_listing` (`listing_id`),
  CONSTRAINT `FKaexp59qxr1j4kaoq5rx5wqf60` FOREIGN KEY (`listing_id`) REFERENCES `listings` (`id`),
  CONSTRAINT `FKcnplou5te92munnt2cnqbuo7k` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `quotes` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `conditions` varchar(1000) NOT NULL,
  `igv` double NOT NULL,
  `issue_date` date NOT NULL,
  `notes` varchar(1000) DEFAULT NULL,
  `subtotal` double NOT NULL,
  `total` double NOT NULL,
  `validity_days` int NOT NULL,
  `request_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKb6qjcjdafridkltqk9hcqp7pi` (`request_id`),
  CONSTRAINT `FKrncb60bitdh1mvi1ycpitlroq` FOREIGN KEY (`request_id`) REFERENCES `quote_requests` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `reviews` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `client_id` varchar(255) NOT NULL,
  `comment` varchar(1000) DEFAULT NULL,
  `review_date` date NOT NULL,
  `rating` int NOT NULL,
  `target_id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKohm5bd6iswelebmd0sdwtk3qs` (`client_id`,`target_id`),
  CONSTRAINT `FKo2cmyvyjrvumg4b3de9dcvfxa` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `suppliers` (
  `description` varchar(1000) DEFAULT NULL,
  `district` varchar(255) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `region` varchar(255) DEFAULT NULL,
  `review_note` varchar(255) DEFAULT NULL,
  `reviewed_on` date DEFAULT NULL,
  `ruc` varchar(11) NOT NULL,
  `since_year` int DEFAULT NULL,
  `status` enum('PENDING','SUSPENDED','VERIFIED') NOT NULL,
  `id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKe6jds2eqrnb5fhfp0q70ni3oj` (`ruc`),
  CONSTRAINT `FK28op1ckfrxfup8fixsd6vphj7` FOREIGN KEY (`id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `tech_services` (
  `coverage` varchar(255) DEFAULT NULL,
  `estimated_duration` varchar(255) DEFAULT NULL,
  `modality` varchar(255) DEFAULT NULL,
  `pricing` enum('FIXED','FROM','HOURLY') NOT NULL,
  `id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `FKelbj4rk4pnih2xm3natgn2j0a` FOREIGN KEY (`id`) REFERENCES `listings` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `users` (
  `id` varchar(255) NOT NULL,
  `active` bit(1) NOT NULL,
  `email` varchar(255) NOT NULL,
  `first_name` varchar(255) NOT NULL,
  `last_name` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `registered_on` date DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

SET FOREIGN_KEY_CHECKS = 1;
