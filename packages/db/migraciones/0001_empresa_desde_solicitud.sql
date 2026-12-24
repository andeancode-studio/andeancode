ALTER TABLE `empresas` ADD `solicitud_origen_id` text;--> statement-breakpoint
CREATE UNIQUE INDEX `empresas_solicitud_origen_id_unique` ON `empresas` (`solicitud_origen_id`);