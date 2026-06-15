-- Point hero button 1 at /projects after /research page removal

UPDATE site_settings
SET value = '/projects', updated_at = NOW()
WHERE key = 'hero_button_1_href' AND value = '/research';
