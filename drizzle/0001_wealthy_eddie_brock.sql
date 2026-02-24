CREATE TABLE `aiModels` (
	`id` varchar(64) NOT NULL,
	`name` varchar(255) NOT NULL,
	`provider` varchar(64) NOT NULL,
	`modelId` varchar(255) NOT NULL,
	`description` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`displayOrder` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `aiModels_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chatSessions` (
	`id` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`title` text,
	`description` text,
	`selectedModels` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`isArchived` boolean NOT NULL DEFAULT false,
	CONSTRAINT `chatSessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` varchar(64) NOT NULL,
	`sessionId` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`content` text NOT NULL,
	`images` json,
	`role` enum('user','assistant') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `modelResponses` (
	`id` varchar(64) NOT NULL,
	`sessionId` varchar(64) NOT NULL,
	`messageId` varchar(64) NOT NULL,
	`modelId` varchar(64) NOT NULL,
	`modelName` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`generationTime` decimal(10,2),
	`inputTokens` int,
	`outputTokens` int,
	`totalTokens` int,
	`isSaved` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `modelResponses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `savedResponses` (
	`id` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`modelResponseId` varchar(64) NOT NULL,
	`sessionId` varchar(64) NOT NULL,
	`userMessage` text NOT NULL,
	`modelResponse` text NOT NULL,
	`modelId` varchar(64) NOT NULL,
	`modelName` varchar(255) NOT NULL,
	`tags` json,
	`notes` text,
	`rating` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `savedResponses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`)
);
