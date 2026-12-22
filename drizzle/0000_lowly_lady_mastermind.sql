CREATE TABLE `observations` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`area` text NOT NULL,
	`ref` text,
	`x` real NOT NULL,
	`y` real NOT NULL,
	`title` text NOT NULL,
	`notes` text NOT NULL,
	`date` text NOT NULL,
	`photo` text,
	`height_ft` real,
	`spread_ft` real,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `owner_date` ON `observations` (`owner`,`date`);