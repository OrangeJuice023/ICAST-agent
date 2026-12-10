CREATE TABLE "calls" (
	"id" text PRIMARY KEY NOT NULL,
	"caller_phone" text NOT NULL,
	"caller_name" text,
	"channel" text NOT NULL,
	"started_at" text NOT NULL,
	"ended_at" text,
	"duration_sec" integer,
	"outcome" text NOT NULL,
	"summary" text,
	"intent" text,
	"resolved" boolean,
	"follow_up_needed" boolean,
	"follow_up_done" boolean,
	"staff_note" text,
	"transcript" jsonb NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" text PRIMARY KEY NOT NULL,
	"channel" text NOT NULL,
	"started_at" text NOT NULL,
	"ended_at" text,
	"messages" jsonb NOT NULL,
	"lead_id" text
);
--> statement-breakpoint
CREATE TABLE "kb_entries" (
	"id" text PRIMARY KEY NOT NULL,
	"category" text NOT NULL,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"updated_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" text PRIMARY KEY NOT NULL,
	"call_id" text,
	"source" text NOT NULL,
	"name" text,
	"phone" text,
	"email" text,
	"company" text,
	"service_interest" text,
	"reason" text,
	"requirements" text,
	"callback_time" text,
	"status" text NOT NULL,
	"notes" jsonb NOT NULL,
	"created_at" text NOT NULL,
	"updated_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"updated_at" text NOT NULL
);
