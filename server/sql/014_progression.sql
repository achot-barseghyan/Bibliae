-- Progression : le médaillon dépend du niveau, il ne se choisit plus.
-- L'XP se recalcule à partir des parties terminées ; le prestige garde seulement
-- son rang et l'XP totale au moment où il a été pris (le niveau repart de là).
ALTER TABLE users ADD COLUMN prestige  SMALLINT NOT NULL DEFAULT 0 CHECK (prestige >= 0);
ALTER TABLE users ADD COLUMN xp_offset INTEGER  NOT NULL DEFAULT 0 CHECK (xp_offset >= 0);

ALTER TABLE users DROP COLUMN avatar;
ALTER TABLE users DROP COLUMN avatar_changed_on;
