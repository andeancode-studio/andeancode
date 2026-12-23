CREATE TABLE `eventos` (
	`id` text PRIMARY KEY NOT NULL,
	`tipo` text NOT NULL,
	`demo` text,
	`ref` text,
	`ruta` text NOT NULL,
	`ocurrido_en` integer NOT NULL,
	CONSTRAINT "eventos_tipo" CHECK("eventos"."tipo" in ('visita_demo', 'clic_whatsapp')),
	CONSTRAINT "eventos_demo" CHECK("eventos"."demo" is null or "eventos"."demo" in ('musgo', 'nacar', 'formon')),
	CONSTRAINT "eventos_visita_con_demo" CHECK("eventos"."tipo" <> 'visita_demo' or "eventos"."demo" is not null)
);
--> statement-breakpoint
CREATE INDEX `eventos_ref` ON `eventos` (`ref`,`ocurrido_en`);--> statement-breakpoint
CREATE TABLE `solicitudes` (
	`id` text PRIMARY KEY NOT NULL,
	`nombre` text NOT NULL,
	`negocio` text NOT NULL,
	`correo` text,
	`whatsapp` text,
	`municipio` text NOT NULL,
	`servicio` text NOT NULL,
	`mensaje` text NOT NULL,
	`pagina_origen` text NOT NULL,
	`ref` text,
	`autoriza_datos_en` integer NOT NULL,
	`estado` text DEFAULT 'nueva' NOT NULL,
	`empresa_id` text,
	`recibida_en` integer NOT NULL,
	FOREIGN KEY (`empresa_id`) REFERENCES `empresas`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "solicitudes_servicio" CHECK("solicitudes"."servicio" in ('pagina_web', 'aplicacion', 'mantenimiento', 'otro')),
	CONSTRAINT "solicitudes_estado" CHECK("solicitudes"."estado" in ('nueva', 'revisada', 'convertida', 'descartada')),
	CONSTRAINT "solicitudes_medio" CHECK("solicitudes"."correo" is not null or "solicitudes"."whatsapp" is not null)
);
--> statement-breakpoint
CREATE INDEX `solicitudes_bandeja` ON `solicitudes` (`estado`,`recibida_en`);--> statement-breakpoint
CREATE TABLE `actividades` (
	`id` text PRIMARY KEY NOT NULL,
	`empresa_id` text NOT NULL,
	`contacto_id` text,
	`socio_id` text,
	`tipo` text NOT NULL,
	`resumen` text NOT NULL,
	`ocurrida_en` integer NOT NULL,
	`creada_en` integer NOT NULL,
	FOREIGN KEY (`empresa_id`) REFERENCES `empresas`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`contacto_id`) REFERENCES `contactos`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`socio_id`) REFERENCES `socios`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "actividades_tipo" CHECK("actividades"."tipo" in ('llamada', 'whatsapp', 'correo', 'visita', 'reunion', 'nota', 'cambio_etapa'))
);
--> statement-breakpoint
CREATE INDEX `actividades_empresa` ON `actividades` (`empresa_id`,`ocurrida_en`);--> statement-breakpoint
CREATE TABLE `contactos` (
	`id` text PRIMARY KEY NOT NULL,
	`empresa_id` text NOT NULL,
	`nombre` text NOT NULL,
	`cargo` text,
	`correo` text,
	`whatsapp` text,
	`autoriza_datos_en` integer,
	`creado_en` integer NOT NULL,
	FOREIGN KEY (`empresa_id`) REFERENCES `empresas`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `contactos_empresa` ON `contactos` (`empresa_id`);--> statement-breakpoint
CREATE TABLE `empresas` (
	`id` text PRIMARY KEY NOT NULL,
	`nombre` text NOT NULL,
	`municipio` text,
	`sector` text,
	`etapa` text DEFAULT 'nuevo' NOT NULL,
	`responsable_id` text,
	`proximo_paso` text,
	`proximo_paso_en` integer,
	`notas` text,
	`creada_en` integer NOT NULL,
	`actualizada_en` integer NOT NULL,
	FOREIGN KEY (`responsable_id`) REFERENCES `socios`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "empresas_etapa" CHECK("empresas"."etapa" in ('nuevo', 'contactado', 'demo_vista', 'reunion', 'propuesta', 'cliente', 'en_pausa', 'descartada'))
);
--> statement-breakpoint
CREATE INDEX `empresas_etapa_idx` ON `empresas` (`etapa`);--> statement-breakpoint
CREATE INDEX `empresas_proximo_paso` ON `empresas` (`proximo_paso_en`);--> statement-breakpoint
CREATE TABLE `enlaces_demo` (
	`id` text PRIMARY KEY NOT NULL,
	`codigo` text NOT NULL,
	`empresa_id` text NOT NULL,
	`demo` text,
	`creado_por` text,
	`creado_en` integer NOT NULL,
	`desactivado_en` integer,
	FOREIGN KEY (`empresa_id`) REFERENCES `empresas`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`creado_por`) REFERENCES `socios`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "enlaces_demo_demo" CHECK("enlaces_demo"."demo" is null or "enlaces_demo"."demo" in ('musgo', 'nacar', 'formon')),
	CONSTRAINT "enlaces_demo_codigo" CHECK("enlaces_demo"."codigo" = lower("enlaces_demo"."codigo"))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `enlaces_demo_codigo_unique` ON `enlaces_demo` (`codigo`);--> statement-breakpoint
CREATE INDEX `enlaces_demo_empresa` ON `enlaces_demo` (`empresa_id`);--> statement-breakpoint
CREATE TABLE `auditoria` (
	`id` text PRIMARY KEY NOT NULL,
	`socio_id` text,
	`accion` text NOT NULL,
	`tabla` text NOT NULL,
	`registro_id` text NOT NULL,
	`antes` text,
	`despues` text,
	`ocurrida_en` integer NOT NULL,
	FOREIGN KEY (`socio_id`) REFERENCES `socios`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "auditoria_accion" CHECK("auditoria"."accion" in ('crear', 'actualizar', 'borrar'))
);
--> statement-breakpoint
CREATE INDEX `auditoria_registro` ON `auditoria` (`tabla`,`registro_id`);--> statement-breakpoint
CREATE INDEX `auditoria_fecha` ON `auditoria` (`ocurrida_en`);--> statement-breakpoint
CREATE TABLE `socios` (
	`id` text PRIMARY KEY NOT NULL,
	`correo` text NOT NULL,
	`nombre` text NOT NULL,
	`activo` integer DEFAULT true NOT NULL,
	`creado_en` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `socios_correo_unique` ON `socios` (`correo`);