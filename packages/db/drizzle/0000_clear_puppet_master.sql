CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"actor_role" text NOT NULL,
	"action" text NOT NULL,
	"target_id" uuid,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "audit_logs_actor_role_check" CHECK ("audit_logs"."actor_role" IN ('super_admin', 'admin', 'student', 'system'))
);
--> statement-breakpoint
CREATE TABLE "exam_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"exam_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"selected_option" char(1) NOT NULL,
	"is_correct" boolean NOT NULL,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exam_answers_selected_opt_check" CHECK ("exam_answers"."selected_option" IN ('A', 'B', 'C', 'D'))
);
--> statement-breakpoint
CREATE TABLE "exam_questions" (
	"exam_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"is_flagged" boolean DEFAULT false NOT NULL,
	"is_visited" boolean DEFAULT false NOT NULL,
	"is_skipped" boolean DEFAULT false NOT NULL,
	CONSTRAINT "exam_questions_exam_id_question_id_pk" PRIMARY KEY("exam_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "exams" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"attempt_cycle" integer DEFAULT 1 NOT NULL,
	"exam_number" integer NOT NULL,
	"status" text DEFAULT 'in_progress' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_heartbeat_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paused_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"remaining_seconds" integer DEFAULT 7200 NOT NULL,
	"question_count" integer DEFAULT 180 NOT NULL,
	"submitted_at" timestamp with time zone,
	"submit_reason" text,
	"total_score" integer,
	"subject_scores" jsonb,
	"topic_scores" jsonb,
	CONSTRAINT "exams_attempt_cycle_check" CHECK ("exams"."attempt_cycle" >= 1),
	CONSTRAINT "exams_number_check" CHECK ("exams"."exam_number" BETWEEN 1 AND 7),
	CONSTRAINT "exams_status_check" CHECK ("exams"."status" IN ('in_progress', 'paused', 'completed', 'expired')),
	CONSTRAINT "exams_submit_reason_check" CHECK ("exams"."submit_reason" IS NULL OR "exams"."submit_reason" IN ('manual', 'time_up', 'expired')),
	CONSTRAINT "exams_total_score_check" CHECK ("exams"."total_score" IS NULL OR "exams"."total_score" BETWEEN 0 AND 400)
);
--> statement-breakpoint
CREATE TABLE "otp_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" "citext" NOT NULL,
	"ip" text NOT NULL,
	"purpose" text NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "otps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"email" "citext" NOT NULL,
	"purpose" text NOT NULL,
	"code_hmac" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "otps_purpose_check" CHECK ("otps"."purpose" IN ('admin_verify', 'admin_reset', 'super_admin_reset'))
);
--> statement-breakpoint
CREATE TABLE "practice_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"practice_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"selected_option" char(1) NOT NULL,
	"is_correct" boolean NOT NULL,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "practice_answers_selected_opt_check" CHECK ("practice_answers"."selected_option" IN ('A', 'B', 'C', 'D'))
);
--> statement-breakpoint
CREATE TABLE "practice_questions" (
	"practice_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"is_flagged" boolean DEFAULT false NOT NULL,
	"is_visited" boolean DEFAULT false NOT NULL,
	"is_skipped" boolean DEFAULT false NOT NULL,
	CONSTRAINT "practice_questions_practice_id_question_id_pk" PRIMARY KEY("practice_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "practice_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"status" text DEFAULT 'in_progress' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_heartbeat_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paused_at" timestamp with time zone,
	"expires_at" timestamp with time zone,
	"remaining_seconds" integer DEFAULT 3600 NOT NULL,
	"question_count" integer DEFAULT 50 NOT NULL,
	"submitted_at" timestamp with time zone,
	"submit_reason" text,
	"correct_count" integer,
	"percentage" integer,
	"topic_scores" jsonb,
	CONSTRAINT "practice_sessions_status_check" CHECK ("practice_sessions"."status" IN ('in_progress', 'paused', 'completed', 'expired')),
	CONSTRAINT "practice_sessions_submit_reason_check" CHECK ("practice_sessions"."submit_reason" IS NULL OR "practice_sessions"."submit_reason" IN ('manual', 'time_up', 'expired'))
);
--> statement-breakpoint
CREATE TABLE "question_upload_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"uploaded_by_id" uuid NOT NULL,
	"uploaded_by_role" text NOT NULL,
	"file_name" text NOT NULL,
	"file_size" integer NOT NULL,
	"total_rows" integer DEFAULT 0 NOT NULL,
	"imported" integer DEFAULT 0 NOT NULL,
	"skipped_duplicates" integer DEFAULT 0 NOT NULL,
	"failed" integer DEFAULT 0 NOT NULL,
	"topics_created" integer DEFAULT 0 NOT NULL,
	"status" text NOT NULL,
	"reject_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "question_upload_batches_role_check" CHECK ("question_upload_batches"."uploaded_by_role" IN ('admin', 'super_admin')),
	CONSTRAINT "question_upload_batches_status_check" CHECK ("question_upload_batches"."status" IN ('completed', 'rejected'))
);
--> statement-breakpoint
CREATE TABLE "question_upload_errors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"sheet_name" text DEFAULT '' NOT NULL,
	"row_number" integer NOT NULL,
	"raw_row" jsonb NOT NULL,
	"error_reason" text NOT NULL,
	CONSTRAINT "question_upload_errors_reason_check" CHECK ("question_upload_errors"."error_reason" IN ('MISSING_FIELD', 'FIELD_TOO_LONG', 'UNKNOWN_SUBJECT', 'EMPTY_TOPIC', 'INVALID_CORRECT_OPTION', 'DUPLICATE_IN_POOL'))
);
--> statement-breakpoint
CREATE TABLE "questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_id" uuid NOT NULL,
	"topic_id" uuid NOT NULL,
	"question_text" text NOT NULL,
	"option_a" text NOT NULL,
	"option_b" text NOT NULL,
	"option_c" text NOT NULL,
	"option_d" text NOT NULL,
	"correct_option" char(1) NOT NULL,
	"created_by_id" uuid NOT NULL,
	"created_by_role" text NOT NULL,
	"text_norm_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "questions_text_len_check" CHECK (char_length("questions"."question_text") BETWEEN 1 AND 2000),
	CONSTRAINT "questions_opt_a_len_check" CHECK (char_length("questions"."option_a") BETWEEN 1 AND 500),
	CONSTRAINT "questions_opt_b_len_check" CHECK (char_length("questions"."option_b") BETWEEN 1 AND 500),
	CONSTRAINT "questions_opt_c_len_check" CHECK (char_length("questions"."option_c") BETWEEN 1 AND 500),
	CONSTRAINT "questions_opt_d_len_check" CHECK (char_length("questions"."option_d") BETWEEN 1 AND 500),
	CONSTRAINT "questions_correct_opt_check" CHECK ("questions"."correct_option" IN ('A', 'B', 'C', 'D')),
	CONSTRAINT "questions_created_by_role_check" CHECK ("questions"."created_by_role" IN ('admin', 'super_admin'))
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"student_id" uuid,
	"role" text NOT NULL,
	"refresh_token_hash" text NOT NULL,
	"previous_refresh_token_hash" text,
	"device_id" text NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"revoked_reason" text,
	CONSTRAINT "sessions_actor_xor_check" CHECK (("sessions"."user_id" IS NOT NULL AND "sessions"."student_id" IS NULL) OR ("sessions"."user_id" IS NULL AND "sessions"."student_id" IS NOT NULL)),
	CONSTRAINT "sessions_role_check" CHECK ("sessions"."role" IN ('super_admin', 'admin', 'student')),
	CONSTRAINT "sessions_revoked_reason_check" CHECK ("sessions"."revoked_reason" IS NULL OR "sessions"."revoked_reason" IN ('logout', 'stale', 'admin_force', 'device_replaced', 'password_change', 'deactivated', 'suspended', 'reuse_detected'))
);
--> statement-breakpoint
CREATE TABLE "student_subjects" (
	"student_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	CONSTRAINT "student_subjects_student_id_subject_id_pk" PRIMARY KEY("student_id","subject_id")
);
--> statement-breakpoint
CREATE TABLE "students" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"registration_number" text NOT NULL,
	"pin_hash" text NOT NULL,
	"created_by_admin_id" uuid NOT NULL,
	"attempts_used" integer DEFAULT 0 NOT NULL,
	"total_attempts_allowed" integer DEFAULT 7 NOT NULL,
	"attempt_cycle" integer DEFAULT 1 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"cooldown_until" timestamp with time zone,
	"locked_until" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "students_registration_number_unique" UNIQUE("registration_number"),
	CONSTRAINT "students_attempts_used_check" CHECK ("students"."attempts_used" BETWEEN 0 AND 7),
	CONSTRAINT "students_attempt_cycle_check" CHECK ("students"."attempt_cycle" >= 1),
	CONSTRAINT "students_status_check" CHECK ("students"."status" IN ('active', 'exhausted', 'suspended'))
);
--> statement-breakpoint
CREATE TABLE "subjects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" "citext" NOT NULL,
	"code" "citext" NOT NULL,
	"is_compulsory" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subjects_name_unique" UNIQUE("name"),
	CONSTRAINT "subjects_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "system_job_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job_name" text NOT NULL,
	"run_key" text NOT NULL,
	"status" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	CONSTRAINT "system_job_runs_job_check" CHECK ("system_job_runs"."job_name" IN ('daily_sweep', 'yearly_reset')),
	CONSTRAINT "system_job_runs_status_check" CHECK ("system_job_runs"."status" IN ('running', 'completed', 'failed'))
);
--> statement-breakpoint
CREATE TABLE "topics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_id" uuid NOT NULL,
	"name" text NOT NULL,
	"created_via" text DEFAULT 'manual' NOT NULL,
	"created_by_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "topics_created_via_check" CHECK ("topics"."created_via" IN ('manual', 'upload'))
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"role" text NOT NULL,
	"full_name" text NOT NULL,
	"email" "citext" NOT NULL,
	"username" "citext",
	"institution_name" text,
	"password_hash" text,
	"email_verified_at" timestamp with time zone,
	"must_change_password" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"lock_email_sent_at" timestamp with time zone,
	"admin_code" text,
	"intake_year" integer,
	"student_counter" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_admin_code_unique" UNIQUE("admin_code"),
	CONSTRAINT "users_role_check" CHECK ("users"."role" IN ('admin', 'super_admin')),
	CONSTRAINT "users_student_counter_check" CHECK ("users"."student_counter" BETWEEN 0 AND 999)
);
--> statement-breakpoint
ALTER TABLE "exam_answers" ADD CONSTRAINT "exam_answers_exam_id_exams_id_fk" FOREIGN KEY ("exam_id") REFERENCES "public"."exams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_answers" ADD CONSTRAINT "exam_answers_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_questions" ADD CONSTRAINT "exam_questions_exam_id_exams_id_fk" FOREIGN KEY ("exam_id") REFERENCES "public"."exams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_questions" ADD CONSTRAINT "exam_questions_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exam_questions" ADD CONSTRAINT "exam_questions_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exams" ADD CONSTRAINT "exams_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "otps" ADD CONSTRAINT "otps_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_answers" ADD CONSTRAINT "practice_answers_practice_id_practice_sessions_id_fk" FOREIGN KEY ("practice_id") REFERENCES "public"."practice_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_answers" ADD CONSTRAINT "practice_answers_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_questions" ADD CONSTRAINT "practice_questions_practice_id_practice_sessions_id_fk" FOREIGN KEY ("practice_id") REFERENCES "public"."practice_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_questions" ADD CONSTRAINT "practice_questions_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_questions" ADD CONSTRAINT "practice_questions_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_sessions" ADD CONSTRAINT "practice_sessions_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_sessions" ADD CONSTRAINT "practice_sessions_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_upload_errors" ADD CONSTRAINT "question_upload_errors_batch_id_question_upload_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."question_upload_batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_subjects" ADD CONSTRAINT "student_subjects_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_subjects" ADD CONSTRAINT "student_subjects_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_created_by_admin_id_users_id_fk" FOREIGN KEY ("created_by_admin_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "topics" ADD CONSTRAINT "topics_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "topics" ADD CONSTRAINT "topics_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_actor_id_idx" ON "audit_logs" USING btree ("actor_id");--> statement-breakpoint
CREATE INDEX "audit_logs_action_idx" ON "audit_logs" USING btree ("action");--> statement-breakpoint
CREATE UNIQUE INDEX "exam_answers_exam_question_idx" ON "exam_answers" USING btree ("exam_id","question_id");--> statement-breakpoint
CREATE UNIQUE INDEX "exams_student_cycle_number_idx" ON "exams" USING btree ("student_id","attempt_cycle","exam_number");--> statement-breakpoint
CREATE UNIQUE INDEX "exams_one_active_per_student_idx" ON "exams" USING btree ("student_id") WHERE "exams"."status" IN ('in_progress', 'paused');--> statement-breakpoint
CREATE INDEX "otp_requests_email_requested_idx" ON "otp_requests" USING btree ("email","requested_at");--> statement-breakpoint
CREATE INDEX "otp_requests_ip_requested_idx" ON "otp_requests" USING btree ("ip","requested_at");--> statement-breakpoint
CREATE INDEX "otps_email_purpose_idx" ON "otps" USING btree ("email","purpose");--> statement-breakpoint
CREATE UNIQUE INDEX "practice_answers_practice_question_idx" ON "practice_answers" USING btree ("practice_id","question_id");--> statement-breakpoint
CREATE UNIQUE INDEX "practice_one_active_per_student_idx" ON "practice_sessions" USING btree ("student_id") WHERE "practice_sessions"."status" IN ('in_progress', 'paused');--> statement-breakpoint
CREATE INDEX "question_upload_errors_batch_idx" ON "question_upload_errors" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "questions_owner_subject_idx" ON "questions" USING btree ("created_by_id","subject_id");--> statement-breakpoint
CREATE INDEX "questions_role_subject_idx" ON "questions" USING btree ("created_by_role","subject_id");--> statement-breakpoint
CREATE INDEX "questions_dup_lookup_idx" ON "questions" USING btree ("created_by_id","subject_id","text_norm_hash");--> statement-breakpoint
CREATE INDEX "sessions_user_revoked_idx" ON "sessions" USING btree ("user_id","revoked_at");--> statement-breakpoint
CREATE INDEX "sessions_student_revoked_idx" ON "sessions" USING btree ("student_id","revoked_at");--> statement-breakpoint
CREATE INDEX "students_created_by_admin_idx" ON "students" USING btree ("created_by_admin_id");--> statement-breakpoint
CREATE UNIQUE INDEX "system_job_runs_name_key_idx" ON "system_job_runs" USING btree ("job_name","run_key");--> statement-breakpoint
CREATE UNIQUE INDEX "topics_subject_lower_name_idx" ON "topics" USING btree ("subject_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "users_single_super_admin_idx" ON "users" USING btree ("role") WHERE "users"."role" = 'super_admin';