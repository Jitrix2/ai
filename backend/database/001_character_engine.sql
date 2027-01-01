
-- ============================================
-- AI Characters
-- Character Engine: initial database schema
-- PostgreSQL 18+
-- ============================================

BEGIN;

-- 1. Characters

CREATE TABLE characters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    creator_id UUID NOT NULL,

    character_type VARCHAR(20) NOT NULL
        CHECK (character_type IN (
            'system',
            'public_user',
            'private_user'
        )),

    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'published',
            'archived'
        )),

    display_name VARCHAR(80) NOT NULL,

    current_version_id UUID,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    CONSTRAINT characters_published_version_check
        CHECK (
            status <> 'published'
            OR current_version_id IS NOT NULL
        )
);


-- 2. Character versions

CREATE TABLE character_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    character_id UUID NOT NULL,

    version_number INTEGER NOT NULL
        CHECK (version_number > 0),

    profile_data JSONB NOT NULL
        CHECK (jsonb_typeof(profile_data) = 'object'),

    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN (
            'draft',
            'pending_review',
            'published',
            'rejected',
            'archived'
        )),

    created_by UUID NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    moderated_at TIMESTAMPTZ,

    moderator_id UUID,

    moderation_reason TEXT,

    CONSTRAINT character_versions_character_fk
        FOREIGN KEY (character_id)
        REFERENCES characters(id)
        ON DELETE RESTRICT,

    CONSTRAINT character_versions_number_unique
        UNIQUE (character_id, version_number),

    CONSTRAINT character_versions_character_id_unique
        UNIQUE (character_id, id)
);


-- 3. Current version must belong to the same character.

ALTER TABLE characters
ADD CONSTRAINT characters_current_version_fk
FOREIGN KEY (id, current_version_id)
REFERENCES character_versions (character_id, id)
ON DELETE RESTRICT;


-- 4. Indexes

CREATE INDEX idx_characters_creator
    ON characters (creator_id);

CREATE INDEX idx_characters_catalog
    ON characters (character_type, display_name)
    WHERE deleted_at IS NULL
      AND status = 'published';

CREATE INDEX idx_character_versions_character
    ON character_versions (character_id, version_number DESC);


-- 5. Automatically update characters.updated_at.

CREATE FUNCTION update_character_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_character_timestamp
BEFORE UPDATE ON characters
FOR EACH ROW
EXECUTE FUNCTION update_character_timestamp();


-- 6. Prevent physical deletion of character versions.

CREATE FUNCTION prevent_character_version_delete()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION
        'Character versions cannot be physically deleted';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_character_version_delete
BEFORE DELETE ON character_versions
FOR EACH ROW
EXECUTE FUNCTION prevent_character_version_delete();


-- 7. Protect published and archived versions.

-- Published versions may only transition to archived.
-- Archived versions cannot be modified.
-- All other fields remain immutable after publication.

CREATE FUNCTION protect_character_version()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.character_id IS DISTINCT FROM OLD.character_id
       OR NEW.version_number IS DISTINCT FROM OLD.version_number
    THEN
        RAISE EXCEPTION
            'Character version identity cannot be changed';
    END IF;

    IF OLD.status = 'archived' THEN
        RAISE EXCEPTION
            'Archived character versions are immutable';
    END IF;

    IF OLD.status = 'published' THEN
        IF NEW.status <> 'archived'
           OR (to_jsonb(NEW) - 'status')
              IS DISTINCT FROM
              (to_jsonb(OLD) - 'status')
        THEN
            RAISE EXCEPTION
                'Published character versions are immutable except for archiving';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_protect_character_version
BEFORE UPDATE ON character_versions
FOR EACH ROW
EXECUTE FUNCTION protect_character_version();


-- 8. Prevent physical deletion of characters.

CREATE FUNCTION prevent_character_delete()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION
        'Characters cannot be physically deleted. Use deleted_at instead';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_character_delete
BEFORE DELETE ON characters
FOR EACH ROW
EXECUTE FUNCTION prevent_character_delete();


-- 9. Ensure current_version_id always references a published version.
-- Deferred checks allow publication to happen inside one transaction.

CREATE FUNCTION check_current_character_version()
RETURNS TRIGGER AS $$
DECLARE
    target_character_id UUID;
BEGIN
    IF TG_TABLE_NAME = 'characters' THEN
        target_character_id := NEW.id;
    ELSE
        target_character_id := NEW.character_id;
    END IF;

    IF EXISTS (
        SELECT 1
        FROM characters c
        LEFT JOIN character_versions cv
            ON cv.character_id = c.id
           AND cv.id = c.current_version_id
        WHERE c.id = target_character_id
          AND c.current_version_id IS NOT NULL
          AND (
              cv.id IS NULL
              OR cv.status <> 'published'
          )
    ) THEN
        RAISE EXCEPTION
            'Current character version must have published status';
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER trg_check_character_current_version
AFTER INSERT OR UPDATE ON characters
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION check_current_character_version();

CREATE CONSTRAINT TRIGGER trg_check_version_current_reference
AFTER INSERT OR UPDATE ON character_versions
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION check_current_character_version();


COMMIT;

-- ============================================
-- End of Character Engine initial schema
-- ============================================
