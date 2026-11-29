-- Comptes administrateurs : accès à la page « Admin concours » de l'app.
-- Se définit à la main, par exemple :
--   UPDATE users SET is_admin = true WHERE lower(email) = lower('moi@exemple.fr');
ALTER TABLE users ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT false;
