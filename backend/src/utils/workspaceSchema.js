import { query } from "../config/postgres.js";

let workspaceSchemaInitialized = false;
let initPromise = null;

/**
 * Ensures all Campaign Workspace relational tables and campaign columns exist.
 * Safe to call repeatedly (runs once per process).
 */
export const ensureWorkspaceSchema = async () => {
  if (workspaceSchemaInitialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      await query(`
        ALTER TABLE campaigns
          ADD COLUMN IF NOT EXISTS objectives TEXT DEFAULT '',
          ADD COLUMN IF NOT EXISTS target_audience TEXT DEFAULT '',
          ADD COLUMN IF NOT EXISTS campaign_type VARCHAR(50) DEFAULT 'Paid',
          ADD COLUMN IF NOT EXISTS creators_required INT DEFAULT 0,
          ADD COLUMN IF NOT EXISTS application_deadline BIGINT,
          ADD COLUMN IF NOT EXISTS content_requirements TEXT DEFAULT '',
          ADD COLUMN IF NOT EXISTS terms_conditions TEXT DEFAULT '',
          ADD COLUMN IF NOT EXISTS workspace_status VARCHAR(50) DEFAULT 'Live';
      `);

      await query(`
        CREATE TABLE IF NOT EXISTS campaign_applications (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
          creator_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
          connection_id UUID REFERENCES connections(id) ON DELETE SET NULL,
          status VARCHAR(50) DEFAULT 'Pending',
          pitch TEXT DEFAULT '',
          proposed_rate NUMERIC DEFAULT 0,
          internal_notes TEXT DEFAULT '',
          rejection_reason TEXT DEFAULT '',
          shortlisted BOOLEAN DEFAULT FALSE,
          profile_snapshot JSONB DEFAULT '{}'::jsonb,
          reviewed_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW(),
          UNIQUE (campaign_id, creator_id)
        );
      `);

      await query(`
        CREATE TABLE IF NOT EXISTS campaign_deal_allocations (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
          application_id UUID REFERENCES campaign_applications(id) ON DELETE CASCADE,
          creator_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
          brand_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
          connection_id UUID REFERENCES connections(id) ON DELETE SET NULL,
          collaboration_type VARCHAR(50) NOT NULL DEFAULT 'Paid',
          agreed_amount NUMERIC DEFAULT 0,
          barter_product_name VARCHAR(255) DEFAULT '',
          barter_product_description TEXT DEFAULT '',
          barter_product_quantity INT DEFAULT 1,
          barter_product_value NUMERIC DEFAULT 0,
          barter_delivery_requirements TEXT DEFAULT '',
          reels_count INT DEFAULT 0,
          posts_count INT DEFAULT 0,
          stories_count INT DEFAULT 0,
          videos_count INT DEFAULT 0,
          other_deliverables TEXT DEFAULT '',
          submission_deadline BIGINT,
          publication_deadline BIGINT,
          usage_rights TEXT DEFAULT '',
          exclusivity_terms TEXT DEFAULT '',
          additional_instructions TEXT DEFAULT '',
          offer_status VARCHAR(50) DEFAULT 'Draft',
          collaboration_stage VARCHAR(50) DEFAULT 'Offer Sent',
          creator_counter_amount NUMERIC,
          creator_counter_note TEXT DEFAULT '',
          offer_history JSONB DEFAULT '[]'::jsonb,
          deliverables_list JSONB DEFAULT '[]'::jsonb,
          work_mode VARCHAR(50) DEFAULT 'remote',
          payment_timing VARCHAR(50) DEFAULT 'after_delivery',
          timeline_details JSONB DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW(),
          UNIQUE (campaign_id, creator_id)
        );

        ALTER TABLE campaign_deal_allocations
          ADD COLUMN IF NOT EXISTS work_mode VARCHAR(50) DEFAULT 'remote',
          ADD COLUMN IF NOT EXISTS payment_timing VARCHAR(50) DEFAULT 'after_delivery',
          ADD COLUMN IF NOT EXISTS timeline_details JSONB DEFAULT '{}'::jsonb;
      `);

      await query(`
        CREATE TABLE IF NOT EXISTS campaign_activity_logs (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
          actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
          actor_name VARCHAR(255) DEFAULT '',
          actor_role VARCHAR(50) DEFAULT '',
          action_type VARCHAR(100) NOT NULL,
          description TEXT NOT NULL,
          metadata JSONB DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);

      await query(`
        CREATE INDEX IF NOT EXISTS idx_camp_apps_campaign ON campaign_applications(campaign_id);
        CREATE INDEX IF NOT EXISTS idx_camp_apps_creator ON campaign_applications(creator_id);
        CREATE INDEX IF NOT EXISTS idx_camp_deals_campaign ON campaign_deal_allocations(campaign_id);
        CREATE INDEX IF NOT EXISTS idx_camp_deals_creator ON campaign_deal_allocations(creator_id);
        CREATE INDEX IF NOT EXISTS idx_camp_logs_campaign ON campaign_activity_logs(campaign_id);
      `).catch(() => {});

      workspaceSchemaInitialized = true;
    } catch (err) {
      initPromise = null;
      throw err;
    }
  })();

  return initPromise;
};
