CREATE INDEX "tasks_board_id_idx" ON "tasks" USING btree ("board_id");--> statement-breakpoint
CREATE INDEX "tasks_column_id_position_idx" ON "tasks" USING btree ("column_id","position");